import {
  copyrightNotice,
  EDUCATIONAL_DISCLAIMER,
  WORKBOOK_TITLE,
} from "../shared/course.js";

export type DayEmailInput = {
  firstName: string;
  courseUrl: string;
  unsubscribeUrl: string;
  siteUrl: string;
  journalBonusCode?: string | null;
  journalClaimUrl?: string | null;
};

const JOURNAL_STORE_URL = "https://www.befulfilledjournal.com";
const JOURNAL_CODE_PLACEHOLDER = "YOUR CODE";
const WELCOME_GIFT_HEADING = "Your welcome gift: 50% off the BeFulfilled Journal";
const WELCOME_GIFT_BODY =
  "Thanks for joining Drainers and Drivers. Here's a gift from me. Use the code below to get the BeFulfilled Journal for $15, half off the usual $30. It's 200 pages built to carry you through 90 days of planning your day, closing your day, and writing down what you're grateful for.";
const WELCOME_GIFT_SIGNOFF = "Glad you're here. Tony";

export type EmailTemplateOverride = {
  subject: string;
  body_text: string;
};

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
  templateKey: string;
};

export type DripEmailKey =
  | "day1_evening"
  | "day2_evening"
  | "day3_evening"
  | "day4_evening";

export type EmailTemplateKey =
  | "confirm"
  | "day1_welcome"
  | "day1_evening"
  | "day2_morning"
  | "day2_evening"
  | "day3_morning"
  | "day3_evening"
  | "day4_morning"
  | "day4_evening"
  | "day5_morning"
  | "signin";

export type EmailTemplateDef = {
  key: EmailTemplateKey;
  label: string;
  schedule: string;
  dayNumber: number;
  defaultSubject: string;
  defaultHeading: string;
  defaultPreview: string;
  defaultBodyText: string;
  buttonLabel: string;
  linkKind: "confirm" | "signin" | "course";
};

export const EMAIL_TEMPLATE_DEFS: EmailTemplateDef[] = [
  {
    key: "confirm",
    label: "Email Confirmation",
    schedule: "Sent immediately on sign-up",
    dayNumber: 0,
    defaultSubject: "Confirm your email for Drainers and Drivers",
    defaultHeading: "Confirm your email",
    defaultPreview: "One click to confirm your email and start Day 1.",
    defaultBodyText: [
      "Thanks for signing up for the Drainers and Drivers Master Class. Confirm your email below to start Day 1 and get your course workbook. This link expires in 24 hours.",
      "If you did not request this email, you can safely ignore this message or unsubscribe below.",
    ].join("\n\n"),
    buttonLabel: "Confirm Email",
    linkKind: "confirm",
  },
  {
    key: "day1_welcome",
    label: "Day 1 Welcome",
    schedule: "Sent immediately after confirmation",
    dayNumber: 1,
    defaultSubject: "Welcome to Drainers and Drivers",
    defaultHeading: "Welcome to Day 1",
    defaultPreview: "Your Day 1 course link and workbook are ready.",
    defaultBodyText: [
      "Welcome to the Drainers and Drivers Master Class. Over the next five days we will slow down long enough to notice what drains your energy and what actually drives your fulfillment.",
      "Less than five minutes a day. You'll feel the lift in the first few minutes.",
      `Day 1 is Commitment. Watch both lessons, download ${WORKBOOK_TITLE} inside the course portal, and write down what you notice with honesty and simplicity.`,
      "You can start Day 1 right now, and your evening message will arrive tonight at 7:00 PM in your time zone.",
    ].join("\n\n"),
    buttonLabel: "Open Course",
    linkKind: "course",
  },
  {
    key: "day1_evening",
    label: "Day 1 Evening",
    schedule: "Day 1 at 7:00 PM local time",
    dayNumber: 1,
    defaultSubject: "Your Day 1 evening message from Tony",
    defaultHeading: "Your Day 1 evening message is ready",
    defaultPreview: "A few quiet minutes with your Day 1 list before bed.",
    defaultBodyText: [
      "Tonight, take out your Drainers and Drivers list from today, even if it only has a few things on it, and highlight one drainer that came up for you.",
      "In tonight's evening message, I share how noise outside my recording studio used to drain me, and how putting an on-air light outside the door turned that same situation into something that drives me. Some things on your list may be draining you right now, and with a small shift you can flip them into drivers.",
      "Before you sleep, count your blessings, take a deep breath, and choose not to go to bed with the same mindset that started your day.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 1 Evening",
    linkKind: "course",
  },
  {
    key: "day2_morning",
    label: "Day 2 Morning",
    schedule: "Day 2 at 7:00 AM local time",
    dayNumber: 2,
    defaultSubject: "Day 2 is open: Vulnerability and Belief",
    defaultHeading: "Day 2 is open",
    defaultPreview: "Day 2 of Drainers and Drivers is ready.",
    defaultBodyText: [
      "Day 2 is Vulnerability and Belief. Today we look closely at the stories you carry about what is possible and the beliefs that quietly keep a drainer in place.",
      "Watch both lessons inside the portal, then write down one belief you are ready to question today.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 2",
    linkKind: "course",
  },
  {
    key: "day2_evening",
    label: "Day 2 Evening",
    schedule: "Day 2 at 7:00 PM local time",
    dayNumber: 2,
    defaultSubject: "Your Day 2 evening message from Tony",
    defaultHeading: "Your Day 2 evening message is ready",
    defaultPreview: "One simple affirmation before you go to sleep.",
    defaultBodyText: [
      "Day 2 was about commitment to yourself and being willing to be vulnerable. If you asked someone how they see you today, look back at what they shared, even if part of it was hard to hear.",
      "On that same Day 2 page, write a simple one-line affirmation about yourself, such as: I am a powerful human being with amazing intentions for doing good in this world.",
      "Read it out loud five times before you close your eyes and have an amazing night of sleep. I will see you tomorrow for Day 3.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 2 Evening",
    linkKind: "course",
  },
  {
    key: "day3_morning",
    label: "Day 3 Morning",
    schedule: "Day 3 at 7:00 AM local time",
    dayNumber: 3,
    defaultSubject: "Day 3 is open: Patterns",
    defaultHeading: "Day 3 is open",
    defaultPreview: "Day 3 of Drainers and Drivers is ready.",
    defaultBodyText: [
      "Day 3 is Patterns. Most drainers do not arrive as a single isolated event, because they show up as a repeating loop you can finally see once you pay attention.",
      "Watch both lessons and name one pattern you are ready to interrupt this week.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 3",
    linkKind: "course",
  },
  {
    key: "day3_evening",
    label: "Day 3 Evening",
    schedule: "Day 3 at 7:00 PM local time",
    dayNumber: 3,
    defaultSubject: "Your Day 3 evening message from Tony",
    defaultHeading: "Your Day 3 evening message is ready",
    defaultPreview: "Take five deep breaths and finish Day 3 well.",
    defaultBodyText: [
      "Congratulations on getting through Day 3, because you are doing work that is tough and meaningful.",
      "In tonight's evening message, we take five deep breaths together. The patterns and habits that keep showing up in your life bring a lot of awareness, and the question becomes whether you are willing to do something about what you now know.",
      "As you drift off tonight, remember that there is greatness inside of you, and I look forward to seeing you back for Day 4.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 3 Evening",
    linkKind: "course",
  },
  {
    key: "day4_morning",
    label: "Day 4 Morning",
    schedule: "Day 4 at 7:00 AM local time",
    dayNumber: 4,
    defaultSubject: "Day 4 is open: Review",
    defaultHeading: "Day 4 is open",
    defaultPreview: "Day 4 of Drainers and Drivers is ready.",
    defaultBodyText: [
      "Day 4 is Review. Take what you have noticed across the first three days and look at it clearly to see what is still draining you and what is genuinely giving you energy.",
      "Watch both lessons, then choose one driver you will protect tomorrow.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 4",
    linkKind: "course",
  },
  {
    key: "day4_evening",
    label: "Day 4 Evening",
    schedule: "Day 4 at 7:00 PM local time",
    dayNumber: 4,
    defaultSubject: "Your Day 4 evening message from Tony",
    defaultHeading: "Your Day 4 evening message is ready",
    defaultPreview: "A note of encouragement before Day 5.",
    defaultBodyText: [
      "In tonight's evening message, I share something vulnerable about how I used to always want to go first, and how learning to go last has helped me appreciate the joy of watching other people do what they love.",
      "There will be moments in your life when you do not feel worthy or good enough. When those moments come, be bold and courageous, because you are capable of getting through the tough stuff.",
      "Tomorrow is Day 5, and we are going to finish strong together.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 4 Evening",
    linkKind: "course",
  },
  {
    key: "day5_morning",
    label: "Day 5 Morning",
    schedule: "Day 5 at 7:00 AM local time",
    dayNumber: 5,
    defaultSubject: "Day 5 is open: Awareness",
    defaultHeading: "Day 5 is open",
    defaultPreview: "Day 5 of Drainers and Drivers is ready.",
    defaultBodyText: [
      "Day 5 is Awareness. Watch the final lesson and then stay for my special closing message, because this is where the week becomes a practice you can keep.",
      "Thank you for giving these five days your full attention.",
    ].join("\n\n"),
    buttonLabel: "Watch Day 5",
    linkKind: "course",
  },
  {
    key: "signin",
    label: "Sign-In Link",
    schedule: "Sent on demand when a student signs in",
    dayNumber: 0,
    defaultSubject: "Your Drainers and Drivers sign-in link",
    defaultHeading: "Your sign-in link",
    defaultPreview: "Use this link to open your course.",
    defaultBodyText: [
      "Use the button below to open Drainers and Drivers on this device. This link expires in 1 hour and can be used once.",
      "If you did not request this sign-in link, you can safely ignore this message.",
    ].join("\n\n"),
    buttonLabel: "Open Course",
    linkKind: "signin",
  },
];

export const EMAIL_TEMPLATE_KEYS = EMAIL_TEMPLATE_DEFS.map((d) => d.key);

export function getTemplateDef(key: string): EmailTemplateDef | null {
  return EMAIL_TEMPLATE_DEFS.find((d) => d.key === key) ?? null;
}

export function isValidTemplateKey(key: string): key is EmailTemplateKey {
  return EMAIL_TEMPLATE_DEFS.some((d) => d.key === key);
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function greeting(firstName: string): string {
  const name = firstName.trim();
  return name ? `Hi ${name},` : "Hi,";
}

const FONT_STACK = "Poppins,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function layout(input: {
  preview: string;
  heading: string;
  bodyHtml: string;
  unsubscribeUrl?: string;
  siteUrl: string;
  includeUnsubscribe?: boolean;
}): string {
  const optOutUrl = `${input.siteUrl}/opt-out`;
  const privacyUrl = `${input.siteUrl}/privacy`;
  const logoUrl = `${input.siteUrl}/images/bf-logo-dark.png`;
  const linkStyle = "color:#376CBE;text-decoration:underline;";
  const unsubRow =
    input.includeUnsubscribe !== false && input.unsubscribeUrl
      ? `<a href="${escapeHtml(optOutUrl)}" style="${linkStyle}">How to Opt Out</a>
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(privacyUrl)}" style="${linkStyle}">Privacy Policy</a>
                &nbsp;&middot;&nbsp;
                <a href="${escapeHtml(input.unsubscribeUrl)}" style="${linkStyle}">Unsubscribe in one click</a>`
      : `<a href="${escapeHtml(privacyUrl)}" style="${linkStyle}">Privacy Policy</a>`;

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(input.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#FFFFFF;color:#142033;font-family:${FONT_STACK};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background:#FFFFFF;">
      <tr>
        <td align="center" style="padding:36px 16px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width:600px;background:#FFFFFF;">
            <tr>
              <td align="center" style="padding:0 24px 18px;">
                <img src="${escapeHtml(logoUrl)}" alt="BeFulfilled" width="168" height="34" style="display:block;width:168px;height:auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0 24px 8px;font-family:${FONT_STACK};font-size:12px;font-weight:600;letter-spacing:0.18em;text-transform:uppercase;color:#376CBE;">
                Drainers and Drivers
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:10px 24px 8px;font-family:${FONT_STACK};font-size:28px;line-height:1.25;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#142033;">
                ${escapeHtml(input.heading)}
              </td>
            </tr>
            <tr>
              <td style="padding:12px 24px 28px;font-family:${FONT_STACK};font-size:16px;line-height:1.7;color:#31425A;">
                ${input.bodyHtml}
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
            <tr>
              <td align="center" style="padding:8px 24px 8px;font-family:${FONT_STACK};font-size:12px;line-height:1.7;color:#31425A;">
                Drainers and Drivers<br />
                TAEO, LLC, 8668 Concord Center Drive, Englewood, CO 80012, USA<br />
                ${escapeHtml(copyrightNotice())}<br />
                ${escapeHtml(EDUCATIONAL_DISCLAIMER)}<br /><br />
                ${unsubRow}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:24px auto;"><tr><td bgcolor="#376CBE" style="background:#376CBE;border-radius:999px;"><a href="${escapeHtml(href)}" style="display:inline-block;background:#376CBE;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-family:${FONT_STACK};font-size:13px;line-height:1.2;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;white-space:nowrap;">${escapeHtml(label)}</a></td></tr></table>`;
}

function textFooter(unsubscribeUrl: string, siteUrl: string): string {
  return [
    "",
    "Tony Grebmeier · Drainers and Drivers",
    "TAEO, LLC, 8668 Concord Center Drive, Englewood, CO 80012, USA",
    copyrightNotice(),
    EDUCATIONAL_DISCLAIMER,
    `How to Opt Out: ${siteUrl}/opt-out`,
    `Privacy Policy: ${siteUrl}/privacy`,
    `Unsubscribe in one click: ${unsubscribeUrl}`,
  ].join("\n");
}

function splitParagraphs(bodyText: string): string[] {
  return bodyText
    .trim()
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function paragraphToHtml(paragraph: string): string {
  const escaped = escapeHtml(paragraph).replaceAll("\r\n", "\n").replaceAll("\n", "<br />");
  return `<p style="margin:0 0 16px;">${escaped}</p>`;
}

function welcomeGift(input: DayEmailInput): {
  code: string;
  claimUrl: string;
  html: string;
  text: string[];
} {
  const issued = input.journalBonusCode?.trim() || "";
  const code = issued || JOURNAL_CODE_PLACEHOLDER;
  const claimUrl = input.journalClaimUrl?.trim() || JOURNAL_STORE_URL;
  const html = [
    `<p style="margin:28px 0 8px;font-family:${FONT_STACK};font-size:18px;line-height:1.35;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#142033;">${escapeHtml(WELCOME_GIFT_HEADING)}</p>`,
    `<p style="margin:0 0 16px;">${escapeHtml(WELCOME_GIFT_BODY)}</p>`,
    `<p style="margin:8px 0 16px;font-size:22px;line-height:1.4;font-weight:600;letter-spacing:0.08em;color:#376CBE;">${escapeHtml(code)}</p>`,
    button(claimUrl, "Claim My 50% Off"),
    `<p style="margin:20px 0 0;">${escapeHtml(WELCOME_GIFT_SIGNOFF)}</p>`,
  ].join("\n");
  const text = [
    WELCOME_GIFT_HEADING,
    "",
    WELCOME_GIFT_BODY,
    "",
    code,
    "",
    `Claim My 50% Off: ${claimUrl}`,
    "",
    WELCOME_GIFT_SIGNOFF,
  ];
  return { code, claimUrl, html, text };
}

export function renderTemplateByKey(
  key: EmailTemplateKey,
  input: DayEmailInput & { actionUrl?: string },
  override?: EmailTemplateOverride | null,
): RenderedEmail {
  const def = getTemplateDef(key);
  if (!def) {
    throw new Error(`Unknown template key: ${key}`);
  }

  const subject = override?.subject?.trim() || def.defaultSubject;
  const bodyText = override?.body_text?.trim() || def.defaultBodyText;
  const paragraphs = splitParagraphs(bodyText);
  const hello = greeting(input.firstName);
  const ctaUrl = input.actionUrl || input.courseUrl;
  const gift = key === "day1_welcome" ? welcomeGift(input) : null;
  const bodyHtml = [
    `<p style="margin:0 0 16px;">${escapeHtml(hello)}</p>`,
    ...paragraphs.map(paragraphToHtml),
    button(ctaUrl, def.buttonLabel),
    gift ? gift.html : `<p style="margin:20px 0 0;">Tony</p>`,
  ].join("\n");

  const html = layout({
    preview: def.defaultPreview,
    heading: def.defaultHeading,
    bodyHtml,
    unsubscribeUrl: input.unsubscribeUrl,
    siteUrl: input.siteUrl,
  });

  const text = [
    hello,
    "",
    ...paragraphs.flatMap((p) => [p, ""]),
    `${def.buttonLabel}: ${ctaUrl}`,
    "",
    ...(gift ? gift.text : ["Tony"]),
    textFooter(input.unsubscribeUrl, input.siteUrl),
  ].join("\n");

  return { subject, html, text, templateKey: key };
}

export function dripEmailDayNumber(key: DripEmailKey): number {
  return getTemplateDef(key)?.dayNumber ?? 1;
}

export function renderDayEmail(
  day: number,
  input: DayEmailInput,
  override?: EmailTemplateOverride | null,
): RenderedEmail {
  const keyMap: Record<number, EmailTemplateKey> = {
    1: "day1_welcome",
    2: "day2_morning",
    3: "day3_morning",
    4: "day4_morning",
    5: "day5_morning",
  };
  const key = keyMap[day] ?? "day5_morning";
  return renderTemplateByKey(key, input, override);
}

export function renderEveningEmail(
  key: DripEmailKey,
  input: DayEmailInput,
  override?: EmailTemplateOverride | null,
): RenderedEmail {
  return renderTemplateByKey(key, input, override);
}

export function renderConfirmEmail(
  input: DayEmailInput & { confirmUrl: string },
  override?: EmailTemplateOverride | null,
): RenderedEmail {
  return renderTemplateByKey(
    "confirm",
    { ...input, actionUrl: input.confirmUrl },
    override,
  );
}

export function renderSignInEmail(
  input: DayEmailInput & { signInUrl: string },
  override?: EmailTemplateOverride | null,
): RenderedEmail {
  return renderTemplateByKey(
    "signin",
    { ...input, actionUrl: input.signInUrl },
    override,
  );
}

export function renderAdminMagicLinkEmail(input: {
  loginUrl: string;
  siteUrl: string;
}): { subject: string; html: string; text: string } {
  const subject = "Your Drainers and Drivers admin login link";
  const html = layout({
    preview: "One-time admin sign-in link (valid for 15 minutes).",
    heading: "Admin sign-in link",
    siteUrl: input.siteUrl,
    includeUnsubscribe: false,
    bodyHtml: [
      `<p style="margin:0 0 16px;">Hi Tony,</p>`,
      `<p style="margin:0 0 16px;">Use the button below to open your Drainers and Drivers admin dashboard. This link expires in 15 minutes.</p>`,
      button(input.loginUrl, "Admin Sign In"),
      `<p style="margin:0;">If you did not request this login link, you can safely ignore this email.</p>`,
    ].join("\n"),
  });
  const text = [
    "Hi Tony,",
    "",
    "Use this link to open your Drainers and Drivers admin dashboard. This link expires in 15 minutes.",
    "",
    `Open Admin Dashboard: ${input.loginUrl}`,
    "",
    "If you did not request this login link, you can safely ignore this email.",
  ].join("\n");
  return { subject, html, text };
}
