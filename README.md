# Wedding Dreams (Phase 1: Foundation)

## Run locally
1. `cp .env.example .env` and fill in `DATABASE_URL` and `AUTH_SECRET`
2. `npm install`
3. `npx prisma db push`   (creates tables)
4. `npm run db:seed`      (creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD)
5. `npm run dev`          → http://localhost:3000

## Included in Phase 1
Full database schema, theme, landing page, couple register/login/logout, role-based middleware plus
server-side checks (suspended users lose access immediately), rate limiting, protected dashboard/admin shells.

## Next: Phase 2 (dream CRUD, image upload, profile), Phase 3 (public page, QR, guest form),
Phase 4 (Razorpay Route + webhooks + receipts), Phase 5 (dashboards), Phase 6 (hardening).

## Phase 2–4 additions
After pulling these files: `npm install` then `npx prisma db push` (adds two nullable columns, no data loss).

Razorpay: put test keys in `.env`, add a webhook at `https://<public-url>/api/webhooks/razorpay` with events
`payment.captured` and `payment.failed`, and copy its secret to `RAZORPAY_WEBHOOK_SECRET` (use ngrok locally).
Contributions are accepted only when the couple's `payoutStatus` is ACTIVE with a Route `razorpayAccountId`.
For test keys only, set `ALLOW_UNLINKED_TEST_PAYMENTS=true` to try the flow without Route.
