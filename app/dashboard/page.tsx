import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_paid, paid_at")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <DashboardClient
      email={user.email ?? ""}
      isPaid={!!profile?.is_paid}
      paidAt={profile?.paid_at ?? null}
      checkoutStatus={searchParams.status ?? null}
    />
  );
}
