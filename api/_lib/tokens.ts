import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const CONFIRM_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
export const SIGNIN_TOKEN_TTL_MS = 60 * 60 * 1000;

export function createRawToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function hashesMatch(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return timingSafeEqual(leftBuffer, rightBuffer);
}
