# TotalBook — Vercel + Cloud Database Setup Guide

TotalBook ab **full Vercel Serverless Backend + PostgreSQL (`Neon / Vercel Postgres`)** ke saath ready hai! Isme users (hashed passwords via `scrypt`), username, posts, comments, aur verified course certificates cloud database mein save honge.

## Step 1: Repo ko Vercel par Import karo
1. [vercel.com](https://vercel.com) par jao aur GitHub se login karo.
2. **Add New → Project** click karo aur `dangibrothers/Totalbook` select karo.
3. Framework preset auto-detect ho jayega (**Vite**), build command `npm run build`, output directory `dist`. **Deploy** click karo.

## Step 2: Free Postgres Database Attach karo (Neon / Vercel Storage)
1. Vercel project dashboard mein **Storage → Create Database → Neon (Serverless Postgres)** select karo (Free tier included).
2. Connect karne par Vercel automatically `DATABASE_URL` environment variable set kar dega.
3. Optional: agar aap manually tables banana chahte ho to `database/schema.sql` copy karke SQL Editor mein run kar do (warna `api/_db.ts` pehli request pe tables **auto-create** kar dega!).

## Step 3: Redeploy & Check Live Health
1. **Deployments → Redeploy** click karo taaki `DATABASE_URL` active ho jaaye.
2. Browser mein open karo:
   `https://<your-vercel-app>.vercel.app/api/health`
3. Response mein `"ok": true, "configured": true, "engine": "vercel-postgres-neon"` dikhega!

## Ready Serverless API Endpoints
| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | DB connection status & live table counts (`users`, `posts`, `comments`, `certificates`) |
| `POST /api/auth` | Register (`scrypt` hashed password), Login, Profile Update |
| `GET / POST / PATCH / DELETE /api/posts` | Feed posts, likes, pins, moderation delete |
| `GET / POST / DELETE /api/comments` | Post comments & admin removal |
| `GET / POST /api/certificates` | Issue & verify course completion certificates (`TB-2026-XXXXXX`) |
