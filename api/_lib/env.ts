export function getSiteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (production) return `https://${production.replace(/\/$/, "")}`;
  const vercel = process.env.VERCEL_URL?.trim();
  if (vercel) return `https://${vercel.replace(/\/$/, "")}`;
  return "https://drainersanddrivers.com";
}

export function getFromEmail(): string {
  return (
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "Tony Grebmeier <drainers@tonygrebmeier.com>"
  );
}

export function hasEdgeBackendEnv(): boolean {
  return Boolean(
    process.env.DD_BACKEND_URL?.trim() &&
      process.env.DD_BACKEND_SECRET?.trim(),
  );
}

export function hasDirectSupabaseEnv(): boolean {
  return Boolean(
    process.env.SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

export function hasBackendEnv(): boolean {
  return hasEdgeBackendEnv() || hasDirectSupabaseEnv();
}

export function hasCourseAuthEnv(): boolean {
  return hasBackendEnv() && Boolean(process.env.SESSION_SECRET?.trim());
}

export function getClientIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || null;
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export const MAX_EMAIL_LENGTH = 254;

export function isValidEmail(value: string): boolean {
  return (
    value.length <= MAX_EMAIL_LENGTH &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  );
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export function honeypotFilled(value: unknown): boolean {
  return typeof value === "string" && value.trim().length > 0;
}
