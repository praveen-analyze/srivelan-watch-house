"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useStore } from "@/components/providers/StoreProvider";

export function SignOutButton() {
  const router = useRouter();
  const { showToast } = useStore();

  const handleSignOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    showToast("Signed out successfully");
    router.push("/");
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#E6E6E6] hover:border-[#111111] text-xs uppercase tracking-wider"
    >
      <LogOut className="w-3.5 h-3.5" />
      Sign Out
    </button>
  );
}
