import { isSecureRequest, SESSION_COOKIE } from "./_lib/session.js";
import { json, methodNotAllowed } from "./_lib/http.js";

// Clears the student's course session cookie. Same-origin POSTs only.
export async function POST(request: Request): Promise<Response> {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      if (new URL(origin).host !== new URL(request.url).host) {
        return json({ error: "Request not allowed." }, 403);
      }
    } catch {
      return json({ error: "Request not allowed." }, 403);
    }
  }
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return json({ error: "Request not allowed." }, 403);
  }

  const parts = [SESSION_COOKIE + "=", "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (isSecureRequest(request) || process.env.VERCEL) parts.push("Secure");

  const response = json({ ok: true });
  response.headers.set("Set-Cookie", parts.join("; "));
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export function GET(): Response {
  return methodNotAllowed(["POST"]);
}
