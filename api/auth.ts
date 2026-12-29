import crypto from 'node:crypto';
import { ensureSchema, getSql, hashPassword, parseBody, setCors, verifyPassword, type ApiRequest, type ApiResponse } from './_db.js';

function sanitizeUser(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    username: row.username,
    email: row.email,
    role: row.role,
    mobile: row.mobile || '',
    address: row.address || '',
    state: row.state || '',
    pincode: row.pincode || '',
    institute: row.institute || '',
    qualification: row.qualification || '',
    subjectsTaught: row.subjects_taught || '',
    experienceYears: row.experience_years || '',
    bio: row.bio || '',
    courseId: row.course_id || 'general',
    language: row.language || 'en',
    photoUrl: row.photo_url || '',
    xp: Number(row.xp || 0),
    verified: Boolean(row.verified),
    createdAt: row.created_at,
  };
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, name, username, email, role, state, institute, qualification, course_id, photo_url, xp, verified, created_at
        FROM users
        ORDER BY created_at DESC
        LIMIT 100
      `;
      return res.status(200).json({ ok: true, users: rows.map(sanitizeUser) });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method not allowed' });
    }

    const body = parseBody<Record<string, unknown>>(req);
    const action = String(body.action || 'register');

    if (action === 'register') {
      const name = String(body.name || '').trim();
      const username = String(body.username || '').trim().replace(/^@/, '').toLowerCase();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!name || !username || !email.includes('@') || password.length < 4) {
        return res.status(400).json({ ok: false, error: 'Name, username, valid email, and password (4+ chars) are required.' });
      }

      const existing = await sql`SELECT id FROM users WHERE LOWER(email) = ${email} OR LOWER(username) = ${username} LIMIT 1`;
      if (existing.length > 0) {
        return res.status(409).json({ ok: false, error: 'Email or username already registered.' });
      }

      const id = String(body.id || `u-${crypto.randomUUID()}`);
      const passwordHash = hashPassword(password);
      const role = body.role === 'teacher' ? 'teacher' : 'student';

      const [row] = await sql`
        INSERT INTO users (
          id, name, username, email, password_hash, role, mobile, address, state, pincode,
          institute, qualification, subjects_taught, experience_years, bio, course_id, language, photo_url,
          is_online, login_count, last_login_at, last_active_at
        ) VALUES (
          ${id}, ${name}, ${username}, ${email}, ${passwordHash}, ${role},
          ${String(body.mobile || '')}, ${String(body.address || '')}, ${String(body.state || '')},
          ${String(body.pincode || '')}, ${String(body.institute || '')}, ${String(body.qualification || '')},
          ${String(body.subjectsTaught || '')}, ${String(body.experienceYears || '')},
          ${String(body.bio || '')}, ${String(body.courseId || 'general')},
          ${String(body.language || 'en')}, ${String(body.photoUrl || '')},
          TRUE, 1, NOW(), NOW()
        )
        RETURNING *
      `;
      await sql`
        INSERT INTO user_sessions (id, user_id, event_type, device_info)
        VALUES (${`sess-${crypto.randomUUID()}`}, ${id}, 'register', ${String(req.headers?.['user-agent'] || '').slice(0, 140)})
      `;
      return res.status(201).json({ ok: true, user: sanitizeUser(row) });
    }

    if (action === 'login') {
      const identifier = String(body.identifier || body.email || body.username || '').trim().toLowerCase().replace(/^@/, '');
      const password = String(body.password || '');
      if (!identifier || !password) {
        return res.status(400).json({ ok: false, error: 'Username/email and password are required.' });
      }
      const rows = await sql`
        SELECT * FROM users
        WHERE LOWER(email) = ${identifier} OR LOWER(username) = ${identifier}
        LIMIT 1
      `;
      if (rows.length === 0 || !verifyPassword(password, String(rows[0].password_hash))) {
        return res.status(401).json({ ok: false, error: 'Invalid username/email or password.' });
      }
      const [updated] = await sql`
        UPDATE users
        SET is_online = TRUE, login_count = login_count + 1, last_login_at = NOW(), last_active_at = NOW()
        WHERE id = ${String(rows[0].id)}
        RETURNING *
      `;
      await sql`
        INSERT INTO user_sessions (id, user_id, event_type, device_info)
        VALUES (${`sess-${crypto.randomUUID()}`}, ${String(rows[0].id)}, 'login', ${String(req.headers?.['user-agent'] || '').slice(0, 140)})
      `;
      return res.status(200).json({ ok: true, user: sanitizeUser(updated || rows[0]) });
    }

    if (action === 'update_profile') {
      const id = String(body.id || '').trim();
      if (!id) return res.status(400).json({ ok: false, error: 'User ID required.' });
      const [row] = await sql`
        UPDATE users SET
          name = COALESCE(NULLIF(${String(body.name || '')}, ''), name),
          bio = ${String(body.bio || '')},
          qualification = ${String(body.qualification || '')},
          state = ${String(body.state || '')},
          institute = ${String(body.institute || '')},
          course_id = COALESCE(NULLIF(${String(body.courseId || '')}, ''), course_id),
          photo_url = COALESCE(NULLIF(${String(body.photoUrl || '')}, ''), photo_url),
          updated_at = NOW()
        WHERE id = ${id}
        RETURNING *
      `;
      if (!row) return res.status(404).json({ ok: false, error: 'User not found.' });
      return res.status(200).json({ ok: true, user: sanitizeUser(row) });
    }

    return res.status(400).json({ ok: false, error: 'Unknown auth action.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
