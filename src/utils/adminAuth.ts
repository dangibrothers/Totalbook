export interface AdminCredentialRecord {
  username: string;
  salt: string;
  pinHash: string;
  emailHash: string;
  passHash: string;
  createdAt: string;
}

const ADMIN_KEY = 'totalbook_v3_admin_pin';
const ADMIN_SESSION_KEY = 'totalbook_v3_admin_session';

function fallbackHashHex(input: string): string {
  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

async function hashSecret(input: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle && typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(input);
      const digest = await crypto.subtle.digest('SHA-256', bytes);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback below
  }
  return fallbackHashHex(input);
}

function makeSalt(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      const arr = new Uint8Array(12);
      crypto.getRandomValues(arr);
      return Array.from(arr)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // ignore
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function getAdminRecord(): AdminCredentialRecord | null {
  try {
    const raw = localStorage.getItem(ADMIN_KEY);
    return raw ? (JSON.parse(raw) as AdminCredentialRecord) : null;
  } catch {
    return null;
  }
}

export function isAdminSessionActive(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'active';
  } catch {
    return false;
  }
}

export function setAdminSessionActive(active: boolean): void {
  try {
    if (active) sessionStorage.setItem(ADMIN_SESSION_KEY, 'active');
    else sessionStorage.removeItem(ADMIN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export async function setupAdminPinLock(params: {
  pin: string;
  email: string;
  username: string;
  passcode: string;
}): Promise<AdminCredentialRecord> {
  const salt = makeSalt();
  const record: AdminCredentialRecord = {
    username: params.username.trim(),
    salt,
    pinHash: await hashSecret(`${salt}:pin:${params.pin}`),
    emailHash: await hashSecret(`${salt}:email:${params.email.trim().toLowerCase()}`),
    passHash: await hashSecret(`${salt}:pass:${params.passcode}`),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(record));
  setAdminSessionActive(true);
  return record;
}

export async function verifyAdminPin(pin: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  return (await hashSecret(`${rec.salt}:pin:${pin}`)) === rec.pinHash;
}

export async function verifyAdminEmail(email: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  return (await hashSecret(`${rec.salt}:email:${email.trim().toLowerCase()}`)) === rec.emailHash;
}

export async function verifyAdminCredentials(username: string, passcode: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  if (rec.username.toLowerCase() !== username.trim().toLowerCase()) return false;
  return (await hashSecret(`${rec.salt}:pass:${passcode}`)) === rec.passHash;
}

export function clearAdminAccount(): void {
  localStorage.removeItem(ADMIN_KEY);
  setAdminSessionActive(false);
}

export async function changeAdminPin(currentPin: string, newPin: string): Promise<{ ok: boolean; error?: string }> {
  const rec = getAdminRecord();
  if (!rec) return { ok: false, error: 'No admin record found.' };
  if (!/^\d{4}$/.test(newPin)) return { ok: false, error: 'New PIN must be exactly 4 digits.' };
  const match = (await hashSecret(`${rec.salt}:pin:${currentPin}`)) === rec.pinHash;
  if (!match) return { ok: false, error: 'Current 4-digit PIN is incorrect.' };
  const updated: AdminCredentialRecord = {
    ...rec,
    pinHash: await hashSecret(`${rec.salt}:pin:${newPin}`),
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(updated));
  return { ok: true };
}

export async function updateAdminProfileCreds(params: {
  currentPasscode: string;
  newUsername?: string;
  newEmail?: string;
  newPasscode?: string;
}): Promise<{ ok: boolean; error?: string; record?: AdminCredentialRecord }> {
  const rec = getAdminRecord();
  if (!rec) return { ok: false, error: 'No admin record found.' };
  const passOk = (await hashSecret(`${rec.salt}:pass:${params.currentPasscode}`)) === rec.passHash;
  if (!passOk) return { ok: false, error: 'Current passcode is incorrect.' };
  if (params.newPasscode && params.newPasscode.length < 4) {
    return { ok: false, error: 'New passcode must be at least 4 characters.' };
  }
  const updated: AdminCredentialRecord = {
    ...rec,
    username: params.newUsername?.trim() || rec.username,
    emailHash: params.newEmail?.trim()
      ? await hashSecret(`${rec.salt}:email:${params.newEmail.trim().toLowerCase()}`)
      : rec.emailHash,
    passHash: params.newPasscode
      ? await hashSecret(`${rec.salt}:pass:${params.newPasscode}`)
      : rec.passHash,
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(updated));
  return { ok: true, record: updated };
}

// ============================================================
// Admin Platform Settings (persisted locally)
// ============================================================
export interface AdminSettings {
  maintenanceMode: boolean;
  maintenanceBanner: string;
  allowRegistrations: boolean;
  showGlobalNotice: boolean;
  globalNoticeText: string;
  gamesEnabled: boolean;
  tutorEnabled: boolean;
  autoVerifyTeachers: boolean;
}

const ADMIN_SETTINGS_KEY = 'totalbook_v3_admin_settings';
const AUDIT_LOG_KEY = 'totalbook_v3_admin_audit';
const BLOCKED_USERS_KEY = 'totalbook_v3_blocked_users';
const FLAGGED_REPORTS_KEY = 'totalbook_v3_flagged_reports';

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  maintenanceMode: false,
  maintenanceBanner: 'Scheduled upgrade in progress — study materials remain available.',
  allowRegistrations: true,
  showGlobalNotice: false,
  globalNoticeText: 'Welcome to TotalBook — 70,000+ free books, live Mock Reels & Mind Games!',
  gamesEnabled: true,
  tutorEnabled: true,
  autoVerifyTeachers: false,
};

export function getAdminSettings(): AdminSettings {
  try {
    const raw = localStorage.getItem(ADMIN_SETTINGS_KEY);
    return raw ? { ...DEFAULT_ADMIN_SETTINGS, ...(JSON.parse(raw) as Partial<AdminSettings>) } : DEFAULT_ADMIN_SETTINGS;
  } catch {
    return DEFAULT_ADMIN_SETTINGS;
  }
}

export function saveAdminSettings(next: AdminSettings): void {
  try {
    localStorage.setItem(ADMIN_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

// ============================================================
// Audit Log
// ============================================================
export type AuditCategory = 'security' | 'content' | 'user' | 'group' | 'settings' | 'data';

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: AuditCategory;
}

export function getAuditLog(): AdminAuditEntry[] {
  try {
    const raw = localStorage.getItem(AUDIT_LOG_KEY);
    return raw ? (JSON.parse(raw) as AdminAuditEntry[]) : [];
  } catch {
    return [];
  }
}

export function appendAuditLog(action: string, target: string, category: AuditCategory, actor?: string): AdminAuditEntry[] {
  const rec = getAdminRecord();
  const entry: AdminAuditEntry = {
    id: 'log-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    timestamp: new Date().toISOString(),
    actor: actor || rec?.username || 'Admin',
    action,
    target,
    category,
  };
  const next = [entry, ...getAuditLog()].slice(0, 120);
  try {
    localStorage.setItem(AUDIT_LOG_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function clearAuditLog(): void {
  try {
    localStorage.removeItem(AUDIT_LOG_KEY);
  } catch {
    // ignore
  }
}

// ============================================================
// Blocked / Muted Users
// ============================================================
export function getBlockedUserIds(): string[] {
  try {
    const raw = localStorage.getItem(BLOCKED_USERS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveBlockedUserIds(ids: string[]): void {
  try {
    localStorage.setItem(BLOCKED_USERS_KEY, JSON.stringify(ids));
  } catch {
    // ignore
  }
}

// ============================================================
// Moderation Reports Queue
// ============================================================
export interface FlaggedReport {
  id: string;
  targetType: 'post' | 'reel' | 'user' | 'comment';
  targetId: string;
  title: string;
  reporter: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export const DEFAULT_FLAGGED_REPORTS: FlaggedReport[] = [
  {
    id: 'rep-1',
    targetType: 'post',
    targetId: 'gen-post-14',
    title: 'Check external link formatting in study notes',
    reporter: 'aarav.sharma',
    reason: 'Suspected duplicate notes post',
    status: 'open',
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: 'rep-2',
    targetType: 'comment',
    targetId: 'comment-sample-2',
    title: 'Spam promo text in mock test comment',
    reporter: 'priya.neet',
    reason: 'Off-topic promotional comment',
    status: 'open',
    createdAt: new Date(Date.now() - 1000 * 60 * 260).toISOString(),
  },
  {
    id: 'rep-3',
    targetType: 'user',
    targetId: 'bot-user-9',
    title: 'Unverified teacher badge claim review',
    reporter: 'rohit.jee',
    reason: 'Qualification verification request',
    status: 'resolved',
    createdAt: new Date(Date.now() - 1000 * 60 * 800).toISOString(),
  },
];

export function getFlaggedReports(): FlaggedReport[] {
  try {
    const raw = localStorage.getItem(FLAGGED_REPORTS_KEY);
    return raw ? (JSON.parse(raw) as FlaggedReport[]) : DEFAULT_FLAGGED_REPORTS;
  } catch {
    return DEFAULT_FLAGGED_REPORTS;
  }
}

export function saveFlaggedReports(reports: FlaggedReport[]): void {
  try {
    localStorage.setItem(FLAGGED_REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // ignore
  }
}
