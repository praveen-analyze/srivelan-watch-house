import Image from "next/image";
import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#111111] text-white border-t border-[#E0A526]/30">
      <div className="atelier-container py-16">
        <div data-stagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#E0A526]/80 shrink-0">
                <Image
                  src="/images/sree-velan-emblem.jpg"
                  alt="Sree Velan Watch House"
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div>
                <span className="font-editorial text-2xl sm:text-3xl font-semibold tracking-[0.1em] uppercase text-white">
                  Sree Velan
                </span>
                <p className="text-[10px] tracking-[0.26em] uppercase text-[#FFFFFF] mt-0.5">
                  Watch House • Budget Watches
                </p>
              </div>
            </div>

            <p className="text-sm text-white/75 leading-relaxed max-w-sm">
              Simple, stylish watches for men, women and kids. Every watch is between ₹50 and ₹500.
            </p>

            <div className="space-y-2.5 text-xs text-white/80 pt-1">
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#FFFFFF] shrink-0" />
                <span>ssri83954@gmail.com</span>
              </p>
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Desk</Link></li>
              <li><Link href="/admin" className="hover:text-[#FFFFFF] transition-colors">Admin Console</Link></li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] mb-4">
              Customer Support
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/policies/shipping" className="hover:text-white transition-colors">Shipping Policy</Link></li>
              <li><Link href="/policies/returns" className="hover:text-white transition-colors">Returns &amp; Exchanges</Link></li>
              <li><Link href="/policies/refund" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link href="/policies/warranty" className="hover:text-white transition-colors">Warranty</Link></li>
              <li><Link href="/orders/track" className="hover:text-white transition-colors">Track Your Order</Link></li>
              <li><Link href="/faq" className="hover:text-white transition-colors">FAQs</Link></li>
            </ul>
          </div>

          {/* Shopping */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] mb-4">
              Shopping
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/shop?gender=MEN" className="hover:text-white transition-colors">Men&apos;s Watches</Link></li>
              <li><Link href="/shop?gender=WOMEN" className="hover:text-white transition-colors">Women&apos;s Watches</Link></li>
              <li><Link href="/shop?category=kids" className="hover:text-white transition-colors">Kids&apos; Watches</Link></li>
              <li><Link href="/shop?budget=under-200" className="hover:text-white transition-colors">Under ₹200</Link></li>
              <li><Link href="/shop" className="hover:text-white transition-colors">All Watches</Link></li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Payments Bar */}
        <div className="mt-14 pt-8 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <div className="flex flex-wrap items-center gap-5">
            <span>© {new Date().getFullYear()} Sree Velan Watch House. All rights reserved.</span>
            <Link href="/policies/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/policies/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 border border-[#E0A526]/40 text-[10px] uppercase tracking-wider text-[#FFFFFF]">
              <ShieldCheck className="w-3.5 h-3.5" />
              GPay / UPI accepted
            </span>
            {["GPAY", "UPI"].map((badge) => (
              <span
                key={badge}
                className="px-2.5 py-1 border border-white/20 text-[10px] tracking-widest text-white/85"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
