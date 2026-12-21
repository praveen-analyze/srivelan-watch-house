"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const res = await fetch("/api/service-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, serviceType: "General enquiry" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ ok: false, msg: data.error || "Please check your details." });
      } else {
        setStatus({ ok: true, msg: "Thank you. We have received your message and will contact you soon." });
        setForm({ name: "", email: "", phone: "", message: "" });
      }
    } catch {
      setStatus({ ok: false, msg: "Unable to send your message right now." });
    } finally {
      setSubmitting(false);
    }
  };

  const input = "w-full px-3.5 py-3 text-sm border border-[#E6E6E6] outline-none focus:border-[#111111] placeholder:text-[#555555]";

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E6E6E6] p-6 sm:p-8 space-y-4">
      <h3 className="font-editorial text-2xl font-medium text-[#111111]">Send us a message</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <input className={input} required placeholder="Your name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className={input} required type="tel" placeholder="Phone number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <input className={input} required type="email" placeholder="Email address *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <textarea className={input} rows={4} required placeholder="How can we help? *" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      {status && (
        <div className={`p-3.5 text-xs flex items-center gap-2 ${status.ok ? "bg-emerald-50 text-emerald-900 border border-emerald-200" : "bg-red-50 text-red-800 border border-red-200"}`}>
          {status.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{status.msg}</span>
        </div>
      )}
      <button type="submit" disabled={submitting} className="w-full bg-[#111111] hover:bg-[#2B2B2B] disabled:opacity-50 text-white text-xs font-semibold tracking-[0.16em] uppercase py-4 transition-colors">
        {submitting ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
