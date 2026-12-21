import {
  getClientIp,
  hasCourseAuthEnv,
  honeypotFilled,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import { json, methodNotAllowed, missingBackend, readJson } from "./_lib/http.js";
import { issueAccessToken } from "./_lib/issue-token.js";
import { recentlySent, takeRateLimit } from "./_lib/rate-limit.js";
import { sendConfirmEmail, sendSignInEmail } from "./_lib/send.js";
import { getSupabase, isEmailSendable, type EnrollmentRow } from "./_lib/supabase.js";

type EnrollBody = {
  firstName?: unknown;
  email?: unknown;
  company?: unknown;
  utmSource?: unknown;
  utmMedium?: unknown;
  utmCampaign?: unknown;
};

const CHECK_INBOX =
  "Check your inbox to confirm your email. If this address can receive course email, a confirmation or sign-in link is on the way.";

function asOptionalString(value: unknown, max = 120): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function inboxResponse(email: string): Response {
  return json({
    ok: true,
    needsConfirmation: true,
    email,
    message: CHECK_INBOX,
  });
}

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: EnrollBody;
  try {
    body = (await readJson(request)) as EnrollBody;
  } catch {
    return json({ error: "Please send a valid request." }, 400);
  }

  if (honeypotFilled(body.company)) {
    return inboxResponse("");
  }

  const firstName = asOptionalString(body.firstName, 80);
  const emailRaw = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(emailRaw);

  if (!firstName) {
    return json({ error: "Please enter your first name." }, 400);
  }
  if (!isValidEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const ip = getClientIp(request) ?? "unknown";
  const ipLimit = takeRateLimit(`enroll-ip:${ip}`, 8, 15 * 60 * 1000);
  const emailLimit = takeRateLimit(`enroll-email:${email}`, 5, 15 * 60 * 1000);
  if (!ipLimit.allowed || !emailLimit.allowed) {
    return json({ error: "Please wait a few minutes before trying again." }, 429);
  }

  const supabase = getSupabase();

  // A fresh signup is a request to receive the confirmation email.
  await supabase.from("dd_unsubscribed").delete().eq("email", email);

  const sendable = await isEmailSendable(email);
  if (!sendable) {
    return inboxResponse(email);
  }

  const existing = await supabase
    .from("dd_enrollments")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (existing.error) {
    return json({ error: "Could not save your enrollment." }, 500);
  }

  let enrollment = existing.data as EnrollmentRow | null;

  if (!enrollment) {
    const inserted = await supabase
      .from("dd_enrollments")
      .insert({
        email,
        first_name: firstName,
        source: "drainersanddrivers.com",
        utm_source: asOptionalString(body.utmSource),
        utm_medium: asOptionalString(body.utmMedium),
        utm_campaign: asOptionalString(body.utmCampaign),
        ip_address: ip === "unknown" ? null : ip,
        current_day_unlocked: 1,
        last_day_emailed: 0,
        email_confirmed_at: null,
        confirm_token_hash: null,
        confirm_token_expires_at: null,
        confirmed_ip: null,
      })
      .select("*")
      .single();

    if (inserted.error) {
      const raced = await supabase
        .from("dd_enrollments")
        .select("*")
        .eq("email", email)
        .maybeSingle();
      if (raced.error || !raced.data) {
        return json({ error: "Could not save your enrollment." }, 500);
      }
      enrollment = raced.data as EnrollmentRow;
    } else {
      enrollment = inserted.data as EnrollmentRow;
    }
  } else if (!enrollment.email_confirmed_at && enrollment.first_name !== firstName) {
    const updated = await supabase
      .from("dd_enrollments")
      .update({ first_name: firstName })
      .eq("id", enrollment.id)
      .select("*")
      .single();
    if (!updated.error && updated.data) {
      enrollment = updated.data as EnrollmentRow;
    }
  }

  if (recentlySent(enrollment.metadata?.lastAccessEmailSentAt, 60_000)) {
    return inboxResponse(email);
  }

  const purpose = enrollment.email_confirmed_at ? "signin" : "confirm";
  const issued = await issueAccessToken(enrollment, purpose);
  if (!issued) {
    return json({ error: "Could not start email confirmation." }, 500);
  }

  const sent =
    purpose === "signin"
      ? await sendSignInEmail(issued.enrollment, issued.rawToken)
      : await sendConfirmEmail(issued.enrollment, issued.rawToken);

  if (!sent.sent && sent.error) {
    return json({ error: "Could not send the confirmation email. Please try again." }, 500);
  }

  return inboxResponse(email);
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
