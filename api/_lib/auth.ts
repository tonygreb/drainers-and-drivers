import { readSessionEnrollmentId } from "./session.js";
import {
  getSupabase,
  isEmailSendable,
  type EnrollmentRow,
} from "./supabase.js";

export async function getConfirmedEnrollment(
  request: Request,
): Promise<
  | { enrollment: EnrollmentRow; error?: undefined; status?: undefined }
  | { enrollment?: undefined; error: string; status: number }
> {
  const enrollmentId = readSessionEnrollmentId(request.headers.get("cookie"));
  if (!enrollmentId) {
    return { error: "Sign up or check your confirmation email to unlock the course.", status: 401 };
  }

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("dd_enrollments")
    .select("*")
    .eq("id", enrollmentId)
    .maybeSingle();

  if (error) {
    return { error: "Could not load this course.", status: 500 };
  }

  const enrollment = data as EnrollmentRow | null;
  if (!enrollment?.email_confirmed_at) {
    return { error: "Sign up or check your confirmation email to unlock the course.", status: 401 };
  }

  const sendable = await isEmailSendable(enrollment.email);
  if (!sendable) {
    return { error: "This course is not available for this email address.", status: 403 };
  }

  return { enrollment };
}
