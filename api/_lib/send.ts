import { Resend } from "resend";
import {
  renderConfirmEmail,
  renderDayEmail,
  renderSignInEmail,
  type RenderedEmail,
} from "../../emails/templates.js";
import { getFromEmail, getSiteUrl } from "./env.js";
import {
  getSupabase,
  isEmailSendable,
  isEmailSuppressed,
  type EnrollmentRow,
} from "./supabase.js";

function courseLinks(enrollment: EnrollmentRow) {
  const siteUrl = getSiteUrl();
  return {
    siteUrl,
    courseUrl: `${siteUrl}/course`,
    unsubscribeUrl: `${siteUrl}/unsubscribe?token=${enrollment.access_token}`,
    confirmBase: `${siteUrl}/api/confirm`,
  };
}

async function deliverEmail(
  enrollment: EnrollmentRow,
  rendered: RenderedEmail,
  options: { dayNumber: number; idempotencyKey: string; allowUnsubscribed?: boolean },
): Promise<{ sent: boolean; skipped?: string; error?: string }> {
  // Confirmation emails may reach an address that unsubscribed earlier, so the
  // owner can opt back in by clicking. Suppressed addresses (bounces and spam
  // complaints) are always blocked.
  const sendable = options.allowUnsubscribed
    ? !(await isEmailSuppressed(enrollment.email))
    : await isEmailSendable(enrollment.email);
  if (!sendable) {
    return { sent: false, skipped: "not-sendable" };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, error: "Missing RESEND_API_KEY" };
  }

  const { siteUrl } = courseLinks(enrollment);
  const resend = new Resend(apiKey);
  const { data, error } = await resend.emails.send(
    {
      from: getFromEmail(),
      to: [enrollment.email],
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
      headers: {
        "List-Unsubscribe": `<${siteUrl}/api/unsubscribe?token=${enrollment.access_token}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    },
    { idempotencyKey: options.idempotencyKey },
  );

  const supabase = getSupabase();

  if (error || !data?.id) {
    const message = error?.message || "Resend did not return an email id";
    await supabase.from("dd_email_log").insert({
      enrollment_id: enrollment.id,
      email: enrollment.email,
      day_number: options.dayNumber,
      template_key: rendered.templateKey,
      subject: rendered.subject,
      status: "error",
      error: message,
    });
    return { sent: false, error: message };
  }

  await supabase.from("dd_email_log").insert({
    enrollment_id: enrollment.id,
    email: enrollment.email,
    day_number: options.dayNumber,
    template_key: rendered.templateKey,
    subject: rendered.subject,
    resend_email_id: data.id,
    status: "sent",
  });

  return { sent: true };
}

export async function sendDayEmail(
  enrollment: EnrollmentRow,
  day: number,
): Promise<{ sent: boolean; skipped?: string; error?: string }> {
  if (day < 1 || day > 5) {
    return { sent: false, skipped: "invalid-day" };
  }

  if (!enrollment.email_confirmed_at) {
    return { sent: false, skipped: "unconfirmed" };
  }

  if (enrollment.last_day_emailed >= day) {
    return { sent: false, skipped: "already-sent" };
  }

  const links = courseLinks(enrollment);
  const rendered = renderDayEmail(day, {
    firstName: enrollment.first_name ?? "",
    courseUrl: links.courseUrl,
    unsubscribeUrl: links.unsubscribeUrl,
    siteUrl: links.siteUrl,
  });

  const result = await deliverEmail(enrollment, rendered, {
    dayNumber: day,
    idempotencyKey: `dd-day-${day}/${enrollment.id}`,
  });
  if (!result.sent) return result;

  const now = new Date().toISOString();
  const supabase = getSupabase();
  await supabase
    .from("dd_enrollments")
    .update({
      last_day_emailed: day,
      last_email_sent_at: now,
      current_day_unlocked: Math.max(enrollment.current_day_unlocked, day),
    })
    .eq("id", enrollment.id);

  enrollment.last_day_emailed = day;
  enrollment.last_email_sent_at = now;
  enrollment.current_day_unlocked = Math.max(enrollment.current_day_unlocked, day);

  return { sent: true };
}

export async function sendConfirmEmail(
  enrollment: EnrollmentRow,
  rawToken: string,
  options: { allowUnsubscribed?: boolean } = {},
): Promise<{ sent: boolean; skipped?: string; error?: string }> {
  const links = courseLinks(enrollment);
  const rendered = renderConfirmEmail({
    firstName: enrollment.first_name ?? "",
    courseUrl: links.courseUrl,
    unsubscribeUrl: links.unsubscribeUrl,
    siteUrl: links.siteUrl,
    confirmUrl: `${links.confirmBase}?token=${encodeURIComponent(rawToken)}`,
  });

  return deliverEmail(enrollment, rendered, {
    dayNumber: 0,
    idempotencyKey: `dd-confirm/${enrollment.id}/${enrollment.confirm_token_hash ?? "none"}`,
    allowUnsubscribed: options.allowUnsubscribed === true,
  });
}

export async function sendSignInEmail(
  enrollment: EnrollmentRow,
  rawToken: string,
): Promise<{ sent: boolean; skipped?: string; error?: string }> {
  const links = courseLinks(enrollment);
  const rendered = renderSignInEmail({
    firstName: enrollment.first_name ?? "",
    courseUrl: links.courseUrl,
    unsubscribeUrl: links.unsubscribeUrl,
    siteUrl: links.siteUrl,
    signInUrl: `${links.confirmBase}?token=${encodeURIComponent(rawToken)}`,
  });

  return deliverEmail(enrollment, rendered, {
    dayNumber: 0,
    idempotencyKey: `dd-signin/${enrollment.id}/${enrollment.confirm_token_hash ?? "none"}`,
  });
}
