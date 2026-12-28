"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Copy, Download, Lock, ShieldCheck, X } from "lucide-react";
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

  // Saves the QR as a picture so it can be picked from the gallery inside any UPI app.
  const handleSaveQr = () => {
    if (!qrSvg) return;
    const scale = 12;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = qrSvg.viewBoxSize * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#111827";
    ctx.fill(new Path2D(qrSvg.path));
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = `UPI-QR-${orderNumber}.png`;
    link.click();
    onNotify?.("QR saved. Open your UPI app and scan it from your gallery.");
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

              {/* Paying from this phone */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSaveQr}
                  disabled={!qrSvg}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg border border-[#1466E8] text-[#1466E8] text-[13px] font-semibold hover:bg-blue-50 disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  Save QR to phone
                </button>
                <p className="text-[11.5px] leading-relaxed text-slate-500 text-left">
                  <strong>Paying on this phone?</strong> Save the QR, open Google Pay, PhonePe or
                  Paytm, tap <strong>Scan QR</strong>, then choose the saved image from your gallery.
                  Pay <strong>{formattedAmount}</strong> and enter the 12-digit UTR on the next screen.
                </p>
              </div>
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
