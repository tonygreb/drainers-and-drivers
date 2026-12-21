import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export type EnrollmentRow = {
  id: string;
  email: string;
  first_name: string | null;
  source: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  ip_address: string | null;
  access_token: string;
  current_day_unlocked: number;
  last_day_emailed: number;
  last_email_sent_at: string | null;
  enrolled_at: string;
  completed_at: string | null;
  metadata: Record<string, unknown> | null;
  email_confirmed_at: string | null;
  confirm_token_hash: string | null;
  confirm_token_expires_at: string | null;
  confirmed_ip: string | null;
};

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }
  if (!client) {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

export async function isEmailSendable(email: string): Promise<boolean> {
  const supabase = getSupabase();
  const { data, error } = await supabase.rpc("is_email_sendable", {
    target_email: email,
  });
  if (error) {
    console.error("is_email_sendable failed", error.message);
    return false;
  }
  return data === true;
}

export function completedLessonsFromMetadata(
  metadata: Record<string, unknown> | null,
): string[] {
  const value = metadata?.completedLessons;
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}
