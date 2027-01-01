import { afterEach, describe, expect, it } from "vitest";
import { renderDayEmail } from "../emails/templates.ts";
import { copyrightNotice } from "../shared/course.ts";
import {
  journalBonusCodeFromEnrollment,
  journalBonusEnabled,
  journalClaimUrl,
} from "../api/_lib/journal-bonus.ts";
import type { EnrollmentRow } from "../api/_lib/supabase.ts";

const originalFlag = process.env.JOURNAL_BONUS_ENABLED;

afterEach(() => {
  if (originalFlag === undefined) delete process.env.JOURNAL_BONUS_ENABLED;
  else process.env.JOURNAL_BONUS_ENABLED = originalFlag;
});

function enrollment(code?: string): EnrollmentRow {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    email: "student@example.com",
    first_name: "Alex",
    source: null,
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    ip_address: null,
    access_token: "token",
    current_day_unlocked: 1,
    last_day_emailed: 0,
    last_email_sent_at: null,
    enrolled_at: "2026-12-20T16:23:00.000Z",
    completed_at: null,
    metadata: code ? { journalBonusCode: code } : {},
    email_confirmed_at: "2026-12-20T16:23:00.000Z",
    confirm_token_hash: null,
    confirm_token_expires_at: null,
    confirmed_ip: null,
    timezone: "America/Denver",
  };
}

describe("copyright year", () => {
  it("uses the current year", () => {
    const year = new Date().getFullYear();
    expect(copyrightNotice()).toBe(`© ${year} TAEO, LLC. All rights reserved.`);
    expect(renderDayEmail(1, {
      firstName: "Alex",
      courseUrl: "https://drainersanddrivers.com/course",
      unsubscribeUrl: "https://drainersanddrivers.com/unsubscribe?token=abc",
      siteUrl: "https://drainersanddrivers.com",
    }).html).toContain(`© ${year} TAEO, LLC`);
  });
});

describe("journal bonus gate", () => {
  it("defaults to off and ignores a stored code", () => {
    delete process.env.JOURNAL_BONUS_ENABLED;
    expect(journalBonusEnabled()).toBe(false);
    expect(journalBonusCodeFromEnrollment(enrollment("BF50-TEST"))).toBeNull();
    expect(journalClaimUrl(null)).toBe("https://www.befulfilledjournal.com");
  });

  it("returns a stored code only when the flag is on", () => {
    process.env.JOURNAL_BONUS_ENABLED = "true";
    expect(journalBonusCodeFromEnrollment(enrollment("BF50-TEST"))).toBe("BF50-TEST");
    expect(journalClaimUrl("BF50-TEST")).toBe(
      "https://www.befulfilledjournal.com/discount/BF50-TEST",
    );
  });
});

describe("welcome email gift", () => {
  const input = {
    firstName: "Alex",
    courseUrl: "https://drainersanddrivers.com/course",
    unsubscribeUrl: "https://drainersanddrivers.com/unsubscribe?token=abc",
    siteUrl: "https://drainersanddrivers.com",
  };

  it("includes the gift section and a placeholder when no code was issued", () => {
    const rendered = renderDayEmail(1, input);
    expect(rendered.html).toContain("Your welcome gift: 50% off the BeFulfilled Journal");
    expect(rendered.text).toContain(
      "Thanks for joining Drainers and Drivers. Here's a gift from me. Use the code below to get the BeFulfilled Journal for $15, half off the usual $30. It's 200 pages built to carry you through 90 days of planning your day, closing your day, and writing down what you're grateful for.",
    );
    expect(rendered.text).toContain("YOUR CODE");
    expect(rendered.html).toContain("Claim My 50% Off");
    expect(rendered.html).toContain("https://www.befulfilledjournal.com");
    expect(rendered.html).not.toContain("/discount/");
    expect(rendered.text).toContain("Glad you're here. Tony");
    expect(rendered.html).not.toContain("—");
  });

  it("uses a real code and discount link when one was issued", () => {
    const rendered = renderDayEmail(1, {
      ...input,
      journalBonusCode: "BF50-ABCD",
      journalClaimUrl: "https://www.befulfilledjournal.com/discount/BF50-ABCD",
    });
    expect(rendered.text).toContain("BF50-ABCD");
    expect(rendered.html).toContain("https://www.befulfilledjournal.com/discount/BF50-ABCD");
    expect(rendered.text).not.toContain("YOUR CODE");
  });

  it("does not add the gift to later course emails", () => {
    const rendered = renderDayEmail(2, input);
    expect(rendered.html).not.toContain("Your welcome gift");
  });
});
