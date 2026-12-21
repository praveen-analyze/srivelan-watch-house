import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { WatchServicesForm } from "@/components/home/WatchServicesForm";

export const metadata: Metadata = {
  title: "Contact Concierge",
  description: "Reach Sree Velan Watch House boutiques, watch concierge, or servicing desk.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#FAF8F3] min-h-screen py-14">
      <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#0B1B34]">
              Contact Our Concierge
            </h1>
            <p className="text-sm sm:text-base text-[#434E61] mt-3 leading-relaxed">
              Whether you are sourcing a collector reference, sizing a bracelet before delivery, or scheduling watch care, our watchmakers are ready to assist.
            </p>
          </div>

          <div className="space-y-4 text-sm text-[#111111] pt-2">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#C5A059] shrink-0" />
              <div>
                <p className="font-semibold">Flagship Salon</p>
                <p className="text-xs text-[#666666]">
                  42 Lavelle Road, Shanthala Nagar, Bengaluru 560001
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#C5A059] shrink-0" />
              <div>
                <p className="font-semibold">Client Telephone</p>
                <p className="text-xs text-[#666666]">+91 80 4123 8900 (10:30 AM – 8:30 PM)</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#C5A059] shrink-0" />
              <div>
                <p className="font-semibold">Email Desk</p>
                <p className="text-xs text-[#666666]">ssri83954@gmail.com</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <WatchServicesForm />
        </div>
      </div>
    </div>
  );
}
