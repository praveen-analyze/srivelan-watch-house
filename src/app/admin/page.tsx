import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { getCurrentUserProfile } from "@/lib/auth";
import { AdminConsole } from "@/components/admin/AdminConsole";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const profile = await getCurrentUserProfile();

  if (!profile) {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 border border-[#E7E1D5] bg-[#F6F3EC] text-center space-y-4">
        <ShieldAlert className="w-9 h-9 text-[#D9361A] mx-auto" />
        <h1 className="font-editorial text-3xl font-medium">
          Admin Authentication Required
        </h1>
        <p className="text-sm text-[#5E584F]">
          Please sign in with an administrator account to manage inventory, orders, and storefront banners.
        </p>
        <Link
          href="/login"
          className="inline-block px-6 py-3 bg-[#17140F] text-white text-xs tracking-[0.18em] uppercase"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (profile.role !== "ADMIN") {
    return (
      <div className="max-w-xl mx-auto my-20 p-8 border border-[#E7E1D5] bg-[#F6F3EC] text-center space-y-4">
        <ShieldAlert className="w-9 h-9 text-red-700 mx-auto" />
        <h1 className="font-editorial text-3xl font-medium">
          Administrator Role Required
        </h1>
        <p className="text-sm text-[#5E584F]">
          Signed in as <strong>{profile.email}</strong> (Customer). Promote this profile to{" "}
          <code>ADMIN</code> in MongoDB (<code>watch_db.profiles</code>) to unlock the Admin Console.
        </p>
        <Link
          href="/account"
          className="inline-block px-6 py-3 border border-[#17140F] text-xs tracking-[0.18em] uppercase"
        >
          Back to Account
        </Link>
      </div>
    );
  }

  return <AdminConsole />;
}
