import { safeTimeZone, unlockedDayFromEnrollment } from "../shared/course.js";
import { hasCourseAuthEnv } from "./_lib/env.js";
import { getConfirmedEnrollment } from "./_lib/auth.js";
import { json, methodNotAllowed } from "./_lib/http.js";
import { completedLessonsFromMetadata, getSupabase } from "./_lib/supabase.js";

export async function GET(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) {
    return json({
      needsAuth: true,
      error: "Sign up or check your confirmation email to unlock the course.",
    });
  }

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    if (access.status === 401) {
      return json({ error: access.error, needsAuth: true });
    }
    return json({ error: access.error, needsAuth: false }, access.status);
  }

  const enrollment = access.enrollment;
  const unlockedDay = unlockedDayFromEnrollment(enrollment.enrolled_at, safeTimeZone(enrollment.timezone));

  if (enrollment.current_day_unlocked !== unlockedDay) {
    await getSupabase()
      .from("dd_enrollments")
      .update({ current_day_unlocked: unlockedDay })
      .eq("id", enrollment.id);
  }

  return json({
    firstName: enrollment.first_name,
    enrolledAt: enrollment.enrolled_at,
    unlockedDay,
    completedAt: enrollment.completed_at,
    completedLessons: completedLessonsFromMetadata(enrollment.metadata),
    timezone: safeTimeZone(enrollment.timezone),
  });
}

export function POST(): Response {
  return methodNotAllowed(["GET"]);
}
