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

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function makeSalt(): string {
  const arr = new Uint8Array(12);
  crypto.getRandomValues(arr);
  return Array.from(arr)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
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
    patternHash: await sha256Hex(`${salt}:pat:${params.pattern}`),
    emailHash: await sha256Hex(`${salt}:email:${params.email.trim().toLowerCase()}`),
    passHash: await sha256Hex(`${salt}:pass:${params.passcode}`),
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ADMIN_KEY, JSON.stringify(record));
  setAdminSessionActive(true);
  return record;
}

export async function verifyAdminPattern(pattern: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  return (await sha256Hex(`${rec.salt}:pat:${pattern}`)) === rec.patternHash;
}

export async function verifyAdminEmail(email: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  return (await sha256Hex(`${rec.salt}:email:${email.trim().toLowerCase()}`)) === rec.emailHash;
}

export async function verifyAdminCredentials(username: string, passcode: string): Promise<boolean> {
  const rec = getAdminRecord();
  if (!rec) return false;
  if (rec.username.toLowerCase() !== username.trim().toLowerCase()) return false;
  return (await sha256Hex(`${rec.salt}:pass:${passcode}`)) === rec.passHash;
}

export function clearAdminAccount(): void {
  localStorage.removeItem(ADMIN_KEY);
  setAdminSessionActive(false);
}
