import {
  getClientIp,
  hasBackendEnv,
  isUuid,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import {
  bodyTooLarge,
  html,
  isBodyTooLarge,
  json,
  missingBackend,
  readTextLimited,
} from "./_lib/http.js";
import { checkPublicFormLimits } from "./_lib/rate-limit.js";
import { getSupabase } from "./_lib/supabase.js";

type Resolved = { email: string | null; reason: string; source: string };

/**
 * GET: only a valid per-enrollment access_token is accepted. A bare ?email=
 * on GET is rejected so nobody can unsubscribe another person through a link.
 *
 * POST: a valid access_token (RFC 8058 one-click from the List-Unsubscribe
 * header, or the /unsubscribe page) is accepted, and so is an email address
 * submitted from the /opt-out or /unsubscribe form. POST requests are covered
 * by the persistent rate limiter.
 */
async function resolveEmail(request: Request): Promise<Resolved> {
  const url = new URL(request.url);
  let token = url.searchParams.get("token")?.trim() ?? "";
  let email = url.searchParams.get("email")?.trim() ?? "";
  let reason = url.searchParams.get("reason")?.trim().slice(0, 200) || "one-click unsubscribe";
  let source = "one-click-unsubscribe";

  const contentType = request.headers.get("content-type") ?? "";
  if (request.method === "POST") {
    const raw = await readTextLimited(request);
    if (contentType.includes("application/json") && raw) {
      try {
        const body = JSON.parse(raw) as {
          token?: unknown;
          email?: unknown;
          reason?: unknown;
        };
        if (typeof body.token === "string") token = body.token.trim();
        if (typeof body.email === "string") email = body.email.trim();
        if (typeof body.reason === "string" && body.reason.trim()) {
          reason = body.reason.trim().slice(0, 200);
        }
        source = "unsubscribe-page";
      } catch {
        // Keep query values if the body is not JSON.
      }
    } else if (raw) {
      const params = new URLSearchParams(raw);
      token = params.get("token")?.trim() || token;
      email = params.get("email")?.trim() || email;
      source = "one-click-unsubscribe";
    }
  }

  if (token && isUuid(token)) {
    const supabase = getSupabase();
    const { data } = await supabase
      .from("dd_enrollments")
      .select("email")
      .eq("access_token", token)
      .maybeSingle();
    if (data?.email) {
      return { email: normalizeEmail(data.email), reason, source };
    }
  }

  if (request.method === "POST" && email && isValidEmail(normalizeEmail(email))) {
    return { email: normalizeEmail(email), reason, source: source === "one-click-unsubscribe" ? "opt-out-form" : source };
  }

  return { email: null, reason, source };
}

function confirmationPage(): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Unsubscribed</title>
  </head>
  <body style="margin:0;background:#FFFFFF;color:#142033;font-family:Poppins,Arial,sans-serif;">
    <main style="max-width:560px;margin:0 auto;padding:64px 24px;text-align:center;">
      <p style="letter-spacing:0.16em;text-transform:uppercase;color:#376CBE;font-size:12px;font-weight:600;">Drainers and Drivers</p>
      <h1 style="font-weight:600;font-size:32px;letter-spacing:0.04em;text-transform:uppercase;">You are unsubscribed.</h1>
      <p style="line-height:1.6;color:#31425A;">You have been removed from all course emails.</p>
    </main>
  </body>
</html>`;
}

async function handleUnsubscribe(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend(200);

  let resolved: Resolved;
  try {
    resolved = await resolveEmail(request);
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  const ip = getClientIp(request) ?? "unknown";
  const limit = await checkPublicFormLimits("unsubscribe", ip, resolved.email);
  if (!limit.allowed) {
    return json({ error: "Please wait a few minutes before trying again." }, 429);
  }
  if (!resolved.email) {
    return json(
      {
        error:
          request.method === "GET"
            ? "A valid unsubscribe token is required."
            : "A token or email is required.",
      },
      400,
    );
  }

  const supabase = getSupabase();
  const { error } = await supabase.from("dd_unsubscribed").upsert(
    {
      email: resolved.email,
      reason: resolved.reason,
      source: resolved.source,
      ip_address: ip === "unknown" ? null : ip,
      unsubscribed_at: new Date().toISOString(),
    },
    { onConflict: "email" },
  );

  if (error) {
    return json({ error: "Could not complete unsubscribe." }, 500);
  }

  const accept = request.headers.get("accept") ?? "";
  if (request.method === "GET" && accept.includes("text/html")) {
    return html(confirmationPage());
  }

  return json({
    ok: true,
    message: "You have been removed from all course emails.",
  });
}

export async function GET(request: Request): Promise<Response> {
  return handleUnsubscribe(request);
}

export async function POST(request: Request): Promise<Response> {
  return handleUnsubscribe(request);
}
