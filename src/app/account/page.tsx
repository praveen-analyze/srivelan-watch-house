import { dedupeAddresses } from "@/lib/addresses";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/lib/auth";
import { getDb, isDatabaseConfigured } from "@/lib/db";
import { formatINR } from "@/lib/format";
import { SignOutButton } from "@/components/account/SignOutButton";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    redirect("/login");
  }

  let orders: any[] = [];
  let addresses: any[] = [];
  if (isDatabaseConfigured()) {
    try {
      const db: any = await getDb();
      [orders, addresses] = await Promise.all([
        db.collection("orders").find({ userId: profile.id }).sort({ createdAt: -1 }).toArray(),
        db.collection("addresses").find({ userId: profile.id }).sort({ isDefault: -1, createdAt: -1 }).toArray(),
      ]);
      // attach items
      const orderIds = orders.map((o: any) => o._id);
      const items = orderIds.length ? await db.collection("order_items").find({ orderId: { $in: orderIds } }).toArray() : [];
      const byOrder = new Map<string, any[]>();
      for (const it of items as any[]) { const arr = byOrder.get(it.orderId) ?? []; arr.push(it); byOrder.set(it.orderId, arr); }
      orders = orders.map((o: any) => ({ ...o, id: o._id, items: (byOrder.get(o._id) ?? []).map((i: any) => ({ ...i, id: i._id })) }));
      addresses = dedupeAddresses(addresses).map((a: any) => ({ ...a, id: a._id }));
    } catch (e) {
      console.error("Account page DB error:", e);
    }
  }

  return (
    <div className="bg-white min-h-screen">
      <div className="bg-[#F5F2EB] border-b border-[#E5DFD3] py-10 sm:py-14">
        <div className="atelier-container flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-editorial text-3xl sm:text-5xl text-[#17140F]">Welcome, {profile.fullName || profile.email}</h1>
            <p className="text-sm sm:text-base text-[#524C43] mt-2">Track your orders, manage saved addresses, and reach support.</p>
          </div>
          <div className="flex items-center gap-3">
            {profile.role === "ADMIN" && (
              <Link
                href="/admin"
                className="px-5 py-2.5 rounded-full bg-[#17140F] text-white text-sm font-semibold hover:bg-[#2E2924] transition-colors"
              >
                Admin console
              </Link>
            )}
            <SignOutButton />
          </div>
        </div>
      </div>

      <div className="atelier-container py-10 sm:py-12">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#221E19] uppercase tracking-wider">Order History</h2>
            </div>
            {orders.length === 0 ? (
              <div className="border border-[#E7E1D5] p-8 text-center bg-[#F6F3EC]">
                <p className="text-sm text-gray-500 mb-4">No orders yet.</p>
                <Link href="/shop" className="text-xs font-semibold tracking-widest uppercase text-[#221E19] border-b border-[#221E19] pb-0.5 hover:text-[#635D54] hover:border-[#635D54]">Start Shopping</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order: any) => (
                  <div key={order.id} className="border border-[#E7E1D5] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-[#221E19]">{order.orderNumber}</p>
                      <p className="text-xs text-gray-500 mt-1">{new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} · {order.items.length} item(s)</p>
                      <p className="text-xs text-gray-400 mt-1">{order.status} · {order.paymentStatus}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="font-serif text-lg text-[#221E19]">{formatINR(order.totalAmount ?? order.total ?? 0)}</p>
                      <p className="text-[11px] text-gray-400 uppercase tracking-wider">{order.paymentMethod}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="text-sm font-semibold text-[#221E19] uppercase tracking-wider">Saved Addresses</h2>
            {addresses.length === 0 ? (
              <div className="border border-[#E7E1D5] p-6 bg-[#F6F3EC] text-sm text-gray-500">
                No saved addresses yet. Add one during checkout.
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((a: any) => (
                  <div key={a.id} className="border border-[#E7E1D5] p-4 text-sm text-gray-600 space-y-1">
                    <p className="font-medium text-[#221E19]">
                      {a.fullName} {a.isDefault && <span className="ml-2 text-[10px] text-[#635D54] uppercase tracking-wider">Default</span>}
                    </p>
                    <p>{a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ""}</p>
                    <p>{a.city}, {a.state} {a.postalCode}</p>
                    <p className="text-xs text-gray-400">{a.phone}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="border border-[#E7E1D5] p-5 bg-[#F6F3EC]">
              <p className="text-xs font-semibold text-[#221E19] uppercase tracking-wider mb-2">Need help?</p>
              <p className="text-xs text-gray-500 mb-3">Contact us for help with your orders.</p>
              <Link href="/contact" className="text-xs text-[#635D54] hover:underline">Contact support</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}



