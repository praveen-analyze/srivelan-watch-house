import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Sree Velan Watch House",
  description:
    "Four decades of authorized watch retailing, certified Swiss & Japanese watch servicing, and collector trust.",
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#071224] text-white py-20">
        <div className="atelier-container max-w-4xl text-center space-y-4">
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium">
            Sree Velan Watch House — Sales &amp; Service
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto leading-relaxed">
            Your trusted destination for authentic watches at Best Offer prices, backed by official manufacturer warranties and certified watch care.
          </p>
        </div>
      </section>

      <section className="atelier-container py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative aspect-[16/10] border border-[#E5E2DC] bg-[#0F2442]">
          <Image
            src="/images/sree-velan-logo.jpg"
            alt="Sree Velan Watch House Sales and Service Crest"
            fill
            className="object-cover"
          />
        </div>
        <div className="space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#111111]">
            Authorized Retail & Certified Servicing
          </h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            Every watch offered at Sree Velan Watch House is acquired directly from official brand subsidiaries—never grey-market stock. Each timepiece undergoes a 12-point inspection before dispatch and ships with an official stamped manufacturer warranty card.
          </p>
          <p className="text-sm text-[#555555] leading-relaxed">
            Our dedicated service ateliers provide ultrasonic refinishing, pressure testing, and caliber overhauls with genuine spare parts.
          </p>
          <div className="pt-3 flex gap-3">
            <Link
              href="/shop"
              className="px-6 py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
            >
              Explore Watches
            </Link>
            <Link
              href="/stores"
              className="px-6 py-3 border border-[#111111] text-xs tracking-[0.18em] uppercase"
            >
              Our Boutiques
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
