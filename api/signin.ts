import {
  getClientIp,
  hasCourseAuthEnv,
  honeypotFilled,
  isValidEmail,
  normalizeEmail,
} from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { issueAccessToken } from "./_lib/issue-token.js";
import { checkPublicFormLimits, recentlySent } from "./_lib/rate-limit.js";
import { sendConfirmEmail, sendSignInEmail } from "./_lib/send.js";
import { getSupabase, isEmailSendable, type EnrollmentRow } from "./_lib/supabase.js";

const CHECK_INBOX =
  "Check your inbox. If this address can receive course email, a sign-in or confirmation link is on the way.";

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { email?: unknown; company?: unknown };
  try {
    body = (await readJson(request)) as { email?: unknown; company?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (honeypotFilled(body.company)) {
    return json({ ok: true, message: CHECK_INBOX });
  }

  const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
  if (!isValidEmail(email)) {
    return json({ error: "Please enter a valid email address." }, 400);
  }

  const ip = getClientIp(request) ?? "unknown";
  const limit = await checkPublicFormLimits("signin", ip, email);
  if (!limit.allowed) {
    return json({ error: "Please wait a few minutes before trying again." }, 429);
  }

  const sendable = await isEmailSendable(email);
  if (!sendable) {
    return json({ ok: true, message: CHECK_INBOX });
  }

  const supabase = getSupabase();
  const existing = await supabase
    .from("dd_enrollments")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  if (existing.error) {
    return json({ error: "Could not send a sign-in link." }, 500);
  }

  const enrollment = existing.data as EnrollmentRow | null;
  if (!enrollment) {
    return json({ ok: true, message: CHECK_INBOX });
  }

  if (recentlySent(enrollment.metadata?.lastAccessEmailSentAt, 60_000)) {
    return json({ ok: true, message: CHECK_INBOX });
  }

  const purpose = enrollment.email_confirmed_at ? "signin" : "confirm";
  const issued = await issueAccessToken(enrollment, purpose);
  if (!issued) {
    return json({ error: "Could not send a sign-in link." }, 500);
  }

  const sent =
    purpose === "signin"
      ? await sendSignInEmail(issued.enrollment, issued.rawToken)
      : await sendConfirmEmail(issued.enrollment, issued.rawToken);

  if (!sent.sent && sent.error) {
    return json({ error: "Could not send a sign-in link. Please try again." }, 500);
  }

  return json({ ok: true, message: CHECK_INBOX });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
