import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { renderDayEmail } from "../emails/templates.ts";
import { copyrightNotice } from "../shared/course.ts";
import {
  ensureJournalBonusCode,
  getShopifyAdminAccessToken,
  journalBonusCodeFromEnrollment,
  journalBonusEnabled,
  journalClaimUrl,
  journalDiscountInput,
  resetShopifyTokenCache,
} from "../api/_lib/journal-bonus.ts";
import type { EnrollmentRow } from "../api/_lib/supabase.ts";

const supabaseUpdate = vi.fn();

vi.mock("../api/_lib/supabase.ts", () => ({
  getSupabase: () => ({
    from: () => ({
      update: (payload: { metadata?: Record<string, unknown> }) => {
        supabaseUpdate(payload);
        return {
          eq: () => ({
            select: () => ({
              maybeSingle: async () => ({
                data: {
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
                  metadata: payload.metadata ?? {},
                  email_confirmed_at: "2026-12-20T16:23:00.000Z",
                  confirm_token_hash: null,
                  confirm_token_expires_at: null,
                  confirmed_ip: null,
                  timezone: "America/Denver",
                },
                error: null,
              }),
            }),
          }),
        };
      },
    }),
  }),
}));

const SHOPIFY_ENV_KEYS = [
  "JOURNAL_BONUS_ENABLED",
  "JOURNAL_BONUS_CODE",
  "SHOPIFY_STORE_DOMAIN",
  "SHOPIFY_ADMIN_ACCESS_TOKEN",
  "SHOPIFY_CLIENT_ID",
  "SHOPIFY_CLIENT_SECRET",
  "SHOPIFY_JOURNAL_PRODUCT_ID",
  "SHOPIFY_JOURNAL_VARIANT_ID",
  "SHOPIFY_API_VERSION",
] as const;

const originalShopifyEnv = Object.fromEntries(
  SHOPIFY_ENV_KEYS.map((key) => [key, process.env[key]]),
) as Record<(typeof SHOPIFY_ENV_KEYS)[number], string | undefined>;

function restoreEnv() {
  for (const key of SHOPIFY_ENV_KEYS) {
    const value = originalShopifyEnv[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
}

beforeEach(() => {
  resetShopifyTokenCache();
  supabaseUpdate.mockReset();
});

afterEach(() => {
  restoreEnv();
  resetShopifyTokenCache();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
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
    expect(journalClaimUrl(null)).toBe(
      "https://www.befulfilledjournal.com/products/be-fulfilled-journal",
    );
  });

  it("returns a stored code only when the flag is on", () => {
    process.env.JOURNAL_BONUS_ENABLED = "true";
    delete process.env.SHOPIFY_JOURNAL_VARIANT_ID;
    expect(journalBonusCodeFromEnrollment(enrollment("BF50-TEST"))).toBe("BF50-TEST");
    expect(journalClaimUrl("BF50-TEST")).toBe(
      "https://www.befulfilledjournal.com/cart/54979521970459:1?discount=BF50-TEST",
    );
  });

  it("url-encodes the discount code and honors a configured variant id", () => {
    process.env.SHOPIFY_JOURNAL_VARIANT_ID = "gid://shopify/ProductVariant/111";
    expect(journalClaimUrl("BF50 A+B")).toBe(
      "https://www.befulfilledjournal.com/cart/111:1?discount=BF50%20A%2BB",
    );
  });
});

describe("journal discount create input", () => {
  it("scopes the code to the journal product, limits use, and ends after 30 days", () => {
    const now = new Date("2027-01-02T00:00:00.000Z");
    const input = journalDiscountInput("BF50-TEST", "gid://shopify/Product/99", now);
    expect(input.usageLimit).toBe(1);
    expect(input.appliesOncePerCustomer).toBe(true);
    expect(input.customerGets.items.products.productsToAdd).toEqual([
      "gid://shopify/Product/99",
    ]);
    expect(input.customerGets.value.percentage).toBe(0.5);
    expect(input.startsAt).toBe("2027-01-02T00:00:00.000Z");
    expect(input.endsAt).toBe("2027-02-01T00:00:00.000Z");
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
    expect(rendered.html).toContain(
      "https://www.befulfilledjournal.com/products/be-fulfilled-journal",
    );
    expect(rendered.html).not.toContain("/cart/");
    expect(rendered.html).not.toContain("/discount/");
    expect(rendered.text).toContain("Glad you're here. Tony");
    expect(rendered.html).not.toContain("—");
  });

  it("uses a real code and discount link when one was issued", () => {
    const rendered = renderDayEmail(1, {
      ...input,
      journalBonusCode: "BF50-ABCD",
      journalClaimUrl: "https://www.befulfilledjournal.com/cart/54979521970459:1?discount=BF50-ABCD",
    });
    expect(rendered.text).toContain("BF50-ABCD");
    expect(rendered.html).toContain(
      "https://www.befulfilledjournal.com/cart/54979521970459:1?discount=BF50-ABCD",
    );
    expect(rendered.text).not.toContain("YOUR CODE");
  });

  it("builds the cart claim link from the issued code when no claim URL is passed", () => {
    const rendered = renderDayEmail(1, {
      ...input,
      journalBonusCode: "BF50-ABCD",
    });
    expect(rendered.html).toContain(
      "https://www.befulfilledjournal.com/cart/54979521970459:1?discount=BF50-ABCD",
    );
  });

  it("does not add the gift to later course emails", () => {
    const rendered = renderDayEmail(2, input);
    expect(rendered.html).not.toContain("Your welcome gift");
  });
});

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function discountCreated() {
  return jsonResponse({
    data: {
      discountCodeBasicCreate: {
        codeDiscountNode: { id: "gid://shopify/DiscountCodeNode/1" },
        userErrors: [],
      },
    },
  });
}

function loggedText(spy: { mock: { calls: unknown[][] } }) {
  return spy.mock.calls.map((call) => call.map(String).join(" ")).join("\n");
}

describe("shopify admin auth", () => {
  const clientSecret = "shpss_test_client_secret";
  const issuedToken = "shpat_test_issued_token";

  function setClientCredentials() {
    process.env.JOURNAL_BONUS_ENABLED = "true";
    process.env.SHOPIFY_STORE_DOMAIN = "https://journal-shop.myshopify.com";
    process.env.SHOPIFY_JOURNAL_PRODUCT_ID = "99";
    process.env.SHOPIFY_CLIENT_ID = "client-id-123";
    process.env.SHOPIFY_CLIENT_SECRET = clientSecret;
    delete process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;
    delete process.env.SHOPIFY_API_VERSION;
    delete process.env.JOURNAL_BONUS_CODE;
  }

  it("keeps using SHOPIFY_ADMIN_ACCESS_TOKEN when it is set", async () => {
    process.env.SHOPIFY_STORE_DOMAIN = "journal-shop.myshopify.com";
    process.env.SHOPIFY_ADMIN_ACCESS_TOKEN = "shpat_static_admin_token";
    process.env.SHOPIFY_CLIENT_ID = "client-id-123";
    process.env.SHOPIFY_CLIENT_SECRET = clientSecret;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    await expect(getShopifyAdminAccessToken()).resolves.toBe("shpat_static_admin_token");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("exchanges client credentials for a token and caches it until shortly before expiry", async () => {
    setClientCredentials();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2027-01-02T00:00:00.000Z"));
    const fetchMock = vi.fn(async () =>
      jsonResponse({ access_token: issuedToken, expires_in: 120, scope: "write_discounts" }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(getShopifyAdminAccessToken()).resolves.toBe(issuedToken);
    await expect(getShopifyAdminAccessToken()).resolves.toBe(issuedToken);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://journal-shop.myshopify.com/admin/oauth/access_token");
    expect(init.method).toBe("POST");
    expect(init.headers).toEqual({ "Content-Type": "application/x-www-form-urlencoded" });
    expect(String(init.body)).toBe(
      "grant_type=client_credentials&client_id=client-id-123&client_secret=shpss_test_client_secret",
    );

    vi.setSystemTime(new Date("2027-01-02T00:01:01.000Z"));
    await expect(getShopifyAdminAccessToken()).resolves.toBe(issuedToken);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("creates a discount with the client-credentials token and the 2026-01 API", async () => {
    setClientCredentials();
    const fetchMock = vi.fn(async (url: string) => {
      if (String(url).endsWith("/admin/oauth/access_token")) {
        return jsonResponse({ access_token: issuedToken, expires_in: 86399 });
      }
      return discountCreated();
    });
    vi.stubGlobal("fetch", fetchMock);

    const updated = await ensureJournalBonusCode(enrollment());
    expect(updated.metadata?.journalBonusCode).toMatch(/^BF50-[0-9A-F]{8}$/);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const graphqlCall = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(graphqlCall[0]).toBe(
      "https://journal-shop.myshopify.com/admin/api/2026-01/graphql.json",
    );
    expect(graphqlCall[1].headers).toMatchObject({
      "X-Shopify-Access-Token": issuedToken,
    });
  });

  it("logs a token failure without the secret or token and leaves signup able to continue", async () => {
    setClientCredentials();
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn(async () => jsonResponse({ error: "invalid_client" }, 401));
    vi.stubGlobal("fetch", fetchMock);

    const original = enrollment();
    await expect(ensureJournalBonusCode(original)).resolves.toEqual(original);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(supabaseUpdate).not.toHaveBeenCalled();

    const logs = loggedText(errorSpy);
    expect(logs).toContain("Shopify client credentials token request failed with HTTP 401");
    expect(logs).not.toContain(clientSecret);
    expect(logs).not.toContain(issuedToken);
  });
});
