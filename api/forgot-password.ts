import crypto from 'node:crypto';
import { ensureSchema, getSql, hashPassword, parseBody, setCors, verifyPassword, type ApiRequest, type ApiResponse } from './_db.js';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  setCors(res);
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' });

  try {
    await ensureSchema();
    const sql = getSql();
    const body = parseBody<Record<string, unknown>>(req);
    const action = String(body.action || 'send_otp');
    const email = String(body.email || '').trim().toLowerCase();

    if (!email.includes('@')) {
      return res.status(400).json({ ok: false, error: 'Enter a valid registered email address.' });
    }

    if (action === 'send_otp') {
      const apiKey = process.env.RESEND_API_KEY;
      const fromAddr = process.env.EMAIL_FROM || 'TotalBook <onboarding@resend.dev>';
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          emailConfigured: false,
          error: 'Email service not configured yet. Add RESEND_API_KEY in Vercel Environment Variables.',
        });
      }

      const users = await sql`SELECT id, name, email FROM users WHERE LOWER(email) = ${email} LIMIT 1`;
      if (users.length === 0) {
        // Return generic success message to avoid leaking registered emails
        return res.status(200).json({ ok: true, message: 'If that email is registered, a 6-digit OTP has been sent.' });
      }

      const user = users[0];
      const otp = String(crypto.randomInt(100000, 999999));
      const otpHash = hashPassword(otp);
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

      await sql`
        INSERT INTO password_resets (id, user_id, email, otp_hash, expires_at, used)
        VALUES (${`rst-${crypto.randomUUID()}`}, ${String(user.id)}, ${email}, ${otpHash}, ${expiresAt}, FALSE)
      `;

      const mailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [email],
          subject: 'TotalBook — Your Password Reset OTP',
          html: `
            <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #dbdbdb;border-radius:12px;">
              <h2 style="margin:0 0 8px;color:#0f0f0f;">TotalBook Password Reset</h2>
              <p style="color:#262626;">Hi ${String(user.name)}, use this 6-digit OTP to reset your TotalBook password:</p>
              <div style="font-size:32px;font-weight:800;letter-spacing:8px;text-align:center;background:#fafafa;border:1px solid #dbdbdb;border-radius:10px;padding:16px;margin:18px 0;color:#0095f6;">
                ${otp}
              </div>
              <p style="color:#737373;font-size:13px;">Valid for 15 minutes. If you didn’t request this, ignore this email.</p>
              <hr style="border:none;border-top:1px solid #efefef;margin:18px 0;" />
              <p style="color:#737373;font-size:12px;">TotalBook by Mr. Ankit Dangi</p>
            </div>
          `,
        }),
      });

      if (!mailRes.ok) {
        const errText = await mailRes.text();
        return res.status(502).json({ ok: false, error: `Email delivery failed: ${errText.slice(0, 140)}` });
      }

      return res.status(200).json({ ok: true, message: '6-digit OTP sent to your email! Check inbox or spam.' });
    }

    if (action === 'verify_reset') {
      const otp = String(body.otp || '').trim();
      const newPassword = String(body.newPassword || '');
      if (!/^\d{6}$/.test(otp)) {
        return res.status(400).json({ ok: false, error: 'Enter the 6-digit OTP from your email.' });
      }
      if (newPassword.length < 4) {
        return res.status(400).json({ ok: false, error: 'New password must be at least 4 characters.' });
      }

      const resets = await sql`
        SELECT * FROM password_resets
        WHERE LOWER(email) = ${email} AND used = FALSE AND expires_at > NOW()
        ORDER BY created_at DESC LIMIT 3
      `;
      const matched = resets.find((r) => verifyPassword(otp, String(r.otp_hash)));
      if (!matched) {
        return res.status(400).json({ ok: false, error: 'Invalid or expired OTP. Request a new code.' });
      }

      const newHash = hashPassword(newPassword);
      await sql`UPDATE users SET password_hash = ${newHash}, updated_at = NOW() WHERE id = ${String(matched.user_id)}`;
      await sql`UPDATE password_resets SET used = TRUE WHERE id = ${String(matched.id)}`;
      return res.status(200).json({ ok: true, message: 'Password updated! You can now login with your new password.' });
    }

    return res.status(400).json({ ok: false, error: 'Unknown action.' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err instanceof Error ? err.message : 'Server error' });
  }
}
