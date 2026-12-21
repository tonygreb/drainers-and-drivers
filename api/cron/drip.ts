import { createHash, timingSafeEqual } from "node:crypto";
import {
  localHourInTimeZone,
  safeTimeZone,
  unlockedDayFromEnrollment,
} from "../../shared/course.js";
import { hasBackendEnv } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import {
  logKeysFor,
  sendScheduledEmail,
  type ScheduledEmailKey,
} from "../_lib/send.js";
import { getSupabase, isEmailSendable, type EnrollmentRow } from "../_lib/supabase.js";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const left = createHash("sha256").update(header).digest();
  const right = createHash("sha256").update("Bearer " + secret).digest();
  return timingSafeEqual(left, right);
}

type Slot = { key: ScheduledEmailKey; day: number; hour: number };

/** Morning emails go out from 7:00 AM local, evening emails from 7:00 PM local. */
const SCHEDULE: Slot[] = [
  { key: "day1_evening", day: 1, hour: 19 },
  { key: "day2_morning", day: 2, hour: 7 },
  { key: "day2_evening", day: 2, hour: 19 },
  { key: "day3_morning", day: 3, hour: 7 },
  { key: "day3_evening", day: 3, hour: 19 },
  { key: "day4_morning", day: 4, hour: 7 },
  { key: "day4_evening", day: 4, hour: 19 },
  { key: "day5_morning", day: 5, hour: 7 },
];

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

    // Send the earliest due email that has not been sent yet, and at most one
    // email per student per hourly run so nothing arrives at the same instant.
    const next = SCHEDULE.find(
      (slot) =>
        dayNum >= slot.day &&
        (dayNum > slot.day || localHour >= slot.hour) &&
        !logKeysFor(slot.key).some((key) => sentKeys.has(key)),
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
