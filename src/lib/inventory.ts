import type { Db } from "mongodb";

/**
 * Stock lifecycle for an order (tracked in `orders.stockState`):
 *   RESERVED  -> stock is held (inventories.reserved) while payment is pending
 *   DEDUCTED  -> payment verified; quantity permanently reduced
 *   RELEASED  -> order cancelled / failed / expired; stock returned
 * Orders created before this field existed have no stockState and are left alone.
 */
export type StockState = "RESERVED" | "DEDUCTED" | "RELEASED";

export const UNPAID_ORDER_TTL_MS = 30 * 60 * 1000;

type OrderLike = { _id: string; stockState?: StockState };

async function lines(db: Db, orderId: string) {
  return db
    .collection<{ productId: string; quantity: number }>("order_items")
    .find({ orderId } as never)
    .toArray();
}

/**
 * Move an order's stock to a new state. The state flip on the order document is
 * an atomic compare-and-set, so concurrent callers cannot apply it twice.
 */
export async function transitionOrderStock(
  db: Db,
  order: OrderLike,
  target: "DEDUCTED" | "RELEASED"
): Promise<boolean> {
  const from = order.stockState;
  if (!from || from === target) return false;
  if (from === "RELEASED") return false; // never resurrect released stock
  if (from === "DEDUCTED" && target === "DEDUCTED") return false;

  const flipped = await db
    .collection("orders")
    .updateOne({ _id: order._id, stockState: from } as never, { $set: { stockState: target } });
  if (flipped.modifiedCount === 0) return false;

  const now = new Date();
  for (const l of await lines(db, order._id)) {
    let inc: Record<string, number>;
    if (from === "RESERVED" && target === "DEDUCTED") {
      inc = { quantity: -l.quantity, reserved: -l.quantity };
    } else if (from === "RESERVED" && target === "RELEASED") {
      inc = { reserved: -l.quantity };
    } else {
      // DEDUCTED -> RELEASED: restock
      inc = { quantity: l.quantity };
    }
    await db
      .collection("inventories")
      .updateOne({ productId: l.productId } as never, { $inc: inc, $set: { updatedAt: now } });
  }
  return true;
}

/** Cancel unpaid orders nobody has submitted a payment reference for, returning their stock. */
export async function expireStaleOrders(db: Db): Promise<void> {
  const cutoff = new Date(Date.now() - UNPAID_ORDER_TTL_MS);
  const stale = await db
    .collection<{ _id: string; stockState?: StockState }>("orders")
    .find({
      paymentStatus: "PENDING",
      stockState: "RESERVED",
      createdAt: { $lt: cutoff },
    } as never)
    .limit(50)
    .toArray();

  for (const order of stale) {
    if (await transitionOrderStock(db, order, "RELEASED")) {
      const now = new Date();
      await db
        .collection("orders")
        .updateOne(
          { _id: order._id } as never,
          { $set: { status: "CANCELLED", paymentStatus: "FAILED", updatedAt: now } }
        );
      await db
        .collection("payments")
        .updateOne({ orderId: order._id } as never, { $set: { status: "FAILED", updatedAt: now } });
    }
  }
}
