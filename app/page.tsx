import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col px-6 py-10">
      <header className="flex items-center justify-between">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          <span className="text-brand-600">◆</span> Newsletter<span className="text-brand-600">.</span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/login" className="btn-ghost">Log in</Link>
          <Link href="/signup" className="btn-primary">Sign up</Link>
        </nav>
      </header>

      <section className="mt-24 grid gap-10 md:mt-32 md:grid-cols-2 md:items-center">
        <div>
          <span className="inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700">
            One-time payment · Instant delivery
          </span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-gray-900 md:text-5xl">
            Pay once. <span className="text-brand-600">Unlock</span> your personalized welcome email.
          </h1>
          <p className="mt-5 text-lg text-gray-600">
            Sign up, complete a secure Stripe checkout, and a custom email lands in
            your inbox — powered by Resend.
          </p>
          <div className="mt-8 flex gap-3">
            <Link href="/signup" className="btn-primary">Get started</Link>
            <Link href="/login" className="btn-ghost">I have an account</Link>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-4">
            <div className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="ml-2 text-xs text-gray-500">inbox · your@email.com</span>
          </div>
          <div className="mt-5 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">Welcome aboard ✨</p>
                <p className="text-xs text-gray-500">from: hello@yournewsletter.com</p>
              </div>
              <span className="text-xs text-gray-400">just now</span>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-brand-50 to-white p-4 text-sm text-gray-700">
              Thanks for unlocking your membership. Here's what comes next…
            </div>
          </div>
        </div>
      </section>

      <footer className="mt-auto pt-16 text-xs text-gray-400">
        © {new Date().getFullYear()} SaaS Newsletter
      </footer>
    </main>
  );
}
