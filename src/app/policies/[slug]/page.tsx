import { notFound } from "next/navigation";
import type { Metadata } from "next";

const POLICY_MAP: Record<
  string,
  { title: string; subtitle: string; body: string[] }
> = {
  shipping: {
    title: "Shipping & Insured Delivery Policy",
    subtitle: "Complimentary insured delivery on orders above ₹5,000",
    body: [
      "All orders placed before 2:00 PM IST on business days are inspected by our horology team and dispatched the same day in tamper-evident insured packaging.",
      "Metro deliveries (Bengaluru, Mumbai, Delhi NCR, Chennai, Hyderabad, Pune, Kolkata) arrive within 1–2 business days. Rest of India deliveries arrive within 3–5 business days.",
    ],
  },
  returns: {
    title: "14-Day Returns & Exchanges",
    subtitle: "Peace-of-mind purchasing on unworn watches",
    body: [
      "Unworn watches with all original protective plastics, hangtags, presentation boxes, manuals, and blank/stamped warranty cards may be returned or exchanged within 14 days of delivery.",
      "Custom-sized bracelets or engraved casebacks are eligible for exchange only if defective.",
    ],
  },
  refund: {
    title: "Refund Policy",
    subtitle: "Prompt original-method refunds",
    body: [
      "Once a returned timepiece clears our horologist authenticity & condition inspection, refunds are initiated within 48 hours to your original GPay / UPI instrument or linked bank account.",
    ],
  },
  warranty: {
    title: "Official Manufacturer Warranty",
    subtitle: "Global & national brand service coverage",
    body: [
      "Every watch includes the manufacturer's official warranty (2 to 5 years depending on the maison) covering movement and manufacturing defects.",
      "Warranty does not cover physical impact, unauthorized third-party opening, or strap wear.",
    ],
  },
  privacy: {
    title: "Privacy Policy",
    subtitle: "Data protection & encrypted account security",
    body: [
      "Sree Velan Watch House collects only the details required to process your watch purchases, warranty registration, and servicing appointments.",
      "Payments are completed inside the Google Pay (UPI) app. We never store your UPI PIN or card details on our servers.",
    ],
  },
  terms: {
    title: "Terms & Conditions",
    subtitle: "Storefront terms of use",
    body: [
      "All prices listed on Sree Velan Watch House are in Indian Rupees (INR) inclusive of applicable GST.",
      "We reserve the right to verify high-value orders and limit quantities on limited-edition releases.",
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
        <div className="pb-6 border-b border-[#E3DFD4]">
          <h1 className="font-editorial text-4xl font-medium text-[#0B1B34]">
            {policy.title}
          </h1>
          <p className="text-sm text-[#434E61] mt-1.5">{policy.subtitle}</p>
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
