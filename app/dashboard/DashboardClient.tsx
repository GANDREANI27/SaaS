"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Props = {
  email: string;
  isPaid: boolean;
  paidAt: string | null;
  checkoutStatus: string | null;
};

export default function DashboardClient({ email, isPaid, paidAt, checkoutStatus }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      if (!res.ok) throw new Error((await res.json()).error ?? "Checkout failed");
      const { url } = await res.json();
      window.location.href = url;
    } catch (e: any) {
      setError(e.message);
      setLoading(false);
    }
  }

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-gray-500">Signed in as {email}</p>
        </div>
        <button onClick={handleLogout} className="btn-ghost">Log out</button>
      </header>

      {checkoutStatus === "success" && !isPaid && (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Payment received — we're finalizing your membership. This page will update in a moment.
        </div>
      )}

      <section className="mt-8">
        {isPaid ? (
          <div className="card p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">✓</div>
              <div>
                <h2 className="text-lg font-semibold">Membership unlocked</h2>
                <p className="text-sm text-gray-500">
                  {paidAt ? `Activated ${new Date(paidAt).toLocaleString()}` : "Active"}
                </p>
              </div>
            </div>
            <p className="mt-6 text-sm text-gray-700">
              Your personalized welcome email has been sent to <strong>{email}</strong>.
              Check your inbox (and spam folder just in case).
            </p>
            <div className="mt-6 rounded-xl bg-gradient-to-br from-brand-50 to-white p-4 text-sm text-gray-600">
              Didn't receive it? Contact support and we'll re-send.
            </div>
          </div>
        ) : (
          <div className="card p-8">
            <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              Not yet unlocked
            </span>
            <h2 className="mt-3 text-xl font-semibold">Unlock your welcome email</h2>
            <p className="mt-2 text-sm text-gray-600">
              Complete a one-time secure payment via Stripe. As soon as payment is
              confirmed, a personalized email is sent to your inbox.
            </p>

            {error && <p className="mt-4 text-sm text-rose-600">{error}</p>}

            <button onClick={handleCheckout} disabled={loading} className="btn-primary mt-6">
              {loading ? "Redirecting to checkout…" : "Pay & unlock"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
