import Image from "next/image";
import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { getAllStores } from "@/lib/catalog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Our Boutiques & Showrooms",
  description:
    "Visit Sree Velan Watch House luxury watch salons in Bengaluru, Chennai, Mumbai, and Hyderabad.",
};

export default async function StoresPage() {
  const stores = await getAllStores();

  return (
    <div className="bg-white min-h-screen py-14">
      <div className="atelier-container space-y-10">
        <div className="pb-6 border-b border-[#E3DFD4]">
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#0B1B34]">
            Our Physical Showrooms
          </h1>
          <p className="text-sm sm:text-base text-[#434E61] mt-2 max-w-2xl">
            Experience our authorized timepieces in person with private viewing lounges and on-site bracelet sizing.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {stores.map((store) => (
            <div
              key={store.id}
              className="border border-[#E5E2DC] bg-[#FAF8F5] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/9] bg-[#111111]">
                <Image
                  src={store.imageUrl || "/images/boutique-showroom.jpg"}
                  alt={store.name}
                  fill
                  className="object-cover"
                />
                {store.isFlagship && (
                  <span className="absolute top-4 left-4 bg-[#111111] text-[#C5A059] text-[10px] tracking-[0.18em] uppercase px-3 py-1">
                    Flagship Salon
                  </span>
                )}
              </div>
              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#C5A059]">
                    {store.city}, {store.state}
                  </p>
                  <h2 className="font-editorial text-2xl font-medium text-[#111111]">
                    {store.name}
                  </h2>
                  <p className="text-sm text-[#555555] flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-[#C5A059] shrink-0 mt-0.5" />
                    <span>{store.address}</span>
                  </p>
                  <p className="text-xs text-[#555555] flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[#C5A059]" />
                    <span>{store.phone}</span>
                  </p>
                  {store.email && (
                    <p className="text-xs text-[#555555] flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#C5A059]" />
                      <span>{store.email}</span>
                    </p>
                  )}
                  <p className="text-xs text-[#555555] flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#C5A059]" />
                    <span>{store.hours}</span>
                  </p>
                </div>
                <a
                  href={store.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 block text-center py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
