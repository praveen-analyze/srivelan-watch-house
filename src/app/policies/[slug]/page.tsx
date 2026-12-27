import { notFound } from "next/navigation";
import type { Metadata } from "next";

const POLICY_MAP: Record<
  string,
  { title: string; subtitle: string; body: string[] }
> = {
  shipping: {
    title: "Shipping Policy",
    subtitle: "Flat ₹40 shipping across India (Price + Shipping)",
    body: [
      "Watch prices do not include shipping. A flat ₹40 shipping charge applies to every order delivered anywhere in India, shown clearly at checkout before you pay.",
      "Your order is packed in Panruti and dispatched within 1–2 business days after your UPI payment has been verified. Delivery time depends on your location.",
    ],
  },
  returns: {
    title: "Returns & Exchanges",
    subtitle: "Help if something is wrong with your watch",
    body: [
      "If your watch arrives damaged or not working, contact us with your order number within 7 days of delivery and we will replace it or refund you.",
      "Watches that have been worn or damaged after delivery cannot be returned.",
    ],
  },
  refund: {
    title: "Refund Policy",
    subtitle: "Refunds go back to your UPI account",
    body: [
      "Once we approve a return, the refund is sent to the UPI account you paid from.",
    ],
  },
  warranty: {
    title: "Warranty",
    subtitle: "Store warranty on every watch",
    body: [
      "If your watch stops working because of a manufacturing defect, contact us and we will help you. Warranty does not cover physical damage, water damage beyond the rating, or strap wear.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "How we use your details",
    body: [
      "Sree Velan Watch House collects only the details needed to process your orders and deliveries.",
      "Payments are completed inside your UPI app. We never store your UPI PIN or card details on our servers.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Terms of use",
    body: [
      "All prices on Sree Velan Watch House are in Indian Rupees (INR).",
      "Orders are confirmed after your payment has been verified. We may cancel orders that are not paid or cannot be delivered.",
    ],
  },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const policy = POLICY_MAP[slug];
  return { title: policy ? policy.title : "Store Policy" };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICY_MAP[slug];
  if (!policy) notFound();

  return (
    <div className="bg-white min-h-screen py-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="pb-6 border-b border-[#E7E1D5]">
          <h1 className="font-editorial text-4xl font-medium text-[#17140F]">
            {policy.title}
          </h1>
          <p className="text-sm text-[#4F4A42] mt-1.5">{policy.subtitle}</p>
        </div>
        <div className="space-y-4 text-sm text-[#444444] leading-relaxed">
          {policy.body.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>
    </div>
  );
}
