import {
  COPYRIGHT,
  EDUCATIONAL_DISCLAIMER,
  LINKS,
  WORKBOOK_TITLE,
} from "../shared/course.js";

export type DayEmailInput = {
  firstName: string;
  courseUrl: string;
  unsubscribeUrl: string;
  siteUrl: string;
};

export type RenderedEmail = {
  subject: string;
  html: string;
  text: string;
  templateKey: string;
};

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

function layout(input: {
  preview: string;
  heading: string;
  bodyHtml: string;
  unsubscribeUrl: string;
  siteUrl: string;
}): string {
  const optOutUrl = `${input.siteUrl}/opt-out`;
  const privacyUrl = `${input.siteUrl}/privacy`;
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(input.heading)}</title>
  </head>
  <body style="margin:0;padding:0;background:#F6F2EA;color:#111110;font-family:Georgia,'Times New Roman',serif;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F6F2EA;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#111110;border:1px solid #2A2824;">
            <tr>
              <td style="padding:28px 32px 8px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#C69C6D;">
                Drainers and Drivers
              </td>
            </tr>
            <tr>
              <td style="padding:8px 32px 24px;font-family:Georgia,'Times New Roman',serif;font-size:32px;line-height:1.2;color:#F6F2EA;">
                ${escapeHtml(input.heading)}
              </td>
            </tr>
            <tr>
              <td style="padding:0 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.7;color:#EFE9DE;">
                ${input.bodyHtml}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 32px 28px;border-top:1px solid #2A2824;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#C69C6D;">
                Tony Grebmeier · tonygrebmeier.com<br />
                ${escapeHtml(COPYRIGHT)}<br />
                ${escapeHtml(EDUCATIONAL_DISCLAIMER)}<br /><br />
                <a href="${escapeHtml(optOutUrl)}" style="color:#C69C6D;">How to Opt Out</a>
                ·
                <a href="${escapeHtml(privacyUrl)}" style="color:#C69C6D;">Privacy Policy</a>
                ·
                <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#C69C6D;">Unsubscribe in one click</a>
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
  return `<p style="margin:24px 0;"><a href="${escapeHtml(href)}" style="display:inline-block;background:#B88B58;color:#111110;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;">${escapeHtml(label)}</a></p>`;
}

function textFooter(unsubscribeUrl: string, siteUrl: string): string {
  return [
    "",
    "Tony Grebmeier · tonygrebmeier.com",
    COPYRIGHT,
    EDUCATIONAL_DISCLAIMER,
    `How to Opt Out: ${siteUrl}/opt-out`,
    `Privacy Policy: ${siteUrl}/privacy`,
    `Unsubscribe in one click: ${unsubscribeUrl}`,
  ].join("\n");
}

export function renderDayEmail(day: number, input: DayEmailInput): RenderedEmail {
  const hello = greeting(input.firstName);
  const safeHello = escapeHtml(hello);
  const layoutInput = {
    unsubscribeUrl: input.unsubscribeUrl,
    siteUrl: input.siteUrl,
  };

  if (day === 1) {
    const subject = "Welcome to Drainers and Drivers";
    const html = layout({
      ...layoutInput,
      preview: "Your Day 1 course link and workbook are ready.",
      heading: "Welcome. Day 1 is open.",
      bodyHtml: `
        <p style="margin:0 0 16px;">${safeHello}</p>
        <p style="margin:0 0 16px;">Welcome to the Drainers and Drivers Master Class. Over the next five days we will slow down long enough to notice what drains your energy, and what actually drives your fulfillment.</p>
        <p style="margin:0 0 16px;">Day 1 is Commitment. Watch both lessons, download the workbook, and write down what you notice. Keep it simple and honest.</p>
        ${button(input.courseUrl, "Open your course")}
        <p style="margin:0 0 16px;">Open the course portal:<br /><a href="${escapeHtml(input.courseUrl)}" style="color:#C69C6D;">${escapeHtml(input.courseUrl)}</a></p>
        <p style="margin:0 0 16px;">${escapeHtml(WORKBOOK_TITLE)} is available inside the course portal after you sign in.</p>
        <p style="margin:0;">I will send the next day to this inbox. You can start Day 1 right now.</p>
        <p style="margin:16px 0 0;">Tony</p>
      `,
    });
    const text = [
      hello,
      "",
      "Welcome to the Drainers and Drivers Master Class. Over the next five days we will slow down long enough to notice what drains your energy, and what actually drives your fulfillment.",
      "",
      "Day 1 is Commitment. Watch both lessons, download the workbook, and write down what you notice. Keep it simple and honest.",
      "",
      `Open your course: ${input.courseUrl}`,
      `${WORKBOOK_TITLE} is available inside the course portal after you sign in.`,
      "",
      "I will send the next day to this inbox. You can start Day 1 right now.",
      "",
      "Tony",
      textFooter(input.unsubscribeUrl, input.siteUrl),
    ].join("\n");
    return { subject, html, text, templateKey: "day-1-welcome" };
  }

  if (day === 2) {
    const subject = "Day 2 is open: Vulnerability and Belief";
    const html = layout({
      ...layoutInput,
      preview: "Day 2 of Drainers and Drivers is ready.",
      heading: "Day 2 is open.",
      bodyHtml: `
        <p style="margin:0 0 16px;">${safeHello}</p>
        <p style="margin:0 0 16px;">Day 2 is Vulnerability. Today we look at belief: the stories you carry about what is possible, and the ones that quietly keep a drainer in place.</p>
        <p style="margin:0 0 16px;">Watch both lessons, then write one belief you are ready to question.</p>
        ${button(input.courseUrl, "Continue Day 2")}
        <p style="margin:0;">Open the course portal:<br /><a href="${escapeHtml(input.courseUrl)}" style="color:#C69C6D;">${escapeHtml(input.courseUrl)}</a></p>
        <p style="margin:16px 0 0;">Tony</p>
      `,
    });
    const text = [
      hello,
      "",
      "Day 2 is Vulnerability. Today we look at belief: the stories you carry about what is possible, and the ones that quietly keep a drainer in place.",
      "",
      "Watch both lessons, then write one belief you are ready to question.",
      "",
      `Continue Day 2: ${input.courseUrl}`,
      "",
      "Tony",
      textFooter(input.unsubscribeUrl, input.siteUrl),
    ].join("\n");
    return { subject, html, text, templateKey: "day-2-vulnerability" };
  }

  if (day === 3) {
    const subject = "Day 3 is open: Patterns";
    const html = layout({
      ...layoutInput,
      preview: "Day 3 of Drainers and Drivers is ready.",
      heading: "Day 3 is open.",
      bodyHtml: `
        <p style="margin:0 0 16px;">${safeHello}</p>
        <p style="margin:0 0 16px;">Day 3 is Patterns. Most drainers do not arrive as a single event. They show up as a loop you can start to see once you pay attention.</p>
        <p style="margin:0 0 16px;">Watch both lessons and name one pattern you are ready to interrupt.</p>
        ${button(input.courseUrl, "Continue Day 3")}
        <p style="margin:0;">Open the course portal:<br /><a href="${escapeHtml(input.courseUrl)}" style="color:#C69C6D;">${escapeHtml(input.courseUrl)}</a></p>
        <p style="margin:16px 0 0;">Tony</p>
      `,
    });
    const text = [
      hello,
      "",
      "Day 3 is Patterns. Most drainers do not arrive as a single event. They show up as a loop you can start to see once you pay attention.",
      "",
      "Watch both lessons and name one pattern you are ready to interrupt.",
      "",
      `Continue Day 3: ${input.courseUrl}`,
      "",
      "Tony",
      textFooter(input.unsubscribeUrl, input.siteUrl),
    ].join("\n");
    return { subject, html, text, templateKey: "day-3-patterns" };
  }

  if (day === 4) {
    const subject = "Day 4 is open: Review";
    const html = layout({
      ...layoutInput,
      preview: "Day 4 of Drainers and Drivers is ready.",
      heading: "Day 4 is open.",
      bodyHtml: `
        <p style="margin:0 0 16px;">${safeHello}</p>
        <p style="margin:0 0 16px;">Day 4 is Review. Take what you have noticed so far and look at it in the light of day. What is still draining you? What is actually giving you energy?</p>
        <p style="margin:0 0 16px;">Watch both lessons, then choose one driver you will protect tomorrow.</p>
        ${button(input.courseUrl, "Continue Day 4")}
        <p style="margin:0;">Open the course portal:<br /><a href="${escapeHtml(input.courseUrl)}" style="color:#C69C6D;">${escapeHtml(input.courseUrl)}</a></p>
        <p style="margin:16px 0 0;">Tony</p>
      `,
    });
    const text = [
      hello,
      "",
      "Day 4 is Review. Take what you have noticed so far and look at it in the light of day. What is still draining you? What is actually giving you energy?",
      "",
      "Watch both lessons, then choose one driver you will protect tomorrow.",
      "",
      `Continue Day 4: ${input.courseUrl}`,
      "",
      "Tony",
      textFooter(input.unsubscribeUrl, input.siteUrl),
    ].join("\n");
    return { subject, html, text, templateKey: "day-4-review" };
  }

  const subject = "Day 5 is open: Awareness";
  const html = layout({
    ...layoutInput,
    preview: "Day 5 of Drainers and Drivers is ready.",
    heading: "Day 5 is open.",
    bodyHtml: `
      <p style="margin:0 0 16px;">${safeHello}</p>
      <p style="margin:0 0 16px;">Day 5 is Awareness. Watch the final lesson, then stay for a special message. This is where the week becomes a practice you can keep.</p>
      ${button(input.courseUrl, "Continue Day 5")}
      <p style="margin:0 0 16px;">Open the course portal:<br /><a href="${escapeHtml(input.courseUrl)}" style="color:#C69C6D;">${escapeHtml(input.courseUrl)}</a></p>
      <p style="margin:0 0 16px;">If this work was useful, I would be glad to stay connected:</p>
      <p style="margin:0 0 8px;"><a href="${LINKS.tony}" style="color:#C69C6D;">tonygrebmeier.com</a></p>
      <p style="margin:0 0 8px;"><a href="${LINKS.journal}" style="color:#C69C6D;">The BeFulfilled Journal</a></p>
      <p style="margin:0 0 8px;"><a href="${LINKS.applePodcast}" style="color:#C69C6D;">The Real Stories Behind Success on Apple Podcasts</a></p>
      <p style="margin:0 0 16px;"><a href="${LINKS.spotifyPodcast}" style="color:#C69C6D;">The Real Stories Behind Success on Spotify</a></p>
      <p style="margin:0;">Thank you for giving these five days your attention.</p>
      <p style="margin:16px 0 0;">Tony</p>
    `,
  });
  const text = [
    hello,
    "",
    "Day 5 is Awareness. Watch the final lesson, then stay for a special message. This is where the week becomes a practice you can keep.",
    "",
    `Continue Day 5: ${input.courseUrl}`,
    "",
    "If this work was useful, I would be glad to stay connected:",
    LINKS.tony,
    LINKS.journal,
    `Apple Podcasts: ${LINKS.applePodcast}`,
    `Spotify: ${LINKS.spotifyPodcast}`,
    "",
    "Thank you for giving these five days your attention.",
    "",
    "Tony",
    textFooter(input.unsubscribeUrl, input.siteUrl),
  ].join("\n");
  return { subject, html, text, templateKey: "day-5-awareness" };
}

export function renderConfirmEmail(input: DayEmailInput & { confirmUrl: string }): RenderedEmail {
  const hello = greeting(input.firstName);
  const subject = "Confirm your email for Drainers and Drivers";
  const html = layout({
    preview: "Confirm your email to open Day 1.",
    heading: "Confirm your email.",
    unsubscribeUrl: input.unsubscribeUrl,
    siteUrl: input.siteUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;">${escapeHtml(hello)}</p>
      <p style="margin:0 0 16px;">Thanks for signing up for the Drainers and Drivers Master Class. Confirm your email to open Day 1. This link expires in 24 hours.</p>
      ${button(input.confirmUrl, "Confirm your email")}
      <p style="margin:0 0 16px;">If the button does not work, open this link:<br /><a href="${escapeHtml(input.confirmUrl)}" style="color:#C69C6D;">${escapeHtml(input.confirmUrl)}</a></p>
      <p style="margin:0;">If you did not request this, you can ignore this message or unsubscribe below.</p>
      <p style="margin:16px 0 0;">Tony</p>
    `,
  });
  const text = [
    hello,
    "",
    "Thanks for signing up for the Drainers and Drivers Master Class. Confirm your email to open Day 1. This link expires in 24 hours.",
    "",
    `Confirm your email: ${input.confirmUrl}`,
    "",
    "If you did not request this, you can ignore this message or unsubscribe below.",
    "",
    "Tony",
    textFooter(input.unsubscribeUrl, input.siteUrl),
  ].join("\n");
  return { subject, html, text, templateKey: "confirm-email" };
}

export function renderSignInEmail(input: DayEmailInput & { signInUrl: string }): RenderedEmail {
  const hello = greeting(input.firstName);
  const subject = "Your Drainers and Drivers sign-in link";
  const html = layout({
    preview: "Use this link to open your course.",
    heading: "Your sign-in link.",
    unsubscribeUrl: input.unsubscribeUrl,
    siteUrl: input.siteUrl,
    bodyHtml: `
      <p style="margin:0 0 16px;">${escapeHtml(hello)}</p>
      <p style="margin:0 0 16px;">Use this link to open Drainers and Drivers on this device. It expires in 1 hour and can be used once.</p>
      ${button(input.signInUrl, "Open your course")}
      <p style="margin:0 0 16px;">If the button does not work, open this link:<br /><a href="${escapeHtml(input.signInUrl)}" style="color:#C69C6D;">${escapeHtml(input.signInUrl)}</a></p>
      <p style="margin:0;">If you did not request this, you can ignore this message.</p>
      <p style="margin:16px 0 0;">Tony</p>
    `,
  });
  const text = [
    hello,
    "",
    "Use this link to open Drainers and Drivers on this device. It expires in 1 hour and can be used once.",
    "",
    `Open your course: ${input.signInUrl}`,
    "",
    "If you did not request this, you can ignore this message.",
    "",
    "Tony",
    textFooter(input.unsubscribeUrl, input.siteUrl),
  ].join("\n");
  return { subject, html, text, templateKey: "sign-in-link" };
}
