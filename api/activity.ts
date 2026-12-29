import crypto from 'node:crypto';
import { ensureSchema, getSql, parseBody, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const userId = String(req.query?.userId || '').trim();
      if (userId) {
        const [u] = await sql`
          SELECT id, username, name, is_online, login_count, last_login_at, last_logout_at, last_active_at
          FROM users WHERE id = ${userId} LIMIT 1
        `;
        const sessions = await sql`
          SELECT id, event_type, device_info, created_at
          FROM user_sessions WHERE user_id = ${userId}
          ORDER BY created_at DESC LIMIT 20
        `;
        return res.status(200).json({ ok: true, presence: u || null, sessions });
      }
      const users = await sql`
        SELECT id, username, name, is_online, login_count, last_login_at, last_logout_at, last_active_at
        FROM users
        ORDER BY last_active_at DESC NULLS LAST
        LIMIT 100
      `;
      return res.status(200).json({ ok: true, users });
    }

    if (req.method === 'POST') {
      const body = parseBody<Record<string, unknown>>(req);
      const userId = String(body.userId || '').trim();
      const event = String(body.event || 'heartbeat');
      const deviceInfo = String(body.deviceInfo || req.headers?.['user-agent'] || '').slice(0, 140);
      if (!userId) return res.status(400).json({ ok: false, error: 'userId required.' });

      if (event === 'logout') {
        await sql`
          UPDATE users
          SET is_online = FALSE, last_logout_at = NOW(), last_active_at = NOW(), updated_at = NOW()
          WHERE id = ${userId}
        `;
        await sql`
          INSERT INTO user_sessions (id, user_id, event_type, device_info)
          VALUES (${`sess-${crypto.randomUUID()}`}, ${userId}, 'logout', ${deviceInfo})
        `;
      } else if (event === 'login') {
        await sql`
          UPDATE users
          SET is_online = TRUE, login_count = login_count + 1, last_login_at = NOW(), last_active_at = NOW(), updated_at = NOW()
          WHERE id = ${userId}
        `;
        await sql`
          INSERT INTO user_sessions (id, user_id, event_type, device_info)
          VALUES (${`sess-${crypto.randomUUID()}`}, ${userId}, 'login', ${deviceInfo})
        `;
      } else {
        await sql`
          UPDATE users SET is_online = TRUE, last_active_at = NOW() WHERE id = ${userId}
        `;
      }

      const [updated] = await sql`
        SELECT id, is_online, login_count, last_login_at, last_logout_at, last_active_at
        FROM users WHERE id = ${userId} LIMIT 1
      `;
      return res.status(200).json({ ok: true, presence: updated || null });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
