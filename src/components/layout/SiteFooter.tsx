import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";

export function SiteFooter() {
  return (
    <footer className="bg-[#111111] text-white border-t border-[#E0A526]/30">
      <div className="atelier-container py-16">
        <div data-stagger className="flex flex-col md:flex-row md:items-start justify-between gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="space-y-5 max-w-md">
            <Link href="/" className="inline-block" aria-label="Sree Velan Watch House Home">
              <BrandLogo tone="light" size="lg" />
            </Link>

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
          <div>
            <h3 className="text-xs font-semibold tracking-[0.16em] uppercase text-[#FFFFFF] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors">Contact Desk</Link></li>
              <li><Link href="/admin" className="hover:text-[#FFFFFF] transition-colors">Admin Console</Link></li>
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
