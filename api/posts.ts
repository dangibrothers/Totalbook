import crypto from 'node:crypto';
import { ensureSchema, getSql, parseBody, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const limit = Math.min(100, Math.max(1, Number(req.query?.limit || 40)));
      const rows = await sql`
        SELECT * FROM posts ORDER BY pinned DESC, created_at DESC LIMIT ${limit}
      `;
      return res.status(200).json({ ok: true, posts: rows });
    }

    if (req.method === 'POST') {
      const body = parseBody<Record<string, unknown>>(req);
      const id = String(body.id || `post-${crypto.randomUUID()}`);
      const title = String(body.title || '').trim();
      if (!title) return res.status(400).json({ ok: false, error: 'Post title required.' });

      const [row] = await sql`
        INSERT INTO posts (
          id, type, author_id, author_name, author_role, author_qualification,
          avatar_color, author_photo_url, title, caption, course_id, subject,
          media_url, media_type, pinned, likes, poll_options
        ) VALUES (
          ${id},
          ${String(body.type || 'note')},
          ${body.authorId ? String(body.authorId) : null},
          ${String(body.authorName || 'Student')},
          ${String(body.authorRole || 'student')},
          ${String(body.authorQualification || '')},
          ${String(body.avatarColor || '#14533C')},
          ${String(body.authorPhotoUrl || '')},
          ${title},
          ${String(body.caption || '')},
          ${String(body.courseId || 'general')},
          ${String(body.subject || 'General')},
          ${String(body.mediaUrl || '')},
          ${String(body.mediaType || '')},
          ${Boolean(body.pinned)},
          ${Number(body.likes || 0)},
          ${body.pollOptions ? JSON.stringify(body.pollOptions) : null}
        )
        ON CONFLICT (id) DO NOTHING
        RETURNING *
      `;
      return res.status(201).json({ ok: true, post: row || { id } });
    }

    if (req.method === 'PATCH') {
      const body = parseBody<Record<string, unknown>>(req);
      const id = String(body.id || '');
      if (!id) return res.status(400).json({ ok: false, error: 'Post id required.' });

      if (body.action === 'like') {
        const delta = Number(body.delta || 1);
        const [row] = await sql`UPDATE posts SET likes = GREATEST(0, likes + ${delta}) WHERE id = ${id} RETURNING *`;
        return res.status(200).json({ ok: true, post: row });
      }
      if (body.action === 'pin') {
        const [row] = await sql`UPDATE posts SET pinned = NOT pinned WHERE id = ${id} RETURNING *`;
        return res.status(200).json({ ok: true, post: row });
      }
      return res.status(400).json({ ok: false, error: 'Unknown PATCH action.' });
    }

    if (req.method === 'DELETE') {
      const id = String(req.query?.id || parseBody<Record<string, unknown>>(req).id || '');
      if (!id) return res.status(400).json({ ok: false, error: 'Post id required.' });
      await sql`DELETE FROM posts WHERE id = ${id}`;
      return res.status(200).json({ ok: true, deletedId: id });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
