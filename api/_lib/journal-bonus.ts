import { randomBytes } from "node:crypto";
import {
  DEFAULT_JOURNAL_VARIANT_ID,
  JOURNAL_CODE_PLACEHOLDER,
  JOURNAL_PRODUCT_URL,
  JOURNAL_STORE_URL,
  journalClaimUrl as buildJournalClaimUrl,
  journalVariantId,
} from "../../shared/journal.js";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

export {
  DEFAULT_JOURNAL_VARIANT_ID,
  JOURNAL_CODE_PLACEHOLDER,
  JOURNAL_PRODUCT_URL,
  JOURNAL_STORE_URL,
};

const DISCOUNT_DAYS = 30;
const TOKEN_REFRESH_SKEW_MS = 60_000;
const DEFAULT_SHOPIFY_API_VERSION = "2026-01";

type CachedShopifyToken = {
  token: string;
  expiresAt: number;
  clientId: string;
  domain: string;
};

let cachedShopifyToken: CachedShopifyToken | null = null;

export function resetShopifyTokenCache() {
  cachedShopifyToken = null;
}

export function journalBonusEnabled(): boolean {
  return process.env.JOURNAL_BONUS_ENABLED?.trim().toLowerCase() === "true";
}

export function configuredJournalVariantId(): string {
  return journalVariantId(process.env.SHOPIFY_JOURNAL_VARIANT_ID);
}

export function journalDiscountUrl(code: string): string {
  return buildJournalClaimUrl(code, configuredJournalVariantId());
}

export function journalClaimUrl(code: string | null): string {
  return buildJournalClaimUrl(code, configuredJournalVariantId());
}

export function journalBonusCodeFromEnrollment(enrollment: EnrollmentRow): string | null {
  if (!journalBonusEnabled()) return null;
  const code = enrollment.metadata?.journalBonusCode;
  return typeof code === "string" && code.trim() ? code.trim() : null;
}

function shopifyDomain(): string {
  return process.env.SHOPIFY_STORE_DOMAIN?.trim().replace(/^https?:\/\//, "") ?? "";
}

function staticAdminToken(): string {
  return process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim() ?? "";
}

function clientCredentials(): { clientId: string; clientSecret: string } | null {
  const clientId = process.env.SHOPIFY_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.SHOPIFY_CLIENT_SECRET?.trim() ?? "";
  if (!clientId || !clientSecret) return null;
  return { clientId, clientSecret };
}

function shopifyAuthConfigured(): boolean {
  return Boolean(staticAdminToken() || clientCredentials());
}

function shopifyReady(): boolean {
  return Boolean(
    shopifyDomain() && process.env.SHOPIFY_JOURNAL_PRODUCT_ID?.trim() && shopifyAuthConfigured(),
  );
}

function shopifyApiVersion(): string {
  return process.env.SHOPIFY_API_VERSION?.trim() || DEFAULT_SHOPIFY_API_VERSION;
}

function productGid(raw: string): string {
  const value = raw.trim();
  if (value.startsWith("gid://shopify/Product/")) return value;
  return `gid://shopify/Product/${value.replace(/\D/g, "")}`;
}

function makeCode(): string {
  return `BF50-${randomBytes(4).toString("hex").toUpperCase()}`;
}

function logJournalBonus(message: string, detail?: unknown) {
  if (detail === undefined) {
    console.error(`[journal-bonus] ${message}`);
    return;
  }
  console.error(`[journal-bonus] ${message}`, detail);
}

function cachedClientToken(domain: string, clientId: string): string | null {
  if (!cachedShopifyToken) return null;
  if (cachedShopifyToken.domain !== domain || cachedShopifyToken.clientId !== clientId) return null;
  if (Date.now() >= cachedShopifyToken.expiresAt - TOKEN_REFRESH_SKEW_MS) return null;
  return cachedShopifyToken.token;
}

export async function getShopifyAdminAccessToken(): Promise<string | null> {
  const existing = staticAdminToken();
  if (existing) return existing;

  const credentials = clientCredentials();
  const domain = shopifyDomain();
  if (!credentials || !domain) return null;

  const cached = cachedClientToken(domain, credentials.clientId);
  if (cached) return cached;

  try {
    const response = await fetch(`https://${domain}/admin/oauth/access_token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: credentials.clientId,
        client_secret: credentials.clientSecret,
      }),
    });

    if (!response.ok) {
      logJournalBonus(
        `Shopify client credentials token request failed with HTTP ${response.status}. Signup continues without a new code.`,
      );
      return null;
    }

    const payload = (await response.json()) as {
      access_token?: unknown;
      expires_in?: unknown;
    };
    const token = typeof payload.access_token === "string" ? payload.access_token.trim() : "";
    const expiresIn = typeof payload.expires_in === "number" ? payload.expires_in : Number(payload.expires_in);
    if (!token || !Number.isFinite(expiresIn) || expiresIn <= 0) {
      logJournalBonus(
        "Shopify client credentials token response was missing a usable access token. Signup continues without a new code.",
      );
      return null;
    }

    cachedShopifyToken = {
      token,
      expiresAt: Date.now() + expiresIn * 1000,
      clientId: credentials.clientId,
      domain,
    };
    return token;
  } catch (error) {
    logJournalBonus(
      "Shopify client credentials token request threw. Signup continues without a new code.",
      error instanceof Error ? error.message : "unknown error",
    );
    return null;
  }
}

export function journalDiscountInput(code: string, productId: string, now = new Date()) {
  const endsAt = new Date(now.getTime() + DISCOUNT_DAYS * 24 * 60 * 60 * 1000);
  return {
    title: `Drainers and Drivers journal gift ${code}`,
    code,
    startsAt: now.toISOString(),
    endsAt: endsAt.toISOString(),
    usageLimit: 1,
    appliesOncePerCustomer: true,
    customerSelection: { all: true },
    customerGets: {
      value: { percentage: 0.5 },
      items: { products: { productsToAdd: [productId] } },
    },
  };
}

async function createShopifyJournalCode(code: string): Promise<boolean> {
  const domain = shopifyDomain();
  const token = await getShopifyAdminAccessToken();
  if (!token) return false;
  const version = shopifyApiVersion();
  const productId = productGid(process.env.SHOPIFY_JOURNAL_PRODUCT_ID!);

  const response = await fetch(`https://${domain}/admin/api/${version}/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": token,
    },
    body: JSON.stringify({
      query: `mutation CreateJournalBonus($basicCodeDiscount: DiscountCodeBasicInput!) {
        discountCodeBasicCreate(basicCodeDiscount: $basicCodeDiscount) {
          codeDiscountNode { id }
          userErrors { field message }
        }
      }`,
      variables: {
        basicCodeDiscount: journalDiscountInput(code, productId),
      },
    }),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    logJournalBonus(
      `Shopify discount create failed with HTTP ${response.status} for code ${code}. Signup continues without a new code.`,
      body.slice(0, 500),
    );
    return false;
  }

  const payload = (await response.json()) as {
    errors?: { message?: string }[];
    data?: {
      discountCodeBasicCreate?: {
        codeDiscountNode?: { id?: string } | null;
        userErrors?: { field?: string[]; message?: string }[];
      };
    };
  };

  if (payload.errors?.length) {
    logJournalBonus(
      `Shopify discount create returned GraphQL errors for code ${code}. Signup continues without a new code.`,
      payload.errors,
    );
    return false;
  }

  const created = payload.data?.discountCodeBasicCreate;
  if (created?.userErrors?.length) {
    logJournalBonus(
      `Shopify discount create returned user errors for code ${code}. Signup continues without a new code.`,
      created.userErrors,
    );
    return false;
  }

  if (!created?.codeDiscountNode?.id) {
    logJournalBonus(
      `Shopify discount create did not return a discount id for code ${code}. Signup continues without a new code.`,
    );
    return false;
  }

  return true;
}

async function issueCode(): Promise<string | null> {
  if (shopifyReady()) {
    const token = await getShopifyAdminAccessToken();
    if (token) {
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const code = makeCode();
        try {
          if (await createShopifyJournalCode(code)) return code;
        } catch (error) {
          logJournalBonus(
            `Shopify discount create threw for code ${code}. Signup continues without a new code.`,
            error instanceof Error ? error.message : error,
          );
          break;
        }
      }
    }
  } else {
    logJournalBonus(
      "Shopify credentials are incomplete, so a unique journal code was not created. Set SHOPIFY_STORE_DOMAIN, SHOPIFY_JOURNAL_PRODUCT_ID, and either SHOPIFY_ADMIN_ACCESS_TOKEN or SHOPIFY_CLIENT_ID plus SHOPIFY_CLIENT_SECRET.",
    );
  }

  const fallback = process.env.JOURNAL_BONUS_CODE?.trim();
  if (fallback) return fallback;

  logJournalBonus("No journal gift code could be issued. Signup continues without a code.");
  return null;
}

/**
 * Creates or reuses a journal gift code when JOURNAL_BONUS_ENABLED is true.
 * Returns the enrollment unchanged when the flag is off, or when no code can be issued.
 * Never throws into the signup path. Does not call Shopify while the flag is off.
 */
export async function ensureJournalBonusCode(enrollment: EnrollmentRow): Promise<EnrollmentRow> {
  try {
    if (!journalBonusEnabled()) return enrollment;

    const existing = journalBonusCodeFromEnrollment(enrollment);
    if (existing) return enrollment;

    const code = await issueCode();
    if (!code) return enrollment;

    const metadata = {
      ...(enrollment.metadata ?? {}),
      journalBonusCode: code,
    };

    const updated = await getSupabase()
      .from("dd_enrollments")
      .update({ metadata })
      .eq("id", enrollment.id)
      .select("*")
      .maybeSingle();

    if (updated.error || !updated.data) {
      logJournalBonus(
        "Could not save the journal gift code on the enrollment. Signup continues without storing the code.",
        updated.error?.message,
      );
      return enrollment;
    }
    return updated.data as EnrollmentRow;
  } catch (error) {
    logJournalBonus(
      "Journal gift code setup failed. Signup continues without a code.",
      error instanceof Error ? error.message : error,
    );
    return enrollment;
  }
}
