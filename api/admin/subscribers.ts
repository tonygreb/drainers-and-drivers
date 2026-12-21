import { isValidTimeZone } from "../../shared/course.js";
import {
  adminJson,
  hasAdminAuthEnv,
  isValidAdminSession,
} from "../_lib/admin-auth.js";
import {
  getClientIp,
  hasBackendEnv,
  isUuid,
  isValidEmail,
  normalizeEmail,
} from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  methodNotAllowed,
  readJson,
} from "../_lib/http.js";
import { issueAccessToken } from "../_lib/issue-token.js";
import { sendSignInEmail } from "../_lib/send.js";
import { getSupabase, type EnrollmentRow } from "../_lib/supabase.js";

export async function POST(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return adminJson({ error: "Admin backend is not configured." }, 503);
  }

  if (!isValidAdminSession(request.headers.get("cookie"))) {
    return adminJson({ error: "Unauthorized" }, 401);
  }

  let body: {
    action?: unknown;
    email?: unknown;
    reason?: unknown;
    enrollmentId?: unknown;
    timezone?: unknown;
  };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return adminJson({ error: "Please send a valid request." }, 400);
  }

  const action = typeof body.action === "string" ? body.action.trim() : "";
  const supabase = getSupabase();

  if (action === "unsubscribe") {
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    if (!isValidEmail(email)) {
      return adminJson({ error: "Please provide a valid email address." }, 400);
    }
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim().slice(0, 200)
        : "admin manual unsubscribe";
    const { error } = await supabase.from("dd_unsubscribed").upsert(
      {
        email,
        reason,
        source: "admin-dashboard",
        ip_address: getClientIp(request),
        unsubscribed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    if (error) return adminJson({ error: "Could not unsubscribe this email." }, 500);
    return adminJson({ ok: true, email });
  }

  if (action === "suppress") {
    const email = normalizeEmail(typeof body.email === "string" ? body.email : "");
    if (!isValidEmail(email)) {
      return adminJson({ error: "Please provide a valid email address." }, 400);
    }
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim().slice(0, 200)
        : "admin manual suppression";
    const { error } = await supabase.from("dd_suppressed").upsert(
      {
        email,
        reason,
        event_type: "admin.manual",
        details: { source: "admin-dashboard" },
        suppressed_at: new Date().toISOString(),
      },
      { onConflict: "email" },
    );
    if (error) return adminJson({ error: "Could not suppress this email." }, 500);
    return adminJson({ ok: true, email });
  }

  const enrollmentId = typeof body.enrollmentId === "string" ? body.enrollmentId.trim() : "";
  if (!isUuid(enrollmentId)) {
    return adminJson({ error: "A valid enrollmentId is required." }, 400);
  }

  if (action === "resend_signin") {
    const { data, error } = await supabase
      .from("dd_enrollments")
      .select("*")
      .eq("id", enrollmentId)
      .maybeSingle();
    if (error || !data) {
      return adminJson({ error: "Enrollment not found." }, 404);
    }
    const enrollment = data as EnrollmentRow;
    if (!enrollment.email_confirmed_at) {
      return adminJson({ error: "This student has not confirmed their email yet." }, 400);
    }
    const issued = await issueAccessToken(enrollment, "signin");
    if (!issued) {
      return adminJson({ error: "Could not issue sign-in link." }, 500);
    }
    const sent = await sendSignInEmail(issued.enrollment, issued.rawToken);
    if (!sent.sent) {
      return adminJson(
        { error: sent.error || "Email could not be sent (address may be unsubscribed or suppressed)." },
        400,
      );
    }
    return adminJson({ ok: true, email: enrollment.email });
  }

  if (action === "update_timezone") {
    if (!isValidTimeZone(body.timezone)) {
      return adminJson({ error: "Please provide a valid IANA time zone." }, 400);
    }
    const timezone = body.timezone.trim();
    const { error } = await supabase
      .from("dd_enrollments")
      .update({ timezone })
      .eq("id", enrollmentId);
    if (error) return adminJson({ error: "Could not update time zone." }, 500);
    return adminJson({ ok: true, timezone });
  }

  if (action === "delete_enrollment") {
    const logDel = await supabase
      .from("dd_email_log")
      .delete()
      .eq("enrollment_id", enrollmentId);
    if (logDel.error) {
      return adminJson({ error: "Could not remove email log rows." }, 500);
    }
    const enrDel = await supabase
      .from("dd_enrollments")
      .delete()
      .eq("id", enrollmentId);
    if (enrDel.error) {
      return adminJson({ error: "Could not delete enrollment." }, 500);
    }
    return adminJson({ ok: true, deleted: enrollmentId });
  }

  return adminJson({ error: "Unknown action." }, 400);
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
