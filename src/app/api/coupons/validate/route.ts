import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured } from "@/lib/db";

const schema = z.object({
  code: z.string().trim().min(2).max(32),
  subtotal: z.number().int().min(0),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "coupon", 30, 10 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not configured yet. Configure MONGODB_URI to validate coupons." },
      { status: 503 }
    );
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid coupon request" }, { status: 400 });
  }

  try {
    const db = await getDb();
    const code = parsed.data.code.toUpperCase();
    const coupon = await db.collection<{
      code: string;
      description?: string | null;
      discountType: "PERCENTAGE" | "FIXED";
      discountValue: number;
      minOrderAmount?: number;
      minOrderValue?: number;
      maxDiscount?: number | null;
      usageLimit?: number | null;
      usedCount?: number;
      expiresAt?: Date | string | null;
      isActive: boolean;
    }>("coupons").findOne({ code });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: "Invalid or inactive coupon code." }, { status: 404 });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return NextResponse.json({ error: "This coupon has expired." }, { status: 400 });
    }
    if (coupon.usageLimit && (coupon.usedCount ?? 0) >= coupon.usageLimit) {
      return NextResponse.json({ error: "Coupon redemption limit reached." }, { status: 400 });
    }
    const minOrder = coupon.minOrderAmount ?? coupon.minOrderValue ?? 0;
    if (parsed.data.subtotal < minOrder) {
      return NextResponse.json(
        { error: `Minimum order value of ₹${minOrder.toLocaleString("en-IN")} required.` },
        { status: 400 }
      );
    }

    let discountAmount =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((parsed.data.subtotal * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.maxDiscount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
    discountAmount = Math.max(0, Math.min(discountAmount, parsed.data.subtotal));

    return NextResponse.json({
      valid: true,
      code: coupon.code,
      discountAmount,
      description: coupon.description ?? null,
    });
  } catch (err) {
    console.error("Coupon validation error:", err);
    return NextResponse.json({ error: "Could not validate coupon" }, { status: 500 });
  }
}
