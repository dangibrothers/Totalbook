import crypto from 'node:crypto';
import { ensureSchema, getSql, parseBody, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const threadId = String(req.query?.threadId || '').trim();
      const viewerId = String(req.query?.viewerId || '').trim();
      if (!threadId) return res.status(400).json({ ok: false, error: 'threadId required.' });

      // Mark incoming messages as delivered when fetched by recipient
      if (viewerId) {
        await sql`
          UPDATE messages
          SET status = CASE WHEN status = 'sent' THEN 'delivered' ELSE status END,
              delivered_at = COALESCE(delivered_at, NOW())
          WHERE thread_id = ${threadId} AND sender_id IS DISTINCT FROM ${viewerId}
        `;
      }

      const rows = await sql`
        SELECT * FROM messages WHERE thread_id = ${threadId} ORDER BY sent_at ASC LIMIT 200
      `;
      return res.status(200).json({ ok: true, messages: rows });
    }

    if (req.method === 'POST') {
      const body = parseBody<Record<string, unknown>>(req);
      const threadId = String(body.threadId || '').trim();
      if (!threadId) return res.status(400).json({ ok: false, error: 'threadId required.' });

      const id = String(body.id || `msg-${crypto.randomUUID()}`);
      const [row] = await sql`
        INSERT INTO messages (
          id, thread_id, thread_type, sender_id, sender_name, sender_email, recipient_id,
          text, status, attachment_name, attachment_url, attachment_kind, sent_at
        ) VALUES (
          ${id},
          ${threadId},
          ${body.threadType === 'group' ? 'group' : 'dm'},
          ${body.senderId ? String(body.senderId) : null},
          ${String(body.senderName || 'User')},
          ${String(body.senderEmail || '')},
          ${body.recipientId ? String(body.recipientId) : null},
          ${String(body.text || '')},
          'sent',
          ${String(body.attachmentName || '')},
          ${String(body.attachmentUrl || '')},
          ${String(body.attachmentKind || '')},
          ${body.sentAt ? String(body.sentAt) : new Date().toISOString()}
        )
        ON CONFLICT (id) DO NOTHING
        RETURNING *
      `;
      return res.status(201).json({ ok: true, message: row || { id } });
    }

    if (req.method === 'PATCH') {
      const body = parseBody<Record<string, unknown>>(req);
      const action = String(body.action || 'seen');
      const threadId = String(body.threadId || '').trim();
      const messageId = String(body.messageId || '').trim();
      const viewerId = String(body.viewerId || '').trim();

      if (action === 'delivered' && (messageId || threadId)) {
        if (messageId) {
          await sql`
            UPDATE messages
            SET status = CASE WHEN status = 'sent' THEN 'delivered' ELSE status END,
                delivered_at = COALESCE(delivered_at, NOW())
            WHERE id = ${messageId}
          `;
        } else {
          await sql`
            UPDATE messages
            SET status = CASE WHEN status = 'sent' THEN 'delivered' ELSE status END,
                delivered_at = COALESCE(delivered_at, NOW())
            WHERE thread_id = ${threadId} AND sender_id IS DISTINCT FROM ${viewerId}
          `;
        }
        return res.status(200).json({ ok: true, status: 'delivered' });
      }

      if (action === 'seen' && threadId) {
        await sql`
          UPDATE messages
          SET status = 'seen',
              delivered_at = COALESCE(delivered_at, NOW()),
              seen_at = COALESCE(seen_at, NOW())
          WHERE thread_id = ${threadId} AND sender_id IS DISTINCT FROM ${viewerId}
        `;
        return res.status(200).json({ ok: true, status: 'seen', seenAt: new Date().toISOString() });
      }

      return res.status(400).json({ ok: false, error: 'Invalid receipt update.' });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
