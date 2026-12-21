import { createHmac, timingSafeEqual } from "node:crypto";

export const SESSION_COOKIE = "dd_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

function getSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  return secret || null;
}

export function hasSessionSecret(): boolean {
  return Boolean(getSessionSecret());
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function createSessionValue(enrollmentId: string, now = Date.now()): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;
  const expiresAt = now + SESSION_TTL_SECONDS * 1000;
  const payload = `v1.${enrollmentId}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function readSessionEnrollmentId(cookieHeader: string | null, now = Date.now()): string | null {
  const secret = getSessionSecret();
  if (!secret || !cookieHeader) return null;

  const cookies = cookieHeader.split(";").map((part) => part.trim());
  const match = cookies.find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!match) return null;

  const value = decodeURIComponent(match.slice(SESSION_COOKIE.length + 1));
  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;

  const enrollmentId = parts[1] ?? "";
  const expiresAt = Number(parts[2]);
  const signature = parts[3] ?? "";
  if (!enrollmentId || !Number.isFinite(expiresAt) || expiresAt <= now) return null;

  const payload = `v1.${enrollmentId}.${expiresAt}`;
  if (!safeEqual(signature, sign(payload, secret))) return null;
  return enrollmentId;
}

export function isSecureRequest(request: Request): boolean {
  const forwarded = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwarded) return forwarded === "https";
  return new URL(request.url).protocol === "https:";
}

export function sessionCookie(value: string, request: Request): string {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
  ];
  if (isSecureRequest(request) || process.env.VERCEL) parts.push("Secure");
  return parts.join("; ");
}
