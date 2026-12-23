import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/home/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about a watch or your order? Send us a message.",
};

export default function ContactPage() {
  return (
    <div className="bg-[#F6F3EC] min-h-screen py-14">
      <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h1 className="font-editorial text-4xl sm:text-5xl font-medium text-[#17140F]">Contact Us</h1>
            <p className="text-sm sm:text-base text-[#4F4A42] mt-3 leading-relaxed">
              Questions about a watch, your order or delivery? Send us a message and we will get back to you.
            </p>
          </div>
          <div className="flex items-start gap-3 text-sm text-[#17140F]">
            <Mail className="w-5 h-5 text-[#D9361A] shrink-0" />
            <div>
              <p className="font-semibold">Email</p>
              <p className="text-xs text-[#5E584F]">ssri83954@gmail.com</p>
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
