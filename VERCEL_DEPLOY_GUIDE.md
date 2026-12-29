# TotalBook — Vercel + Cloud Postgres + Email OTP Setup Guide

TotalBook ab **complete Vercel Serverless Backend** ke saath ready hai — users (salted `scrypt` password hashes), login/logout & **active timing (`last_active_at`, `user_sessions`)**, messages (**`sent_at` / `delivered_at` / `seen_at` ticks**), posts, comments, certificates, aur **real Email OTP Forgot Password** (`Resend`).

## Step 1: Repo ko Vercel par Import karo
1. [vercel.com](https://vercel.com) par jao aur GitHub se login karo.
2. **Add New → Project** → select `dangibrothers/Totalbook`.
3. Framework preset auto-detect hoga (**Vite**), click **Deploy**.

## Step 2: Free Postgres Database Connect karo (`DATABASE_URL`)
1. Vercel Dashboard → **Storage → Create Database → Neon (Serverless Postgres)** (Free tier).
2. Connect karte hi Vercel `DATABASE_URL` env var auto-add kar dega.
3. Tables **first API request pe auto-create** ho jayengi (`api/_db.ts`). Manual SQL chahiye to `database/schema.sql` run kar sakte ho.

## Step 3: Real Forgot Password Email Enable karo (`RESEND_API_KEY`)
1. [resend.com](https://resend.com) par free account banao aur API Key copy karo.
2. Vercel → **Settings → Environment Variables** mein add karo:
   - `RESEND_API_KEY` = aapki Resend API key
   - `EMAIL_FROM` = `TotalBook <onboarding@resend.dev>` (ya apna verified domain email)
3. **Deployments → Redeploy** click karo.

## Step 4: Live Check karo
Open: `https://<your-vercel-domain>.vercel.app/api/health`
Response dikhega:
```json
{
  "ok": true,
  "configured": true,
  "emailConfigured": true,
  "engine": "vercel-postgres-neon",
  "counts": { "users": 0, "posts": 0, "comments": 0, "messages": 0, "sessions": 0, "certificates": 0 }
}
```

## Serverless Endpoints
| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | DB connection, email config status & live table counts |
| `POST /api/auth` | Register (`scrypt`), Login (+ active timing & session log), Profile update |
| `GET / POST /api/activity` | Heartbeat (`is_online`, `last_active_at`), Login/Logout history (`user_sessions`) |
| `GET / POST / PATCH /api/messages` | Messages with **`sent_at`**, **`delivered_at`**, **`seen_at`** receipts |
| `POST /api/forgot-password` | Real 6-digit **Email OTP** send & verify password reset (`Resend`) |
| `GET / POST / PATCH / DELETE /api/posts` | Feed posts, likes, pins, moderation |
| `GET / POST / DELETE /api/comments` | Post comments & moderation |
| `GET / POST /api/certificates` | Issue & verify course certificates (`TB-2026-XXXXXX`) |
