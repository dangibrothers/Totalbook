import { useState } from 'react';
import {
  ShieldCheck,
  Lock,
  Trash2,
  Pin,
  BadgeCheck,
  Megaphone,
  LogOut,
  Users,
  FileText,
  PlaySquare,
  MessageCircle,
  X,
  KeyRound,
  ArrowLeft,
  RotateCcw,
  Mail,
  Hash,
} from 'lucide-react';
import type {
  DirectThread,
  MockReel,
  SocialPost,
  StoryItem,
  StudyGroup,
  TeacherProfile,
} from '../types';
import {
  clearAdminAccount,
  getAdminRecord,
  setAdminSessionActive,
  setupAdmin3Layer,
  verifyAdminCredentials,
  verifyAdminEmail,
  verifyAdminPattern,
} from '../utils/adminAuth';

interface AdminPanelProps {
  isAdmin: boolean;
  onAdminChange: (active: boolean) => void;
  posts: SocialPost[];
  totalCommunityPosts: number;
  totalCommunityUsers: number;
  reels: MockReel[];
  stories: StoryItem[];
  groups: StudyGroup[];
  dmThreads: DirectThread[];
  creators: TeacherProfile[];
  onDeletePost: (id: string) => void;
  onTogglePinPost: (id: string) => void;
  onDeleteReel: (id: string) => void;
  onDeleteStory: (id: string) => void;
  onToggleVerifyCreator: (id: string) => void;
  onBroadcastAnnouncement: (title: string, message: string) => void;
  onOpenSupportDm: () => void;
  onClose: () => void;
  onNotify: (title: string, body: string) => void;
}

function PatternPad({
  selected,
  onChange,
  label,
}: {
  selected: number[];
  onChange: (next: number[]) => void;
  label: string;
}) {
  const toggleDot = (dot: number) => {
    if (selected.includes(dot)) return;
    onChange([...selected, dot]);
  };

  return (
    <div className="stack-sm" style={{ alignItems: 'center' }}>
      <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
        {label} ({selected.length} dots selected)
      </span>
      <div className="pattern-grid" role="group" aria-label="3x3 Pattern Lock Grid">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((dot) => {
          const order = selected.indexOf(dot);
          const active = order !== -1;
          return (
            <button
              key={dot}
              type="button"
              id={`pat-dot-${dot}`}
              className={`pattern-dot ${active ? 'active' : ''}`}
              onClick={() => toggleDot(dot)}
              aria-label={`Pattern dot ${dot}`}
            >
              {active ? order + 1 : '•'}
            </button>
          );
        })}
      </div>
      <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange([])}>
        <RotateCcw size={13} /> Clear Pattern
      </button>
    </div>
  );
}

export function AdminPanel({
  isAdmin,
  onAdminChange,
  posts,
  totalCommunityPosts,
  totalCommunityUsers,
  reels,
  stories,
  groups,
  dmThreads,
  creators,
  onDeletePost,
  onTogglePinPost,
  onDeleteReel,
  onDeleteStory,
  onToggleVerifyCreator,
  onBroadcastAnnouncement,
  onOpenSupportDm,
  onClose,
  onNotify,
}: AdminPanelProps) {
  const existingRecord = getAdminRecord();

  // Mode: Setup (first time) vs Verify (3-layer + number guess)
  const [step, setStep] = useState<'pattern' | 'email' | 'creds' | 'guess'>('pattern');
  const [patternDots, setPatternDots] = useState<number[]>([]);
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');

  // Step 4: Number Guess Verification (1..20, 5 tries)
  const [secretNum, setSecretNum] = useState<number>(() => Math.floor(Math.random() * 20) + 1);
  const [guessInput, setGuessInput] = useState('');
  const [guessHint, setGuessHint] = useState('Guess a number between 1 and 20 (5 attempts).');
  const [triesLeft, setTriesLeft] = useState(5);

  // Admin Console tabs
  const [section, setSection] = useState<'overview' | 'posts' | 'reels' | 'users'>('overview');
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');

  const resetGuessChallenge = () => {
    setSecretNum(Math.floor(Math.random() * 20) + 1);
    setGuessInput('');
    setTriesLeft(5);
    setGuessHint('Guess a number between 1 and 20 (5 attempts).');
  };

  const handlePatternNext = async () => {
    setError('');
    if (patternDots.length < 4) {
      return setError('Select at least 4 dots for your pattern lock.');
    }
    const patStr = patternDots.join('-');
    if (existingRecord) {
      const ok = await verifyAdminPattern(patStr);
      if (!ok) {
        setPatternDots([]);
        return setError('Wrong pattern! Try again or go back.');
      }
    }
    setStep('email');
  };

  const handleEmailNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.includes('@')) return setError('Enter a valid admin email.');
    if (existingRecord) {
      const ok = await verifyAdminEmail(email);
      if (!ok) return setError('Admin email does not match.');
    }
    setStep('creds');
  };

  const handleCredsNext = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim()) return setError('Enter admin username.');
    if (passcode.length < 4) return setError('Passcode must be at least 4 characters.');

    if (!existingRecord) {
      if (passcode !== confirmPass) return setError('Passcodes do not match.');
      // Proceed to number guess verification before finalizing setup
      resetGuessChallenge();
      setStep('guess');
      return;
    }

    const ok = await verifyAdminCredentials(username, passcode);
    if (!ok) return setError('Incorrect username or passcode.');
    resetGuessChallenge();
    setStep('guess');
  };

  const handleGuessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const num = parseInt(guessInput.trim(), 10);
    if (Number.isNaN(num) || num < 1 || num > 20) {
      return setError('Enter a valid number between 1 and 20.');
    }

    if (num === secretNum) {
      if (!existingRecord) {
        await setupAdmin3Layer({
          pattern: patternDots.join('-'),
          email,
          username,
          passcode,
        });
      } else {
        setAdminSessionActive(true);
      }
      onAdminChange(true);
      onNotify('All 3 Locks + Number Guess Passed!', 'Welcome to the Hidden Admin Console.');
      return;
    }

    const remaining = triesLeft - 1;
    setTriesLeft(remaining);
    if (remaining <= 0) {
      onNotify('Verification Failed', 'Returned to normal screen for security.');
      onClose();
      return;
    }
    setGuessHint(
      num < secretNum
        ? `Too low! Try HIGHER than ${num}. (${remaining} left)`
        : `Too high! Try LOWER than ${num}. (${remaining} left)`
    );
    setGuessInput('');
  };

  const handleLogout = () => {
    setAdminSessionActive(false);
    onAdminChange(false);
    onNotify('Admin Locked', 'Returned safely to normal app.');
  };

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    onBroadcastAnnouncement(annTitle.trim(), annBody.trim());
    setAnnTitle('');
    setAnnBody('');
  };

  if (!isAdmin) {
    const stepNum = step === 'pattern' ? 1 : step === 'email' ? 2 : step === 'creds' ? 3 : 4;
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-card stack-md" style={{ maxWidth: 440 }} onClick={(e) => e.stopPropagation()}>
          <div className="modal-header" style={{ marginBottom: 0 }}>
            <div className="row" style={{ gap: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#dc2626,#ea580c)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <ShieldCheck size={21} />
              </div>
              <div>
                <h2>{existingRecord ? 'Hidden Admin Lock' : 'Setup 3-Layer Admin'}</h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Step {stepNum} of 4 • Pattern → Email → Login → Guess
                </p>
              </div>
            </div>
            <button className="btn-icon" onClick={onClose} aria-label="Close and go back"><X size={19} /></button>
          </div>

          <div className="row" style={{ gap: 6 }}>
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                style={{
                  flex: 1,
                  height: 5,
                  borderRadius: 99,
                  background: n <= stepNum ? 'var(--brand-primary)' : 'var(--bg-subtle)',
                }}
              />
            ))}
          </div>

          {step === 'pattern' && (
            <div className="stack-md">
              <PatternPad
                selected={patternDots}
                onChange={setPatternDots}
                label={existingRecord ? 'Step 1: Draw your saved 3×3 Pattern' : 'Step 1: Create a 3×3 Pattern (min 4 dots)'}
              />
              {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600, textAlign: 'center' }}>{error}</div>}
              <div className="row-between">
                <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button id="btn-pat-next" type="button" className="btn btn-primary btn-sm" onClick={handlePatternNext}>
                  Verify Pattern →
                </button>
              </div>
              {existingRecord && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}
                  onClick={() => {
                    if (window.confirm('Forgot your saved Admin Pattern/Passcode? Reset it and create a new 3-layer lock?')) {
                      clearAdminAccount();
                      setPatternDots([]);
                      setEmail('');
                      setUsername('');
                      setPasscode('');
                      setConfirmPass('');
                      setError('');
                      onNotify('Admin Lock Reset', 'Now create your new Pattern, Email & Passcode.');
                    }
                  }}
                >
                  Forgot Pattern / Reset Admin Lock
                </button>
              )}
            </div>
          )}

          {step === 'email' && (
            <form className="stack-md" onSubmit={handleEmailNext}>
              <div>
                <label className="field-label" htmlFor="admin-email">
                  <Mail size={13} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                  {existingRecord ? 'Step 2: Confirm Admin Email' : 'Step 2: Set Admin Email'}
                </label>
                <input
                  id="admin-email"
                  type="email"
                  className="input"
                  placeholder="you@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600 }}>{error}</div>}
              <div className="row-between">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setError(''); setStep('pattern'); }}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button id="btn-email-next" type="submit" className="btn btn-primary btn-sm">
                  Verify Email →
                </button>
              </div>
            </form>
          )}

          {step === 'creds' && (
            <form className="stack-md" onSubmit={handleCredsNext}>
              <div className="surface-subtle" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                <Lock size={12} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 4 }} />
                Zero hardcoded passwords in code. Stored as a local salted SHA-256 hash.
              </div>
              <div>
                <label className="field-label" htmlFor="admin-user">Step 3: Admin Username</label>
                <input
                  id="admin-user"
                  className="input"
                  placeholder="e.g. Krishan"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="field-label" htmlFor="admin-pass">Admin Passcode / Password</label>
                <input
                  id="admin-pass"
                  type="password"
                  className="input"
                  placeholder="Enter secret passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  required
                />
              </div>
              {!existingRecord && (
                <div>
                  <label className="field-label" htmlFor="admin-pass-confirm">Confirm Passcode</label>
                  <input
                    id="admin-pass-confirm"
                    type="password"
                    className="input"
                    placeholder="Re-enter passcode"
                    value={confirmPass}
                    onChange={(e) => setConfirmPass(e.target.value)}
                    required
                  />
                </div>
              )}
              {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600 }}>{error}</div>}
              <div className="row-between">
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setError(''); setStep('email'); }}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button id="btn-creds-next" type="submit" className="btn btn-primary btn-sm">
                  <KeyRound size={14} /> Next: Number Guess →
                </button>
              </div>
            </form>
          )}

          {step === 'guess' && (
            <form className="stack-md" onSubmit={handleGuessSubmit}>
              <div className="surface-subtle stack-sm" style={{ textAlign: 'center', padding: 18 }}>
                <Hash size={26} style={{ margin: '0 auto', color: 'var(--brand-text)' }} />
                <h3>Final Check: Number Guess (1–20)</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{guessHint}</p>
                <div className="tag tag-saffron" style={{ alignSelf: 'center' }}>
                  Hint: {secretNum % 2 === 0 ? 'EVEN number' : 'ODD number'} • {triesLeft} attempts left
                </div>
              </div>
              <input
                id="admin-guess-input"
                type="number"
                min={1}
                max={20}
                className="input"
                style={{ textAlign: 'center', fontSize: '1.25rem', fontWeight: 700 }}
                placeholder="1 – 20"
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                required
              />
              {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600 }}>{error}</div>}
              <div className="row-between">
                <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                  <ArrowLeft size={14} /> Cancel & Back
                </button>
                <button id="btn-guess-submit" type="submit" className="btn btn-primary btn-sm">
                  Unlock Admin
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card stack-md" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <div className="row" style={{ gap: 10 }}>
            <span className="admin-badge"><ShieldCheck size={14} /> ADMIN</span>
            <div>
              <h2>TotalBook Hidden Admin Console</h2>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Owner: {existingRecord?.username || 'Admin'} • 3-Layer Verified Session
              </p>
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              <LogOut size={14} /> Lock
            </button>
            <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={19} /></button>
          </div>
        </div>

        <div className="grid-4">
          <div className="surface-subtle">
            <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--text-muted)' }}><FileText size={13} /> Posts</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{totalCommunityPosts.toLocaleString()}+</div>
          </div>
          <div className="surface-subtle">
            <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--text-muted)' }}><Users size={13} /> Users</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{totalCommunityUsers}</div>
          </div>
          <div className="surface-subtle">
            <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--text-muted)' }}><PlaySquare size={13} /> Reels</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{reels.length}</div>
          </div>
          <div className="surface-subtle">
            <div className="row" style={{ gap: 5, fontSize: '0.75rem', color: 'var(--text-muted)' }}><MessageCircle size={13} /> Groups</div>
            <div style={{ fontSize: '1.35rem', fontWeight: 700 }}>{groups.length} / {dmThreads.length} DM</div>
          </div>
        </div>

        <div className="tabs">
          <button className={`tab-btn ${section === 'overview' ? 'active' : ''}`} onClick={() => setSection('overview')}>Broadcast</button>
          <button className={`tab-btn ${section === 'posts' ? 'active' : ''}`} onClick={() => setSection('posts')}>Top Posts ({posts.length})</button>
          <button className={`tab-btn ${section === 'reels' ? 'active' : ''}`} onClick={() => setSection('reels')}>Reels ({reels.length})</button>
          <button className={`tab-btn ${section === 'users' ? 'active' : ''}`} onClick={() => setSection('users')}>Verify</button>
        </div>

        {section === 'overview' && (
          <div className="stack-md">
            <form className="surface-subtle stack-sm" onSubmit={handleBroadcast}>
              <div className="row" style={{ gap: 6 }}>
                <Megaphone size={17} style={{ color: 'var(--brand-text)' }} />
                <h3>Post Pinned Admin Announcement</h3>
              </div>
              <input className="input" placeholder="Announcement Title" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} required />
              <textarea className="textarea" style={{ minHeight: 74 }} placeholder="Message pinned to the top of Feed..." value={annBody} onChange={(e) => setAnnBody(e.target.value)} required />
              <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                <Pin size={14} /> Broadcast & Pin
              </button>
            </form>

            <div className="row-between surface-subtle" style={{ padding: '12px 14px' }}>
              <div>
                <strong style={{ fontSize: '0.9rem' }}>Developer Support & Bug Reports</strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Mr. Ankit Dangi Direct Support Inbox</div>
              </div>
              <button className="btn btn-soft btn-sm" onClick={() => { onClose(); onOpenSupportDm(); }}>Open DM</button>
            </div>

            <div className="row-between" style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span>Active Stories: {stories.length}</span>
              <button
                className="btn btn-danger btn-sm"
                onClick={() => {
                  if (window.confirm('Reset 3-layer Admin Pattern, Email & Passcode?')) {
                    clearAdminAccount();
                    onAdminChange(false);
                  }
                }}
              >
                Reset Admin Lock
              </button>
            </div>
          </div>
        )}

        {section === 'posts' && (
          <div className="stack-sm" style={{ maxHeight: 300, overflowY: 'auto' }}>
            {posts.map((p) => (
              <div key={p.id} className="row-between surface-subtle" style={{ padding: '10px 12px' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {p.pinned ? '📌 ' : ''}{p.title}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{p.authorName} • {p.likes} likes</div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => onTogglePinPost(p.id)}><Pin size={13} /></button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDeletePost(p.id)}><Trash2 size={13} /></button>
                </div>
              </div>
            ))}
          </div>
        )}

        {section === 'reels' && (
          <div className="stack-sm" style={{ maxHeight: 300, overflowY: 'auto' }}>
            {reels.slice(0, 30).map((r) => (
              <div key={r.id} className="row-between surface-subtle" style={{ padding: '10px 12px' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.88rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.question}</div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{r.authorName} • {r.subject}</div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => onDeleteReel(r.id)}><Trash2 size={13} /></button>
              </div>
            ))}
            {stories.slice(0, 10).map((s) => (
              <div key={s.id} className="row-between surface-subtle" style={{ padding: '8px 12px' }}>
                <span style={{ fontSize: '0.84rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Story: {s.authorName}</span>
                <button className="btn btn-danger btn-sm" onClick={() => onDeleteStory(s.id)}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        )}

        {section === 'users' && (
          <div className="stack-sm" style={{ maxHeight: 300, overflowY: 'auto' }}>
            {creators.slice(0, 25).map((c) => (
              <div key={c.id} className="row-between surface-subtle" style={{ padding: '10px 12px' }}>
                <div className="row" style={{ gap: 10, minWidth: 0 }}>
                  {c.photoUrl ? (
                    <img src={c.photoUrl} alt={c.name} className="post-avatar" style={{ width: 34, height: 34 }} />
                  ) : (
                    <div className="post-avatar" style={{ width: 34, height: 34, background: c.avatarColor }}>{c.name.slice(0, 1)}</div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {c.name}
                      {c.verified && <BadgeCheck size={14} style={{ color: '#0284c7' }} />}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{c.qualification}</div>
                  </div>
                </div>
                <button className={`btn btn-sm ${c.verified ? 'btn-secondary' : 'btn-primary'}`} onClick={() => onToggleVerifyCreator(c.id)}>
                  {c.verified ? 'Unverify' : 'Verify'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
