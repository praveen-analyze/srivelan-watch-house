import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers on prices, delivery, payment and returns.",
};

const FAQS = [
  {
    q: "What is the price range of your watches?",
    a: "Every watch in our shop costs between ₹50 and ₹500.",
  },
  {
    q: "How is my order delivered?",
    a: "We pack your watch carefully and send it to your address anywhere in India. Delivery is free on orders of ₹300 or more; smaller orders pay a ₹40 delivery charge.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We accept payments via Google Pay (GPay / UPI). After placing your order, pay in your UPI app and enter the 12-digit UTR reference. We confirm your order once we verify the payment.",
  },
  {
    q: "What if I do not receive my watch or it has a problem?",
    a: "Contact us with your order number and we will help you with a replacement or refund as per our returns policy.",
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
