"use client";

import { useState } from "react";
import { PackageSearch } from "lucide-react";
import { formatINR } from "@/lib/format";

interface TrackedOrder {
  orderNumber: string;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  totalAmount: number;
  trackingNumber: string | null;
  trackingCourier: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    totalPrice: number;
  }>;
}

export default function OrderTrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setOrder(null);

    try {
      const res = await fetch(
        `/api/orders?orderNumber=${encodeURIComponent(orderNumber)}&email=${encodeURIComponent(email)}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "No matching order found.");
      } else {
        setOrder(data.order);
      }
    } catch {
      setError("Unable to look up order status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-14">
      <div className="max-w-2xl mx-auto px-4 space-y-8">
        <div className="text-center space-y-2">
          <PackageSearch className="w-8 h-8 text-[#E0A526] mx-auto" />
          <h1 className="font-editorial text-4xl font-medium">
            Track Your Order
          </h1>
          <p className="text-sm text-[#666666]">
            Enter your order number and email address to see your order status.
          </p>
        </div>

        <form
          onSubmit={handleLookup}
          className="p-6 border border-[#E6E6E6] bg-[#F7F7F7] space-y-4"
        >
          <input
            type="text"
            required
            placeholder="Order Number (e.g., SVW-261217-123456)"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-white border border-[#E6E6E6] outline-none"
          />
          <input
            type="email"
            required
            placeholder="Order Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 text-sm bg-white border border-[#E6E6E6] outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
          >
            {loading ? "Checking Status..." : "Track Order"}
          </button>
        </form>

        {error && (
          <p className="p-4 bg-red-50 border border-red-200 text-xs text-red-700 text-center">
            {error}
          </p>
        )}

        {order && (
          <div className="p-6 border border-[#E6E6E6] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#E6E6E6]">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-[#E0A526] font-semibold">
                  Order {order.orderNumber}
                </p>
                <p className="text-xs text-[#666666] mt-0.5">
                  Placed {new Date(order.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <span className="px-3 py-1 bg-[#111111] text-[#E0A526] text-[11px] uppercase tracking-wider">
                {order.status}
              </span>
            </div>

            {order.trackingNumber && (
              <div className="p-3 bg-[#F7F7F7] text-xs">
                Courier: <strong>{order.trackingCourier || "BlueDart Insured"}</strong> • AWB:{" "}
                <strong>{order.trackingNumber}</strong>
              </div>
            )}

            <div className="space-y-2 text-sm">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between">
                  <span>
                    {item.productName} × {item.quantity}
                  </span>
                  <span className="font-medium">{formatINR(item.totalPrice)}</span>
                </div>
              ))}
              <div className="flex justify-between pt-3 border-t border-[#E6E6E6] font-semibold">
                <span>Total ({order.paymentMethod} • {order.paymentStatus})</span>
                <span>{formatINR(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
