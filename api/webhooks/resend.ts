import { Resend, type WebhookEventPayload } from "resend";
import { hasBackendEnv, normalizeEmail } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { getSupabase } from "../_lib/supabase.js";

function headerValue(request: Request, names: string[]): string {
  for (const name of names) {
    const value = request.headers.get(name);
    if (value) return value;
  }
  return "";
}

function recipientsFromEvent(event: WebhookEventPayload): string[] {
  if (!("data" in event) || !event.data || typeof event.data !== "object") {
    return [];
  }
  const data = event.data as { to?: unknown; email?: unknown };
  const values: string[] = [];
  if (Array.isArray(data.to)) {
    for (const item of data.to) {
      if (typeof item === "string") values.push(item);
    }
  } else if (typeof data.to === "string") {
    values.push(data.to);
  }
  if (typeof data.email === "string") values.push(data.email);
  return [...new Set(values.map((value) => normalizeEmail(value)).filter(Boolean))];
}

export async function POST(request: Request): Promise<Response> {
  const payload = await request.text();
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
  let event: WebhookEventPayload;

  if (!secret) {
    return json({ error: "Webhook verification is not configured." }, 503);
  }

  if (secret) {
    const apiKey = process.env.RESEND_API_KEY?.trim() || "re_webhook_verify";
    const resend = new Resend(apiKey);
    try {
      event = resend.webhooks.verify({
        payload,
        headers: {
          id: headerValue(request, ["svix-id", "webhook-id"]),
          timestamp: headerValue(request, ["svix-timestamp", "webhook-timestamp"]),
          signature: headerValue(request, ["svix-signature", "webhook-signature"]),
        },
        webhookSecret: secret,
      });
    } catch {
      return json({ error: "Invalid webhook signature." }, 400);
    }
  } else {
    try {
      event = JSON.parse(payload) as WebhookEventPayload;
    } catch {
      return json({ error: "Invalid webhook payload." }, 400);
    }
  }

  if (event.type !== "email.bounced" && event.type !== "email.complained") {
    return json({ ok: true, ignored: true });
  }

  if (!hasBackendEnv()) return missingBackend();

  const emails = recipientsFromEvent(event);
  if (emails.length === 0) {
    return json({ ok: true, ignored: true });
  }

  const supabase = getSupabase();
  const reason =
    event.type === "email.complained" ? "spam complaint" : "hard bounce";

  for (const email of emails) {
    const { error } = await supabase.from("dd_suppressed").upsert(
      {
        email,
        reason,
        event_type: event.type,
        details: event.data ?? {},
        suppressed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    if (error) {
      return json({ error: "Could not suppress recipient." }, 500);
    }
  }

  return json({ ok: true, suppressed: emails.length });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
