"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useStore } from "@/components/providers/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "signin" ? { email, password } : { fullName, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setMsg({ ok: false, text: data.error || "Authentication failed." });
      } else {
        const requested = new URLSearchParams(window.location.search).get("next");
        const destination =
          requested && requested.startsWith("/") && !requested.startsWith("//")
            ? requested
            : "/account";
        showToast(mode === "signin" ? "Signed in successfully" : "Account created successfully");
        router.push(destination);
        router.refresh();
      }
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : "Authentication error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F7F7F7] min-h-[80vh] py-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white border border-[#E6E6E6] p-8 space-y-6 shadow-[0_20px_48px_rgba(11,27,52,0.06)]">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <BrandLogo tone="dark" size="md" />
          </div>
          <h1 className="font-editorial text-3xl font-medium text-[#111111]">
            {mode === "signin" ? "Sign In to Your Account" : "Create Collector Account"}
          </h1>
        </div>

        <div className="grid grid-cols-2 border border-[#E6E6E6] text-xs font-semibold uppercase tracking-wider">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setMsg(null);
            }}
            className={`py-3 transition-colors ${
              mode === "signin" ? "bg-[#111111] text-[#FFFFFF]" : "bg-white text-[#555555]"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setMsg(null);
            }}
            className={`py-3 transition-colors ${
              mode === "signup" ? "bg-[#111111] text-[#FFFFFF]" : "bg-white text-[#555555]"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <input
              type="text"
              required
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 text-sm border border-[#E6E6E6] outline-none focus:border-[#111111]"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 text-sm border border-[#E6E6E6] outline-none focus:border-[#111111]"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 text-sm border border-[#E6E6E6] outline-none focus:border-[#111111]"
          />

          {msg && (
            <p
              className={`p-3 text-xs ${
                msg.ok
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {msg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#111111] text-white text-xs font-medium tracking-[0.18em] uppercase disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}
