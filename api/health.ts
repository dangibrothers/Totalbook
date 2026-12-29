import { ensureSchema, getDatabaseUrl, getSql, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  if (!getDatabaseUrl()) {
    return res.status(200).json({
      ok: false,
      configured: false,
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      message: 'DATABASE_URL not set. Add Neon / Vercel Postgres in Vercel Project Settings.',
    });
  }

  try {
    await ensureSchema();
    const sql = getSql();
    const [u] = await sql`SELECT COUNT(*)::int AS count FROM users`;
    const [p] = await sql`SELECT COUNT(*)::int AS count FROM posts`;
    const [c] = await sql`SELECT COUNT(*)::int AS count FROM comments`;
    const [m] = await sql`SELECT COUNT(*)::int AS count FROM messages`;
    const [s] = await sql`SELECT COUNT(*)::int AS count FROM user_sessions`;
    const [cert] = await sql`SELECT COUNT(*)::int AS count FROM certificates`;
    return res.status(200).json({
      ok: true,
      configured: true,
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      engine: 'vercel-postgres-neon',
      counts: {
        users: u?.count ?? 0,
        posts: p?.count ?? 0,
        comments: c?.count ?? 0,
        messages: m?.count ?? 0,
        sessions: s?.count ?? 0,
        certificates: cert?.count ?? 0,
      },
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      configured: true,
      emailConfigured: Boolean(process.env.RESEND_API_KEY),
      error: err instanceof Error ? err.message : 'Database connection error',
    });
  }
}
