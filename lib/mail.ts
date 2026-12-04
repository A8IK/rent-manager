import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM =
  process.env.RESEND_FROM || "Rent Manager <onboarding@resend.dev>";

export async function sendPasswordResetEmail(
  to: string,
  resetUrl: string
): Promise<{ ok: boolean; error?: string }> {
  if (!resend) {
    console.log("[mail] RESEND_API_KEY missing. Reset URL:", resetUrl);
    return { ok: false, error: "Email service not configured" };
  }
  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: "Reset your password",
      html: `
        <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;color:#111">
          <h2 style="margin:0 0 16px">Reset your password</h2>
          <p>Click the button below to reset your password. This link expires in 1 hour.</p>
          <p style="margin:24px 0">
            <a href="${resetUrl}" style="background:#111;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;display:inline-block">Reset Password</a>
          </p>
          <p style="color:#666;font-size:13px">If the button does not work, copy this link:<br/>${resetUrl}</p>
          <p style="color:#666;font-size:13px">If you did not request this, you can ignore this email.</p>
        </div>
      `,
    });
    return { ok: true };
  } catch (e) {
    console.error("[mail] send failed", e);
    return { ok: false, error: "Send failed" };
  }
}
