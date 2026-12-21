import { EMAIL_TEMPLATE_DEFS } from "../../emails/templates.js";
import { safeTimeZone } from "../../shared/course.js";
import {
  adminJson,
  getAdminEmail,
  hasAdminAuthEnv,
  isValidAdminSession,
} from "../_lib/admin-auth.js";
import { hasBackendEnv } from "../_lib/env.js";
import { methodNotAllowed } from "../_lib/http.js";
import { getSupabase, type EnrollmentRow } from "../_lib/supabase.js";

type UnsubRow = {
  id: string;
  email: string;
  reason: string | null;
  source: string | null;
  unsubscribed_at: string;
};

type SuppRow = {
  id: string;
  email: string;
  reason: string | null;
  event_type: string | null;
  suppressed_at: string;
};

type LogRow = {
  id: string;
  enrollment_id: string | null;
  email: string;
  day_number: number | null;
  template_key: string | null;
  subject: string | null;
  resend_email_id: string | null;
  status: string;
  error: string | null;
  sent_at: string;
};

type TemplateRow = {
  template_key: string;
  subject: string;
  body_text: string;
  updated_at: string;
};

export async function GET(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return adminJson({ error: "Admin backend is not configured." }, 503);
  }

  if (!isValidAdminSession(request.headers.get("cookie"))) {
    return adminJson({ error: "Unauthorized" }, 401);
  }

  const supabase = getSupabase();
  const [enrRes, unsubRes, suppRes, logRes, tmplRes] = await Promise.all([
    supabase.from("dd_enrollments").select("*").order("enrolled_at", { ascending: false }).limit(500),
    supabase.from("dd_unsubscribed").select("id, email, reason, source, unsubscribed_at").order("unsubscribed_at", { ascending: false }).limit(500),
    supabase.from("dd_suppressed").select("id, email, reason, event_type, suppressed_at").order("suppressed_at", { ascending: false }).limit(500),
    supabase.from("dd_email_log").select("id, enrollment_id, email, day_number, template_key, subject, resend_email_id, status, error, sent_at").order("sent_at", { ascending: false }).limit(100),
    supabase.from("dd_email_templates").select("template_key, subject, body_text, updated_at"),
  ]);

  if (enrRes.error || unsubRes.error || suppRes.error || logRes.error || tmplRes.error) {
    return adminJson({ error: "Could not load admin data." }, 500);
  }

  const enrollmentsRaw = (enrRes.data ?? []) as EnrollmentRow[];
  const unsubscribed = (unsubRes.data ?? []) as UnsubRow[];
  const suppressed = (suppRes.data ?? []) as SuppRow[];
  const emailLog = (logRes.data ?? []) as LogRow[];
  const overrides = (tmplRes.data ?? []) as TemplateRow[];

  const unsubSet = new Set(unsubscribed.map((u) => u.email.trim().toLowerCase()));
  const suppSet = new Set(suppressed.map((s) => s.email.trim().toLowerCase()));

  const sentByEnrollment = new Map<string, number>();
  let totalSent = 0;
  for (const row of emailLog) {
    if (row.status === "sent") {
      totalSent += 1;
      if (row.enrollment_id) {
        sentByEnrollment.set(row.enrollment_id, (sentByEnrollment.get(row.enrollment_id) ?? 0) + 1);
      }
    }
  }

  const enrollments = enrollmentsRaw.map((row) => {
    const emailLower = row.email.trim().toLowerCase();
    return {
      id: row.id,
      email: row.email,
      first_name: row.first_name,
      confirmed_at: row.email_confirmed_at,
      timezone: safeTimeZone(row.timezone),
      created_at: row.enrolled_at,
      current_day_unlocked: row.current_day_unlocked,
      last_day_emailed: row.last_day_emailed,
      unsubscribed: unsubSet.has(emailLower),
      suppressed: suppSet.has(emailLower),
      emails_sent_count: sentByEnrollment.get(row.id) ?? 0,
    };
  });

  const overrideMap = new Map(overrides.map((o) => [o.template_key, o]));
  const templates = EMAIL_TEMPLATE_DEFS.map((def) => {
    const ov = overrideMap.get(def.key);
    return {
      template_key: def.key,
      label: def.label,
      schedule: def.schedule,
      subject: ov?.subject ?? def.defaultSubject,
      body_text: ov?.body_text ?? def.defaultBodyText,
      default_subject: def.defaultSubject,
      default_body_text: def.defaultBodyText,
      customized: Boolean(ov),
      updated_at: ov?.updated_at ?? null,
    };
  });

  return adminJson({
    adminEmail: getAdminEmail(),
    counts: {
      total: enrollments.length,
      confirmed: enrollments.filter((e) => Boolean(e.confirmed_at)).length,
      unsubscribed: unsubscribed.length,
      suppressed: suppressed.length,
      emailsSent: totalSent,
    },
    enrollments,
    unsubscribed,
    suppressed,
    emailLog,
    templates,
  });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
