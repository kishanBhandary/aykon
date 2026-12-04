export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
};

/**
 * Sends transactional email via Resend REST API when RESEND_API_KEY is set.
 * Falls back cleanly with a structured log if email credentials are not yet configured.
 */
export async function sendEmail({ to, subject, html }: SendEmailInput): Promise<{ sent: boolean; reason?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "AYKON Foundation Trust <noreply@aykonfoundation.org>";

  if (!apiKey || apiKey.includes("re_xxxxxxxx")) {
    console.info("[Email skipped - RESEND_API_KEY not configured]", { to, subject });
    return { sent: false, reason: "RESEND_API_KEY not configured" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, html }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Email API error:", text);
      return { sent: false, reason: "Email provider returned an error" };
    }

    return { sent: true };
  } catch (err) {
    console.error("Email send failed:", err);
    return { sent: false, reason: "Network error" };
  }
}
