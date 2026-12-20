"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

const SERVICE_TYPES = [
  "Complete Mechanical Overhaul",
  "Battery & Seal Replacement",
  "Leather / Steel Strap Replacement",
  "Ultrasonic Case & Bracelet Cleaning",
  "Water Resistance Pressure Testing",
  "Crystal & Crown Restoration",
];

export function WatchServicesForm({
  stores = ["Bengaluru — Lavelle Road", "Chennai — Nungambakkam", "Mumbai — Kala Ghoda", "Hyderabad — Jubilee Hills"],
}: {
  stores?: string[];
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    brand: "",
    watchModel: "",
    serviceType: SERVICE_TYPES[0],
    preferredStore: stores[0] ?? "",
    message: "",
  });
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
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ ok: false, msg: data.error || "Please verify your details." });
      } else {
        setStatus({
          ok: true,
          msg: "Service request received. Our watch servicing desk will contact you within 24 hours.",
        });
        setForm({
          name: "",
          email: "",
          phone: "",
          brand: "",
          watchModel: "",
          serviceType: SERVICE_TYPES[0],
          preferredStore: stores[0] ?? "",
          message: "",
        });
      }
    } catch {
      setStatus({ ok: false, msg: "Unable to submit request right now." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#E3DFD4] p-6 sm:p-8 space-y-4 shadow-[0_12px_32px_rgba(11,27,52,0.04)]"
    >
      <div className="pb-2">
        <h3 className="font-editorial text-2xl font-medium text-[#0B1B34]">
          Book Watch Care &amp; Servicing
        </h3>
        <p className="text-sm text-[#434E61] mt-1">
          Original manufacturer parts, ultrasonic restoration, and pressure testing.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <input
          type="text"
          required
          placeholder="Full Name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
        />
        <input
          type="email"
          required
          placeholder="Email Address *"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
        />
        <input
          type="tel"
          required
          placeholder="Phone Number *"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
        />
        <input
          type="text"
          required
          placeholder="Watch Brand (e.g. Tissot, Seiko) *"
          value={form.brand}
          onChange={(e) => setForm({ ...form, brand: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
        />
        <select
          value={form.serviceType}
          onChange={(e) => setForm({ ...form, serviceType: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          {SERVICE_TYPES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          value={form.preferredStore}
          onChange={(e) => setForm({ ...form, preferredStore: e.target.value })}
          className="px-3.5 py-3 text-sm border border-[#E3DFD4] bg-white outline-none focus:border-[#0B1B34]"
        >
          {stores.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <input
        type="text"
        placeholder="Watch Model / Reference Number (Optional)"
        value={form.watchModel}
        onChange={(e) => setForm({ ...form, watchModel: e.target.value })}
        className="w-full px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
      />

      <textarea
        rows={3}
        required
        placeholder="Describe your watch issue or servicing requirement *"
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        className="w-full px-3.5 py-3 text-sm border border-[#E3DFD4] outline-none focus:border-[#0B1B34] placeholder:text-[#596475]"
      />

      {status && (
        <div
          className={`p-3.5 text-xs flex items-center gap-2 ${
            status.ok
              ? "bg-emerald-50 text-emerald-900 border border-emerald-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {status.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          <span>{status.msg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full bg-[#0B1B34] hover:bg-[#13294D] disabled:opacity-50 text-white text-xs font-semibold tracking-[0.16em] uppercase py-4 transition-colors"
      >
        {submitting ? "Submitting Enquiry..." : "Request Service Appointment"}
      </button>
    </form>
  );
}
