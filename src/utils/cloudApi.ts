import type { PostComment, SocialPost, UserProfile } from '../types';

export interface CloudHealthStatus {
  online: boolean;
  configured: boolean;
  engine?: string;
  counts?: {
    users: number;
    posts: number;
    comments: number;
    certificates: number;
  };
  checkedAt: string;
}

export interface IssuedCertificateRecord {
  certId: string;
  userId: string;
  studentName: string;
  courseId: string;
  courseName: string;
  grade: string;
  testsCompleted: number;
  pagesRead: number;
  focusMinutes: number;
  issuedAt: string;
  syncedToCloud?: boolean;
}

// GitHub Pages & static localhost previews don't serve /api/*
function canUseVercelApi(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  if (host.endsWith('.github.io') || host === 'localhost' || host === '127.0.0.1') return false;
  return true;
}

let cachedOnline: boolean | null = null;

export async function checkCloudHealth(force = false): Promise<CloudHealthStatus> {
  if (!canUseVercelApi()) {
    cachedOnline = false;
    return { online: false, configured: false, checkedAt: new Date().toISOString() };
  }
  if (!force && cachedOnline === false) {
    return { online: false, configured: false, checkedAt: new Date().toISOString() };
  }
  try {
    const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Health check unavailable');
    const data = (await res.json()) as { ok?: boolean; configured?: boolean; engine?: string; counts?: CloudHealthStatus['counts'] };
    cachedOnline = Boolean(data.ok);
    return {
      online: Boolean(data.ok),
      configured: Boolean(data.configured),
      engine: data.engine,
      counts: data.counts,
      checkedAt: new Date().toISOString(),
    };
  } catch {
    cachedOnline = false;
    return { online: false, configured: false, checkedAt: new Date().toISOString() };
  }
}

export async function syncRegisterUser(user: UserProfile, password?: string): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'register',
        ...user,
        password: password || `${user.username}-tb-default`,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncPostToCloud(post: SocialPost): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(post),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncCommentToCloud(postId: string, comment: PostComment, authorId?: string): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: comment.id,
        postId,
        authorId,
        authorName: comment.authorName,
        authorRole: comment.authorRole,
        text: comment.text,
        scoreBadge: comment.scoreBadge || '',
        gifLabel: comment.gifLabel || '',
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncCertificateToCloud(cert: IssuedCertificateRecord): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/certificates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cert),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function verifyCertificateOnCloud(certId: string): Promise<IssuedCertificateRecord | null> {
  if (!canUseVercelApi() || !cachedOnline) return null;
  try {
    const res = await fetch(`/api/certificates?id=${encodeURIComponent(certId)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      ok?: boolean;
      certificate?: {
        cert_id: string;
        user_id: string;
        student_name: string;
        course_id: string;
        course_name: string;
        grade: string;
        tests_completed: number;
        pages_read: number;
        focus_minutes: number;
        issued_at: string;
      };
    };
    if (!data.ok || !data.certificate) return null;
    const c = data.certificate;
    return {
      certId: c.cert_id,
      userId: c.user_id,
      studentName: c.student_name,
      courseId: c.course_id,
      courseName: c.course_name,
      grade: c.grade,
      testsCompleted: c.tests_completed,
      pagesRead: c.pages_read,
      focusMinutes: c.focus_minutes,
      issuedAt: c.issued_at,
      syncedToCloud: true,
    };
  } catch {
    return null;
  }
}

export async function syncActivityEvent(
  userId: string,
  event: 'login' | 'logout' | 'heartbeat'
): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline || !userId) return false;
  try {
    const res = await fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, event }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncMessageToCloud(params: {
  id: string;
  threadId: string;
  threadType: 'dm' | 'group';
  senderId?: string;
  senderName: string;
  senderEmail: string;
  recipientId?: string;
  text: string;
  sentAt: string;
}): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function syncMarkSeenToCloud(threadId: string, viewerId: string): Promise<boolean> {
  if (!canUseVercelApi() || !cachedOnline) return false;
  try {
    const res = await fetch('/api/messages', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'seen', threadId, viewerId }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function requestPasswordResetEmail(email: string): Promise<{ ok: boolean; message?: string; error?: string }> {
  if (!canUseVercelApi()) {
    return {
      ok: false,
      error: 'Email OTP requires Vercel deployment with DATABASE_URL + RESEND_API_KEY. On this static site, use Mobile Last-4 Reset.',
    };
  }
  try {
    const res = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'send_otp', email }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    return { ok: Boolean(data.ok), message: data.message, error: data.error };
  } catch {
    return { ok: false, error: 'Could not reach email reset API. Use Mobile Last-4 Reset below.' };
  }
}

export async function confirmPasswordResetOtp(
  email: string,
  otp: string,
  newPassword: string
): Promise<{ ok: boolean; message?: string; error?: string }> {
  if (!canUseVercelApi()) {
    return { ok: false, error: 'Email OTP requires Vercel backend.' };
  }
  try {
    const res = await fetch('/api/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'verify_reset', email, otp, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
    return { ok: Boolean(data.ok), message: data.message, error: data.error };
  } catch {
    return { ok: false, error: 'Verification request failed.' };
  }
}
