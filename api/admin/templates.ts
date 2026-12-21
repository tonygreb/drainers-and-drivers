import {
  getTemplateDef,
  isValidTemplateKey,
} from "../../emails/templates.js";
import {
  adminJson,
  getAdminEmail,
  hasAdminAuthEnv,
  isValidAdminSession,
} from "../_lib/admin-auth.js";
import { hasBackendEnv } from "../_lib/env.js";
import {
  bodyTooLarge,
  isBodyTooLarge,
  methodNotAllowed,
  readJson,
} from "../_lib/http.js";
import { FIFTEEN_MINUTES_MS, takeRateLimit } from "../_lib/rate-limit.js";
import { sendAdminTestTemplate } from "../_lib/send.js";
import { getSupabase } from "../_lib/supabase.js";

export async function POST(request: Request): Promise<Response> {
  if (!hasAdminAuthEnv() || !hasBackendEnv()) {
    return adminJson({ error: "Admin backend is not configured." }, 503);
  }

  if (!isValidAdminSession(request.headers.get("cookie"))) {
    return adminJson({ error: "Unauthorized" }, 401);
  }

  let body: {
    action?: unknown;
    templateKey?: unknown;
    subject?: unknown;
    bodyText?: unknown;
  };
  try {
    body = (await readJson(request)) as typeof body;
  } catch (error) {
    if (isBodyTooLarge(error)) return bodyTooLarge();
    return adminJson({ error: "Please send a valid request." }, 400);
  }

  const action = typeof body.action === "string" ? body.action.trim() : "";
  const templateKey = typeof body.templateKey === "string" ? body.templateKey.trim() : "";
  if (!isValidTemplateKey(templateKey)) {
    return adminJson({ error: "Unknown email template key." }, 400);
  }

  const supabase = getSupabase();

  if (action === "save") {
    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const bodyText = typeof body.bodyText === "string" ? body.bodyText.trim() : "";
    if (!subject || subject.length > 200) {
      return adminJson({ error: "Subject is required and must be 200 characters or fewer." }, 400);
    }
    if (!bodyText || bodyText.length > 10_000) {
      return adminJson({ error: "Email body is required and must be 10,000 characters or fewer." }, 400);
    }

    const updatedAt = new Date().toISOString();
    const { error } = await supabase.from("dd_email_templates").upsert(
      {
        template_key: templateKey,
        subject,
        body_text: bodyText,
        updated_at: updatedAt,
      },
      { onConflict: "template_key" },
    );

    if (error) {
      return adminJson({ error: "Could not save template override." }, 500);
    }

    return adminJson({ ok: true, templateKey, subject, bodyText, updatedAt });
  }

  if (action === "reset") {
    const { error } = await supabase
      .from("dd_email_templates")
      .delete()
      .eq("template_key", templateKey);

    if (error) {
      return adminJson({ error: "Could not reset template." }, 500);
    }

    const def = getTemplateDef(templateKey)!;
    return adminJson({
      ok: true,
      templateKey,
      subject: def.defaultSubject,
      bodyText: def.defaultBodyText,
    });
  }

  if (action === "send_test") {
    const limit = await takeRateLimit("admin-send-test", 10, FIFTEEN_MINUTES_MS);
    if (!limit.allowed) {
      return adminJson({ error: "Please wait a few minutes before sending more test emails." }, 429);
    }

    const subject = typeof body.subject === "string" ? body.subject.trim() : "";
    const bodyText = typeof body.bodyText === "string" ? body.bodyText.trim() : "";
    const override = subject && bodyText ? { subject, body_text: bodyText } : null;
    const toEmail = getAdminEmail();
    const result = await sendAdminTestTemplate(templateKey, toEmail, override);

    if (!result.sent) {
      return adminJson({ error: result.error || "Could not send test email." }, 500);
    }

    return adminJson({ ok: true, sentTo: toEmail });
  }

  return adminJson({ error: "Unknown action." }, 400);
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
