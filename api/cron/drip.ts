import { createHash, timingSafeEqual } from "node:crypto";
import { unlockedDayFromEnrollment } from "../../shared/course.js";
import { hasBackendEnv } from "../_lib/env.js";
import { json, methodNotAllowed, missingBackend } from "../_lib/http.js";
import { sendDayEmail } from "../_lib/send.js";
import { getSupabase, isEmailSendable, type EnrollmentRow } from "../_lib/supabase.js";

function authorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const left = createHash("sha256").update(header).digest();
  const right = createHash("sha256").update(`Bearer ${secret}`).digest();
  return timingSafeEqual(left, right);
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
    .not("email_confirmed_at", "is", null)
    .lt("last_day_emailed", 5);

  if (error) {
    return json({ error: "Could not load enrollments." }, 500);
  }

  const enrollments = (data ?? []) as EnrollmentRow[];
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

    const dueDay = unlockedDayFromEnrollment(enrollment.enrolled_at);
    await supabase
      .from("dd_enrollments")
      .update({ current_day_unlocked: dueDay })
      .eq("id", enrollment.id);

    for (let day = Math.max(enrollment.last_day_emailed + 1, 2); day <= dueDay; day += 1) {
      if (day < 2 || day > 5) continue;
      const result = await sendDayEmail(enrollment, day);
      if (result.sent) {
        sent += 1;
        continue;
      }
      if (result.skipped) {
        skipped += 1;
        if (result.skipped === "not-sendable") break;
        continue;
      }
      failed += 1;
      break;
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
