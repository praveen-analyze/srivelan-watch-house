"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Copy, Lock, ShieldCheck, X } from "lucide-react";
import { generateQrMatrix, qrMatrixToSvgPath } from "@/lib/qr";
import { buildUpiLinks, formatUpiAmount, sanitizeUpiId, type UpiLinks } from "@/lib/upi";

export interface UpiPaymentModalProps {
  open: boolean;
  onClose: () => void;
  orderNumber: string;
  amount: number;
  merchantUpiId: string;
  merchantName?: string;
  upiLinks?: UpiLinks | null;
  initialUtr?: string;
  submitting: boolean;
  error: string | null;
  onSubmitUtr: (utr: string) => void;
  onNotify?: (message: string) => void;
}

type ModalStep = "pay" | "utr";

function GPayIcon() {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#FFFFFF" />
      <path
        d="M27.3 15.8l-5.6-3.2c-1.4-.8-3.2-.3-4 1.1l-4.6 8c-.8 1.4-.3 3.2 1.1 4l2.1 1.2 4.6-8 6.4 3.7c1.4.8 3.2.3 4-1.1l.4-.7c.8-1.4.3-3.2-1.1-4l-3.3-1z"
        fill="#4285F4"
      />
      <path
        d="M20.9 19l-4.6 8 4.4 2.5c1.4.8 3.2.3 4-1.1l4.6-8c.2-.4.3-.8.4-1.2L20.9 19z"
        fill="#34A853"
      />
      <path
        d="M17.2 26.5l-4.5-2.6c-1.4-.8-1.9-2.6-1.1-4l3.5-6.1c.8-1.4 2.6-1.9 4-1.1l2.8 1.6-4.7 12.2z"
        fill="#FBBC04"
      />
      <path
        d="M21.9 14.3l-2.8-1.6c-1.4-.8-3.2-.3-4 1.1l-2.1 3.6 5.9 3.4 3-6.5z"
        fill="#EA4335"
      />
    </svg>
  );
}

function PhonePeIcon() {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#5F259F" />
      <path
        d="M25.6 15.2h-4.9l-4.8-5.1c-.4-.4-1.1-.5-1.6-.2l-1.5.9c-.4.2-.5.7-.2 1.1l3.6 3.3h-4.1c-.5 0-.9.4-.9.9v1.5c0 .5.4.9.9.9h1.6v5.2c0 3.7 2.2 5.7 5.7 5.7 1.1 0 2.3-.2 3-.6v3.7c0 .5.4.9.9.9h1.9c.5 0 .9-.4.9-.9V18.5h1.5c.5 0 .9-.4.9-.9v-1.5c0-.5-.4-.9-.9-.9zm-3.2 10.6c-.6.3-1.4.5-2.1.5-1.8 0-2.8-1-2.8-3v-4.8h4.9v7.3z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function PaytmIcon() {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#FFFFFF" />
      <text
        x="20"
        y="24"
        textAnchor="middle"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        fontWeight="900"
        fontSize="10.5"
        letterSpacing="-0.4"
      >
        <tspan fill="#002E6E">Pay</tspan>
        <tspan fill="#00BAF2">tm</tspan>
      </text>
    </svg>
  );
}

function OtherUpiIcon() {
  return (
    <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#FFFFFF" />
      <polygon points="15,10 24,20 12,30" fill="#F47920" />
      <polygon points="21,10 30,20 18,30" fill="#0C8040" />
    </svg>
  );
}

export function UpiPaymentModal({
  open,
  onClose,
  orderNumber,
  amount,
  merchantUpiId,
  merchantName = "Sree Velan Watch House",
  upiLinks,
  initialUtr = "",
  submitting,
  error,
  onSubmitUtr,
  onNotify,
}: UpiPaymentModalProps) {
  const [step, setStep] = useState<ModalStep>("pay");
  const [utr, setUtr] = useState(initialUtr);
  const [localError, setLocalError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Lock background scrolling & allow Escape to close
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, submitting]);

  const cleanUpiId = useMemo(() => sanitizeUpiId(merchantUpiId), [merchantUpiId]);

  const resolvedLinks = useMemo<UpiLinks>(() => {
    if (upiLinks) return upiLinks;
    return buildUpiLinks({
      upiId: cleanUpiId,
      merchantName,
      orderNumber,
      amount,
    });
  }, [upiLinks, cleanUpiId, merchantName, orderNumber, amount]);

  const qrSvg = useMemo(() => {
    try {
      const matrix = generateQrMatrix(resolvedLinks.upi);
      return qrMatrixToSvgPath(matrix, 4);
    } catch (err) {
      console.error("Failed to generate UPI QR code:", err);
      return null;
    }
  }, [resolvedLinks.upi]);

  if (!open) return null;

  const formattedAmount = `₹ ${formatUpiAmount(amount)}`;
  const appButtons = [
    { id: "gpay", label: "Google Pay", href: resolvedLinks.gpay, Icon: GPayIcon },
    { id: "phonepe", label: "PhonePe", href: resolvedLinks.phonepe, Icon: PhonePeIcon },
    { id: "paytm", label: "Paytm", href: resolvedLinks.paytm, Icon: PaytmIcon },
    { id: "others", label: "Others", href: resolvedLinks.upi, Icon: OtherUpiIcon },
  ];

  const handleCopyUpiId = async () => {
    try {
      await navigator.clipboard?.writeText(cleanUpiId);
      setCopied(true);
      onNotify?.("UPI ID copied — paste it in your UPI app to pay");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      onNotify?.("Could not copy automatically — select and copy the UPI ID");
    }
  };

  const handleAppClick = (label: string, href: string) => {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "");
    if (!isMobile) {
      onNotify?.(`Scan the QR code with ${label} on your phone to pay.`);
      return;
    }
    window.location.assign(href);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = utr.trim();
    if (!/^\d{12}$/.test(cleaned)) {
      setLocalError("Please enter the 12-digit UPI Reference ID / UTR (e.g. 401422121258).");
      return;
    }
    setLocalError(null);
    onSubmitUtr(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4 m-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upi-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-[390px] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] m-pop border border-slate-200">
        {/* Header — Light Theme popup header matching reference */}
        <div className="bg-[#1466E8] text-white px-5 py-4 flex items-start justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2
              id="upi-modal-title"
              className="text-base font-bold leading-tight truncate"
              style={{ fontFamily: "var(--font-sans)", letterSpacing: 0 }}
            >
              {merchantName}
            </h2>
            <div className="mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-md bg-white/18 text-[11px] font-medium tracking-wide">
              Order ID: #{orderNumber}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close payment window"
            className="p-1.5 -mr-1.5 -mt-0.5 rounded-full text-white/85 hover:text-white hover:bg-white/15 disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === "pay" ? (
          <>
            {/* Scrollable Body */}
            <div className="px-5 py-5 overflow-y-auto flex-1 text-center space-y-4">
              {/* Dynamic UPI QR Code (shown on both desktop & mobile) */}
              <div className="flex flex-col items-center">
                <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-xs inline-block">
                  {qrSvg ? (
                    <svg
                      viewBox={`0 0 ${qrSvg.viewBoxSize} ${qrSvg.viewBoxSize}`}
                      className="w-48 h-48 block"
                      role="img"
                      aria-label={`UPI QR code to pay ${formattedAmount} to ${cleanUpiId}`}
                      shapeRendering="crispEdges"
                    >
                      <rect width={qrSvg.viewBoxSize} height={qrSvg.viewBoxSize} fill="#FFFFFF" />
                      <path d={qrSvg.path} fill="#111827" />
                    </svg>
                  ) : (
                    <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-500 p-4">
                      QR preview unavailable. Use the UPI ID below to pay.
                    </div>
                  )}
                </div>

                <div className="mt-3 w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 flex items-center justify-between gap-2 text-left">
                  <div className="min-w-0">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      Pay directly via UPI ID
                    </span>
                    <span className="block text-[13px] font-bold text-slate-900 select-all truncate">
                      {cleanUpiId}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyUpiId()}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1466E8] hover:bg-[#0F52C2] text-white text-[12px] font-semibold shrink-0 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Direct UPI App Buttons */}
              <div className="space-y-2.5 pt-1">
                <p className="text-[12px] font-medium text-slate-600">
                  Pay with installed app, or use others
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {appButtons.map(({ id, label, href, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleAppClick(label, href)}
                      className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-xl border border-slate-200 bg-white hover:border-[#1466E8] hover:bg-blue-50/40 transition-colors"
                    >
                      <span className="rounded-lg border border-slate-100 shadow-xs overflow-hidden flex items-center justify-center">
                        <Icon />
                      </span>
                      <span className="text-[11px] font-medium text-slate-700 leading-none whitespace-nowrap">
                        {label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Instructions */}
              <p className="text-[11.5px] leading-relaxed text-slate-500 px-1">
                Scan the QR code, tap a UPI app, or <strong>copy the UPI ID above</strong> and pay{" "}
                <strong>{formattedAmount}</strong> directly inside your app (recommended if an app
                shows &ldquo;VPA not available&rdquo;). Then enter your 12-digit UPI Reference ID
                (UTR) on the next screen.
              </p>
            </div>

            {/* Footer Bar */}
            <div className="border-t border-slate-200 bg-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <div className="text-left">
                <span className="block text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Total Payable
                </span>
                <span className="text-lg font-bold text-slate-900 tabular-nums leading-tight">
                  {formattedAmount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setStep("utr")}
                className="px-5 py-2.5 rounded-lg bg-[#1466E8] hover:bg-[#0F52C2] text-white font-semibold shadow-sm"
                style={{ fontSize: "14px" }}
              >
                Proceed to Next
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-hidden">
            <div className="px-5 py-5 overflow-y-auto flex-1 space-y-4">
              <button
                type="button"
                onClick={() => {
                  setLocalError(null);
                  setStep("pay");
                }}
                disabled={submitting}
                className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900 font-medium"
                style={{ fontSize: "13px" }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to QR code
              </button>

              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-between gap-2 text-left">
                <div>
                  <p className="text-[11px] font-medium text-blue-700">Order #{orderNumber}</p>
                  <p className="text-[11.5px] text-slate-600">Paid to {merchantUpiId}</p>
                </div>
                <span className="text-base font-bold text-slate-900 tabular-nums shrink-0">
                  {formattedAmount}
                </span>
              </div>

              <div className="space-y-1.5 text-left">
                <label
                  htmlFor="upi-utr-input"
                  className="block text-sm font-semibold text-slate-800"
                >
                  UPI Transaction ID / Reference No. <span className="text-red-600">*</span>
                </label>
                <input
                  id="upi-utr-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  required
                  autoFocus
                  value={utr}
                  onChange={(e) => {
                    setUtr(e.target.value.replace(/\D/g, "").slice(0, 12));
                    if (localError) setLocalError(null);
                  }}
                  placeholder="Enter 12-digit UTR (e.g. 401422121258)"
                  className="w-full px-3.5 py-2.5 text-sm font-mono tracking-wider rounded-lg border border-slate-300 outline-none focus:border-[#1466E8] focus:ring-2 focus:ring-blue-100 bg-white text-slate-900"
                />
                <p className="text-[11.5px] text-slate-500">
                  Open your UPI app &rarr; Payment history &rarr; copy the 12-digit UTR / UPI
                  Reference Number.
                </p>
              </div>

              <div className="flex items-start gap-2 text-[11.5px] text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3 text-left">
                <ShieldCheck className="w-4 h-4 text-[#1466E8] shrink-0 mt-0.5" />
                <span>
                  We&apos;ll manually verify your payment against our bank statement using this
                  reference number and confirm your order shortly.
                </span>
              </div>

              {(localError || error) && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-2.5 text-left">
                  {localError || error}
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 bg-white px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
              <div className="inline-flex items-center gap-1.5 text-[11px] text-slate-400">
                <Lock className="w-3.5 h-3.5" />
                <span>Verified manually</span>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-lg bg-[#1466E8] hover:bg-[#0F52C2] disabled:opacity-50 text-white font-semibold shadow-sm"
                style={{ fontSize: "14px" }}
              >
                {submitting ? "Submitting..." : "Confirm Payment"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
