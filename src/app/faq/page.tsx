import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on watch authenticity, official warranty, insured shipping, and returns.",
};

const FAQS = [
  {
    q: "Are all watches sold at Sree Velan Watch House 100% authentic?",
    a: "Yes. Sree Velan Watch House is an authorized retail partner. Every timepiece ships in original manufacturer packaging with a stamped official warranty card and GST invoice.",
  },
  {
    q: "How is my watch packaged and insured during transit?",
    a: "All shipments are sealed in tamper-evident boxes and fully insured up to doorstep delivery. Metro cities typically receive orders within 1–2 business days.",
  },
  {
    q: "Do you offer bracelet sizing prior to dispatch?",
    a: "Yes. Simply note your wrist circumference in centimetres in your order instructions or contact our concierge immediately after checkout.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept payments via Google Pay (GPay / UPI). After placing your order, open the payment link in the GPay app to complete the payment.",
  },
];

export default function FaqPage() {
  return (
    <div className="bg-white min-h-screen py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="pb-6 border-b border-[#E3DFD4]">
          <h1 className="font-editorial text-4xl font-medium text-[#0B1B34]">
            Frequently Asked Questions
          </h1>
        </div>
        <div className="space-y-4">
          {FAQS.map((f) => (
            <div key={f.q} className="p-6 border border-[#E5E2DC] bg-[#FAF8F5]">
              <h2 className="font-editorial text-2xl font-medium text-[#111111]">
                {f.q}
              </h2>
              <p className="text-sm text-[#555555] mt-2 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
