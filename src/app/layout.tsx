import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { LazyOverlays } from "@/components/layout/LazyOverlays";

const displayFace = Bricolage_Grotesque({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const bodyFace = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const monoFace = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  preload: false,
  weight: ["400", "500", "600"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#11100E",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sree Velan Watch House | Watches from ₹50 to ₹500",
    template: "%s | Sree Velan Watch House",
  },
  description:
    "Trendy sports watches & affordable watches for men, women and kids in Panruti. Prices from ₹50 to ₹500 + shipping. Order online with UPI QR & apps — @sree_velan_watchhouse_prt.",
  openGraph: {
    type: "website",
    siteName: "Sree Velan Watch House",
    title: "Sree Velan Watch House | Trendy Sports & Affordable Watches",
    description:
      "Trendy sports, analog, digital & kids watches from Panruti — Price + Shipping. Grab yours today!",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${displayFace.variable} ${bodyFace.variable} ${monoFace.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FAF9F6] text-[#11100E]">
        <a
          href="#main"
          className="sr-only px-4 py-2.5 rounded-full font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-[#FFC815] focus:text-[#11100E]"
        >
          Skip to content
        </a>
        <StoreProvider>
          <SiteHeader />
          <main id="main" className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))] lg:pb-0">
            {children}
          </main>
          <SiteFooter />
          <MobileBottomNav />
          <LazyOverlays />
        </StoreProvider>
      </body>
    </html>
  );
}
