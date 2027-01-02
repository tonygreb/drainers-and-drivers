export const JOURNAL_STORE_URL = "https://www.befulfilledjournal.com";
export const JOURNAL_PRODUCT_URL = `${JOURNAL_STORE_URL}/products/be-fulfilled-journal`;
export const DEFAULT_JOURNAL_VARIANT_ID = "54979521970459";
export const JOURNAL_CODE_PLACEHOLDER = "YOUR CODE";

export function journalVariantId(raw?: string | null): string {
  const digits = (raw ?? "").replace(/\D/g, "");
  return digits || DEFAULT_JOURNAL_VARIANT_ID;
}

export function journalClaimUrl(
  code: string | null,
  variantId: string = DEFAULT_JOURNAL_VARIANT_ID,
): string {
  const trimmed = code?.trim() || "";
  if (!trimmed) return JOURNAL_PRODUCT_URL;
  return `${JOURNAL_STORE_URL}/cart/${journalVariantId(variantId)}:1?discount=${encodeURIComponent(trimmed)}`;
}
