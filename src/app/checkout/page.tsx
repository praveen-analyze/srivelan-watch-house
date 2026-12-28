import { redirect } from "next/navigation";
import { getCurrentUserProfile } from "@/lib/auth";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const expressParam = Array.isArray(params.express) ? params.express[0] : params.express;
  const isExpress = expressParam === "1";

  const user = await getCurrentUserProfile();
  if (!user) {
    const nextPath = isExpress ? "/checkout?express=1" : "/checkout";
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  return (
    <CheckoutClient
      initialExpress={isExpress}
      initialUser={{
        email: user.email,
        fullName: user.fullName ?? null,
        phone: user.phone ?? null,
      }}
    />
  );
}
