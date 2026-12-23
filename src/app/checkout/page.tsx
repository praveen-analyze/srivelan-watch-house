"use client";

import { shippingFor } from "@/lib/shipping";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getEffectivePrice } from "@/lib/format";

type RazorpayInfo = { keyId: string; orderId: string; amount: number; currency: string };
type RazorpayCtor = new (options: Record<string, unknown>) => {
  open: () => void;
  on: (event: string, cb: (response: { error?: { description?: string } }) => void) => void;
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: RazorpayCtor }).Razorpay) return resolve(true);
    const existing = document.querySelector<HTMLScriptElement>("script[data-razorpay]");
    if (existing) {
      existing.addEventListener("load", () => resolve(true));
      existing.addEventListener("error", () => resolve(false));
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpay = "true";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, showToast } = useStore();
  const [express, setExpress] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [user, setUser] = useState<{
    email: string;
    fullName: string | null;
    phone: string | null;
  } | null>(null);
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  // Razorpay (online payment) is used whenever the store has set its keys; otherwise manual GPay + UTR.
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const paymentMethod: "GPAY" | "RAZORPAY" = razorpayEnabled ? "RAZORPAY" : "GPAY";
  const [upiId, setUpiId] = useState("");
  const [upiRef] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [couponMessage, setCouponMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    totalAmount: number;
    paymentMethod: string;
    upiDeepLink?: string | null;
    merchantUpiId?: string | null;
    razorpay?: RazorpayInfo | null;
  } | null>(null);
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [paying, setPaying] = useState(false);
  const autoOpenedFor = useRef<string | null>(null);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [confirmUtr, setConfirmUtr] = useState("");
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<
    Array<{ id: string; fullName: string; phone: string; addressLine1: string; addressLine2?: string | null; city: string; state: string; postalCode: string; country?: string }>
  >([]);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [orderCancelled, setOrderCancelled] = useState(false);

  // Signed-in MongoDB shoppers get their details pre-filled so GPay checkout
  // is a single confirm step. Guests can still enter the same details manually.
  useEffect(() => {
    let cancelled = false;
    const isExpress =
      new URLSearchParams(window.location.search).get("express") === "1";
    (async () => {
      const [meRes, addrRes] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/addresses", { cache: "no-store" }),
      ]);
      const me = meRes.ok ? await meRes.json() : null;
      const addrData = addrRes.ok ? await addrRes.json() : null;
      if (cancelled) return;

      setExpress(isExpress);
      const profile = me?.user ?? null;
      const a = addrData?.addresses?.[0] ?? null;
      setUser(profile);
      setSavedAddresses(Array.isArray(addrData?.addresses) ? addrData.addresses : []);

      const nextAddress = {
        fullName: a?.fullName || profile?.fullName || "",
        phone: a?.phone || profile?.phone || "",
        addressLine1: a?.addressLine1 || "",
        addressLine2: a?.addressLine2 || "",
        city: a?.city || "",
        state: a?.state || "",
        postalCode: a?.postalCode || "",
        country: a?.country || "India",
      };
      if (profile?.email) setEmail(profile.email);
      setAddress(nextAddress);

      const ready = Boolean(
        profile?.email &&
          nextAddress.fullName &&
          nextAddress.phone &&
          nextAddress.addressLine1 &&
          nextAddress.city &&
          nextAddress.state &&
          /^\d{6}$/.test(nextAddress.postalCode)
      );
      if (isExpress) setDetailsOpen(!ready);
    })().catch(() => null);

    return () => {
      cancelled = true;
    };
  }, []);

  const shipping = cartSubtotal === 0 ? 0 : shippingFor(cartSubtotal);
  const discount = appliedCoupon?.discountAmount ?? 0;
  const grandTotal = Math.max(0, cartSubtotal - discount + shipping);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    setCouponMessage(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAppliedCoupon(null);
        setCouponMessage(data.error || "Invalid coupon");
      } else {
        setAppliedCoupon({ code: data.code, discountAmount: data.discountAmount });
        setCouponMessage(`Applied ${data.code}: Saved ${formatINR(data.discountAmount)}`);
      }
    } catch {
      setCouponMessage("Unable to validate coupon right now.");
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout/config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!cancelled && d?.razorpay) setRazorpayEnabled(true);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          paymentMethod,
          upiId,
          upiRef: /^\d{12}$/.test(upiRef.trim()) ? upiRef.trim() : undefined,
          couponCode: appliedCoupon?.code,
          shippingAddress: address,
          items: cart.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            colorName: i.colorName ?? null,
            colorHex: i.colorHex ?? null,
          })),
          saveAddress: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Checkout failed. Please review your details.");
        setSubmitting(false);
        return;
      }

      await clearCart();
      setCompletedOrder({
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount,
        paymentMethod: data.razorpay ? "Razorpay" : "Google Pay (GPay / UPI)",
        upiDeepLink: data.upiDeepLink ?? null,
        merchantUpiId: data.merchantUpiId ?? null,
        razorpay: data.razorpay ?? null,
      });
      setPaymentVerified(false);
      showToast(`Order ${data.orderNumber} created. Please complete your payment.`);
      setConfirmUtr(upiRef);
      setPaymentReceived(false);
      setPaymentError(null);
      setSubmitting(false);
    } catch {
      setError("Network error while placing order.");
      setSubmitting(false);
    }
  };

  const openRazorpay = useCallback(
    async (order: { orderNumber: string; razorpay: RazorpayInfo }) => {
      setPaymentError(null);
      const ready = await loadRazorpayScript();
      const Razorpay = (window as unknown as { Razorpay?: RazorpayCtor }).Razorpay;
      if (!ready || !Razorpay) {
        setPaymentError("Could not load the payment window. Check your internet connection and tap Pay now again.");
        return;
      }
      setPaying(true);
      const checkout = new Razorpay({
        key: order.razorpay.keyId,
        amount: order.razorpay.amount,
        currency: order.razorpay.currency,
        order_id: order.razorpay.orderId,
        name: "Sree Velan Watch House",
        description: `Order ${order.orderNumber}`,
        prefill: { name: address.fullName, email, contact: address.phone },
        theme: { color: "#FFCD1F" },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (resp: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
          try {
            const res = await fetch("/api/checkout/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ orderNumber: order.orderNumber, email, ...resp }),
            });
            const data = await res.json();
            if (!res.ok) {
              setPaymentError(data.error || "We could not confirm your payment yet.");
            } else {
              setPaymentVerified(true);
              showToast("Payment successful! Your order is confirmed.");
            }
          } catch {
            setPaymentError(
              "We could not reach the server to confirm your payment. If money was deducted, your order will be confirmed automatically."
            );
          } finally {
            setPaying(false);
          }
        },
      });
      checkout.on("payment.failed", (r) => {
        setPaymentError(r?.error?.description || "The payment failed. You can try again.");
        setPaying(false);
      });
      checkout.open();
    },
    [address.fullName, address.phone, email, showToast]
  );

  // Open the payment window as soon as the order has been created.
  useEffect(() => {
    if (!completedOrder?.razorpay || paymentVerified) return;
    if (autoOpenedFor.current === completedOrder.orderNumber) return;
    autoOpenedFor.current = completedOrder.orderNumber;
    void openRazorpay({ orderNumber: completedOrder.orderNumber, razorpay: completedOrder.razorpay });
  }, [completedOrder, paymentVerified, openRazorpay]);

  const handleCancelOrder = async () => {
    if (!completedOrder) return;
    if (!window.confirm("Cancel this order? Your payment has not been recorded, so nothing will be charged.")) return;
    setCancelling(true);
    setPaymentError(null);
    try {
      const res = await fetch("/api/checkout/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: completedOrder.orderNumber, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.error || "Unable to cancel the order.");
      } else {
        setOrderCancelled(true);
        showToast("Order cancelled successfully.");
      }
    } catch {
      setPaymentError("Network error while cancelling the order.");
    } finally {
      setCancelling(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!completedOrder) return;
    setConfirmingPayment(true);
    setPaymentError(null);
    try {
      const res = await fetch("/api/checkout/confirm-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderNumber: completedOrder.orderNumber,
          email,
          upiRef: confirmUtr || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.error || "Unable to confirm payment.");
      } else {
        setPaymentReceived(true);
        showToast("Payment submitted successfully. We will verify it shortly.");
      }
    } catch {
      setPaymentError("Network error while confirming payment.");
    } finally {
      setConfirmingPayment(false);
    }
  };

  if (completedOrder && orderCancelled) {
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-[#4F4A42] mx-auto" />
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">Order Cancelled</h1>
          <p className="text-sm text-[#4F4A42]">
            Order <strong>{completedOrder.orderNumber}</strong> has been cancelled. No payment was taken.
          </p>
          <Link href="/shop" className="inline-block px-6 py-3 bg-[#17140F] text-white text-xs tracking-[0.18em] uppercase">
            Back to Shop
          </Link>
        </div>
      </div>
    );
  }

  if (completedOrder?.razorpay && paymentVerified) {
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          <CheckCircle2 className="w-14 h-14 text-emerald-700 mx-auto" />
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">Payment Successful</h1>
          <p className="text-sm text-[#4F4A42]">
            Thank you! Your order <strong>{completedOrder.orderNumber}</strong> for{" "}
            <strong>{formatINR(completedOrder.totalAmount)}</strong> is confirmed. We will pack it and send updates to{" "}
            <strong>{email}</strong>.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/account" className="px-6 py-3 bg-[#FFCD1F] hover:bg-[#F5B800] text-[#17140F] text-sm font-bold">
              View my orders
            </Link>
            <Link href="/shop" className="px-6 py-3 border-2 border-[#17140F] text-[#17140F] text-sm font-bold">
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (completedOrder?.razorpay) {
    const rz = completedOrder.razorpay;
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          <CreditCard className="w-12 h-12 text-[#17140F] mx-auto" />
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">Complete Your Payment</h1>
          <p className="text-sm text-[#4F4A42]">
            Order <strong>{completedOrder.orderNumber}</strong> for <strong>{formatINR(completedOrder.totalAmount)}</strong> is
            reserved for 30 minutes. Pay securely with UPI, GPay, PhonePe or card.
          </p>
          {paymentError && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">{paymentError}</p>
          )}
          <button
            type="button"
            disabled={paying || cancelling}
            onClick={() => void openRazorpay({ orderNumber: completedOrder.orderNumber, razorpay: rz })}
            className="w-full py-3.5 bg-[#FFCD1F] hover:bg-[#F5B800] disabled:opacity-50 text-[#17140F] text-base font-bold"
          >
            {paying ? "Waiting for payment..." : `Pay ${formatINR(completedOrder.totalAmount)} now`}
          </button>
          <button
            type="button"
            onClick={() => void handleCancelOrder()}
            disabled={cancelling || paying}
            className="w-full py-3 border border-[#17140F] text-[#17140F] bg-white text-sm font-semibold disabled:opacity-50"
          >
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </button>
        </div>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          {paymentReceived ? (
            <>
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#D9361A]">
                Payment Submitted
              </p>
              <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
                Payment Under Verification
              </h1>
              <p className="text-sm text-[#4F4A42]">
                Your order <strong>{completedOrder.orderNumber}</strong> for{" "}
                <strong>{formatINR(completedOrder.totalAmount)}</strong> has been submitted. We are matching your UTR with our bank
                statement and will confirm your order by email shortly. Thank you for your purchase.
              </p>
              <div className="p-4 bg-white border border-[#E7E1D5] space-y-1.5 text-xs text-[#4F4A42]">
                <p className="font-semibold text-[#17140F]">What happens next?</p>
                <p>Once verified, a confirmation and GST invoice will be sent to {email || "your email"}.</p>
                <p>Your watch is packed and dispatched within 1–2 business days of verification.</p>
              </div>
            </>
          ) : (
            <>
              <Smartphone className="w-12 h-12 text-[#D9361A] mx-auto" />
              <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#D9361A]">
                Order Created · Payment Pending
              </p>
              <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
                Complete Your GPay Payment
              </h1>
              <p className="text-sm text-[#4F4A42]">
                Order <strong>{completedOrder.orderNumber}</strong> for{" "}
                <strong>{formatINR(completedOrder.totalAmount)}</strong> is reserved for 30 minutes. Pay in Google Pay,
                then enter the UTR below. Unpaid orders are cancelled automatically.
              </p>

              <div className="p-4 bg-white border border-[#E7E1D5] space-y-3 text-xs text-left">
                <p className="font-semibold text-[#17140F]">Pay manually in Google Pay / any UPI app</p>
                <ol className="list-decimal pl-4 space-y-1 text-[#4F4A42]">
                  <li>Open Google Pay and tap <strong>Pay UPI ID or number</strong>.</li>
                  <li>Enter the UPI ID below and verify the name.</li>
                  <li>Pay exactly <strong>{formatINR(completedOrder.totalAmount)}</strong>, with order number <strong>{completedOrder.orderNumber}</strong> as the note.</li>
                  <li>Copy the 12-digit UTR / transaction ID and enter it below.</li>
                </ol>
                <div className="flex items-center justify-between gap-2 p-3 bg-[#F6F3EC] border border-[#E7E1D5]">
                  <strong className="text-sm break-all">{completedOrder.merchantUpiId ?? "paytm.s1w0u58@pty"}</strong>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard?.writeText(completedOrder.merchantUpiId ?? "paytm.s1w0u58@pty");
                      showToast("UPI ID copied");
                    }}
                    className="px-3 py-1.5 bg-[#17140F] text-white uppercase tracking-wider text-[10px] shrink-0"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); void handleConfirmPayment(); }} className="p-4 bg-white border border-[#E7E1D5] space-y-3 text-left">
                <label className="block text-xs font-semibold text-[#17140F]">
                  GPay UTR / Reference (12 digits, required)
                  <input
                    type="text"
                    value={confirmUtr}
                    onChange={(e) => setConfirmUtr(e.target.value.replace(/\D/g, "").slice(0, 12))}
                    placeholder="12-digit UPI reference from GPay"
                    inputMode="numeric"
                    required
                    className="mt-2 w-full px-3 py-2 text-xs border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                </label>
                <button
                  type="submit"
                  disabled={confirmingPayment}
                  className="w-full py-3.5 bg-[#FFCD1F] hover:bg-[#F5B800] text-[#17140F] text-[11px] font-semibold tracking-[0.18em] uppercase disabled:opacity-50"
                >
                  {confirmingPayment ? "Confirming..." : "Submit Payment Reference"}
                </button>
                {paymentError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-2">
                    {paymentError}
                  </p>
                )}
              </form>
              <button
                type="button"
                onClick={() => void handleCancelOrder()}
                disabled={cancelling || confirmingPayment}
                className="w-full py-3 border border-[#17140F] text-[#17140F] bg-white text-[11px] font-semibold tracking-[0.18em] uppercase disabled:opacity-50"
              >
                {cancelling ? "Cancelling..." : "Cancel Order"}
              </button>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link
              href="/shop"
              className="px-6 py-3 bg-[#17140F] text-white text-xs tracking-[0.18em] uppercase"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="atelier-container">
        <div className="pb-6 border-b border-[#E7E1D5] mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#17140F]">
              {express ? "GPay Quick Checkout" : "Complete Your Order"}
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4F4A42]">
            <Lock className="w-4 h-4 text-[#635D54]" />
            256-Bit SSL
          </span>
        </div>

        {cart.length === 0 ? (
          <div className="p-12 border border-[#E7E1D5] bg-[#F6F3EC] text-center">
            <p className="font-editorial text-2xl">Your bag is empty.</p>
            <Link
              href="/shop"
              className="inline-block mt-4 px-6 py-3 bg-[#17140F] text-white text-xs uppercase tracking-widest"
            >
              Explore Watches
            </Link>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 space-y-8">
              {/* Contact & Shipping */}
              <div className="p-6 border border-[#E7E1D5] space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-editorial text-2xl font-medium">
                    {express ? "Delivery Details" : "1. Delivery Details"}
                  </h2>
                  {express && !detailsOpen && (
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[#635D54]">
                      GPay Express
                    </span>
                  )}
                </div>

                {savedAddresses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-[#17140F]">Deliver to a saved address</p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {savedAddresses.map((a) => {
                        const active =
                          address.addressLine1 === a.addressLine1 &&
                          address.postalCode === a.postalCode &&
                          address.fullName === a.fullName;
                        return (
                          <button
                            key={a.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => {
                              setAddress({
                                fullName: a.fullName,
                                phone: a.phone,
                                addressLine1: a.addressLine1,
                                addressLine2: a.addressLine2 || "",
                                city: a.city,
                                state: a.state,
                                postalCode: a.postalCode,
                                country: a.country || "India",
                              });
                              showToast("Address selected");
                            }}
                            className={`rounded-2xl border-2 p-3 text-left text-xs leading-relaxed transition-colors ${
                              active ? "border-[#17140F] bg-[#FFF6D6]" : "border-[#E7E1D5] bg-white hover:border-[#17140F]"
                            }`}
                          >
                            <span className="block text-sm font-semibold text-[#17140F]">{a.fullName}</span>
                            <span className="block text-[#4F4A42]">
                              {a.addressLine1}{a.addressLine2 ? `, ${a.addressLine2}` : ""}, {a.city}, {a.state} {a.postalCode}
                            </span>
                            <span className="block text-[#7D776D]">{a.phone}</span>
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-xs text-[#5E584F]">Or enter a different address below.</p>
                  </div>
                )}

                {express && !detailsOpen && (
                  <div className="bg-[#F6F3EC] border border-[#E7E1D5] p-4 text-xs space-y-1">
                    <p className="font-semibold text-[#17140F]">
                      Delivering to {address.fullName}
                    </p>
                    <p className="text-[#5E584F]">
                      {address.addressLine1}
                      {address.addressLine2 ? `, ${address.addressLine2}` : ""},{" "}
                      {address.city}, {address.state} {address.postalCode}
                    </p>
                    <p className="text-[#5E584F]">
                      {address.phone} · {email}
                    </p>
                    <button
                      type="button"
                      onClick={() => setDetailsOpen(true)}
                      className="mt-2 font-semibold uppercase tracking-wider text-[#635D54]"
                    >
                      Edit delivery details
                    </button>
                  </div>
                )}

                {express && !user && detailsOpen && (
                  <p className="text-xs text-[#5E584F]">
                    <Link
                      href="/login?next=%2Fcheckout%3Fexpress%3D1"
                      className="font-semibold text-[#635D54] underline"
                    >
                      Sign in
                    </Link>{" "}
                    to prefill your details for one-tap GPay checkout.
                  </p>
                )}

                {detailsOpen && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    type="email"
                    required
                    placeholder="Email for Order Confirmation *"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Full Name *"
                    value={address.fullName}
                    onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="tel"
                    required
                    placeholder="Mobile Number *"
                    value={address.phone}
                    onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Address Line 1 (House / Street) *"
                    value={address.addressLine1}
                    onChange={(e) =>
                      setAddress({ ...address, addressLine1: e.target.value })
                    }
                    className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    placeholder="Landmark / Apartment (Optional)"
                    value={address.addressLine2}
                    onChange={(e) =>
                      setAddress({ ...address, addressLine2: e.target.value })
                    }
                    className="sm:col-span-2 px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="City *"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="State *"
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="6-Digit PIN Code *"
                    value={address.postalCode}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                  <input
                    type="text"
                    readOnly
                    value={address.country}
                    className="px-3.5 py-2.5 text-sm border border-[#E7E1D5] bg-[#F6F3EC]"
                  />
                </div>
                )}
              </div>

              {/* Payment Method */}
              <div className="p-6 border border-[#E7E1D5] space-y-4">
                <h2 className="font-editorial text-2xl font-medium">
                  {express ? "GPay Payment" : "2. Payment Method"}
                </h2>

                {razorpayEnabled && (
                  <div className="p-4 border-2 border-[#17140F] bg-[#FFF6D6] flex items-start gap-3">
                    <CreditCard className="w-5 h-5 text-[#17140F] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#17140F]">Pay online (UPI, GPay, PhonePe, cards)</p>
                      <p className="text-xs text-[#5E584F] mt-0.5">
                        A secure Razorpay window opens after you confirm. Your order is confirmed automatically as soon as the payment goes through.
                      </p>
                    </div>
                  </div>
                )}

                {!razorpayEnabled && (
                <div className="p-4 border border-[#17140F] bg-[#F6F3EC] flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-[#D9361A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#17140F] flex items-center gap-1.5">
                      Google Pay
                      <span className="px-1.5 py-0.5 bg-[#17140F] text-[#D9361A] text-[9px] uppercase tracking-wider">
                        GPay
                      </span>
                    </p>
                    <p className="text-xs text-[#5E584F] mt-0.5">
                      Instant GPay UPI app &amp; QR checkout — our only payment option
                    </p>
                  </div>
                </div>
                )}

                {paymentMethod === "GPAY" && (
                  <div className="p-4 bg-[#F6F3EC] border border-[#D9361A]/40 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#17140F]">
                          Pay via Google Pay (UPI) to Sree Velan Watch House
                        </p>
                        <p className="text-[#5E584F] mt-0.5">
                          Merchant UPI ID: <strong>paytm.s1w0u58@pty</strong>
                        </p>
                      </div>
                      <p className="text-[#5E584F] max-w-[220px]">
                        Confirm your order, then pay the UPI ID shown on the next
                        screen and enter the UTR.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-3 pt-1">
                      <input
                        type="text"
                        placeholder="Your UPI ID (optional, e.g. name@okaxis)"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="px-3 py-2 bg-white border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-5">
              <div className="p-6 border border-[#E7E1D5] bg-[#F6F3EC] space-y-5 sticky top-24">
                <h2 className="font-editorial text-2xl font-medium">
                  Order Summary
                </h2>

                <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.productId}-${item.colorName ?? "default"}`}
                      className="flex items-center justify-between gap-3 text-xs pb-3 border-b border-[#E7E1D5]"
                    >
                      <div>
                        <p className="font-medium text-[#17140F]">
                          {item.name}
                          {item.colorName ? ` (${item.colorName})` : ""}
                        </p>
                        <p className="text-[#5E584F]">Qty: {item.quantity}</p>
                      </div>
                      <span className="font-semibold">
                        {formatINR(
                          getEffectivePrice(item.price, item.discountPrice) * item.quantity
                        )}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Coupon */}
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-3.5 h-3.5 text-[#7D776D] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Have a promo code? Enter it here"
                        className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-[#E7E1D5] outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-[#17140F] text-white text-[11px] uppercase tracking-wider"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMessage && (
                    <p className="text-xs text-[#635D54]">{couponMessage}</p>
                  )}
                </div>

                <div className="space-y-2 text-sm border-t border-[#E7E1D5] pt-4">
                  <div className="flex justify-between">
                    <span className="text-[#5E584F]">Subtotal</span>
                    <span>{formatINR(cartSubtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Coupon ({appliedCoupon?.code})</span>
                      <span>-{formatINR(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#5E584F]">Insured Shipping</span>
                    <span>{shipping === 0 ? "Complimentary" : formatINR(shipping)}</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E7E1D5] text-lg font-semibold">
                    <span>Total Payable</span>
                    <span>{formatINR(grandTotal)}</span>
                  </div>
                </div>

                {error && (
                  <p className="p-3 bg-red-50 border border-red-200 text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-4 text-base bg-[#FFCD1F] hover:bg-[#F5B800] disabled:opacity-50 text-[#17140F] text-xs font-semibold tracking-[0.2em] uppercase"
                >
                  {submitting
                    ? "Processing Order..."
                    : razorpayEnabled
                    ? `Pay ${formatINR(grandTotal)} securely`
                    : express
                    ? `Pay ${formatINR(grandTotal)} with GPay`
                    : `Confirm GPay Order (${formatINR(grandTotal)})`}
                </button>

                <p className="text-[11px] text-[#5E584F] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#D9361A] shrink-0" />
                  Official warranty &amp; server-verified order integrity guaranteed.
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
