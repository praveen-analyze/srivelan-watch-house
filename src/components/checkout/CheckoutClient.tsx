"use client";

import { shippingFor } from "@/lib/shipping";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Lock, QrCode, ShieldCheck, Smartphone, Tag } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";
import { formatINR, getEffectivePrice } from "@/lib/format";
import { UpiPaymentModal } from "@/components/checkout/UpiPaymentModal";
import {
  DEFAULT_MERCHANT_NAME,
  DEFAULT_MERCHANT_UPI_ID,
  type UpiLinks,
} from "@/lib/upi";

export interface CheckoutUser {
  email: string;
  fullName: string | null;
  phone: string | null;
}

export function CheckoutClient({
  initialUser,
  initialExpress = false,
}: {
  initialUser: CheckoutUser;
  initialExpress?: boolean;
}) {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, showToast } = useStore();
  const [express] = useState(initialExpress);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [email, setEmail] = useState(initialUser.email);
  const [address, setAddress] = useState({
    fullName: initialUser.fullName || "",
    phone: initialUser.phone || "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });
  const [merchantUpiId, setMerchantUpiId] = useState(DEFAULT_MERCHANT_UPI_ID);
  const [merchantName, setMerchantName] = useState(DEFAULT_MERCHANT_NAME);
  const [upiId, setUpiId] = useState("");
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
    upiLinks?: UpiLinks | null;
    merchantUpiId: string;
    merchantName: string;
  } | null>(null);
  const [upiModalOpen, setUpiModalOpen] = useState(false);
  const [paymentReceived, setPaymentReceived] = useState(false);
  const [orderEmailSent, setOrderEmailSent] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [savedAddresses, setSavedAddresses] = useState<
    Array<{
      id: string;
      fullName: string;
      phone: string;
      addressLine1: string;
      addressLine2?: string | null;
      city: string;
      state: string;
      postalCode: string;
      country?: string;
    }>
  >([]);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [orderCancelled, setOrderCancelled] = useState(false);

  const loginRedirectUrl = `/login?next=${encodeURIComponent(
    express ? "/checkout?express=1" : "/checkout"
  )}`;

  // Pre-fill the signed-in shopper's saved address for quick UPI checkout.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const addrRes = await fetch("/api/addresses", { cache: "no-store" });
      if (addrRes.status === 401) {
        if (!cancelled) router.replace(loginRedirectUrl);
        return;
      }
      const addrData = addrRes.ok ? await addrRes.json() : null;
      if (cancelled) return;

      const a = addrData?.addresses?.[0] ?? null;
      setSavedAddresses(Array.isArray(addrData?.addresses) ? addrData.addresses : []);

      const nextAddress = {
        fullName: a?.fullName || initialUser.fullName || "",
        phone: a?.phone || initialUser.phone || "",
        addressLine1: a?.addressLine1 || "",
        addressLine2: a?.addressLine2 || "",
        city: a?.city || "",
        state: a?.state || "",
        postalCode: a?.postalCode || "",
        country: a?.country || "India",
      };
      setAddress(nextAddress);

      const ready = Boolean(
        initialUser.email &&
          nextAddress.fullName &&
          nextAddress.phone &&
          nextAddress.addressLine1 &&
          nextAddress.city &&
          nextAddress.state &&
          /^\d{6}$/.test(nextAddress.postalCode)
      );
      if (express) setDetailsOpen(!ready);
    })().catch(() => null);

    return () => {
      cancelled = true;
    };
  }, [express, initialUser.email, initialUser.fullName, initialUser.phone, loginRedirectUrl, router]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/checkout/config", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        if (d.merchantUpiId) setMerchantUpiId(d.merchantUpiId);
        if (d.merchantName) setMerchantName(d.merchantName);
      })
      .catch(() => null);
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
          paymentMethod: "UPI",
          upiId,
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
      if (res.status === 401 || data.code === "AUTH_REQUIRED") {
        showToast("Please sign in to continue checkout");
        router.push(loginRedirectUrl);
        setSubmitting(false);
        return;
      }
      if (!res.ok) {
        setError(data.error || "Checkout failed. Please review your details.");
        setSubmitting(false);
        return;
      }

      await clearCart();
      setCompletedOrder({
        orderNumber: data.orderNumber,
        totalAmount: data.totalAmount,
        paymentMethod: "UPI QR & Apps",
        upiLinks: data.upiLinks ?? null,
        merchantUpiId: data.merchantUpiId ?? merchantUpiId,
        merchantName: data.merchantName ?? merchantName,
      });
      setPaymentReceived(false);
      setOrderEmailSent(Boolean(data.emailSent));
      setPaymentError(null);
      setUpiModalOpen(true);
      showToast(
        data.emailSent
          ? `Order ${data.orderNumber} placed — details sent to your email`
          : `Order ${data.orderNumber} created`
      );
      setSubmitting(false);
    } catch {
      setError("Network error while placing order.");
      setSubmitting(false);
    }
  };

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
        setUpiModalOpen(false);
        setOrderCancelled(true);
        showToast("Order cancelled");
      }
    } catch {
      setPaymentError("Network error while cancelling the order.");
    } finally {
      setCancelling(false);
    }
  };

  const handleConfirmPayment = async (utrValue: string) => {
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
          upiRef: utrValue,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPaymentError(data.error || "Unable to confirm payment.");
      } else {
        setUpiModalOpen(false);
        setOrderEmailSent(Boolean(data.emailSent));
        setPaymentReceived(true);
        showToast(
          data.emailSent
            ? "Order placed successfully! Check your Gmail"
            : "Order placed successfully"
        );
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

  if (completedOrder && paymentReceived) {
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
          <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#1466E8]">
            Order Placed Successfully
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
            Thank You! Your Order Is Placed
          </h1>
          <p className="text-sm text-[#4F4A42]">
            Your order <strong>{completedOrder.orderNumber}</strong> for{" "}
            <strong>{formatINR(completedOrder.totalAmount)}</strong> has been placed successfully. We are matching your UPI Reference ID
            with our bank statement and will confirm your order by email shortly.
          </p>
          <div className="p-4 bg-white border border-[#E7E1D5] space-y-1.5 text-xs text-[#4F4A42]">
            <p className="font-semibold text-[#17140F]">What happens next?</p>
            <p>
              {orderEmailSent
                ? `We sent an order placed notification to ${email || "your Gmail"}.`
                : `Once verified, a confirmation email will be sent to ${email || "your Gmail"}.`}
            </p>
            <p>Your watch is packed and dispatched within 1–2 business days of verification.</p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-4">
            <Link href="/account" className="px-6 py-3 bg-[#FFCD1F] hover:bg-[#F5B800] text-[#17140F] text-sm font-bold">
              View my orders
            </Link>
            <Link href="/shop" className="px-6 py-3 bg-[#17140F] text-white text-xs tracking-[0.18em] uppercase">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (completedOrder) {
    return (
      <div className="bg-white min-h-screen py-16">
        <div className="max-w-xl mx-auto px-4 border border-[#E7E1D5] bg-[#F6F3EC] p-10 text-center space-y-5">
          <QrCode className="w-12 h-12 text-[#1466E8] mx-auto" />
          <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-[#1466E8]">
            Order Created · Payment Pending
          </p>
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
            Complete Your UPI Payment
          </h1>
          <p className="text-sm text-[#4F4A42]">
            Order <strong>{completedOrder.orderNumber}</strong> for{" "}
            <strong>{formatINR(completedOrder.totalAmount)}</strong> is reserved for 30 minutes.
            Scan the QR code with Google Pay, PhonePe, Paytm, or any UPI app, then enter your
            12-digit UPI Reference ID.
          </p>
          {orderEmailSent && (
            <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
              We sent your order details to <strong>{email}</strong>.
            </p>
          )}

          {paymentError && !upiModalOpen && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
              {paymentError}
            </p>
          )}

          <button
            type="button"
            disabled={cancelling || confirmingPayment}
            onClick={() => {
              setPaymentError(null);
              setUpiModalOpen(true);
            }}
            className="w-full py-3.5 bg-[#1466E8] hover:bg-[#0F52C2] disabled:opacity-50 text-white text-sm font-semibold rounded-lg"
          >
            Open UPI QR ({formatINR(completedOrder.totalAmount)})
          </button>

          <button
            type="button"
            onClick={() => void handleCancelOrder()}
            disabled={cancelling || confirmingPayment}
            className="w-full py-3 border border-[#17140F] text-[#17140F] bg-white text-sm font-semibold disabled:opacity-50"
          >
            {cancelling ? "Cancelling..." : "Cancel Order"}
          </button>
        </div>

        <UpiPaymentModal
          key={completedOrder.orderNumber}
          open={upiModalOpen}
          onClose={() => setUpiModalOpen(false)}
          orderNumber={completedOrder.orderNumber}
          amount={completedOrder.totalAmount}
          merchantUpiId={completedOrder.merchantUpiId}
          merchantName={completedOrder.merchantName}
          upiLinks={completedOrder.upiLinks}
          submitting={confirmingPayment}
          error={paymentError}
          onSubmitUtr={(utr) => void handleConfirmPayment(utr)}
          onNotify={showToast}
        />
      </div>
    );
  }

  return (
    <div className="bg-white min-h-screen py-10 sm:py-14">
      <div className="atelier-container">
        <div className="pb-6 border-b border-[#E7E1D5] mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-editorial text-3xl sm:text-5xl font-medium text-[#17140F]">
              {express ? "UPI Quick Checkout" : "Complete Your Order"}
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
                      UPI Express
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
                  {express ? "UPI QR Payment" : "2. Payment Method"}
                </h2>

                <div className="p-4 border-2 border-[#1466E8] bg-blue-50/50 rounded-xl flex items-start gap-3">
                  <Smartphone className="w-5 h-5 text-[#1466E8] shrink-0 mt-0.5" />
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-[#17140F]">
                        UPI QR Payment
                      </p>
                      <span className="px-2 py-0.5 rounded-full bg-[#1466E8] text-white text-[10px] font-semibold">
                        Zero Fees
                      </span>
                    </div>
                    <p className="text-xs text-[#4F4A42]">
                      A popup with a UPI QR code opens after you confirm your order. Scan it, or save it and{" "}
                      upload it in <strong>Google Pay, PhonePe, Paytm, or any UPI app</strong>.
                      Then enter the 12-digit UPI Reference ID (UTR) after paying.
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      {["Google Pay", "PhonePe", "Paytm", "BHIM / Others"].map((name) => (
                        <span
                          key={name}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] font-medium text-slate-700"
                        >
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#F6F3EC] border border-[#E7E1D5] space-y-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#17140F]">
                        Pay directly to {merchantName}
                      </p>
                      <p className="text-[#5E584F] mt-0.5">
                        Merchant UPI ID: <strong>{merchantUpiId}</strong>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#1466E8]">
                      <QrCode className="w-3.5 h-3.5" />
                      QR code on next step
                    </span>
                  </div>

                  <input
                    type="text"
                    placeholder="Your UPI ID (optional, e.g. name@okaxis)"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#E7E1D5] outline-none focus:border-[#17140F]"
                  />
                </div>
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
                    <span className="text-[#5E584F]">Shipping</span>
                    <span>{shipping === 0 ? "—" : formatINR(shipping)}</span>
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
                  className="w-full py-4 text-base bg-[#FFCD1F] hover:bg-[#F5B800] disabled:opacity-50 text-[#17140F] font-semibold tracking-[0.12em] uppercase"
                >
                  {submitting
                    ? "Creating Order..."
                    : `Pay ${formatINR(grandTotal)} with UPI`}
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
