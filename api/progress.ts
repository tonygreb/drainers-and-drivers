import {
  ALL_LESSON_IDS,
  COURSE_DAYS,
  VIDEO_LESSON_IDS,
  safeTimeZone,
  unlockedDayFromEnrollment,
} from "../shared/course.js";
import { getConfirmedEnrollment } from "./_lib/auth.js";
import { hasCourseAuthEnv } from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { getSupabase } from "./_lib/supabase.js";

const allowedIds = new Set(ALL_LESSON_IDS);

function lessonDay(lessonId: string): number | null {
  for (const day of COURSE_DAYS) {
    if (day.lessons.some((lesson) => lesson.id === lessonId)) return day.day;
  }
  return null;
}

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { completedLessons?: unknown };
  try {
    body = (await readJson(request)) as { completedLessons?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  if (!Array.isArray(body.completedLessons)) {
    return json({ error: "completedLessons must be a list." }, 400);
  }

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const enrollment = access.enrollment;
  const unlockedDay = unlockedDayFromEnrollment(enrollment.enrolled_at, safeTimeZone(enrollment.timezone));
  const completedLessons = [
    ...new Set(
      body.completedLessons.filter((item): item is string => {
        if (typeof item !== "string" || !allowedIds.has(item)) return false;
        const day = lessonDay(item);
        return day !== null && day <= unlockedDay;
      }),
    ),
  ];

  const allVideosDone = VIDEO_LESSON_IDS.every((id) => completedLessons.includes(id));
  const metadata = {
    ...(enrollment.metadata ?? {}),
    completedLessons,
  };

  const update = await getSupabase()
    .from("dd_enrollments")
    .update({
      metadata,
      completed_at: allVideosDone
        ? enrollment.completed_at ?? new Date().toISOString()
        : null,
      current_day_unlocked: unlockedDay,
    })
    .eq("id", enrollment.id);

  if (update.error) {
    return json({ error: "Could not save progress." }, 500);
  }

  return json({
    ok: true,
    completedLessons,
    completedAt: allVideosDone
      ? enrollment.completed_at ?? new Date().toISOString()
      : null,
  });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
