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
