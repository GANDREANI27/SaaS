import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function sendWelcomeEmail(to: string) {
  const from = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev";

  return resend.emails.send({
    from: `Newsletter <${from}>`,
    to,
    subject: "Welcome aboard ✨ Your membership is unlocked",
    html: welcomeEmailHtml(to),
    text: welcomeEmailText(to),
  });
}

function welcomeEmailHtml(email: string) {
  return `
  <!doctype html>
  <html>
    <body style="margin:0;padding:0;background:#f9fafb;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111827;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
        <tr>
          <td align="center">
            <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;">
              <tr>
                <td style="padding:28px 32px;background:linear-gradient(135deg,#eef2ff,#ffffff);">
                  <p style="margin:0;font-size:14px;color:#4f46e5;font-weight:600;letter-spacing:.02em;">◆ NEWSLETTER</p>
                  <h1 style="margin:12px 0 6px 0;font-size:24px;line-height:1.25;color:#111827;">Welcome aboard ✨</h1>
                  <p style="margin:0;color:#6b7280;font-size:14px;">Your membership is officially unlocked.</p>
                </td>
              </tr>
              <tr>
                <td style="padding:24px 32px 8px 32px;">
                  <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#374151;">
                    Hey 👋 — thanks for completing your payment. This email confirms
                    your access to the newsletter is now active for
                    <strong>${escapeHtml(email)}</strong>.
                  </p>
                  <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#374151;">
                    We're glad to have you in. You'll start receiving our curated
                    drops directly in this inbox — no extra steps needed.
                  </p>
                </td>
              </tr>
              <tr>
                <td style="padding:8px 32px 28px 32px;">
                  <a href="${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard"
                    style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:500;font-size:14px;padding:12px 20px;border-radius:12px;">
                    Open your dashboard
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:20px 32px 28px 32px;border-top:1px solid #f3f4f6;">
                  <p style="margin:0;color:#9ca3af;font-size:12px;">
                    You're receiving this because you just completed a purchase.
                    If that wasn't you, reply to this email and we'll sort it out.
                  </p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;
}

function welcomeEmailText(email: string) {
  return `Welcome aboard!

Your membership is officially unlocked for ${email}.

Thanks for completing your payment — you'll start receiving our newsletter here.

Open your dashboard: ${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/dashboard
`;
}

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
