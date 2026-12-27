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
      <section className="bg-[#17140F] text-white py-16 sm:py-24">
        <div className="atelier-container max-w-4xl space-y-4">
          <h1 className="font-editorial text-4xl sm:text-6xl text-white">
            Sree Velan Watch House
          </h1>
          <p className="text-base sm:text-lg text-[#E7E1D5] max-w-2xl leading-relaxed">
            Simple, dependable watches priced honestly between ₹50 and ₹500.
          </p>
        </div>
      </section>

      <section className="atelier-container py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-[#E5DFD3] bg-[#17140F]">
          <Image src="/images/sree-velan-logo.jpg" alt="Sree Velan Watch House" fill className="object-cover" />
        </div>
        <div className="space-y-5 max-w-[54ch]">
          <h2 className="font-editorial text-3xl sm:text-4xl text-[#17140F]">
            A watch for every budget
          </h2>
          <p className="text-base text-[#524C43] leading-relaxed">
            Trendy sports watches, men&apos;s styles, analog, digital and kids watches from Panruti. Prices start at ₹50 (+ shipping) — grab yours today!
          </p>
          <p className="text-base text-[#524C43] leading-relaxed">
            Pick a watch, pay with UPI QR or your preferred app, and we pack and deliver it straight to your door. Follow us on Instagram at{" "}
            <a
              href="https://www.instagram.com/sree_velan_watchhouse_prt/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#11100E] underline underline-offset-4 decoration-[#FFC815] decoration-2 hover:decoration-[#11100E]"
            >
              @sree_velan_watchhouse_prt
            </a>{" "}
            or email{" "}
            <a
              href="mailto:skgowtham324@gmail.com"
              className="font-semibold text-[#11100E] underline underline-offset-4 decoration-[#FFC815] decoration-2 hover:decoration-[#11100E]"
            >
              skgowtham324@gmail.com
            </a>
            .
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="px-7 py-3 bg-[#17140F] text-white text-sm font-semibold hover:bg-[#2E2924] transition-colors"
            >
              Shop watches
            </Link>
            <Link
              href="/contact"
              className="px-7 py-3 border border-[#17140F] text-[#17140F] text-sm font-semibold hover:bg-[#F5F2EB] transition-colors"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
