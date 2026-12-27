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

export const STORE_EMAIL = "skgowtham324@gmail.com";
export const INSTAGRAM_HANDLE = "@sree_velan_watchhouse_prt";
export const INSTAGRAM_URL = "https://www.instagram.com/sree_velan_watchhouse_prt/";

function InstagramIcon({ className = "w-4 h-4 shrink-0" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-[#11100E] text-white pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="atelier-container py-12 sm:py-16">
        <div className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr] gap-x-8 gap-y-10">
          <div className="col-span-2 md:col-span-1 space-y-3.5 max-w-sm">
            <Link href="/" className="inline-block" aria-label="Sree Velan Watch House home">
              <BrandLogo tone="light" size="lg" />
            </Link>
            <p className="text-sm text-white/75 leading-relaxed">
              Trendy sports &amp; affordable watches from Panruti. Prices from ₹50 to ₹500 + shipping. Grab yours today!
            </p>
            <div className="flex flex-col items-start gap-1">
              <a
                href={`mailto:${STORE_EMAIL}`}
                className="inline-flex items-center gap-2.5 min-h-[38px] text-sm text-white/85 hover:text-[#FFC815] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                {STORE_EMAIL}
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 min-h-[38px] text-sm text-white/85 hover:text-[#FFC815] transition-colors"
              >
                <InstagramIcon className="w-4 h-4 shrink-0" />
                {INSTAGRAM_HANDLE}
              </a>
            </div>
          </div>

          <nav aria-label="Shop">
            <p className="text-sm font-bold text-[#FFC815] mb-3">Shop</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              {SHOP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex py-1 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="By budget">
            <p className="text-sm font-bold text-[#FFC815] mb-3">By budget</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              {BUDGET_TIERS.map((t) => (
                <li key={t.value}>
                  <Link href={`/shop?budget=${t.value}`} className="inline-flex py-1 hover:text-white tabular-nums transition-colors">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help">
            <p className="text-sm font-bold text-[#FFC815] mb-3">Help</p>
            <ul className="space-y-2.5 text-sm text-white/80">
              {HELP_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="inline-flex py-1 hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-4 text-[13px] text-white/65">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span>© {new Date().getFullYear()} Sree Velan Watch House</span>
            <Link href="/policies/privacy" className="hover:text-white">Privacy policy</Link>
            <Link href="/policies/terms" className="hover:text-white">Terms &amp; conditions</Link>
          </div>
          <span className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-white/15 bg-white/8 px-3.5 py-2 text-white/90">
            <ShieldCheck className="w-4 h-4 text-[#FFC815]" />
            Pay safely with UPI QR &amp; Apps
          </span>
        </div>
      </div>
    </footer>
  );
}
