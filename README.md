# SaaS Newsletter

A minimal SaaS: users sign up, log in, pay once via **Stripe**, and instantly receive a personalized welcome email via **Resend**. Auth + database powered by **Supabase**. Built with **Next.js 14 (App Router) + TypeScript + Tailwind**.

## Architecture

```
Browser ──► Next.js App Router
              │
              ├─► /signup, /login         (Supabase Auth — email/password)
              ├─► /dashboard              (server-rendered, checks profiles.is_paid)
              ├─► POST /api/checkout      (creates Stripe Checkout Session)
              └─► POST /api/webhook       (Stripe → marks paid + sends Resend email)
                                           │
                                  Supabase (profiles)   Resend (transactional email)
```

Payment truth lives in Stripe; `profiles.is_paid` is flipped by the signed webhook, not by the browser. The service role key is only ever used server-side.

## 1. Install

```bash
npm install
```

## 2. Environment

Copy `.env.example` to `.env.local` and fill in every value.

```bash
cp .env.example .env.local
```

## 3. Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Project Settings → API → copy the URL, anon key, and **service role** key into `.env.local`.
3. SQL Editor → paste the contents of `supabase/schema.sql` and run it. This creates the `profiles` table, enables RLS, and auto-creates a profile row on signup.
4. Authentication → Providers → **Email** enabled. For local dev you can disable "Confirm email" so signup logs in immediately.

## 4. Stripe

1. [stripe.com](https://stripe.com) → Dashboard (Test mode).
2. **Products** → create a product + one-time price → copy the `price_...` ID into `NEXT_PUBLIC_STRIPE_PRICE_ID`.
3. **Developers → API keys** → copy the secret key into `STRIPE_SECRET_KEY`.
4. Local webhook forwarding (install the [Stripe CLI](https://stripe.com/docs/stripe-cli)):

   ```bash
   stripe login
   npm run stripe:listen
   ```

   Copy the `whsec_...` it prints into `STRIPE_WEBHOOK_SECRET`.

## 5. Resend

1. [resend.com](https://resend.com) → API Keys → create one → paste into `RESEND_API_KEY`.
2. For production, verify your sending domain and set `RESEND_FROM_EMAIL` to an address on it. For local dev, `onboarding@resend.dev` works out of the box.

## 6. Run

```bash
npm run dev
# in a second terminal:
npm run stripe:listen
```

Open <http://localhost:3000>, sign up, click **Pay & unlock** on the dashboard, and complete checkout with Stripe's test card `4242 4242 4242 4242`. Within a second or two the dashboard flips to "unlocked" and the welcome email arrives.

## File map

| Path | Purpose |
| --- | --- |
| `app/page.tsx` | Landing page |
| `app/signup/`, `app/login/` | Auth pages (Supabase client-side) |
| `app/dashboard/` | Gated page showing paid/unpaid state |
| `app/api/checkout/route.ts` | Creates a Stripe Checkout Session |
| `app/api/webhook/route.ts` | Verifies Stripe signature, flips `is_paid`, sends email |
| `lib/supabase/{client,server,admin}.ts` | Supabase clients (browser / SSR / service role) |
| `lib/stripe.ts` | Stripe SDK instance |
| `lib/email.ts` | Resend send + HTML email template |
| `middleware.ts` | Session refresh + route protection |
| `supabase/schema.sql` | Tables, RLS policies, signup trigger |

## Deploying to Vercel

1. Push to GitHub, import to Vercel.
2. Add every variable from `.env.local` to Vercel's Environment Variables.
3. In Stripe Dashboard → Webhooks → add endpoint `https://YOUR-DOMAIN/api/webhook` listening for `checkout.session.completed`, and put the resulting `whsec_...` into `STRIPE_WEBHOOK_SECRET`.
4. Set `NEXT_PUBLIC_APP_URL` to your production URL.
