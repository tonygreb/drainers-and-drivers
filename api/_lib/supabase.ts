import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { STORAGE_BUCKET } from "../../shared/course.js";
import { hasEdgeBackendEnv } from "./env.js";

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
  timezone: string | null;
};

let client: SupabaseClient | null = null;
let clientMode: "edge" | "direct" | null = null;

function createEdgeProxyFetch(backendUrl: string, backendSecret: string): typeof fetch {
  return async (input: string | URL | Request, init?: RequestInit): Promise<Response> => {
    const rawUrl =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;
    const reqUrl = new URL(rawUrl);

    if (!reqUrl.pathname.startsWith("/rest/v1/")) {
      throw new Error(`Unsupported edge proxy path: ${reqUrl.pathname}`);
    }

    const restPath = reqUrl.pathname.slice("/rest/v1/".length).replace(/^\/+/, "");
    const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

    const forwardedHeaders: Record<string, string> = {};
    const headerSource = new Headers(
      init?.headers ?? (input instanceof Request ? input.headers : undefined),
    );
    headerSource.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower !== "apikey" && lower !== "authorization" && lower !== "host") {
        forwardedHeaders[key] = value;
      }
    });

    let body: string | undefined;
    if (init?.body !== undefined && init?.body !== null) {
      body = typeof init.body === "string" ? init.body : String(init.body);
    }

    return fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-dd-secret": backendSecret,
      },
      body: JSON.stringify({
        action: "rest",
        path: restPath,
        method,
        query: reqUrl.search,
        body,
        headers: forwardedHeaders,
      }),
    });
  };
}

export function getSupabase(): SupabaseClient {
  if (hasEdgeBackendEnv()) {
    const backendUrl = process.env.DD_BACKEND_URL!.trim();
    const backendSecret = process.env.DD_BACKEND_SECRET!.trim();
    const baseUrl = process.env.SUPABASE_URL?.trim() || "https://osieiwwsyqanafqkyrbj.supabase.co";
    if (!client || clientMode !== "edge") {
      client = createClient(baseUrl, "edge-proxy-placeholder", {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { fetch: createEdgeProxyFetch(backendUrl, backendSecret) },
      });
      clientMode = "edge";
    }
    return client;
  }

  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) {
    throw new Error("Missing backend configuration (DD_BACKEND_URL/DD_BACKEND_SECRET or SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY)");
  }
  if (!client || clientMode !== "direct") {
    client = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    clientMode = "direct";
  }
  return client;
}

export async function createSignedAssetUrl(
  objectPath: string,
  expiresIn: number,
  download?: string,
): Promise<{ signedUrl: string | null; error: string | null }> {
  if (hasEdgeBackendEnv()) {
    const backendUrl = process.env.DD_BACKEND_URL!.trim();
    const backendSecret = process.env.DD_BACKEND_SECRET!.trim();
    const response = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-dd-secret": backendSecret,
      },
      body: JSON.stringify({
        action: "sign",
        objectPath,
        expiresIn,
        ...(download ? { download } : {}),
      }),
    });
    if (!response.ok) {
      return { signedUrl: null, error: `Edge sign failed (${response.status})` };
    }
    const data = (await response.json()) as { signedUrl?: string };
    return data.signedUrl
      ? { signedUrl: data.signedUrl, error: null }
      : { signedUrl: null, error: "Missing signedUrl" };
  }

  const { data, error } = await getSupabase()
    .storage.from(STORAGE_BUCKET)
    .createSignedUrl(objectPath, expiresIn, download ? { download } : undefined);
  if (error || !data?.signedUrl) {
    return { signedUrl: null, error: error?.message ?? "Could not sign asset" };
  }
  return { signedUrl: data.signedUrl, error: null };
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

/** True when the address hard-bounced or filed a spam complaint. Fails closed. */
export async function isEmailSuppressed(email: string): Promise<boolean> {
  const { data, error } = await getSupabase()
    .from("dd_suppressed")
    .select("email")
    .eq("email", email)
    .limit(1);
  if (error) {
    console.error("dd_suppressed lookup failed", error.message);
    return true;
  }
  return Array.isArray(data) && data.length > 0;
}

export function completedLessonsFromMetadata(
  metadata: Record<string, unknown> | null,
): string[] {
  const value = metadata?.completedLessons;
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}
