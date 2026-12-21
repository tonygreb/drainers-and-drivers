import {
  STORAGE_BUCKET,
  WORKBOOK_DOWNLOAD_NAME,
  WORKBOOK_OBJECT_KEY,
  findVideoLesson,
  unlockedDayFromEnrollment,
} from "../../shared/course.js";
import { getConfirmedEnrollment } from "./auth.js";
import { hasCourseAuthEnv } from "./env.js";
import { json, missingBackend } from "./http.js";
import { getSupabase } from "./supabase.js";

const WORKBOOK_TTL_SECONDS = 60;
const VIDEO_TTL_SECONDS = 900;

function noStore(response: Response): Response {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function handleWorkbook(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const { data, error } = await getSupabase()
    .storage.from(STORAGE_BUCKET)
    .createSignedUrl(WORKBOOK_OBJECT_KEY, WORKBOOK_TTL_SECONDS, {
      download: WORKBOOK_DOWNLOAD_NAME,
    });

  if (error || !data?.signedUrl) {
    return json({ error: "Could not prepare the workbook download." }, 500);
  }

  return noStore(
    new Response(null, {
      status: 302,
      headers: {
        Location: data.signedUrl,
        "Cache-Control": "no-store",
      },
    }),
  );
}

export async function handleVideo(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const lessonId = new URL(request.url).searchParams.get("lesson")?.trim() ?? "";
  const lesson = findVideoLesson(lessonId);
  if (!lesson) {
    return json({ error: "Unknown lesson." }, 404);
  }

  const unlockedDay = unlockedDayFromEnrollment(access.enrollment.enrolled_at);
  if (lesson.day > unlockedDay) {
    return json({ error: "This lesson is still locked." }, 403);
  }

  const { data, error } = await getSupabase()
    .storage.from(STORAGE_BUCKET)
    .createSignedUrl(lesson.objectKey, VIDEO_TTL_SECONDS);

  if (error || !data?.signedUrl) {
    return json({ error: "Could not prepare this video." }, 500);
  }

  return json({ url: data.signedUrl, expiresIn: VIDEO_TTL_SECONDS });
}
