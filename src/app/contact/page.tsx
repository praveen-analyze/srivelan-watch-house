import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { ContactForm } from "@/components/home/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Questions about a watch or your order? Send us a message.",
};

const STORE_EMAIL = "skgowtham324@gmail.com";
const INSTAGRAM_HANDLE = "@sree_velan_watchhouse_prt";
const INSTAGRAM_URL = "https://www.instagram.com/sree_velan_watchhouse_prt/";

export default function ContactPage() {
  return (
    <div className="bg-[#FAF9F6] min-h-screen py-12 sm:py-20">
      <div className="atelier-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5 space-y-5">
          <div>
            <h1 className="font-editorial text-[clamp(2rem,5vw,3.25rem)] text-[#11100E]">Contact us</h1>
            <p className="text-base text-[#514B42] mt-3 leading-relaxed max-w-[46ch]">
              Questions about a watch, your order, or delivery from Panruti? Message us on Gmail, Instagram, or use the form.
            </p>
          </div>

          <div className="space-y-3">
            <a
              href={`mailto:${STORE_EMAIL}`}
              className="rounded-2xl bg-white border border-[#E4DED2] hover:border-[#11100E] p-5 flex items-start gap-3.5 transition-colors"
            >
              <Mail className="w-5 h-5 text-[#11100E] shrink-0 mt-0.5" strokeWidth={1.75} />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#11100E]">Gmail</p>
                <p className="text-sm text-[#514B42] break-all underline underline-offset-4">
                  {STORE_EMAIL}
                </p>
              </div>
            </a>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-white border border-[#E4DED2] hover:border-[#11100E] p-5 flex items-start gap-3.5 transition-colors"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-5 h-5 text-[#11100E] shrink-0 mt-0.5"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
              </svg>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#11100E]">Instagram</p>
                <p className="text-sm text-[#514B42] break-all underline underline-offset-4">
                  {INSTAGRAM_HANDLE}
                </p>
              </div>
            </a>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
