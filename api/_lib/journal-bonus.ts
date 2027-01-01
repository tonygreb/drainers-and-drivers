import { randomBytes } from "node:crypto";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

export const JOURNAL_STORE_URL = "https://www.befulfilledjournal.com";
export const JOURNAL_CODE_PLACEHOLDER = "YOUR CODE";

export function journalBonusEnabled(): boolean {
  return process.env.JOURNAL_BONUS_ENABLED?.trim().toLowerCase() === "true";
}

export function journalDiscountUrl(code: string): string {
  return `${JOURNAL_STORE_URL}/discount/${encodeURIComponent(code)}`;
}

export function journalClaimUrl(code: string | null): string {
  return code ? journalDiscountUrl(code) : JOURNAL_STORE_URL;
}

export function journalBonusCodeFromEnrollment(enrollment: EnrollmentRow): string | null {
  if (!journalBonusEnabled()) return null;
  const code = enrollment.metadata?.journalBonusCode;
  return typeof code === "string" && code.trim() ? code.trim() : null;
}

function shopifyReady(): boolean {
  return Boolean(
    process.env.SHOPIFY_STORE_DOMAIN?.trim() &&
      process.env.SHOPIFY_ADMIN_ACCESS_TOKEN?.trim() &&
      process.env.SHOPIFY_JOURNAL_PRODUCT_ID?.trim(),
  );
}

function productGid(raw: string): string {
  const value = raw.trim();
  if (value.startsWith("gid://shopify/Product/")) return value;
  return `gid://shopify/Product/${value.replace(/\D/g, "")}`;
}

function makeCode(): string {
  return `BF50-${randomBytes(4).toString("hex").toUpperCase()}`;
}

async function createShopifyJournalCode(code: string): Promise<boolean> {
  const domain = process.env.SHOPIFY_STORE_DOMAIN!.trim().replace(/^https?:\/\//, "");
  const token = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN!.trim();
  const version = process.env.SHOPIFY_API_VERSION?.trim() || "2024-10";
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
        basicCodeDiscount: {
          title: `Drainers and Drivers journal gift ${code}`,
          code,
          startsAt: new Date().toISOString(),
          usageLimit: 1,
          appliesOncePerCustomer: true,
          customerSelection: { all: true },
          customerGets: {
            value: { percentage: 0.5 },
            items: { products: { productsToAdd: [productId] } },
          },
        },
      },
    }),
  });

  if (!response.ok) return false;
  const payload = (await response.json()) as {
    data?: {
      discountCodeBasicCreate?: {
        codeDiscountNode?: { id?: string } | null;
        userErrors?: { message?: string }[];
      };
    };
  };
  const created = payload.data?.discountCodeBasicCreate;
  return Boolean(created?.codeDiscountNode?.id) && !(created?.userErrors?.length);
}

async function issueCode(): Promise<string | null> {
  if (shopifyReady()) {
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = makeCode();
      try {
        if (await createShopifyJournalCode(code)) return code;
      } catch {
        break;
      }
    }
  }

  const fallback = process.env.JOURNAL_BONUS_CODE?.trim();
  return fallback || null;
}

/**
 * Creates or reuses a journal gift code when JOURNAL_BONUS_ENABLED is true.
 * Returns the enrollment unchanged when the flag is off, or when no code can be issued.
 * Never throws into the signup path. Does not call Shopify while the flag is off.
 */
export async function ensureJournalBonusCode(enrollment: EnrollmentRow): Promise<EnrollmentRow> {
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

  if (updated.error || !updated.data) return enrollment;
  return updated.data as EnrollmentRow;
}
