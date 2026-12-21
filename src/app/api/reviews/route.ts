import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { z } from "zod";
import { getDb, isDatabaseConfigured, newId } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";

const schema = z.object({
  productId: z.string().min(1),
  authorName: z.string().trim().min(2, "Name is required").max(80),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5, "Review comment is too short").max(1500),
});

export async function POST(req: NextRequest) {
  const limited = rateLimit(req, "review", 5, 10 * 60 * 1000);
  if (limited) return limited;
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database connection required to submit reviews." },
      { status: 503 }
    );
  }

  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid review" },
        { status: 400 }
      );
    }

    const db: any = await getDb();
    const user = await getCurrentUserProfile();

    let isVerified = false;
    if (user) {
      const orders: any[] = await db.collection("orders").find({ userId: user.id, status: { $in: ["DELIVERED", "SHIPPED", "CONFIRMED", "PROCESSING"] } }).project({ _id: 1 }).toArray();
      const orderIds = orders.map((o: any) => o._id);
      if (orderIds.length) {
        const prior = await db.collection("order_items").findOne({ productId: parsed.data.productId, orderId: { $in: orderIds } } as any);
        isVerified = Boolean(prior);
      }
    }

    const doc = {
      _id: newId(),
      ...parsed.data,
      title: parsed.data.title || null,
      userId: user?.id ?? null,
      isVerified,
      isApproved: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    await db.collection("reviews").insertOne(doc as any);

    return NextResponse.json({
      ok: true,
      message: "Thank you. Your review has been submitted for moderation.",
    });
  } catch (err) {
    console.error("Review error:", err);
    return NextResponse.json({ error: "Unable to submit review." }, { status: 500 });
  }
}




