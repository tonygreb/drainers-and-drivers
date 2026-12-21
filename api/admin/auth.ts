import { Resend } from "resend";
import { renderAdminMagicLinkEmail } from "../../emails/templates.js";
import {
  adminJson,
  adminSessionCookie,
  clearAdminSessionCookie,
  createAdminMagicToken,
  createAdminSessionValue,
  getAdminEmail,
  hasAdminAuthEnv,
  verifyAdminMagicToken,
  verifyAdminPassword,
} from "../_lib/admin-auth.js";
import { getClientIp, getFromEmail, getSiteUrl, hasBackendEnv } from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  methodNotAllowed,
  readJson,
} from "../_lib/http.js";
import { FIFTEEN_MINUTES_MS, takeRateLimit } from "../_lib/rate-limit.js";

function redirectAdmin(location: string, cookie?: string): Response {
  const headers = new Headers({
    Location: location,
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

export async function GET(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return redirectAdmin("/admin?error=unavailable");
  }

  const url = new URL(request.url);
  const token = url.searchParams.get("token")?.trim() ?? "";
  if (!token) {
    return redirectAdmin("/admin?error=invalid");
  }

  const verified = verifyAdminMagicToken(token);
  if (!verified.valid) {
    return redirectAdmin("/admin?error=invalid");
  }

  // Enforce single-use across serverless instances via dd_rate_limits (limit 1 for 20 minutes).
  const oneTime = await takeRateLimit(
    "admin-magic-used:" + verified.nonce,
    1,
    20 * 60 * 1000,
  );
  if (!oneTime.allowed) {
    return redirectAdmin("/admin?error=used");
  }

  const sessionValue = createAdminSessionValue();
  if (!sessionValue) {
    return redirectAdmin("/admin?error=unavailable");
  }

  return redirectAdmin("/admin", adminSessionCookie(sessionValue, request));
}

export async function POST(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return adminJson({ error: "Admin authentication is not configured." }, 503);
  }

  let body: { action?: unknown; password?: unknown };
  try {
    body = (await readJson(request)) as { action?: unknown; password?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return adminJson({ error: "Please send a valid request." }, 400);
  }

  const action = typeof body.action === "string" ? body.action.trim() : "";
  const ip = getClientIp(request) ?? "unknown";

  if (action === "logout") {
    return adminJson(
      { ok: true },
      200,
      { "Set-Cookie": clearAdminSessionCookie(request) },
    );
  }

  if (action === "request_link") {
    const ipLimit = await takeRateLimit("admin-link-ip:" + ip, 5, FIFTEEN_MINUTES_MS);
    const globalLimit = await takeRateLimit("admin-link-global", 5, FIFTEEN_MINUTES_MS);
    if (!ipLimit.allowed || !globalLimit.allowed) {
      return adminJson({ error: "Please wait a few minutes before requesting another login link." }, 429);
    }

    const apiKey = process.env.RESEND_API_KEY?.trim();
    if (!apiKey) {
      return adminJson({ error: "Email delivery is not configured." }, 503);
    }

    const token = createAdminMagicToken();
    if (!token) {
      return adminJson({ error: "Could not create login link." }, 500);
    }

    const siteUrl = getSiteUrl();
    const loginUrl = `${siteUrl}/api/admin/auth?token=${encodeURIComponent(token)}`;
    const rendered = renderAdminMagicLinkEmail({ loginUrl, siteUrl });
    const adminEmail = getAdminEmail();

    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: getFromEmail(),
      to: [adminEmail],
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    });

    if (error || !data?.id) {
      return adminJson({ error: "Could not send login link. Please try again." }, 500);
    }

    return adminJson({
      ok: true,
      message: `A one-time login link has been sent to ${adminEmail}. It expires in 15 minutes.`,
    });
  }

  if (action === "login") {
    const ipLimit = await takeRateLimit("admin-pw-ip:" + ip, 5, FIFTEEN_MINUTES_MS);
    if (!ipLimit.allowed) {
      return adminJson({ error: "Too many login attempts. Please wait 15 minutes and try again." }, 429);
    }

    const password = typeof body.password === "string" ? body.password : "";
    if (!verifyAdminPassword(password)) {
      return adminJson({ error: "Invalid password." }, 401);
    }

    const sessionValue = createAdminSessionValue();
    if (!sessionValue) {
      return adminJson({ error: "Could not create admin session." }, 500);
    }

    return adminJson(
      { ok: true },
      200,
      { "Set-Cookie": adminSessionCookie(sessionValue, request) },
    );
  }

  return adminJson({ error: "Unknown action." }, 400);
}

export function PUT(): Response {
  return methodNotAllowed(["GET", "POST"]);
}
