import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendWelcomeEmail } from "@/lib/email";

// Stripe requires the raw request body to verify the signature.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature" }, { status: 400 });
  }

  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 500 });
  }

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err: any) {
    console.error("Stripe signature verification failed:", err.message);
    return NextResponse.json({ error: `Invalid signature: ${err.message}` }, { status: 400 });
  }

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id ?? session.client_reference_id ?? null;
      const email =
        session.customer_details?.email ?? session.metadata?.user_email ?? session.customer_email;

      if (!userId) {
        console.warn("checkout.session.completed without user_id");
        return NextResponse.json({ received: true });
      }
      if (session.payment_status !== "paid") {
        return NextResponse.json({ received: true });
      }

      const supabase = createAdminClient();

      // Upsert paid state. Using upsert so first-time payers get a row created.
      const { error: dbError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: userId,
            email,
            is_paid: true,
            paid_at: new Date().toISOString(),
            stripe_customer_id:
              typeof session.customer === "string" ? session.customer : null,
          },
          { onConflict: "id" }
        );

      if (dbError) {
        console.error("Supabase upsert error:", dbError);
        // Return 500 so Stripe retries the webhook.
        return NextResponse.json({ error: dbError.message }, { status: 500 });
      }

      if (email) {
        try {
          await sendWelcomeEmail(email);
        } catch (mailErr) {
          console.error("Resend email error:", mailErr);
          // Don't fail the webhook just because mail failed — DB is the source of truth.
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error("Webhook handler error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
