# Drainers and Drivers

Standalone 5-day Master Class site and email backend for [drainersanddrivers.com](https://drainersanddrivers.com), created by Tony Grebmeier.

The frontend is React, Vite, TypeScript, and Tailwind CSS. The backend is Vercel Serverless Functions in `/api`. Course videos and the Drainers and Drivers Workbook live in the private Supabase Storage bucket `drainers-and-drivers`. The app stores object keys only. Signed URLs are issued by the server after a confirmed session is verified. Enrollment, drip state, unsubscribes, and suppression live in the existing Supabase tables.

## Local development

```bash
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

Without backend environment variables, the landing page and unsubscribe page still render. Unauthenticated visitors to `/course` see the locked course screen. Use the course preview at:

```text
http://localhost:5173/course?preview=1
```

Preview mode never loads real enrollment data or protected course files.

## Scripts

```bash
npm run typecheck
npm run build
npm run preview
```

## Environment variables

| Name | Purpose |
| --- | --- |
| `SITE_URL` | Public site URL used in course and unsubscribe links. Default: `https://drainersanddrivers.com` |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for `dd_*` tables, `is_email_sendable`, and signed Storage URLs |
| `SESSION_SECRET` | Signs the `HttpOnly` course session cookie |
| `RESEND_API_KEY` | Resend API key |
| `RESEND_FROM_EMAIL` | From address. Default: `Tony Grebmeier <drainers@tonygrebmeier.com>` |
| `RESEND_WEBHOOK_SECRET` | Svix signing secret for `/api/webhooks/resend` |
| `CRON_SECRET` | Bearer token for `/api/cron/drip` |
| `JOURNAL_BONUS_ENABLED` | Journal gift codes. Default off. While off, no real code is issued. |
| `SHOPIFY_STORE_DOMAIN` | Shopify store domain, used only when the journal gift flag is on |
| `SHOPIFY_ADMIN_ACCESS_TOKEN` | Optional legacy Shopify Admin token. When set, it is used to create a single-use 50% code. |
| `SHOPIFY_CLIENT_ID` | Dev Dashboard app client id. Used with `SHOPIFY_CLIENT_SECRET` when no admin token is set. |
| `SHOPIFY_CLIENT_SECRET` | Dev Dashboard app client secret. Never logged. |
| `SHOPIFY_JOURNAL_PRODUCT_ID` | Product id for one BeFulfilled Journal |
| `SHOPIFY_JOURNAL_VARIANT_ID` | Variant id used in the cart claim link. Default: `54979521970459` |
| `SHOPIFY_API_VERSION` | Shopify Admin API version. Default: `2026-01` |
| `JOURNAL_BONUS_CODE` | Optional shared fallback code, used only when the flag is on and Shopify credentials are absent |

`RESEND_FROM_EMAIL` must use a domain verified in Resend.

## Double opt-in

`POST /api/enroll` validates the email, checks a honeypot field and a simple rate limit, checks `is_email_sendable(email)`, and stores an unconfirmed enrollment. It sends a confirmation email from `drainers@tonygrebmeier.com` and does not open the course or send Day 1. After a successful signup, the site shows the welcome gift screen. The public homepage does not show that offer. `/welcome?preview=1` shows the screen without a backend and without issuing a code.

`GET /api/confirm?token=...` verifies the SHA-256 token hash and 24-hour expiry, sets `email_confirmed_at`, records `confirmed_ip`, clears the token, starts the Day 1 drip, sends the Day 1 email, and sets a signed `HttpOnly; SameSite=Lax` session cookie.

Returning confirmed students can request a fresh sign-in link with `POST /api/signin`.

## Course drip

- Day 1 unlocks when the email is confirmed.
- Day 2 unlocks 24 hours later.
- Day 3 unlocks after 48 hours.
- Day 4 unlocks after 72 hours.
- Day 5 unlocks after 96 hours.

A daily Vercel Cron at `0 14 * * *` UTC calls `GET /api/cron/drip` and sends due Day 2 through Day 5 messages only when `email_confirmed_at` is set and `is_email_sendable(email)` is true.

## Protected files

- `GET /api/assets/workbook` checks the confirmed session and redirects to a 60-second signed workbook URL.
- `GET /api/workbook` uses the same workbook gate.
- `GET /api/assets/video?lesson=<slug>` checks the confirmed session and drip day, then returns a 15-minute signed video URL.

Apply `supabase/migrations/20261221020000_double_opt_in_and_private_bucket.sql` if the confirmation columns or private bucket flag still need to be synced.

## Email compliance

Each course email includes:

- `List-Unsubscribe: <${SITE_URL}/api/unsubscribe?token=...>`
- `List-Unsubscribe-Post: List-Unsubscribe=One-Click`
- A footer with a one-click unsubscribe link and sender info

`GET` and `POST /api/unsubscribe` accept `token` or `email`. Resend bounce and complaint webhooks write the recipient into `dd_suppressed`.

Point the Resend webhook at:

```text
https://drainersanddrivers.com/api/webhooks/resend
```

Enable `email.bounced` and `email.complained`.

## Deploy on Vercel

1. Import this repository into the Vercel project for `drainersanddrivers.com`.
2. Add the environment variables above, including `SESSION_SECRET`.
3. Deploy. `vercel.json` serves the Vite app, keeps `/api/*` on serverless functions, and registers the daily drip cron.
4. Confirm the production domain, Resend domain, private Storage bucket, and webhook after the first deploy.

This project is meant for Vercel. Do not publish it to other app hosts.
