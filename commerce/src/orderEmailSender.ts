/**
 * Posting the receipt, which is the only part that needs a provider.
 *
 * Three outcomes and no fourth:
 *
 *  - `sent` — the provider accepted it;
 *  - `not-configured` — no key, so nothing was attempted. The order is already
 *    recorded and the customer has Stripe's own receipt, so this is a gap to close,
 *    not a failure to hide;
 *  - `failed` — we tried and it did not work, with the provider's own words.
 *
 * It never throws. An email that fails must not turn a paid order into a 500, or
 * Stripe will retry a payment it has already taken and the shop will argue with
 * itself for three days.
 */
import type { EmailMessage } from "./orderEmail.js";

export type SendResult =
  | { status: "sent"; id: string }
  | { status: "not-configured"; reason: string }
  | { status: "failed"; reason: string };

export interface EmailConfig {
  apiKey: string;
  from: string;
  /** Optional copy to the shop, so a paid order is visible somewhere a human looks. */
  bcc?: string;
}

/** Resend over REST — the same provider the DJ site's booking alerts already use. */
export function emailConfig(env: Record<string, string | undefined>): EmailConfig | null {
  const apiKey = (env.RESEND_API_KEY ?? "").trim();
  const from = (env.ORDER_EMAIL_FROM ?? "").trim();
  if (!apiKey || !from) return null;
  const bcc = (env.ORDER_EMAIL_BCC ?? "").trim();
  return { apiKey, from, ...(bcc ? { bcc } : {}) };
}

export async function sendOrderEmail(
  message: EmailMessage,
  config: EmailConfig | null,
  fetcher: typeof fetch = fetch,
): Promise<SendResult> {
  if (!config) {
    return {
      status: "not-configured",
      reason: "No email provider is configured, so no confirmation was sent. The order is recorded and Stripe emailed its own receipt.",
    };
  }

  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${config.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: config.from,
        to: [message.to],
        ...(config.bcc ? { bcc: [config.bcc] } : {}),
        ...(message.replyTo ? { reply_to: message.replyTo } : {}),
        subject: message.subject,
        text: message.text,
      }),
      signal: AbortSignal.timeout(6000),
    });

    if (!response.ok) {
      /* The provider's own sentence, trimmed: it is the only thing that says
         whether this is a bad key, a bad address or a rate limit. */
      const body = await response.text().catch(() => "");
      let detail = body.slice(0, 200);
      try {
        const parsed = JSON.parse(body) as { message?: unknown; error?: unknown };
        const said = [parsed.message, parsed.error].find((value) => typeof value === "string");
        if (typeof said === "string") detail = said.slice(0, 200);
      } catch {
        /* not JSON; the first 200 characters are still worth keeping */
      }
      return { status: "failed", reason: `The email provider answered ${response.status}${detail ? `: ${detail}` : "."}` };
    }

    const body = (await response.json().catch(() => ({}))) as { id?: unknown };
    return { status: "sent", id: typeof body.id === "string" ? body.id : "" };
  } catch (problem) {
    const aborted = problem instanceof Error && problem.name === "AbortError";
    return {
      status: "failed",
      reason: aborted ? "The email provider took longer than 6 seconds." : "The email provider could not be reached.",
    };
  }
}
