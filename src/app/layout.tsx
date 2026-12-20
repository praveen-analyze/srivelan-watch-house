import type { Metadata } from "next";
import { Bodoni_Moda, Figtree, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/components/providers/StoreProvider";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SearchOverlay } from "@/components/layout/SearchOverlay";
import { CartDrawer } from "@/components/layout/CartDrawer";
import { QuickViewModal } from "@/components/ui/QuickViewModal";
import { WatchAssistantDrawer } from "@/components/ai/WatchAssistantDrawer";
import { getHomepageData } from "@/lib/catalog";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sree Velan Watch House | Sales & Service — Best Offer Prices",
    template: "%s | Sree Velan Watch House",
  },
  description:
    "Sree Velan Watch House — Authentic Swiss, Japanese & everyday watches at Best Offer Prices with official warranty, GPay/UPI checkout, and certified watch servicing.",
  openGraph: {
    type: "website",
    siteName: "Sree Velan Watch House",
    title: "Sree Velan Watch House | Sales & Service",
    description:
      "Authentic watches at best offer prices with official warranty, certified servicing, and pan-India delivery.",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { announcements, brands, categories } = await getHomepageData();

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bodoni.variable} ${figtree.variable} ${jetbrains.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0F172A]">
        <StoreProvider>
          <AnnouncementBar announcements={announcements} />
          <SiteHeader brands={brands} categories={categories} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <SearchOverlay />
          <CartDrawer />
          <QuickViewModal />
          <WatchAssistantDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
