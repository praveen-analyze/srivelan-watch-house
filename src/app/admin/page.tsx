import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserProfile } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 border border-[#E5E2DC] bg-[#FAF8F5] text-center space-y-4">
        <ShieldAlert className="w-9 h-9 text-[#C5A059] mx-auto" />
        <h1 className="font-editorial text-3xl font-medium">
          Admin Authentication Required
        </h1>
        <p className="text-sm text-[#666666]">
          Please sign in with an administrator account to manage inventory, orders, and storefront banners.
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-[#111111] text-white text-xs tracking-[0.18em] uppercase"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (profile.role !== "ADMIN") {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 border border-[#E5E2DC] bg-[#FAF8F5] text-center space-y-4">
        <ShieldAlert className="w-9 h-9 text-red-700 mx-auto" />
        <h1 className="font-editorial text-3xl font-medium">
          Administrator Role Required
        </h1>
        <p className="text-sm text-[#666666]">
          Signed in as <strong>{profile.email}</strong> (Customer). Promote this profile to{" "}
          <code>ADMIN</code> in MongoDB (<code>watch_db.profiles</code>) to unlock the Admin Console.
        </p>
        <Link
          href="/account"
          className="inline-block px-6 py-3 border border-[#111111] text-xs tracking-[0.18em] uppercase"
        >
          Back to Account
        </Link>
      </div>
    );
  }

  return <AdminConsole />;
}
