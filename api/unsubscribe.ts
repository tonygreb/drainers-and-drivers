import {
  getClientIp,
  hasBackendEnv,
  isUuid,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import { html, json, missingBackend } from "./_lib/http.js";
import { getSupabase } from "./_lib/supabase.js";

async function resolveEmail(
  request: Request,
): Promise<{ email: string | null; reason: string; source: string }> {
  const url = new URL(request.url);
  let token = url.searchParams.get("token")?.trim() ?? "";
  let email = url.searchParams.get("email")?.trim() ?? "";
  let reason = url.searchParams.get("reason")?.trim() || "one-click unsubscribe";
  let source = "one-click-unsubscribe";

  const contentType = request.headers.get("content-type") ?? "";
  if (request.method === "POST") {
    const raw = await request.text();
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
          reason = body.reason.trim();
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

  if (email && isValidEmail(normalizeEmail(email))) {
    return { email: normalizeEmail(email), reason, source };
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
  <body style="margin:0;background:#111110;color:#F6F2EA;font-family:Georgia,serif;">
    <main style="max-width:560px;margin:0 auto;padding:64px 24px;">
      <p style="letter-spacing:0.16em;text-transform:uppercase;color:#C69C6D;font-family:Arial,sans-serif;font-size:12px;">Drainers and Drivers</p>
      <h1 style="font-weight:400;font-size:36px;">You are unsubscribed.</h1>
      <p style="font-family:Arial,sans-serif;line-height:1.6;color:#EFE9DE;">You have been removed from all course emails.</p>
    </main>
  </body>
</html>`;
}

async function handleUnsubscribe(request: Request): Promise<Response> {
  if (!hasBackendEnv()) return missingBackend(200);

  const resolved = await resolveEmail(request);
  if (!resolved.email) {
    return json({ error: "A token or email is required." }, 400);
  }

  const supabase = getSupabase();
  const { error } = await supabase.from("dd_unsubscribed").upsert(
    {
      email: resolved.email,
      reason: resolved.reason,
      source: resolved.source,
      ip_address: getClientIp(request),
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
