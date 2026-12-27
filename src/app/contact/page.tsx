import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/home/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about a watch or your order? Send us a message.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#F5F2EB] min-h-screen py-14 sm:py-20">
      <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-editorial text-4xl sm:text-5xl text-[#17140F]">Contact us</h1>
            <p className="text-base text-[#524C43] mt-3 leading-relaxed max-w-[46ch]">
              Questions about a watch, your order, or delivery? Send us a message and we will get back to you.
            </p>
          </div>
          <div className="rounded-2xl bg-white border border-[#E5DFD3] p-5 flex items-start gap-3.5">
            <Mail className="w-5 h-5 text-[#17140F] shrink-0 mt-0.5" strokeWidth={1.75} />
            <div>
              <p className="text-sm font-semibold text-[#17140F]">Email</p>
              <a href="mailto:ssri83954@gmail.com" className="text-sm text-[#524C43] hover:text-[#17140F] underline underline-offset-4">
                ssri83954@gmail.com
              </a>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
