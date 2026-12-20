import Image from "next/image";
import type { Metadata } from "next";
import { WatchServicesForm } from "@/components/home/WatchServicesForm";
import { getAllStores } from "@/lib/catalog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Watch Services & Restoration Atelier",
  description:
    "Authorized watch servicing, battery replacement, strap fitting, ultrasonic cleaning, and gasket testing.",
};

export default async function ServicesPage() {
  const stores = await getAllStores();

  return (
    <div className="bg-white">
      <div className="bg-[#071224] text-white py-16">
        <div className="atelier-container grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium">
              Watch Servicing &amp; Maintenance
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed">
              Our watchmakers use manufacturer-specified lubricants, Swiss diagnostic timing machines, and original seals to preserve accuracy and water resistance.
            </p>
          </div>
          <div className="relative aspect-[16/10] border border-white/15">
            <Image
              src="/images/watchmaker-craft.jpg"
              alt="Watch servicing workbench"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14">
        <WatchServicesForm stores={stores.map((s) => `${s.city} — ${s.name}`)} />
      </div>
    </div>
  );
}
