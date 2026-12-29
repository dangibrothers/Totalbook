import { ensureSchema, getSql, parseBody, setCors, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const certId = String(req.query?.id || '').trim().toUpperCase();
      if (certId) {
        const rows = await sql`SELECT * FROM certificates WHERE cert_id = ${certId} LIMIT 1`;
        if (rows.length === 0) return res.status(404).json({ ok: false, error: 'Certificate ID not found.' });
        return res.status(200).json({ ok: true, certificate: rows[0] });
      }
      const userId = String(req.query?.userId || '').trim();
      const rows = userId
        ? await sql`SELECT * FROM certificates WHERE user_id = ${userId} ORDER BY issued_at DESC LIMIT 50`
        : await sql`SELECT * FROM certificates ORDER BY issued_at DESC LIMIT 50`;
      return res.status(200).json({ ok: true, certificates: rows });
    }

    if (req.method === 'POST') {
      const body = parseBody<Record<string, unknown>>(req);
      const certId = String(body.certId || '').trim().toUpperCase();
      const studentName = String(body.studentName || '').trim();
      const courseId = String(body.courseId || 'general');
      const courseName = String(body.courseName || 'General Studies');
      if (!certId || !studentName) {
        return res.status(400).json({ ok: false, error: 'certId and studentName required.' });
      }
      const [row] = await sql`
        INSERT INTO certificates (cert_id, user_id, student_name, course_id, course_name, grade, tests_completed, pages_read, focus_minutes)
        VALUES (
          ${certId},
          ${body.userId ? String(body.userId) : null},
          ${studentName},
          ${courseId},
          ${courseName},
          ${String(body.grade || 'Merit')},
          ${Number(body.testsCompleted || 0)},
          ${Number(body.pagesRead || 0)},
          ${Number(body.focusMinutes || 0)}
        )
        ON CONFLICT (cert_id) DO NOTHING
        RETURNING *
      `;
      return res.status(201).json({ ok: true, certificate: row || { cert_id: certId } });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
