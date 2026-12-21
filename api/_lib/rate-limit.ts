import { createHash } from "node:crypto";
import { getSupabase } from "./supabase.js";

export type RateLimitResult = {
  allowed: boolean;
  retryAfterSeconds: number;
};

/**
 * Persistent, database-backed fixed-window rate limit.
 *
 * Counters live in public.dd_rate_limits (service_role only) and are updated
 * atomically by public.dd_take_rate_limit, so limits hold across serverless
 * instances and cold starts. Keys are SHA-256 hashed before storage so raw IP
 * addresses and email addresses are not kept in the rate-limit table.
 *
 * If the limiter itself is unavailable (for example the migration has not been
 * applied yet), fall back to the per-instance limiter below so legitimate
 * sign-ups keep working while still having basic abuse protection.
 */
export async function takeRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const windowSeconds = Math.max(1, Math.ceil(windowMs / 1000));
  const hashedKey = createHash("sha256").update(key).digest("hex");

  try {
    const { data, error } = await getSupabase().rpc("dd_take_rate_limit", {
      p_key: hashedKey,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    });

    if (error) {
      console.error("dd_take_rate_limit failed, using fallback limiter", error.message);
      return takeMemoryRateLimit(hashedKey, limit, windowMs);
    }

    const allowed = data === true;
    return { allowed, retryAfterSeconds: allowed ? 0 : windowSeconds };
  } catch (error) {
    console.error(
      "dd_take_rate_limit errored, using fallback limiter",
      error instanceof Error ? error.message : String(error),
    );
    return takeMemoryRateLimit(hashedKey, limit, windowMs);
  }
}

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

function takeMemoryRateLimit(
  key: string,
  limit: number,
  windowMs: number,
  now = Date.now(),
): RateLimitResult {
  const current = buckets.get(key);
  if (!current || current.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (current.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

export const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;
export const ONE_DAY_MS = 24 * 60 * 60 * 1000;

/** Per-IP and per-email limits for routes that send email or change subscriptions. */
export async function checkPublicFormLimits(
  scope: "enroll" | "signin" | "unsubscribe",
  ip: string,
  email: string | null,
): Promise<RateLimitResult> {
  const ipLimit = await takeRateLimit(scope + "-ip:" + ip, 8, FIFTEEN_MINUTES_MS);
  if (!ipLimit.allowed) return ipLimit;
  if (!email) return ipLimit;

  const emailLimit = await takeRateLimit(scope + "-email:" + email, 5, FIFTEEN_MINUTES_MS);
  if (!emailLimit.allowed) return emailLimit;

  // Daily cap per email across enroll + sign-in, so nobody can be email-bombed.
  if (scope !== "unsubscribe") {
    const dailyLimit = await takeRateLimit("access-email-day:" + email, 10, ONE_DAY_MS);
    if (!dailyLimit.allowed) return dailyLimit;
  } else {
    const dailyLimit = await takeRateLimit("unsubscribe-email-day:" + email, 10, ONE_DAY_MS);
    if (!dailyLimit.allowed) return dailyLimit;
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recentlySent(iso: unknown, cooldownMs: number, now = Date.now()): boolean {
  if (typeof iso !== "string") return false;
  const sentAt = Date.parse(iso);
  if (Number.isNaN(sentAt)) return false;
  return now - sentAt < cooldownMs;
}
