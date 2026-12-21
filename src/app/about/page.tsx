import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Sree Velan Watch House",
  description: "A simple, budget friendly watch store. Every watch is between ₹50 and ₹500.",
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="bg-[#071224] text-white py-20">
        <div className="atelier-container max-w-4xl text-center space-y-4">
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium">Sree Velan Watch House</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto leading-relaxed">
            Simple, stylish watches at prices everyone can afford.
          </p>
        </div>
      </section>

      <section className="atelier-container py-16 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative aspect-[16/10] border border-[#E5E2DC] bg-[#0F2442]">
          <Image src="/images/sree-velan-logo.jpg" alt="Sree Velan Watch House" fill className="object-cover" />
        </div>
        <div className="space-y-4">
          <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[#111111]">A watch for every budget</h2>
          <p className="text-sm text-[#555555] leading-relaxed">
            We sell analog, digital, sports and kids watches for men, women and children. Our watches start at ₹50 and nothing in the shop costs more than ₹500.
          </p>
          <p className="text-sm text-[#555555] leading-relaxed">
            Pick a watch, pay with GPay or UPI, and we deliver it to your door.
          </p>
          <div className="pt-3 flex gap-3">
            <Link href="/shop" className="px-6 py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase">
              Shop Watches
            </Link>
            <Link href="/contact" className="px-6 py-3 border border-[#111111] text-xs tracking-[0.18em] uppercase">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
