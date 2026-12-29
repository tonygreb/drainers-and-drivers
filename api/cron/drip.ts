import { createHash, timingSafeEqual } from "node:crypto";
import {
  localHourInTimeZone,
  safeTimeZone,
  unlockedDayFromEnrollment,
} from "../../shared/course.js";
import { nextDueDripSlot } from "../../shared/drip.js";
import { hasBackendEnv } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { logKeysFor, sendScheduledEmail } from "../_lib/send.js";
import { getSupabase, isEmailSendable, type EnrollmentRow } from "../_lib/supabase.js";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const left = createHash("sha256").update(header).digest();
  const right = createHash("sha256").update("Bearer " + secret).digest();
  return timingSafeEqual(left, right);
}

async function sentKeysFor(enrollmentId: string): Promise<Set<string> | null> {
  const { data, error } = await getSupabase()
    .from("dd_email_log")
    .select("template_key, status")
    .eq("enrollment_id", enrollmentId)
    .eq("status", "sent");
  if (error) return null;
  return new Set((data ?? []).map((row: { template_key: string | null }) => row.template_key ?? ""));
}

export async function GET(request: Request): Promise<Response> {
  if (!authorized(request)) {
    return json({ error: "Unauthorized" }, 401);
  }
  if (!hasBackendEnv()) return missingBackend();

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("dd_enrollments")
    .select("*")
    .not("email_confirmed_at", "is", null);

  if (error) {
    return json({ error: "Could not load enrollments." }, 500);
  }

  const enrollments = (data ?? []) as EnrollmentRow[];
  const now = new Date();
  let sent = 0;
  let skipped = 0;
  let failed = 0;

  for (const enrollment of enrollments) {
    if (!enrollment.email_confirmed_at) {
      skipped += 1;
      continue;
    }

    const sendable = await isEmailSendable(enrollment.email);
    if (!sendable) {
      skipped += 1;
      continue;
    }

    const timeZone = safeTimeZone(enrollment.timezone);
    const dayNum = unlockedDayFromEnrollment(enrollment.enrolled_at, timeZone, now);
    const localHour = localHourInTimeZone(timeZone, now);

    await supabase
      .from("dd_enrollments")
      .update({ current_day_unlocked: dayNum })
      .eq("id", enrollment.id);

    const sentKeys = await sentKeysFor(enrollment.id);
    if (!sentKeys) {
      failed += 1;
      continue;
    }

    // Send the earliest due email for the current local day that has not been
    // sent yet, and at most one email per student per hourly run so nothing
    // arrives at the same instant. Past-day slots are not replayed.
    const next = nextDueDripSlot(dayNum, localHour, (slotKey) =>
      logKeysFor(slotKey).some((key) => sentKeys.has(key)),
    );

    if (!next) {
      skipped += 1;
      continue;
    }

    const result = await sendScheduledEmail(enrollment, next.key);
    if (result.sent) {
      sent += 1;
    } else if (result.skipped) {
      skipped += 1;
    } else {
      failed += 1;
    }
  }

  return json({
    ok: true,
    checked: enrollments.length,
    sent,
    skipped,
    failed,
  });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
