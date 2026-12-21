import {
  CONFIRM_TOKEN_TTL_MS,
  SIGNIN_TOKEN_TTL_MS,
  createRawToken,
  hashToken,
} from "./tokens.js";
import { getSupabase, type EnrollmentRow } from "./supabase.js";

export async function issueAccessToken(
  enrollment: EnrollmentRow,
  purpose: "confirm" | "signin",
): Promise<{ rawToken: string; enrollment: EnrollmentRow } | null> {
  const rawToken = createRawToken();
  const confirmTokenHash = hashToken(rawToken);
  const ttl = purpose === "confirm" ? CONFIRM_TOKEN_TTL_MS : SIGNIN_TOKEN_TTL_MS;
  const expiresAt = new Date(Date.now() + ttl).toISOString();
  const metadata = {
    ...(enrollment.metadata ?? {}),
    accessTokenPurpose: purpose,
    lastAccessEmailSentAt: new Date().toISOString(),
  };

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("dd_enrollments")
    .update({
      confirm_token_hash: confirmTokenHash,
      confirm_token_expires_at: expiresAt,
      metadata,
    })
    .eq("id", enrollment.id)
    .select("*")
    .single();

  if (error || !data) return null;
  return { rawToken, enrollment: data as EnrollmentRow };
}
