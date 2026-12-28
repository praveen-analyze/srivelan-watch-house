"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useStore } from "@/components/providers/StoreProvider";

export default function LoginPage() {
  const router = useRouter();
  const { showToast, refreshCart } = useStore();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isCheckoutRedirect, setIsCheckoutRedirect] = useState(false);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("next");
    if (!requested || !requested.startsWith("/checkout")) return;
    const id = window.setTimeout(() => setIsCheckoutRedirect(true), 0);
    return () => window.clearTimeout(id);
  }, []);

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
        setMsg({ ok: false, text: data.error || "Sign in failed. Check your details and try again." });
      } else {
        const requested = new URLSearchParams(window.location.search).get("next");
        const destination =
          requested && requested.startsWith("/") && !requested.startsWith("//")
            ? requested
            : "/account";
        await refreshCart();
        showToast(mode === "signin" ? "Signed in" : "Account created");
        router.push(destination);
        router.refresh();
      }
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : "Could not reach the server. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F5F2EB] min-h-[80vh] py-16 px-4 flex items-center justify-center">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E5DFD3] p-8 sm:p-9 space-y-6">
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <BrandLogo tone="dark" size="md" />
          </div>
          <h1 className="font-editorial text-3xl text-[#17140F]">
            {mode === "signin" ? "Sign in" : "Create an account"}
          </h1>
          <p className="text-sm text-[#524C43]">
            {isCheckoutRedirect
              ? "Please sign in or create an account to continue to checkout. Your bag is saved."
              : mode === "signin"
              ? "View orders, saved addresses, and your wishlist."
              : "Faster checkout and easy order tracking."}
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5F2EB] border border-[#E5DFD3] text-sm font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setMsg(null);
            }}
            className={`py-2.5 rounded-full transition-colors ${
              mode === "signin" ? "bg-[#17140F] text-white" : "text-[#524C43] hover:text-[#17140F]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("signup");
              setMsg(null);
            }}
            className={`py-2.5 rounded-full transition-colors ${
              mode === "signup" ? "bg-[#17140F] text-white" : "text-[#524C43] hover:text-[#17140F]"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <input
              type="text"
              required
              placeholder="Full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5DFD3] outline-none focus:border-[#17140F]"
            />
          )}
          <input
            type="email"
            required
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5DFD3] outline-none focus:border-[#17140F]"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min. 8 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 text-sm rounded-xl border border-[#E5DFD3] outline-none focus:border-[#17140F]"
          />

          {msg && (
            <p
              className={`p-3 rounded-xl text-sm ${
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
            className="w-full py-3.5 rounded-full bg-[#17140F] hover:bg-[#2E2924] text-white text-sm font-semibold disabled:opacity-50 transition-colors"
          >
            {loading
              ? "Please wait..."
              : mode === "signin"
              ? "Sign in"
              : "Create account"}
          </button>
        </form>
      </div>
    </div>
  );
}
