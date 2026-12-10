# VOID GAMES — full-stack starter

This is a **starter implementation**, not a live deployed store. It provides a Next.js storefront, PostgreSQL/Prisma data model, order creation, an SSLCommerz hosted-checkout adapter, server-side transaction validation/IPN handling, and encrypted one-time game-key allocation.

## Important before launch

- No real payment can be collected until you obtain an approved merchant account and configure its private credentials.
- SSLCommerz channels (bKash/Nagad/Rocket/cards etc.) depend on merchant onboarding and channel activation. Confirm the exact methods with SSLCommerz.
- The admin page is a placeholder. The admin API uses a minimal signed-cookie helper; replace it with a mature auth provider, MFA, CSRF protection and audited role-based access before production.
- Customer login UI, password reset, email delivery, refund UI, tax/invoice handling, customer support and full admin UI still need to be completed.
- Never sell keys unless you have distribution rights and valid supplier inventory. Do not upload keys you do not own or have permission to resell.
- Use sandbox credentials and test the entire lifecycle before enabling live mode.

## Stack

- Next.js App Router + TypeScript
- PostgreSQL + Prisma
- SSLCommerz hosted checkout adapter (sandbox by default)
- AES-256-GCM encryption for game keys at rest

## Local setup

1. Install Node.js 20+ and PostgreSQL (or create a managed PostgreSQL database).
2. Copy `.env.example` to `.env` and fill `DATABASE_URL`.
3. Generate secrets:
   - `openssl rand -hex 32` for `GAME_KEY_SECRET`
   - `openssl rand -base64 48` for `ADMIN_SETUP_SECRET`
4. Add these to `.env`:
   - `GAME_KEY_SECRET=<64 hex chars>`
   - `ADMIN_SETUP_SECRET=<long random secret>`
5. Run:
   ```bash
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npx prisma db seed
   npm run dev
   ```
6. Open `http://localhost:3000`.

## Payment setup

1. Register with SSLCommerz and request a sandbox merchant account.
2. Put sandbox Store ID and Store Password in `.env`.
3. Set `NEXT_PUBLIC_SITE_URL` to your public HTTPS tunnel/domain for callback/IPN testing.
4. Configure the IPN URL in the merchant dashboard:
   `https://YOUR_DOMAIN/api/payments/sslcommerz/ipn`
5. Test success, failure, cancel, duplicate IPN, amount mismatch and interrupted-return scenarios.
6. Ask the provider to activate the exact payment channels required for your merchant account. Only switch `SSLCOMMERZ_SANDBOX=false` after approval and live testing.

The browser return URL is never treated as proof of payment. The IPN handler validates the transaction server-to-server and checks order ID, amount and currency before fulfillment.

## Order API

`POST /api/orders`
```json
{
  "name": "Customer",
  "email": "customer@example.com",
  "phone": "01700000000",
  "items": [{"gameId":"DATABASE_GAME_ID","quantity":1}]
}
```
Returns an order ID and payment redirect URL.

## Admin API

Admin API routes require the signed `void_admin` cookie. The starter includes helper code but **does not include a public admin login endpoint**. Do not expose these routes until you replace the temporary helper with production authentication.

- `GET /api/admin/games`
- `POST /api/admin/games` with `{ "title":"...", "slug":"...", "pricePaisa":250000, "category":"Action", "description":"..." }`
- `POST /api/admin/keys` with `{ "gameId":"...", "keys":["AAAA-BBBB-CCCC"] }`

Keys are encrypted before storage. The fulfilment routine allocates one available key per order item and is idempotent for an already assigned order item.

## Production checklist

- [ ] Finish auth (verified email, password reset, session rotation, MFA for admins)
- [ ] Add server-side authorization to every customer order read endpoint
- [ ] Finish admin UI and audit logs
- [ ] Add transactional outbox/retry worker for fulfilment and email delivery
- [ ] Add provider-specific refund handling and reconciliation
- [ ] Add rate limiting, bot protection, request size limits and monitoring
- [ ] Add privacy policy, terms, refund policy and business contact details
- [ ] Verify game resale/distribution rights and supplier invoices
- [ ] Configure backups, HTTPS, security headers and production secrets
- [ ] Complete provider sandbox and live certification

## Official payment references

- SSLCommerz developer docs: https://developer.sslcommerz.com/doc/v4/
- bKash developer portal: https://developer.bka.sh/
- bKash merchant checkout information: https://www.bkash.com/en/page/tokenized_checkout

This starter uses SSLCommerz hosted checkout as the first payment adapter because one approved gateway integration can expose multiple payment methods depending on merchant activation. Direct bKash/Nagad integrations should be added only using credentials and current technical guides issued to your merchant account.
