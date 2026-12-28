export interface AdminCredentialRecord {
  username: string;
  salt: string;
  patternHash: string;
  emailHash: string;
  passHash: string;
  createdAt: string;
}

const ADMIN_KEY = 'totalbook_v2_admin_3layer';
const ADMIN_SESSION_KEY = 'totalbook_v2_admin_session';

function fallbackHashHex(input: string): string {
  // Deterministic non-crypto fallback only for environments where Web Crypto is unavailable (e.g. non-HTTPS WebView)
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

export async function setupAdmin3Layer(params: {
  pattern: string;
  email: string;
  username: string;
  passcode: string;
}): Promise<AdminCredentialRecord> {
  const salt = makeSalt();
  const record: AdminCredentialRecord = {
    username: params.username.trim(),
    salt,
    patternHash: await hashSecret(`${salt}:pat:${params.pattern}`),
    emailHash: await hashSecret(`${salt}:email:${params.email.trim().toLowerCase()}`),
    passHash: await hashSecret(`${salt}:pass:${params.passcode}`),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(record));
  setAdminSessionActive(true);
  return record;
}

export async function verifyAdminPattern(pattern: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  return (await hashSecret(`${rec.salt}:pat:${pattern}`)) === rec.patternHash;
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
