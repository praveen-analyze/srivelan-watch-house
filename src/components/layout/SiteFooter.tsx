import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { BUDGET_TIERS } from "@/lib/budget";

const SHOP_LINKS = [
  { label: "All watches", href: "/shop" },
  { label: "Men's", href: "/shop?gender=MEN" },
  { label: "Women's", href: "/shop?gender=WOMEN" },
  { label: "Kids", href: "/shop?category=kids" },
];

const HELP_LINKS = [
  { label: "Contact us", href: "/contact" },
  { label: "FAQ", href: "/faq" },
  { label: "About us", href: "/about" },
  { label: "Shipping & returns", href: "/policies/shipping" },
  { label: "My orders", href: "/account" },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#17140F] text-white">
      <div className="atelier-container py-14">
        <div className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-10">
          <div className="col-span-2 md:col-span-1 space-y-4 max-w-sm">
            <Link href="/" className="inline-block" aria-label="Sree Velan Watch House Home">
              <BrandLogo tone="light" size="lg" />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed">
              Simple, stylish watches for men, women and kids. Every watch is between ₹50 and ₹500.
            </p>
            <a
              href="mailto:ssri83954@gmail.com"
              className="inline-flex items-center gap-2.5 text-sm text-white/85 hover:text-white"
            >
              <Mail className="w-4 h-4 shrink-0" />
              ssri83954@gmail.com
            </a>
          </div>

          <nav aria-label="Shop">
            <p className="text-sm font-bold text-[#FFCD1F] mb-3">Shop</p>
            <ul className="space-y-2 text-sm text-white/80">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="By price">
            <p className="text-sm font-bold text-[#FFCD1F] mb-3">By price</p>
            <ul className="space-y-2 text-sm text-white/80">
              {BUDGET_TIERS.map((t) => (
                <li key={t.value}>
                  <Link href={`/shop?budget=${t.value}`} className="hover:text-white tabular-nums">{t.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help">
            <p className="text-sm font-bold text-[#FFCD1F] mb-3">Help</p>
            <ul className="space-y-2 text-sm text-white/80">
              {HELP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-white">{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-white/65">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© {new Date().getFullYear()} Sree Velan Watch House</span>
            <Link href="/policies/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/policies/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start md:self-auto rounded-full bg-white/10 px-3 py-1.5 text-white/90">
            <ShieldCheck className="w-3.5 h-3.5" />
            Pay safely with GPay / UPI
          </span>
        </div>
      </div>
    </footer>
  );
}
