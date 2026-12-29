import crypto from 'node:crypto';
import { ensureSchema, getSql, parseBody, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const postId = String(req.query?.postId || '');
      const rows = postId
        ? await sql`SELECT * FROM comments WHERE post_id = ${postId} ORDER BY created_at ASC LIMIT 200`
        : await sql`SELECT * FROM comments ORDER BY created_at DESC LIMIT 100`;
      return res.status(200).json({ ok: true, comments: rows });
    }

    if (req.method === 'POST') {
      const body = parseBody<Record<string, unknown>>(req);
      const postId = String(body.postId || '').trim();
      const text = String(body.text || '').trim();
      if (!postId || !text) {
        return res.status(400).json({ ok: false, error: 'postId and text are required.' });
      }
      const id = String(body.id || `cmt-${crypto.randomUUID()}`);
      const [row] = await sql`
        INSERT INTO comments (id, post_id, author_id, author_name, author_role, text, score_badge, gif_label)
        VALUES (
          ${id}, ${postId}, ${body.authorId ? String(body.authorId) : null},
          ${String(body.authorName || 'Student')}, ${String(body.authorRole || 'student')},
          ${text}, ${String(body.scoreBadge || '')}, ${String(body.gifLabel || '')}
        )
        RETURNING *
      `;
      return res.status(201).json({ ok: true, comment: row });
    }

    if (req.method === 'DELETE') {
      const id = String(req.query?.id || parseBody<Record<string, unknown>>(req).id || '');
      if (!id) return res.status(400).json({ ok: false, error: 'Comment id required.' });
      await sql`DELETE FROM comments WHERE id = ${id}`;
      return res.status(200).json({ ok: true, deletedId: id });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
