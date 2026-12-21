import { getConfirmedEnrollment } from "./_lib/auth.js";
import { getClientIp, hasCourseAuthEnv } from "./_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  json,
  methodNotAllowed,
  missingBackend,
  readJson,
} from "./_lib/http.js";
import { takeRateLimit, FIFTEEN_MINUTES_MS } from "./_lib/rate-limit.js";
import { getSupabase } from "./_lib/supabase.js";
import { isValidTimeZone } from "../shared/course.js";

export async function POST(request: Request): Promise<Response> {
  if (!hasCourseAuthEnv()) return missingBackend();

  let body: { timezone?: unknown };
  try {
    body = (await readJson(request)) as { timezone?: unknown };
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return json({ error: "Please send a valid request." }, 400);
  }

  const access = await getConfirmedEnrollment(request);
  if (!access.enrollment) {
    return json({ error: access.error, needsAuth: access.status === 401 }, access.status);
  }

  const ip = getClientIp(request) ?? "unknown";
  const limit = await takeRateLimit("timezone:" + access.enrollment.id + ":" + ip, 20, FIFTEEN_MINUTES_MS);
  if (!limit.allowed) {
    return json({ error: "Please wait a few minutes before trying again." }, 429);
  }

  if (!isValidTimeZone(body.timezone)) {
    return json({ error: "Please choose a valid time zone." }, 400);
  }
  const timezone = body.timezone.trim();

  const { error } = await getSupabase()
    .from("dd_enrollments")
    .update({ timezone })
    .eq("id", access.enrollment.id);

  if (error) {
    return json({ error: "Could not save your time zone." }, 500);
  }

  return json({ ok: true, timezone });
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
