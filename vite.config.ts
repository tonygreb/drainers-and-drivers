import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import type { IncomingMessage, ServerResponse } from "node:http";

type HandlerModule = {
  GET?: (request: Request) => Promise<Response> | Response;
  POST?: (request: Request) => Promise<Response> | Response;
};

const routes: Record<string, string> = {
  "/api/enroll": "/api/enroll.ts",
  "/api/signin": "/api/signin.ts",
  "/api/confirm": "/api/confirm.ts",
  "/api/course": "/api/course.ts",
  "/api/progress": "/api/progress.ts",
  "/api/unsubscribe": "/api/unsubscribe.ts",
  "/api/workbook": "/api/workbook.ts",
  "/api/assets/workbook": "/api/assets/workbook.ts",
  "/api/assets/video": "/api/assets/video.ts",
  "/api/cron/drip": "/api/cron/drip.ts",
  "/api/webhooks/resend": "/api/webhooks/resend.ts",
};

async function readBody(req: IncomingMessage): Promise<Buffer | undefined> {
  if (req.method === "GET" || req.method === "HEAD") return undefined;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return chunks.length ? Buffer.concat(chunks) : undefined;
}

function toHeaders(req: IncomingMessage): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (typeof value === "string") headers.set(key, value);
    else if (Array.isArray(value)) headers.set(key, value.join(","));
  }
  return headers;
}

async function writeResponse(res: ServerResponse, response: Response): Promise<void> {
  res.statusCode = response.status;
  const setCookies = response.headers.getSetCookie();
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() === "set-cookie") return;
    res.setHeader(key, value);
  });
  if (setCookies.length) res.setHeader("Set-Cookie", setCookies);
  const buffer = Buffer.from(await response.arrayBuffer());
  res.end(buffer);
}

function localApiPlugin(): Plugin {
  return {
    name: "local-api",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url ?? "";
        if (!url.startsWith("/api/")) {
          next();
          return;
        }

        const pathname = url.split("?")[0] ?? "";
        const modulePath = routes[pathname];
        if (!modulePath) {
          res.statusCode = 404;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Not found" }));
          return;
        }

        try {
          const mod = (await server.ssrLoadModule(modulePath)) as HandlerModule;
          const method = (req.method ?? "GET").toUpperCase();
          const handler = method === "POST" ? mod.POST : method === "GET" ? mod.GET : undefined;
          if (!handler) {
            res.statusCode = 405;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Method not allowed" }));
            return;
          }

          const host = req.headers.host ?? "localhost";
          const body = await readBody(req);
          const request = new Request(`http://${host}${url}`, {
            method,
            headers: toHeaders(req),
            body,
          });
          const response = await handler(request);
          await writeResponse(res, response);
        } catch (error) {
          const message = error instanceof Error ? error.message : "Local API error";
          res.statusCode = 500;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: message }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), localApiPlugin()],
  server: {
    port: 5173,
  },
});
