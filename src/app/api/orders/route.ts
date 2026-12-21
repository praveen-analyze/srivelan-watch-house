import { NextRequest, NextResponse } from "next/server";
import { rateLimit } from "@/lib/rate-limit";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { getCurrentUserProfile } from "@/lib/auth";

export async function GET(req: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ orders: [] });
  }

  const orderNumber = req.nextUrl.searchParams.get("orderNumber");
  const email = req.nextUrl.searchParams.get("email");

  try {
    const db: any = await getDb();
    if (orderNumber && email) {
    const limited = rateLimit(req, "order-track", 20, 10 * 60 * 1000);
    if (limited) return limited;
      const normalizedEmail = email.trim().toLowerCase();
      // find user by email for matching
      const user = await db.collection("profiles").findOne({ email: normalizedEmail });
      const order = await db.collection("orders").findOne({
        orderNumber: orderNumber.trim().toUpperCase(),
        $or: [
          { guestEmail: normalizedEmail },
          ...(user ? [{ userId: user._id }] : []),
        ],
      } as any);
      if (!order) {
        return NextResponse.json({ error: "Order not found" }, { status: 404 });
      }
      const [items, payments] = await Promise.all([
        db.collection("order_items").find({ orderId: order._id }).toArray(),
        db.collection("payments").find({ orderId: order._id }).toArray(),
      ]);
      return NextResponse.json({ order: { ...order, id: order._id, items: items.map((i: any) => ({ ...i, id: i._id })), payments: payments.map((p: any) => ({ ...p, id: p._id })) } });
    }

    const profile = await getCurrentUserProfile();
    if (!profile) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const orders: any[] = await db.collection("orders").find({ userId: profile.id }).sort({ createdAt: -1 }).toArray();
    const ids = orders.map((o: any) => o._id);
    const [items, payments] = await Promise.all([
      ids.length ? db.collection("order_items").find({ orderId: { $in: ids } }).toArray() : Promise.resolve([]),
      ids.length ? db.collection("payments").find({ orderId: { $in: ids } }).toArray() : Promise.resolve([]),
    ]);
    const itemsBy = new Map<string, any[]>();
    for (const it of items as any[]) { const a = itemsBy.get(it.orderId) ?? []; a.push({ ...it, id: it._id }); itemsBy.set(it.orderId, a); }
    const payBy = new Map<string, any[]>();
    for (const p of payments as any[]) { const a = payBy.get(p.orderId) ?? []; a.push({ ...p, id: p._id }); payBy.set(p.orderId, a); }
    return NextResponse.json({ orders: orders.map((o: any) => ({ ...o, id: o._id, items: itemsBy.get(o._id) ?? [], payments: payBy.get(o._id) ?? [] })) });
  } catch (err) {
    console.error("Orders fetch error:", err);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}




