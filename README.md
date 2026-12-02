# AYKON FOUNDATION TRUST (R) — Full-Stack Platform

**Tagline:** ONE EARTH • ONE FAMILY • ONE FUTURE

Official digital ecosystem for **AYKON Foundation Trust (R)** built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Framer Motion, Prisma ORM, Supabase (Auth, PostgreSQL, Storage), Razorpay, Zod, and `pdf-lib`.

---

## 1. Environment Setup

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required variables:
- `NEXT_PUBLIC_APP_URL` — Public site URL (e.g. `https://aykonfoundation.org`)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — WhatsApp contact number with country code (no `+`)
- `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Supabase project keys
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only service role key (never expose in browser)
- `SUPABASE_STORAGE_BUCKET` — Storage bucket name (default: `aykon-media`)
- `DATABASE_URL` — Supabase PostgreSQL pooled URL (`:6543/postgres?pgbouncer=true`)
- `DIRECT_URL` — Supabase PostgreSQL direct URL (`:5432/postgres`) for Prisma migrations
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`

---

## 2. Database Migration & Supabase RLS

1. Generate Prisma Client and run the initial migration:
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```
   For production deployments:
   ```bash
   npx prisma migrate deploy
   ```

2. Apply Row Level Security (RLS) policies in the **Supabase SQL Editor**:
   - Open `supabase/rls.sql` and execute it in your Supabase SQL Editor.

3. Create a Supabase Storage bucket named `aykon-media` (public read for published gallery/project images, signed upload URLs generated server-side via `/api/admin/upload`).

---

## 3. Bootstrapping the First Administrator

Admin credentials are never hardcoded. To promote your first verified account to `ADMIN`:
1. Register an account via `/auth/register` and verify your email.
2. Sign in once so your `User` row is provisioned in PostgreSQL.
3. Run in Supabase SQL Editor:
   ```sql
   UPDATE "User" SET "role" = 'ADMIN' WHERE "email" = 'your-admin-email@example.com';
   ```
4. Sign in at the protected route `/admin/login`.

---

## 4. Razorpay Webhook Setup

In your Razorpay Dashboard → **Webhooks**:
- Webhook URL: `https://<your-domain>/api/webhooks/razorpay`
- Events to subscribe: `payment.captured`, `payment.failed`
- Secret: Set the same secret in `RAZORPAY_WEBHOOK_SECRET`.

---

## 5. Local Development & Verification

```bash
npm install
npm run dev
```

Run typechecking and production build:
```bash
npx tsc --noEmit
npm run build
```

---

## 6. Deployment (Vercel + Supabase + GitHub)

1. Push repository to GitHub.
2. Import project into Vercel.
3. Add all environment variables from `.env.example` in Vercel Project Settings.
4. Ensure `npx prisma generate && next build` runs on build (or add `"postinstall": "prisma generate"`).
5. Run `npx prisma migrate deploy` against your production Supabase database.
