import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { isSecureRequest } from "./session.js";

export const ADMIN_SESSION_COOKIE = "dd_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 8; // 8 hours
export const ADMIN_MAGIC_TTL_SECONDS = 60 * 15; // 15 minutes

export function getAdminEmail(): string {
  return (process.env.DD_ADMIN_EMAIL?.trim() || "tony@tonygrebmeier.com").toLowerCase();
}

function getAdminSessionSecret(): string | null {
  return process.env.DD_ADMIN_SESSION_SECRET?.trim() || null;
}

function getAdminPassword(): string | null {
  return process.env.DD_ADMIN_PASSWORD?.trim() || null;
}

export function hasAdminAuthEnv(): boolean {
  return Boolean(getAdminSessionSecret() && getAdminPassword());
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqualText(left: string, right: string): boolean {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

export function verifyAdminPassword(candidate: string): boolean {
  const expected = getAdminPassword();
  if (!expected || !candidate) return false;
  return safeEqualText(candidate, expected);
}

export function createAdminSessionValue(now = Date.now()): string | null {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  const expiresAt = now + ADMIN_SESSION_TTL_SECONDS * 1000;
  const nonce = randomBytes(16).toString("base64url");
  const payload = `a1.${expiresAt}.${nonce}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function isValidAdminSession(cookieHeader: string | null, now = Date.now()): boolean {
  const secret = getAdminSessionSecret();
  if (!secret || !cookieHeader) return false;

  const cookies = cookieHeader.split(";").map((part) => part.trim());
  const match = cookies.find((part) => part.startsWith(`${ADMIN_SESSION_COOKIE}=`));
  if (!match) return false;

  let value: string;
  try {
    value = decodeURIComponent(match.slice(ADMIN_SESSION_COOKIE.length + 1));
  } catch {
    return false;
  }

  const parts = value.split(".");
  if (parts.length !== 4 || parts[0] !== "a1") return false;

  const expiresAt = Number(parts[1]);
  const nonce = parts[2] ?? "";
  const signature = parts[3] ?? "";
  if (!nonce || !Number.isFinite(expiresAt) || expiresAt <= now) return false;

  const payload = `a1.${expiresAt}.${nonce}`;
  return safeEqualText(signature, sign(payload, secret));
}

export function createAdminMagicToken(now = Date.now()): string | null {
  const secret = getAdminSessionSecret();
  if (!secret) return null;
  const expiresAt = now + ADMIN_MAGIC_TTL_SECONDS * 1000;
  const nonce = randomBytes(24).toString("base64url");
  const payload = `m1.${expiresAt}.${nonce}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifyAdminMagicToken(
  token: string,
  now = Date.now(),
): { valid: true; nonce: string } | { valid: false } {
  const secret = getAdminSessionSecret();
  if (!secret || !token) return { valid: false };

  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "m1") return { valid: false };

  const expiresAt = Number(parts[1]);
  const nonce = parts[2] ?? "";
  const signature = parts[3] ?? "";
  if (!nonce || !Number.isFinite(expiresAt) || expiresAt <= now) return { valid: false };

  const payload = `m1.${expiresAt}.${nonce}`;
  if (!safeEqualText(signature, sign(payload, secret))) return { valid: false };
  return { valid: true, nonce };
}

export function adminSessionCookie(value: string, request: Request): string {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${ADMIN_SESSION_TTL_SECONDS}`,
  ];
  if (isSecureRequest(request) || process.env.VERCEL) parts.push("Secure");
  return parts.join("; ");
}

export function clearAdminSessionCookie(request: Request): string {
  const parts = [
    `${ADMIN_SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    "Max-Age=0",
  ];
  if (isSecureRequest(request) || process.env.VERCEL) parts.push("Secure");
  return parts.join("; ");
}

export function adminJson(data: unknown, status = 200, extraHeaders?: Record<string, string>): Response {
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
    ...extraHeaders,
  });
  return new Response(JSON.stringify(data), { status, headers });
}
