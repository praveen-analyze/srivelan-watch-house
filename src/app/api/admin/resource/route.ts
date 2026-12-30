import { NextRequest, NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { requireAdminUser } from "@/lib/auth";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getDiscountPercent, slugify } from "@/lib/format";
import { transitionOrderStock } from "@/lib/inventory";
import { sendOrderConfirmedEmail, type EmailSendResult } from "@/lib/email";
import { PRICE_MAX, PRICE_MIN } from "@/lib/budget";

const ORDER_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
const PAYMENT_STATUSES = ["PENDING", "UNDER_REVIEW", "PAID", "FAILED", "REFUNDED"];

class ValidationError extends Error {}
function need(cond: unknown, message: string): asserts cond {
  if (!cond) throw new ValidationError(message);
}
function str(v: unknown, label: string, max = 5000): string {
  need(typeof v === "string" && v.trim().length > 0, `${label} is required`);
  need((v as string).length <= max, `${label} is too long`);
  return (v as string).trim();
}
function num(v: unknown, label: string, min = 0): number {
  const n = Number(v);
  need(Number.isFinite(n) && n >= min, `${label} must be a number >= ${min}`);
  return n;
}

const HEX_RE = /^#[0-9a-fA-F]{3,8}$/;
function sanitizeColorVariants(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  const out: Array<{
    id: string;
    colorName: string;
    colorHex: string;
    imageUrl: string;
    stock: number | null;
  }> = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const colorName = typeof item.colorName === "string" ? item.colorName.trim().slice(0, 60) : "";
    const imageUrl = typeof item.imageUrl === "string" ? item.imageUrl.trim().slice(0, 500) : "";
    if (!colorName) continue;
    need(imageUrl.length > 0, `Please upload or choose an image for the "${colorName}" colour.`);
    const colorHex =
      typeof item.colorHex === "string" && HEX_RE.test(item.colorHex.trim())
        ? item.colorHex.trim()
        : "#17140F";
    const parsedStock =
      item.stock === "" || item.stock === null || item.stock === undefined
        ? null
        : Math.max(0, Math.floor(Number(item.stock)));
    out.push({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : newId(),
      colorName,
      colorHex,
      imageUrl,
      stock: Number.isFinite(parsedStock as number) ? parsedStock : null,
    });
  }
  return out;
}

function generateAutoSku(name: string): string {
  const prefix = slugify(name).replace(/-/g, "").slice(0, 5).toUpperCase() || "WATCH";
  const rand = newId().replace(/-/g, "").slice(0, 6).toUpperCase();
  return `SVW-${prefix}-${rand}`;
}

async function guardAdmin() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  try {
    await requireAdminUser();
    return null;
  } catch (err) {
    const code = err instanceof Error && err.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: "Admin access required" }, { status: code });
  }
}

function idFilter(id: string) {
  return { _id: id } as never;
}

async function postImpl(req: NextRequest) {
  const denied = await guardAdmin();
  if (denied) return denied;

  try {
    const { resource, data: rawData } = await req.json();
    need(rawData && typeof rawData === "object", "Missing data");
    const data = rawData;
    const db = await getDb();
    const now = new Date();

    switch (resource) {
      case "brand": {
        str(data.name, "Brand name", 120);
        const doc = {
          _id: newId(),
          name: data.name,
          slug: slugify(data.slug || data.name),
          country: data.country || null,
          description: data.description || null,
          logoUrl: data.logoUrl || null,
          bannerUrl: data.bannerUrl || null,
          isFeatured: Boolean(data.isFeatured ?? true),
          isActive: data.isActive !== false,
          sortOrder: Number(data.sortOrder || 0),
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("brands").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "category": {
        str(data.name, "Category name", 120);
        const doc = {
          _id: newId(),
          name: data.name,
          slug: slugify(data.slug || data.name),
          description: data.description || null,
          imageUrl: data.imageUrl || null,
          sortOrder: Number(data.sortOrder || 0),
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("categories").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "banner": {
        str(data.placement, "Placement", 60);
        str(data.title, "Title", 200);
        const doc = {
          _id: newId(),
          placement: data.placement,
          title: data.title,
          subtitle: data.subtitle || null,
          description: data.description || null,
          imageUrl: data.imageUrl || null,
          ctaLabel: data.ctaLabel || null,
          ctaHref: data.ctaHref || null,
          productId: data.productId || null,
          isActive: data.isActive !== false,
          sortOrder: Number(data.sortOrder || 0),
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("banners").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "coupon": {
        str(data.code, "Coupon code", 32);
        const dv = num(data.discountValue, "Discount value", 0);
        need(data.discountType === undefined || ["PERCENTAGE", "FIXED"].includes(data.discountType), "Invalid discount type");
        need((data.discountType ?? "PERCENTAGE") !== "PERCENTAGE" || dv <= 100, "Percentage discount cannot exceed 100");
        const minOrderAmount = Number(data.minOrderAmount ?? data.minOrderValue ?? 0);
        const doc = {
          _id: newId(),
          code: String(data.code).toUpperCase().trim(),
          description: data.description || null,
          discountType: data.discountType || "PERCENTAGE",
          discountValue: Number(data.discountValue),
          minOrderAmount,
          minOrderValue: minOrderAmount,
          maxDiscount: data.maxDiscount ? Number(data.maxDiscount) : null,
          usageLimit: data.usageLimit ? Number(data.usageLimit) : null,
          usedCount: 0,
          isActive: data.isActive !== false,
          expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("coupons").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "blog": {
        str(data.title, "Title", 200);
        str(data.excerpt, "Excerpt", 500);
        str(data.content, "Content", 100000);
        const doc = {
          _id: newId(),
          title: data.title,
          slug: slugify(data.slug || data.title),
          excerpt: data.excerpt,
          content: data.content,
          coverImage: data.coverImage || "/images/watchmaker-craft.jpg",
          category: data.category || "Watch Guide",
          authorName: data.authorName || "Sree Velan Editorial",
          readTime: data.readTime || "4 min read",
          isPublished: data.isPublished !== false,
          publishedAt: new Date(data.publishedAt || Date.now()),
          seoTitle: data.seoTitle || data.title,
          seoDescription: data.seoDescription || data.excerpt,
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("blog_posts").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "store": {
        str(data.name, "Store name", 150);
        str(data.city, "City", 80);
        str(data.state, "State", 80);
        str(data.address, "Address", 300);
        str(data.phone, "Phone", 40);
        const doc = {
          _id: newId(),
          name: data.name,
          city: data.city,
          state: data.state,
          address: data.address,
          phone: data.phone,
          email: data.email || null,
          hours: data.hours || "10:30 AM – 8:30 PM (Open All Days)",
          mapUrl:
            data.mapUrl || `https://maps.google.com/?q=${encodeURIComponent(data.address)}`,
          imageUrl: data.imageUrl || "/images/boutique-showroom.jpg",
          isFlagship: Boolean(data.isFlagship),
          isActive: data.isActive !== false,
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("store_locations").insertOne(doc as never);
        return NextResponse.json({ ok: true, item: { ...doc, id: doc._id } }, { status: 201 });
      }
      case "product": {
        str(data.name, "Product name", 200);
        str(data.brandId, "Brand", 80);
        str(data.categoryId, "Category", 80);
        str(data.description, "Description", 20000);
        const price = num(data.price, "Price", PRICE_MIN);
        need(price <= PRICE_MAX, `Price must be between ₹${PRICE_MIN} and ₹${PRICE_MAX}`);
        if (data.discountPrice) need(num(data.discountPrice, "Discount price", 0) < price, "Discount price must be lower than price");
        need(await db.collection("brands").findOne(idFilter(data.brandId)), "Selected brand does not exist");
        need(await db.collection("categories").findOne(idFilter(data.categoryId)), "Selected category does not exist");
        const colorVariants = sanitizeColorVariants(data.colorVariants);
        const discountPrice = data.discountPrice ? Number(data.discountPrice) : null;
        const discountPercent = getDiscountPercent(price, discountPrice);
        const baseSlug = slugify(data.slug || data.name) || `watch-${newId().slice(0, 6)}`;
        const existingSlug = await db.collection("products").findOne({ slug: baseSlug } as never);
        const finalSlug = existingSlug ? `${baseSlug}-${newId().slice(0, 4)}` : baseSlug;
        const finalSku =
          typeof data.sku === "string" && data.sku.trim().length > 0
            ? data.sku.trim()
            : generateAutoSku(data.name);
        const productId = newId();
        const product = {
          _id: productId,
          name: data.name,
          slug: finalSlug,
          sku: finalSku,
          brandId: data.brandId,
          categoryId: data.categoryId,
          gender: data.gender || "UNISEX",
          shortSummary: data.shortSummary || null,
          description: data.description,
          price,
          discountPrice,
          discountPercent,
          warranty: data.warranty || "Store warranty",
          isTrending: Boolean(data.isTrending),
          isFeatured: data.isFeatured !== false,
          isLuxury: Boolean(data.isLuxury),
          isActive: data.isActive !== false,
          ratingAvg: 4.8,
          reviewCount: 0,
          seoTitle: data.seoTitle || `${data.name} | Sree Velan Watch House`,
          seoDescription: data.seoDescription || data.shortSummary || null,
          colorVariants,
          createdAt: now,
          updatedAt: now,
        };
        await db.collection("products").insertOne(product as never);

        const rawImageUrls: string[] = Array.isArray(data.imageUrls)
          ? data.imageUrls.filter((u: unknown): u is string => typeof u === "string" && u.trim().length > 0)
          : data.imageUrl && String(data.imageUrl).trim()
            ? [String(data.imageUrl).trim()]
            : [];
        const imageUrls = rawImageUrls.length > 0
          ? rawImageUrls
          : [colorVariants[0]?.imageUrl || "/images/watch-steel-blue.jpg"];

        await db.collection("product_images").insertMany(
          imageUrls.map((url: string, idx: number) => ({
            _id: newId(),
            productId,
            url,
            alt: `${data.name} image ${idx + 1}`,
            isPrimary: idx === 0,
            sortOrder: idx,
            createdAt: now,
          })) as never[]
        );

        await db.collection("specifications").insertOne({
          _id: newId(),
          productId,
          movement: data.movement || "Quartz",
          caliber: data.caliber || null,
          powerReserve: data.powerReserve || null,
          caseMaterial: data.caseMaterial || "Alloy",
          caseDiameter: data.caseDiameter || "40 mm",
          caseThickness: data.caseThickness || null,
          dialColor: data.dialColor || "Black",
          strapMaterial: data.strapMaterial || "Synthetic Leather",
          strapColor: data.strapColor || null,
          claspType: data.claspType || null,
          glassType: data.glassType || "Mineral Glass",
          waterResistance: data.waterResistance || "Splash resistant",
          extraSpecs: null,
        } as never);

        await db.collection("inventories").insertOne({
          _id: newId(),
          productId,
          quantity: Number(data.stock ?? data.stockQuantity ?? 10),
          reserved: 0,
          lowStockThreshold: Number(data.lowStockThreshold ?? 3),
          updatedAt: now,
        } as never);

        return NextResponse.json({ ok: true, item: { ...product, id: productId } }, { status: 201 });
      }
      default:
        return NextResponse.json({ error: "Unsupported resource" }, { status: 400 });
    }
  } catch (err) {
    if (err instanceof ValidationError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("Admin POST error:", err);
    return NextResponse.json({ error: "Failed to create resource" }, { status: 500 });
  }
}

async function patchImpl(req: NextRequest) {
  const denied = await guardAdmin();
  if (denied) return denied;
  try {
    const { resource, id, data } = await req.json();
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const db = await getDb();
    const now = new Date();

    const setFields = (obj: Record<string, unknown>) => {
      const cleaned: Record<string, unknown> = { updatedAt: now };
      for (const [k, v] of Object.entries(obj)) {
        if (v !== undefined) cleaned[k] = v;
      }
      return cleaned;
    };

    switch (resource) {
      case "brand":
        await db.collection("brands").updateOne(idFilter(id), {
          $set: setFields({
            name: data.name,
            slug: data.name ? slugify(data.slug || data.name) : undefined,
            country: data.country,
            description: data.description,
            isFeatured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : undefined,
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
          }),
        });
        break;
      case "category":
        await db.collection("categories").updateOne(idFilter(id), {
          $set: setFields({
            name: data.name,
            slug: data.name ? slugify(data.slug || data.name) : undefined,
            description: data.description,
          }),
        });
        break;
      case "banner":
        await db.collection("banners").updateOne(idFilter(id), {
          $set: setFields({
            placement: data.placement,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            imageUrl: data.imageUrl,
            ctaLabel: data.ctaLabel,
            ctaHref: data.ctaHref,
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
          }),
        });
        break;
      case "coupon":
        await db.collection("coupons").updateOne(idFilter(id), {
          $set: setFields({
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
          }),
        });
        break;
      case "blog":
        await db.collection("blog_posts").updateOne(idFilter(id), {
          $set: setFields({
            isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : undefined,
          }),
        });
        break;
      case "store":
        await db.collection("store_locations").updateOne(idFilter(id), {
          $set: setFields({
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
          }),
        });
        break;
      case "inventory":
        await db.collection("inventories").updateOne(
          { productId: id } as never,
          {
            $set: { quantity: Math.max(0, Number(data.quantity)), updatedAt: now },
            $setOnInsert: { _id: newId(), productId: id, reserved: 0, lowStockThreshold: 3 },
          },
          { upsert: true }
        );
        break;
      case "order": {
        need(data.status === undefined || ORDER_STATUSES.includes(data.status), "Invalid order status");
        need(data.paymentStatus === undefined || PAYMENT_STATUSES.includes(data.paymentStatus), "Invalid payment status");
        const order: any = await db.collection("orders").findOne(idFilter(id));
        need(order, "Order not found");
        const nextStatus = data.status ?? order.status;
        const nextPayment = data.paymentStatus ?? order.paymentStatus;
        need(!(order.stockState === "RELEASED" && nextStatus !== "CANCELLED" && nextPayment !== "FAILED"), "This order was cancelled and its stock released; ask the customer to place a new order.");
        const movesForward = data.status !== undefined && data.status !== order.status && !["PENDING", "CANCELLED"].includes(data.status);
        need(!movesForward || nextPayment === "PAID", "Set the payment status to PAID before confirming this order.");

        await db.collection("orders").updateOne(idFilter(id), {
          $set: setFields({
            status: data.status,
            paymentStatus: data.paymentStatus,
            trackingNumber: data.trackingNumber,
            trackingCourier: data.trackingCourier,
          }),
        });

        // Keep stock and payment records in step with the order.
        let emailStatus: { sent: boolean; skipped?: boolean; recipient?: string; error?: string } | null = null;
        let notice: string | null = null;

        if (nextStatus === "CANCELLED" || nextPayment === "FAILED" || nextPayment === "REFUNDED") {
          await transitionOrderStock(db, order, "RELEASED");
        } else if (nextPayment === "PAID") {
          await transitionOrderStock(db, order, "DEDUCTED");
          if (order.status === "PENDING" && data.status === undefined) {
            await db.collection("orders").updateOne(idFilter(id), { $set: { status: "CONFIRMED", updatedAt: now } });
          }

          // Send "Order Confirmed" Gmail notification once when payment is verified/received.
          if (!order.confirmationEmailSentAt) {
            const [paymentDoc, orderItems, profileDoc] = await Promise.all([
              db.collection("payments").findOne({ orderId: id } as never) as Promise<any>,
              db.collection("order_items").find({ orderId: id } as never).toArray() as Promise<any[]>,
              order.userId
                ? (db.collection("profiles").findOne({ _id: order.userId } as never) as Promise<any>)
                : Promise.resolve(null),
            ]);
            const recipientEmail = (order.contactEmail || order.guestEmail || profileDoc?.email || "").trim();
            const customerName =
              order.shippingAddress?.fullName || profileDoc?.fullName || "Valued Customer";

            const sendResult: EmailSendResult = await sendOrderConfirmedEmail({
              to: recipientEmail,
              orderNumber: order.orderNumber,
              orderDate: order.createdAt ?? now,
              customerName,
              totalAmount: order.totalAmount ?? order.total ?? 0,
              subtotal: order.subtotal,
              discountAmount: order.discountAmount,
              shippingAmount: order.shippingAmount,
              couponCode: order.couponCode ?? null,
              paymentMethod: paymentDoc?.method ?? order.paymentMethod ?? "UPI",
              upiRef: paymentDoc?.upiRef ?? null,
              items: orderItems.map((it) => ({
                productName: it.productName,
                colorName: it.colorName ?? null,
                quantity: it.quantity ?? 1,
                unitPrice: it.unitPrice,
                totalPrice: it.totalPrice,
              })),
              shippingAddress: order.shippingAddress ?? null,
            });

            if (sendResult.ok) {
              await db
                .collection("orders")
                .updateOne(idFilter(id), { $set: { confirmationEmailSentAt: now, updatedAt: now } });
              emailStatus = { sent: true, recipient: recipientEmail };
              notice = `Payment marked PAID & order confirmation email sent to ${recipientEmail}.`;
            } else {
              emailStatus = {
                sent: false,
                skipped: sendResult.skipped,
                recipient: recipientEmail || undefined,
                error: sendResult.error,
              };
              notice = sendResult.skipped
                ? `Payment marked PAID, but email was not sent: ${sendResult.error}`
                : `Payment marked PAID, but confirmation email failed: ${sendResult.error}`;
            }
          }
        }
        if (data.paymentStatus !== undefined) {
          await db.collection("payments").updateOne({ orderId: id } as never, { $set: { status: data.paymentStatus, updatedAt: now } });
        }
        return NextResponse.json({ ok: true, emailStatus, notice });
      }
      case "enquiry":
        await db.collection("service_enquiries").updateOne(idFilter(id), {
          $set: setFields({ status: data.status }),
        });
        break;
      case "review":
        await db.collection("reviews").updateOne(idFilter(id), {
          $set: setFields({
            isApproved: data.isApproved !== undefined ? Boolean(data.isApproved) : undefined,
            isVerified: data.isVerified !== undefined ? Boolean(data.isVerified) : undefined,
          }),
        });
        break;
      case "product": {
        const existingProduct: any = await db.collection("products").findOne(idFilter(id));
        need(existingProduct, "Product not found");
        const price = data.price !== undefined ? num(data.price, "Price", PRICE_MIN) : undefined;
        need(price === undefined || price <= PRICE_MAX, `Price must be between ₹${PRICE_MIN} and ₹${PRICE_MAX}`);
        const effectivePriceForDiscount = price ?? existingProduct.price;
        const discountPrice =
          data.discountPrice !== undefined
            ? data.discountPrice
              ? Number(data.discountPrice)
              : null
            : undefined;
        if (discountPrice !== undefined && discountPrice !== null) {
          need(discountPrice < effectivePriceForDiscount, "Discount price must be lower than price");
        }
        const colorVariants =
          data.colorVariants !== undefined ? sanitizeColorVariants(data.colorVariants) : undefined;
        if (data.brandId !== undefined) {
          need(await db.collection("brands").findOne(idFilter(data.brandId)), "Selected brand does not exist");
        }
        if (data.categoryId !== undefined) {
          need(await db.collection("categories").findOne(idFilter(data.categoryId)), "Selected category does not exist");
        }
        const effectiveDiscount = discountPrice !== undefined ? discountPrice : existingProduct.discountPrice;
        await db.collection("products").updateOne(idFilter(id), {
          $set: setFields({
            name: data.name,
            brandId: data.brandId,
            categoryId: data.categoryId,
            gender: data.gender,
            shortSummary: data.shortSummary,
            description: data.description,
            seoTitle: data.seoTitle,
            seoDescription: data.seoDescription,
            warranty: typeof data.warranty === "string" ? data.warranty.trim() || "Store warranty" : undefined,
            price,
            discountPrice,
            discountPercent:
              price !== undefined || discountPrice !== undefined
                ? getDiscountPercent(effectivePriceForDiscount, effectiveDiscount)
                : undefined,
            colorVariants,
            isTrending: data.isTrending !== undefined ? Boolean(data.isTrending) : undefined,
            isLuxury: data.isLuxury !== undefined ? Boolean(data.isLuxury) : undefined,
            isActive: data.isActive !== undefined ? Boolean(data.isActive) : undefined,
          }),
        });
        const specKeys = [
          "movement",
          "caliber",
          "powerReserve",
          "caseMaterial",
          "caseDiameter",
          "caseThickness",
          "dialColor",
          "strapMaterial",
          "strapColor",
          "claspType",
          "glassType",
          "waterResistance",
        ] as const;
        if (specKeys.some((k) => data[k] !== undefined)) {
          const optText = (val: unknown) =>
            typeof val === "string" ? val.trim() || null : val === null ? null : undefined;
          const reqText = (val: unknown, fallback: string) =>
            typeof val === "string" ? val.trim() || fallback : undefined;
          const specSet: Record<string, unknown> = {};
          const map: Record<string, unknown> = {
            movement: reqText(data.movement, "Quartz"),
            caliber: optText(data.caliber),
            powerReserve: optText(data.powerReserve),
            caseMaterial: reqText(data.caseMaterial, "Alloy"),
            caseDiameter: reqText(data.caseDiameter, "40 mm"),
            caseThickness: optText(data.caseThickness),
            dialColor: reqText(data.dialColor, "Black"),
            strapMaterial: reqText(data.strapMaterial, "Synthetic Leather"),
            strapColor: optText(data.strapColor),
            claspType: optText(data.claspType),
            glassType: reqText(data.glassType, "Mineral Glass"),
            waterResistance: reqText(data.waterResistance, "Splash resistant"),
          };
          for (const [k, v] of Object.entries(map)) {
            if (v !== undefined) specSet[k] = v;
          }
          if (Object.keys(specSet).length > 0) {
            await db.collection("specifications").updateOne(
              { productId: id } as never,
              {
                $set: specSet,
                $setOnInsert: { _id: newId(), productId: id, extraSpecs: null },
              },
              { upsert: true }
            );
          }
        }
        if (Array.isArray(data.imageUrls) || typeof data.imageUrl === "string") {
          const rawUrls: string[] = Array.isArray(data.imageUrls)
            ? data.imageUrls.filter((u: unknown): u is string => typeof u === "string" && u.trim().length > 0)
            : data.imageUrl && String(data.imageUrl).trim()
              ? [String(data.imageUrl).trim()]
              : [];
          if (rawUrls.length > 0) {
            await db.collection("product_images").deleteMany({ productId: id } as never);
            await db.collection("product_images").insertMany(
              rawUrls.map((url: string, idx: number) => ({
                _id: newId(),
                productId: id,
                url,
                alt: `${data.name || existingProduct.name} image ${idx + 1}`,
                isPrimary: idx === 0,
                sortOrder: idx,
                createdAt: now,
              })) as never[]
            );
          }
        }
        if (data.stock !== undefined && data.stock !== "") {
          await db.collection("inventories").updateOne(
            { productId: id } as never,
            {
              $set: { quantity: Math.max(0, Number(data.stock)), updatedAt: now },
              $setOnInsert: { _id: newId(), productId: id, reserved: 0, lowStockThreshold: 3 },
            },
            { upsert: true }
          );
        }
        break;
      }
      default:
        return NextResponse.json({ error: "Unsupported resource" }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ValidationError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("Admin PATCH error:", err);
    return NextResponse.json({ error: "Failed to update resource" }, { status: 500 });
  }
}

async function deleteImpl(req: NextRequest) {
  const denied = await guardAdmin();
  if (denied) return denied;
  try {
    let resource = req.nextUrl.searchParams.get("resource");
    let id = req.nextUrl.searchParams.get("id");
    if (!resource || !id) {
      const body = await req.json().catch(() => null);
      resource = body?.resource ?? resource;
      id = body?.id ?? id;
    }
    if (!resource || !id) {
      return NextResponse.json({ error: "Missing resource or id" }, { status: 400 });
    }
    const db = await getDb();

    switch (resource) {
      case "brand":
        need(!(await db.collection("products").findOne({ brandId: id } as never)), "Brand still has products; reassign or delete them first");
        await db.collection("brands").deleteOne(idFilter(id));
        break;
      case "category":
        need(!(await db.collection("products").findOne({ categoryId: id } as never)), "Category still has products; reassign or delete them first");
        await db.collection("categories").deleteOne(idFilter(id));
        break;
      case "banner":
        await db.collection("banners").deleteOne(idFilter(id));
        break;
      case "coupon":
        await db.collection("coupons").deleteOne(idFilter(id));
        break;
      case "blog":
        await db.collection("blog_posts").deleteOne(idFilter(id));
        break;
      case "store":
        await db.collection("store_locations").deleteOne(idFilter(id));
        break;
      case "review":
        await db.collection("reviews").deleteOne(idFilter(id));
        break;
      case "product":
        await db.collection("reviews").deleteMany({ productId: id } as never);
        await db.collection("product_images").deleteMany({ productId: id } as never);
        await db.collection("specifications").deleteMany({ productId: id } as never);
        await db.collection("inventories").deleteMany({ productId: id } as never);
        await db.collection("cart_items").deleteMany({ productId: id } as never);
        await db.collection("wishlists").deleteMany({ productId: id } as never);
        await db.collection("products").deleteOne(idFilter(id));
        break;
      default:
        return NextResponse.json({ error: "Unsupported resource" }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof ValidationError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("Admin DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete resource" }, { status: 500 });
  }
}

// After any successful admin change, drop the cached storefront data so shoppers see it at once.
async function withCatalogRefresh(res: NextResponse): Promise<NextResponse> {
  if (res.status < 400) revalidateTag("catalog", { expire: 0 });
  return res;
}
export async function POST(req: NextRequest) {
  return withCatalogRefresh(await postImpl(req));
}
export async function PATCH(req: NextRequest) {
  return withCatalogRefresh(await patchImpl(req));
}
export async function DELETE(req: NextRequest) {
  return withCatalogRefresh(await deleteImpl(req));
}
