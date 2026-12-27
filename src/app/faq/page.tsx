import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { SHIPPING_FEE } from "@/lib/shipping";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on prices, shipping, UPI payments and returns.",
};

const FAQS = [
  {
    q: "Is shipping free?",
    a: `No — watch prices do not include shipping. A flat ₹${SHIPPING_FEE} shipping charge applies to orders across India, shown clearly at checkout before you pay.`,
  },
  {
    q: "How much are the shipping charges and how is my order delivered?",
    a: `Shipping is a flat ₹${SHIPPING_FEE} per order anywhere in India (Price + Shipping). Once your UPI payment is verified, we pack your watch in Panruti and dispatch it within 1–2 business days.`,
  },
  {
    q: "What is the price range of your watches?",
    a: "We offer trendy sports watches, analog, digital, and kids watches priced honestly from ₹50 to ₹500 (+ shipping).",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept UPI QR and supported apps including Google Pay, PhonePe, Paytm, and other UPI apps. After placing your order, scan the QR code or tap your installed app to pay, then enter the 12-digit UPI Reference ID (UTR). We confirm your order once we verify the payment.",
  },
  {
    q: "When will I receive my order confirmation email?",
    a: "As soon as we match your UPI Reference ID and mark your payment as received, we send an Order Confirmed message straight to your email with your order summary.",
  },
  {
    q: "What if I do not receive my watch or it has a problem?",
    a: "Contact us with your order number and we will help you with a replacement or refund under our returns policy.",
  },
];

export default function FaqPage() {
  return (
    <div className="bg-[#FAF9F6] min-h-screen">
      <div className="bg-[#F2EFE8] border-b border-[#E4DED2] py-10 sm:py-14">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <h1 className="font-editorial text-[clamp(2rem,5vw,3.25rem)] text-[#11100E]">
            Frequently asked questions
          </h1>
          <p className="text-base text-[#514B42] mt-2">
            Straight answers on pricing, shipping charges, UPI payments and returns.
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14 space-y-3">
        {FAQS.map((f, idx) => (
          <details
            key={f.q}
            open={idx === 0}
            className="group rounded-[18px] bg-white border border-[#E4DED2] open:border-[#11100E] transition-colors"
          >
            <summary className="list-none cursor-pointer flex items-center justify-between gap-4 px-5 sm:px-6 py-4 sm:py-5 min-h-[60px] text-left">
              <span className="font-editorial text-lg sm:text-xl text-[#11100E]">
                {f.q}
              </span>
              <ChevronDown
                className="faq-chevron w-5 h-5 shrink-0 text-[#514B42] transition-transform duration-200"
                aria-hidden="true"
              />
            </summary>
            <div className="px-5 sm:px-6 pb-5 pt-0 text-[15px] text-[#514B42] leading-relaxed max-w-[64ch]">
              {f.a}
            </div>
          </details>
        ))}

        <div className="pt-8 text-center">
          <p className="text-sm text-[#514B42]">Still have a question?</p>
          <Link
            href="/contact"
            className="mt-3 inline-flex items-center justify-center min-h-[48px] px-7 rounded-full bg-[#11100E] text-white text-sm font-bold hover:bg-[#2A2620] transition-colors"
          >
            Contact us
          </Link>
        </div>
      </div>
    </div>
  );
}
