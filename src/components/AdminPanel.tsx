import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Ban,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Crown,
  Database,
  Delete,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  Filter,
  Flag,
  Hash,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  MessageCircle,
  Pin,
  PlaySquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  CourseId,
  DirectThread,
  MockReel,
  SocialPost,
  StoryItem,
  StudyGroup,
  TeacherProfile,
  UserProfile,
} from '../types';
import {
  appendAuditLog,
  changeAdminPin,
  clearAdminAccount,
  clearAuditLog,
  DEFAULT_FLAGGED_REPORTS,
  getAdminRecord,
  getAuditLog,
  getFlaggedReports,
  saveFlaggedReports,
  setAdminSessionActive,
  setupAdminPinLock,
  updateAdminProfileCreds,
  verifyAdminCredentials,
  verifyAdminEmail,
  verifyAdminPin,
  type AdminAuditEntry,
  type AdminSettings,
  type AuditCategory,
  type FlaggedReport,
} from '../utils/adminAuth';

export interface BroadcastPayload {
  title: string;
  message: string;
  type: SocialPost['type'];
  courseId: CourseId;
  priority: string;
  mediaUrl?: string;
  pin: boolean;
  alsoStory: boolean;
  pollOptions?: string[];
}

interface AdminPanelProps {
  isAdmin: boolean;
  onAdminChange: (active: boolean) => void;
  posts: SocialPost[];
  deletedPostsCount: number;
  totalCommunityPosts: number;
  totalCommunityUsers: number;
  reels: MockReel[];
  stories: StoryItem[];
  groups: StudyGroup[];
  dmThreads: DirectThread[];
  creators: TeacherProfile[];
  registeredAccounts: UserProfile[];
  blockedUserIds: string[];
  adminSettings: AdminSettings;
  onUpdateSettings: (next: AdminSettings) => void;
  onToggleBlockUser: (userId: string, label: string) => void;
  onDeletePost: (id: string) => void;
  onDeleteComment: (postId: string, commentId: string) => void;
  onTogglePinPost: (id: string) => void;
  onDeleteReel: (id: string) => void;
  onCreateReel: (reel: MockReel) => void;
  onCreateStory: (story: StoryItem) => void;
  onDeleteStory: (id: string) => void;
  onToggleVerifyCreator: (id: string) => void;
  onToggleDevBadgeCreator: (id: string) => void;
  onAddCreator: (creator: TeacherProfile) => void;
  onCreateGroup: (name: string, subject: string, description: string) => void;
  onDeleteGroup: (groupId: string) => void;
  onSendGroupAdminMsg: (groupId: string, text: string) => void;
  onBroadcastAnnouncement: (payload: BroadcastPayload) => void;
  onClearDeletedPosts: () => void;
  onOpenSupportDm: () => void;
  onOpenUserDm: (peerId: string, peerName: string) => void;
  onClose: () => void;
  onNotify: (title: string, body: string) => void;
}

type AdminSection =
  | 'dashboard'
  | 'broadcast'
  | 'content'
  | 'reels'
  | 'users'
  | 'groups'
  | 'reports'
  | 'security';

const COURSE_OPTIONS: { id: CourseId; label: string }[] = [
  { id: 'general', label: 'All Courses (Global)' },
  { id: 'class-10', label: 'Class 10 Boards' },
  { id: 'class-12', label: 'Class 12 Boards' },
  { id: 'jee', label: 'JEE Main & Adv' },
  { id: 'neet', label: 'NEET UG' },
  { id: 'upsc', label: 'UPSC CSE' },
  { id: 'ssc', label: 'SSC CGL / CHSL' },
  { id: 'banking', label: 'Banking IBPS / SBI' },
  { id: 'coding', label: 'Coding & CS' },
  { id: 'commerce', label: 'Commerce & CA' },
];

const STORY_GRADIENTS = [
  'linear-gradient(135deg,#0f172a,#0284c7)',
  'linear-gradient(135deg,#dc2626,#ea580c)',
  'linear-gradient(135deg,#047857,#0d9488)',
  'linear-gradient(135deg,#7c3aed,#db2777)',
];

const REEL_GRADIENTS = [
  'linear-gradient(160deg,#0f172a,#1e3a8a)',
  'linear-gradient(160deg,#4c1d95,#9d174d)',
  'linear-gradient(160deg,#064e3b,#0f766e)',
  'linear-gradient(160deg,#7c2d12,#b91c1c)',
];

function formatRelTime(iso: string): string {
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const h = Math.floor(diffMin / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function downloadFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function PinPad({
  pin,
  onChange,
  label,
}: {
  pin: string;
  onChange: (next: string) => void;
  label: string;
}) {
  const pushDigit = (d: string) => {
    if (pin.length >= 4) return;
    onChange(pin + d);
  };
  const popDigit = () => onChange(pin.slice(0, -1));

  return (
    <div className="stack-md" style={{ alignItems: 'center' }}>
      <span style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--text-secondary)', textAlign: 'center' }}>
        {label}
      </span>

      <div className="row" style={{ gap: 14, justifyContent: 'center', margin: '4px 0' }} aria-label={`PIN entered ${pin.length} of 4 digits`}>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            style={{
              width: 18,
              height: 18,
              borderRadius: '50%',
              border: '2px solid var(--brand-primary)',
              background: i < pin.length ? 'var(--brand-primary)' : 'transparent',
              transition: 'background 0.14s ease, transform 0.14s ease',
              transform: i < pin.length ? 'scale(1.12)' : 'scale(1)',
            }}
          />
        ))}
      </div>

      <div className="pattern-grid" style={{ gap: 12, padding: '6px 0' }} role="group" aria-label="4-Digit Security PIN Pad">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
          <button
            key={d}
            type="button"
            id={`pin-key-${d}`}
            className="pattern-dot"
            style={{ width: 62, height: 62, fontSize: '1.35rem', color: 'var(--text-primary)' }}
            onClick={() => pushDigit(d)}
          >
            {d}
          </button>
        ))}
        <button
          type="button"
          className="pattern-dot"
          style={{ width: 62, height: 62, fontSize: '0.78rem' }}
          onClick={() => onChange('')}
        >
          CLR
        </button>
        <button
          type="button"
          id="pin-key-0"
          className="pattern-dot"
          style={{ width: 62, height: 62, fontSize: '1.35rem', color: 'var(--text-primary)' }}
          onClick={() => pushDigit('0')}
        >
          0
        </button>
        <button
          type="button"
          className="pattern-dot"
          style={{ width: 62, height: 62 }}
          aria-label="Backspace"
          onClick={popDigit}
        >
          <Delete size={19} />
        </button>
      </div>
    </div>
  );
}

function ToggleSwitch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`admin-switch ${checked ? 'on' : ''}`}
      onClick={() => onChange(!checked)}
    />
  );
}

export function AdminPanel(props: AdminPanelProps) {
  const {
    isAdmin,
    onAdminChange,
    posts,
    deletedPostsCount,
    totalCommunityPosts,
    totalCommunityUsers,
    reels,
    stories,
    groups,
    dmThreads,
    creators,
    registeredAccounts,
    blockedUserIds,
    adminSettings,
    onUpdateSettings,
    onToggleBlockUser,
    onDeletePost,
    onDeleteComment,
    onTogglePinPost,
    onDeleteReel,
    onCreateReel,
    onCreateStory,
    onDeleteStory,
    onToggleVerifyCreator,
    onToggleDevBadgeCreator,
    onAddCreator,
    onCreateGroup,
    onDeleteGroup,
    onSendGroupAdminMsg,
    onBroadcastAnnouncement,
    onClearDeletedPosts,
    onOpenSupportDm,
    onOpenUserDm,
    onClose,
    onNotify,
  } = props;

  const existingRecord = getAdminRecord();

  // ---------------- Security Gate State ----------------
  const [step, setStep] = useState<'pin' | 'email' | 'creds' | 'guess'>('pin');
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [passcode, setPasscode] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [secretNum, setSecretNum] = useState<number>(() => Math.floor(Math.random() * 20) + 1);
  const [guessInput, setGuessInput] = useState('');
  const [guessHint, setGuessHint] = useState('Guess a number between 1 and 20 (5 attempts).');
  const [triesLeft, setTriesLeft] = useState(5);

  // ---------------- Console Navigation State ----------------
  const [section, setSection] = useState<AdminSection>('dashboard');
  const [auditLog, setAuditLog] = useState<AdminAuditEntry[]>(() => getAuditLog());
  const [reports, setReports] = useState<FlaggedReport[]>(() => getFlaggedReports());

  // ---------------- Broadcast State ----------------
  const [bTitle, setBTitle] = useState('');
  const [bBody, setBBody] = useState('');
  const [bType, setBType] = useState<SocialPost['type']>('note');
  const [bCourse, setBCourse] = useState<CourseId>('general');
  const [bPriority, setBPriority] = useState('Official Update');
  const [bMediaUrl, setBMediaUrl] = useState('');
  const [bPin, setBPin] = useState(true);
  const [bAlsoStory, setBAlsoStory] = useState(false);
  const [bPollText, setBPollText] = useState('Yes, very helpful\nNeed more mock tests\nUpload PDF notes');

  // ---------------- Content Moderation State ----------------
  const [postQuery, setPostQuery] = useState('');
  const [postTypeFilter, setPostTypeFilter] = useState<'all' | SocialPost['type']>('all');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);

  // ---------------- Reels & Stories Manager State ----------------
  const [mediaTab, setMediaTab] = useState<'reels' | 'stories'>('reels');
  const [reelQuery, setReelQuery] = useState('');
  const [showReelForm, setShowReelForm] = useState(false);
  const [rSubject, setRSubject] = useState('General Knowledge');
  const [rTopic, setRTopic] = useState('Quick Revision');
  const [rCourse, setRCourse] = useState<CourseId>('general');
  const [rDiff, setRDiff] = useState<MockReel['difficulty']>('medium');
  const [rQuestion, setRQuestion] = useState('');
  const [rOpts, setROpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [rCorrect, setRCorrect] = useState(0);
  const [rExpEn, setRExpEn] = useState('');
  const [rExpHi, setRExpHi] = useState('');
  const [sText, setSText] = useState('');
  const [sGradIdx, setSGradIdx] = useState(0);

  // ---------------- Users & Verification State ----------------
  const [userQuery, setUserQuery] = useState('');
  const [userFilter, setUserFilter] = useState<'all' | 'verified' | 'unverified' | 'blocked' | 'registered'>('all');
  const [showAddCreator, setShowAddCreator] = useState(false);
  const [cName, setCName] = useState('');
  const [cHandle, setCHandle] = useState('');
  const [cQual, setCQual] = useState('M.Sc • Educator');
  const [cSubject, setCSubject] = useState('Physics & Maths');
  const [cVerified, setCVerified] = useState(true);
  const [revealMobileIds, setRevealMobileIds] = useState<Record<string, boolean>>({});

  // ---------------- Groups & Inbox State ----------------
  const [gName, setGName] = useState('');
  const [gSubject, setGSubject] = useState('Exam Prep');
  const [gDesc, setGDesc] = useState('');
  const [groupReply, setGroupReply] = useState<Record<string, string>>({});

  // ---------------- Reports & Audit Filter State ----------------
  const [reportFilter, setReportFilter] = useState<'all' | 'open' | 'resolved' | 'dismissed'>('all');
  const [auditFilter, setAuditFilter] = useState<'all' | AuditCategory>('all');

  // ---------------- Security Update Forms ----------------
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [secPassCurr, setSecPassCurr] = useState('');
  const [secNewUser, setSecNewUser] = useState('');
  const [secNewEmail, setSecNewEmail] = useState('');
  const [secNewPass, setSecNewPass] = useState('');
  const [secMsg, setSecMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const logAction = (action: string, target: string, category: AuditCategory) => {
    setAuditLog(appendAuditLog(action, target, category));
  };

  // Keyboard support on Step 1 PIN pad
  useEffect(() => {
    if (isAdmin || step !== 'pin') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setPin((prev) => (prev.length < 4 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && pin.length === 4) {
        void handlePinNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, step, pin]);

  const resetGuessChallenge = () => {
    setSecretNum(Math.floor(Math.random() * 20) + 1);
    setGuessInput('');
    setTriesLeft(5);
    setGuessHint('Guess a number between 1 and 20 (5 attempts).');
  };

  const handlePinNext = async () => {
    setError('');
    if (pin.length !== 4) return setError('Enter a 4-digit security PIN.');
    if (existingRecord) {
      const ok = await verifyAdminPin(pin);
      if (!ok) {
        setPin('');
        return setError('Wrong 4-digit PIN! Try again.');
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
        await setupAdminPinLock({ pin, email, username, passcode });
        logAction('Initial Security Setup', `Owner: ${username.trim()}`, 'security');
      } else {
        setAdminSessionActive(true);
        logAction('Admin Console Unlocked', `4-Step Verification Passed`, 'security');
      }
      onAdminChange(true);
      onNotify('Admin Console Unlocked', 'All 4 security layers verified.');
      return;
    }
    const remaining = triesLeft - 1;
    setTriesLeft(remaining);
    if (remaining <= 0) {
      onNotify('Verification Failed', 'Returned safely to normal screen.');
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
    logAction('Admin Locked', 'Manual session lock', 'security');
    setAdminSessionActive(false);
    onAdminChange(false);
    onNotify('Admin Locked', 'Returned safely to normal app.');
  };

  // ---------------- Derived Analytics ----------------
  const verifiedCount = useMemo(() => creators.filter((c) => c.verified).length, [creators]);
  const openReportsCount = useMemo(() => reports.filter((r) => r.status === 'open').length, [reports]);
  const totalMessages = useMemo(
    () => groups.reduce((acc, g) => acc + g.messages.length, 0) + dmThreads.reduce((acc, d) => acc + d.messages.length, 0),
    [groups, dmThreads]
  );

  const postBreakdown = useMemo(() => {
    const counts: Record<SocialPost['type'], number> = { note: 0, book: 0, poll: 0, test: 0, photo: 0 };
    for (const p of posts) counts[p.type] = (counts[p.type] || 0) + 1;
    const total = Math.max(1, posts.length);
    return [
      { label: 'Study Notes', count: counts.note, pct: Math.round((counts.note / total) * 100), color: '#0284c7' },
      { label: 'Free Books', count: counts.book, pct: Math.round((counts.book / total) * 100), color: '#16a34a' },
      { label: 'Polls', count: counts.poll, pct: Math.round((counts.poll / total) * 100), color: '#7c3aed' },
      { label: 'Mock Highlights', count: counts.test, pct: Math.round((counts.test / total) * 100), color: '#ea580c' },
      { label: 'Photos / Media', count: counts.photo, pct: Math.round((counts.photo / total) * 100), color: '#db2777' },
    ];
  }, [posts]);

  const courseStats = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of posts) map[p.courseId] = (map[p.courseId] || 0) + 1;
    for (const r of reels) map[r.courseId] = (map[r.courseId] || 0) + 1;
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [posts, reels]);

  const weeklyActivity = useMemo(() => {
    const base = Math.max(18, Math.round((posts.length + reels.length) / 6));
    const mult = [0.68, 0.85, 0.79, 1.0, 0.92, 1.15, 1.08];
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((d, i) => ({
      day: d,
      posts: Math.round(base * mult[i]),
      tests: Math.round(base * 0.58 * mult[(i + 2) % 7]),
    }));
  }, [posts.length, reels.length]);

  const filteredPosts = useMemo(() => {
    const q = postQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (pinnedOnly && !p.pinned) return false;
      if (postTypeFilter !== 'all' && p.type !== postTypeFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q)
      );
    });
  }, [posts, postQuery, postTypeFilter, pinnedOnly]);

  const filteredReels = useMemo(() => {
    const q = reelQuery.trim().toLowerCase();
    if (!q) return reels;
    return reels.filter(
      (r) =>
        r.question.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.authorName.toLowerCase().includes(q)
    );
  }, [reels, reelQuery]);

  const filteredCreators = useMemo(() => {
    const q = userQuery.trim().toLowerCase();
    return creators.filter((c) => {
      const isBlocked = blockedUserIds.includes(c.id);
      if (userFilter === 'verified' && !c.verified) return false;
      if (userFilter === 'unverified' && c.verified) return false;
      if (userFilter === 'blocked' && !isBlocked) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.qualification.toLowerCase().includes(q) ||
        c.subject.toLowerCase().includes(q)
      );
    });
  }, [creators, userQuery, userFilter, blockedUserIds]);

  const filteredReports = useMemo(() => {
    if (reportFilter === 'all') return reports;
    return reports.filter((r) => r.status === reportFilter);
  }, [reports, reportFilter]);

  const filteredAudit = useMemo(() => {
    if (auditFilter === 'all') return auditLog;
    return auditLog.filter((a) => a.category === auditFilter);
  }, [auditLog, auditFilter]);

  const adminBroadcasts = useMemo(
    () => posts.filter((p) => p.id.startsWith('ann-') || p.authorName === 'TotalBook Admin'),
    [posts]
  );

  // ---------------- Handlers ----------------
  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim() || !bBody.trim()) return;
    const pollOptions =
      bType === 'poll'
        ? bPollText
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 5)
        : undefined;
    onBroadcastAnnouncement({
      title: bTitle.trim(),
      message: bBody.trim(),
      type: bType,
      courseId: bCourse,
      priority: bPriority,
      mediaUrl: bMediaUrl.trim() || undefined,
      pin: bPin,
      alsoStory: bAlsoStory,
      pollOptions,
    });
    logAction(`Broadcast (${bType})`, bTitle.trim(), 'content');
    setBTitle('');
    setBBody('');
    setBMediaUrl('');
  };

  const handleBroadcastImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setBMediaUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreateReelSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rQuestion.trim() || rOpts.some((o) => !o.trim())) {
      onNotify('Incomplete Reel', 'Fill the question and all 4 options.');
      return;
    }
    const newReel: MockReel = {
      id: 'adm-reel-' + Date.now(),
      authorId: 'dev-ankit',
      authorName: 'TotalBook Official',
      authorRole: 'teacher',
      isDeveloper: true,
      authorQualification: 'Verified Admin Quiz Desk',
      avatarColor: '#dc2626',
      courseId: rCourse,
      subject: rSubject.trim() || 'General',
      topic: rTopic.trim() || 'Quick Quiz',
      difficulty: rDiff,
      question: rQuestion.trim(),
      options: [rOpts[0].trim(), rOpts[1].trim(), rOpts[2].trim(), rOpts[3].trim()],
      correctIndex: rCorrect,
      explanationEn: rExpEn.trim() || 'Official TotalBook admin verified answer.',
      explanationHi: rExpHi.trim() || 'TotalBook admin dwara satyapit uttar.',
      bgGradient: REEL_GRADIENTS[Math.floor(Math.random() * REEL_GRADIENTS.length)],
      likes: 1,
      likedByMe: true,
      comments: [],
      createdAt: new Date().toISOString(),
    };
    onCreateReel(newReel);
    logAction('Created Official Reel', newReel.question.slice(0, 48), 'content');
    setRQuestion('');
    setROpts(['', '', '', '']);
    setRExpEn('');
    setRExpHi('');
    setShowReelForm(false);
  };

  const handleCreateStorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sText.trim()) return;
    onCreateStory({
      id: 'adm-story-' + Date.now(),
      authorId: 'dev-ankit',
      authorName: 'TotalBook Official',
      authorRole: 'teacher',
      isDeveloper: true,
      authorQualification: 'Admin Announcement',
      avatarColor: '#dc2626',
      text: sText.trim(),
      bgColor: STORY_GRADIENTS[sGradIdx % STORY_GRADIENTS.length],
      createdAt: new Date().toISOString(),
      views: 1,
    });
    logAction('Posted Admin Story', sText.trim().slice(0, 40), 'content');
    setSText('');
  };

  const handleAddCreatorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cHandle.trim()) return;
    const handle = cHandle.trim().startsWith('@') ? cHandle.trim() : `@${cHandle.trim()}`;
    const creator: TeacherProfile = {
      id: 'adm-tch-' + Date.now(),
      name: cName.trim(),
      handle,
      email: `${handle.slice(1).replace(/[^a-z0-9]/gi, '')}@totalbook.in`,
      subject: cSubject.trim() || 'General Studies',
      qualification: cQual.trim() || 'Verified Educator',
      bio: `Official educator added by TotalBook Admin • ${cSubject.trim()}`,
      avatarColor: '#0284c7',
      verified: cVerified,
      followers: 120,
      courses: ['general'],
    };
    onAddCreator(creator);
    logAction('Added Creator Profile', `${creator.name} (${handle})`, 'user');
    setCName('');
    setCHandle('');
    setShowAddCreator(false);
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) return;
    onCreateGroup(gName.trim(), gSubject.trim() || 'General', gDesc.trim() || 'Official TotalBook Study Group.');
    logAction('Created Study Group', gName.trim(), 'group');
    setGName('');
    setGDesc('');
  };

  const handleReportStatus = (id: string, status: FlaggedReport['status']) => {
    const next = reports.map((r) => (r.id === id ? { ...r, status } : r));
    setReports(next);
    saveFlaggedReports(next);
    logAction(`Report ${status}`, id, 'content');
    onNotify('Report Updated', `Marked as ${status}.`);
  };

  const handleExportJson = () => {
    const snapshot = {
      exportedAt: new Date().toISOString(),
      platform: 'TotalBook',
      summary: {
        totalCommunityUsers,
        totalCommunityPosts,
        loadedPosts: posts.length,
        reels: reels.length,
        stories: stories.length,
        groups: groups.length,
        dmThreads: dmThreads.length,
        registeredAccounts: registeredAccounts.length,
        blockedUsers: blockedUserIds.length,
      },
      settings: adminSettings,
      creators,
      groups: groups.map((g) => ({ id: g.id, name: g.name, courseId: g.courseId, membersCount: g.membersCount, messageCount: g.messages.length })),
      reports,
      auditLog,
    };
    downloadFile(`totalbook-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(snapshot, null, 2), 'application/json');
    logAction('Exported JSON Backup', `${posts.length} posts • ${creators.length} creators`, 'data');
    onNotify('Backup Downloaded', 'JSON snapshot saved locally (no secrets included).');
  };

  const handleExportUsersCsv = () => {
    const rows = [
      ['Name', 'Handle', 'Role/Subject', 'Qualification', 'Verified', 'Blocked'].join(','),
      ...creators.map((c) =>
        [
          `"${c.name.replace(/"/g, '""')}"`,
          `"${c.handle}"`,
          `"${c.subject.replace(/"/g, '""')}"`,
          `"${c.qualification.replace(/"/g, '""')}"`,
          c.verified ? 'Yes' : 'No',
          blockedUserIds.includes(c.id) ? 'Yes' : 'No',
        ].join(',')
      ),
    ].join('\n');
    downloadFile(`totalbook-creators-${new Date().toISOString().slice(0, 10)}.csv`, rows, 'text/csv');
    logAction('Exported Creators CSV', `${creators.length} rows`, 'data');
    onNotify('CSV Exported', 'Creator directory downloaded.');
  };

  const handleClearSwCache = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      logAction('Cleared App Cache', 'Service Worker caches purged', 'data');
      onNotify('Cache Cleared', 'Reload app to fetch freshest assets.');
    } catch {
      onNotify('Cache Notice', 'Could not clear caches in this browser.');
    }
  };

  const handlePinChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecMsg(null);
    const res = await changeAdminPin(oldPin.trim(), newPin.trim());
    if (!res.ok) return setSecMsg({ kind: 'err', text: res.error || 'Could not update PIN.' });
    setOldPin('');
    setNewPin('');
    logAction('Changed 4-Digit PIN', 'Updated salted SHA-256 PIN hash', 'security');
    setSecMsg({ kind: 'ok', text: '4-Digit Admin PIN updated securely!' });
    onNotify('PIN Updated', 'New 4-digit PIN is active immediately.');
  };

  const handleCredsUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecMsg(null);
    const res = await updateAdminProfileCreds({
      currentPasscode: secPassCurr,
      newUsername: secNewUser || undefined,
      newEmail: secNewEmail || undefined,
      newPasscode: secNewPass || undefined,
    });
    if (!res.ok) return setSecMsg({ kind: 'err', text: res.error || 'Could not update credentials.' });
    setSecPassCurr('');
    setSecNewUser('');
    setSecNewEmail('');
    setSecNewPass('');
    logAction('Updated Admin Credentials', `Owner: ${res.record?.username}`, 'security');
    setSecMsg({ kind: 'ok', text: 'Admin login details updated securely!' });
    onNotify('Credentials Updated', 'Changes saved as salted hashes.');
  };

  // ============================================================
  // 1) LOCKED VIEW — 4-Step Security Gate
  // ============================================================
  if (!isAdmin) {
    const stepNum = step === 'pin' ? 1 : step === 'email' ? 2 : step === 'creds' ? 3 : 4;
    return (
      <div className="modal-backdrop" onClick={onClose}>
        <div className="modal-card stack-md" style={{ maxWidth: 420 }} onClick={(e) => e.stopPropagation()}>
          <div className="modal-header" style={{ marginBottom: 0 }}>
            <div className="row" style={{ gap: 10 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: 'linear-gradient(135deg,#dc2626,#ea580c)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(220,38,38,0.28)' }}>
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2>{existingRecord ? 'Hidden Admin Lock' : 'Setup Admin Security'}</h2>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Step {stepNum} of 4 • 4-Digit PIN → Email → Login → Guess
                </p>
              </div>
            </div>
            <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={19} /></button>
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
                  transition: 'background 0.2s ease',
                }}
              />
            ))}
          </div>

          {step === 'pin' && (
            <div className="stack-md">
              <PinPad
                pin={pin}
                onChange={setPin}
                label={existingRecord ? 'Step 1: Enter your 4-Digit Admin PIN' : 'Step 1: Set your 4-Digit Security PIN'}
              />
              {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600, textAlign: 'center' }}>{error}</div>}
              <div className="row-between">
                <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
                  <ArrowLeft size={14} /> Back
                </button>
                <button id="btn-pin-next" type="button" className="btn btn-primary btn-sm" onClick={handlePinNext}>
                  {existingRecord ? 'Verify PIN →' : 'Set PIN →'}
                </button>
              </div>
              {existingRecord && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ alignSelf: 'center', fontSize: '0.76rem', color: 'var(--text-muted)' }}
                  onClick={() => {
                    if (window.confirm('Forgot your saved 4-digit PIN? Reset Admin lock and create a new one?')) {
                      clearAdminAccount();
                      setPin('');
                      setEmail('');
                      setUsername('');
                      setPasscode('');
                      setConfirmPass('');
                      setError('');
                      onNotify('Admin Lock Reset', 'Now set your new 4-digit PIN, Email & Passcode.');
                    }
                  }}
                >
                  Forgot PIN / Reset Admin Lock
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
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setError(''); setStep('pin'); }}>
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
                Zero hardcoded PIN/passwords in public code. Stored locally as a salted SHA-256 hash.
              </div>
              <div>
                <label className="field-label" htmlFor="admin-user">Step 3: Admin Username</label>
                <input
                  id="admin-user"
                  className="input"
                  placeholder="Enter admin username"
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

  // ============================================================
  // 2) UNLOCKED VIEW — Full Executive Admin Command Center
  // ============================================================
  const NAV_ITEMS: { id: AdminSection; label: string; group: string; icon: React.ReactNode; count?: number; alert?: boolean }[] = [
    { id: 'dashboard', label: 'Dashboard', group: 'Command', icon: <LayoutDashboard size={16} /> },
    { id: 'broadcast', label: 'Broadcast', group: 'Command', icon: <Megaphone size={16} />, count: adminBroadcasts.length },
    { id: 'content', label: 'Posts & Comments', group: 'Moderation', icon: <FileText size={16} />, count: posts.length },
    { id: 'reels', label: 'Reels & Stories', group: 'Moderation', icon: <PlaySquare size={16} />, count: reels.length + stories.length },
    { id: 'users', label: 'Users & Verify', group: 'Community', icon: <Users size={16} />, count: totalCommunityUsers },
    { id: 'groups', label: 'Groups & Inbox', group: 'Community', icon: <MessageCircle size={16} />, count: groups.length },
    { id: 'reports', label: 'Reports & Data', group: 'System', icon: <BarChart3 size={16} />, count: openReportsCount || undefined, alert: openReportsCount > 0 },
    { id: 'security', label: 'Security & Logs', group: 'System', icon: <Settings size={16} />, count: auditLog.length || undefined },
  ];

  const activeNav = NAV_ITEMS.find((n) => n.id === section)!;

  return (
    <div className="modal-backdrop" onClick={onClose} style={{ padding: 10 }}>
      <div className="admin-modal-shell" onClick={(e) => e.stopPropagation()}>
        {/* Desktop Executive Sidebar */}
        <aside className="admin-sidebar">
          <div className="admin-brand-box">
            <div className="admin-brand-icon">
              <ShieldCheck size={20} />
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 800, fontSize: '0.95rem', color: '#fff', lineHeight: 1.2 }}>TotalBook Console</div>
              <span className="admin-status-dot">System Online</span>
            </div>
          </div>

          <nav className="admin-nav-group" aria-label="Admin Navigation">
            {['Command', 'Moderation', 'Community', 'System'].map((grp) => (
              <div key={grp} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <div className="admin-nav-label">{grp}</div>
                {NAV_ITEMS.filter((i) => i.group === grp).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    id={`admin-nav-${item.id}`}
                    className={`admin-nav-btn ${section === item.id ? 'active' : ''}`}
                    onClick={() => setSection(item.id)}
                  >
                    <span className="row" style={{ gap: 8, minWidth: 0 }}>
                      {item.icon}
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span className={`admin-nav-count ${item.alert ? 'alert' : ''}`}>
                        {item.count > 999 ? `${Math.floor(item.count / 1000)}k+` : item.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            ))}
          </nav>

          <div className="admin-owner-card">
            <div className="row" style={{ gap: 8 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: '#dc2626', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                {(existingRecord?.username || 'A').slice(0, 1).toUpperCase()}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {existingRecord?.username || 'Owner Admin'}
                </div>
                <div style={{ fontSize: '0.68rem', color: '#94a3b8' }}>4-Digit PIN Secured</div>
              </div>
            </div>
            <button type="button" className="btn btn-sm" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.12)' }} onClick={handleLogout}>
              <LogOut size={13} /> Lock Console
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="admin-main">
          {/* Topbar */}
          <header className="admin-topbar">
            <div className="row" style={{ gap: 10, minWidth: 0 }}>
              <span className="admin-badge" style={{ flexShrink: 0 }}><ShieldCheck size={13} /> ADMIN</span>
              <div style={{ minWidth: 0 }}>
                <h2 style={{ fontSize: '1.08rem', lineHeight: 1.2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeNav.label}
                </h2>
                <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                  {existingRecord?.username || 'Owner'} • {adminSettings.maintenanceMode ? '⚠ Maintenance Mode ON' : 'Live Production'}
                </div>
              </div>
            </div>
            <div className="row" style={{ gap: 6, flexShrink: 0 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout} title="Lock Admin Console">
                <Lock size={14} /> <span style={{ display: 'inline' }}>Lock</span>
              </button>
              <button type="button" className="btn-icon" onClick={onClose} aria-label="Close Admin Console">
                <X size={19} />
              </button>
            </div>
          </header>

          {/* Mobile Horizontal Nav */}
          <div className="admin-mobile-tabs" role="tablist" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${section === item.id ? 'active' : ''}`}
                style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                onClick={() => setSection(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          {/* Scrollable Body */}
          <div className="admin-body">
            {/* ==================== DASHBOARD ==================== */}
            {section === 'dashboard' && (
              <>
                <div className="admin-kpi-grid">
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: '#0284c7' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Total Community</span> <Users size={15} />
                    </div>
                    <div className="admin-kpi-val">{(totalCommunityUsers + registeredAccounts.length).toLocaleString()}</div>
                    <span className="admin-kpi-trend"><TrendingUp size={12} /> {registeredAccounts.length} registered local</span>
                  </div>
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: '#16a34a' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Total Feed Posts</span> <FileText size={15} />
                    </div>
                    <div className="admin-kpi-val">{totalCommunityPosts.toLocaleString()}+</div>
                    <span className="admin-kpi-trend"><TrendingUp size={12} /> {posts.length} active loaded</span>
                  </div>
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: '#db2777' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Mock Test Reels</span> <PlaySquare size={15} />
                    </div>
                    <div className="admin-kpi-val">{reels.length}</div>
                    <span className="admin-kpi-trend"><Sparkles size={12} /> {stories.length} live stories</span>
                  </div>
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: '#7c3aed' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Verified Teachers</span> <BadgeCheck size={15} />
                    </div>
                    <div className="admin-kpi-val">{verifiedCount}</div>
                    <span className="admin-kpi-trend" style={{ color: '#7c3aed' }}>{creators.length - verifiedCount} pending review</span>
                  </div>
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: '#ea580c' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Groups & Inbox</span> <MessageCircle size={15} />
                    </div>
                    <div className="admin-kpi-val">{groups.length} / {dmThreads.length}</div>
                    <span className="admin-kpi-trend" style={{ color: '#ea580c' }}>{totalMessages} total messages</span>
                  </div>
                  <div className="admin-kpi-card" style={{ ['--kpi-accent' as string]: openReportsCount > 0 ? '#dc2626' : '#16a34a' }}>
                    <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      <span>Open Reports</span> <Flag size={15} />
                    </div>
                    <div className="admin-kpi-val">{openReportsCount}</div>
                    <span className="admin-kpi-trend" style={{ color: openReportsCount > 0 ? '#dc2626' : '#16a34a' }}>
                      {blockedUserIds.length} blocked users
                    </span>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="admin-card">
                  <div className="row-between">
                    <h3 style={{ fontSize: '0.94rem' }}>Quick Admin Actions</h3>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>1-tap shortcuts</span>
                  </div>
                  <div className="admin-quick-grid">
                    <button type="button" className="admin-quick-btn" onClick={() => setSection('broadcast')}>
                      <Megaphone size={18} style={{ color: '#ea580c' }} />
                      <span>New Broadcast</span>
                    </button>
                    <button type="button" className="admin-quick-btn" onClick={() => { setSection('reels'); setShowReelForm(true); }}>
                      <Plus size={18} style={{ color: '#db2777' }} />
                      <span>Add Mock Reel</span>
                    </button>
                    <button type="button" className="admin-quick-btn" onClick={() => { setSection('users'); setShowAddCreator(true); }}>
                      <UserPlus size={18} style={{ color: '#0284c7' }} />
                      <span>Add Educator</span>
                    </button>
                    <button type="button" className="admin-quick-btn" onClick={handleExportJson}>
                      <Download size={18} style={{ color: '#16a34a' }} />
                      <span>JSON Backup</span>
                    </button>
                  </div>
                </div>

                {/* Charts Row */}
                <div className="grid-2">
                  {/* Weekly Engagement SVG Chart */}
                  <div className="admin-card">
                    <div className="row-between">
                      <h3 style={{ fontSize: '0.92rem' }}>Weekly Activity Trend</h3>
                      <span className="admin-pill content">Live Estimate</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8, height: 150, paddingTop: 12 }}>
                      {weeklyActivity.map((d) => {
                        const max = Math.max(...weeklyActivity.map((x) => x.posts), 1);
                        const hPosts = Math.max(12, Math.round((d.posts / max) * 110));
                        const hTests = Math.max(8, Math.round((d.tests / max) * 110));
                        return (
                          <div key={d.day} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5 }}>
                            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 112 }}>
                              <div title={`${d.posts} posts`} style={{ width: 10, height: hPosts, borderRadius: '4px 4px 0 0', background: 'linear-gradient(180deg,#0284c7,#38bdf8)' }} />
                              <div title={`${d.tests} tests`} style={{ width: 10, height: hTests, borderRadius: '4px 4px 0 0', background: 'linear-gradient(180deg,#16a34a,#4ade80)' }} />
                            </div>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>{d.day}</span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="row" style={{ gap: 14, fontSize: '0.73rem', color: 'var(--text-secondary)' }}>
                      <span className="row" style={{ gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: 2, background: '#0284c7', display: 'inline-block' }} /> Posts</span>
                      <span className="row" style={{ gap: 5 }}><span style={{ width: 9, height: 9, borderRadius: 2, background: '#16a34a', display: 'inline-block' }} /> Mock Tests</span>
                    </div>
                  </div>

                  {/* Content Breakdown */}
                  <div className="admin-card">
                    <div className="row-between">
                      <h3 style={{ fontSize: '0.92rem' }}>Content Mix</h3>
                      <BookOpen size={15} style={{ color: 'var(--text-muted)' }} />
                    </div>
                    <div className="stack-sm" style={{ gap: 10 }}>
                      {postBreakdown.map((b) => (
                        <div key={b.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div className="row-between" style={{ fontSize: '0.78rem' }}>
                            <span style={{ fontWeight: 600 }}>{b.label}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{b.count} ({b.pct}%)</span>
                          </div>
                          <div className="admin-bar-track">
                            <div className="admin-bar-fill" style={{ width: `${Math.max(4, b.pct)}%`, background: b.color }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Dev Support & Recent Logs */}
                <div className="grid-2">
                  <div className="admin-card">
                    <div className="row-between">
                      <h3 style={{ fontSize: '0.92rem' }}>Recent Audit Activity</h3>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSection('security')}>
                        View All <ChevronRight size={13} />
                      </button>
                    </div>
                    {auditLog.length === 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', padding: '12px 0' }}>
                        No recent admin actions logged yet.
                      </div>
                    ) : (
                      <div className="stack-sm">
                        {auditLog.slice(0, 4).map((l) => (
                          <div key={l.id} className="row-between" style={{ fontSize: '0.8rem', paddingBottom: 6, borderBottom: '1px solid var(--border-light)' }}>
                            <div style={{ minWidth: 0 }}>
                              <span className={`admin-pill ${l.category}`} style={{ marginRight: 6 }}>{l.category}</span>
                              <strong>{l.action}</strong>
                              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.target}</div>
                            </div>
                            <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', flexShrink: 0 }}>{formatRelTime(l.timestamp)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="admin-card" style={{ justifyContent: 'space-between' }}>
                    <div className="stack-sm">
                      <div className="row" style={{ gap: 8 }}>
                        <Crown size={18} style={{ color: '#d97706' }} />
                        <h3 style={{ fontSize: '0.92rem' }}>Developer Support Desk</h3>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                        Direct bug report & help inbox connected to verified developer <strong>Mr. Ankit Dangi (@ankit.dangi)</strong>.
                      </p>
                      <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                        <span className="admin-pill user">PWAs Ready</span>
                        <span className="admin-pill content">70K+ Books Live</span>
                        <span className="admin-pill security">Zero Hardcoded Secrets</span>
                      </div>
                    </div>
                    <button type="button" className="btn btn-soft btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => { onClose(); onOpenSupportDm(); }}>
                      <MessageCircle size={14} /> Open Support DM
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ==================== BROADCAST STUDIO ==================== */}
            {section === 'broadcast' && (
              <>
                <form className="admin-card stack-md" onSubmit={handleBroadcastSubmit}>
                  <div className="row-between">
                    <div className="row" style={{ gap: 8 }}>
                      <Megaphone size={18} style={{ color: '#ea580c' }} />
                      <h3>Official Broadcast Studio</h3>
                    </div>
                    <span className="admin-pill security">Verified Admin Badge</span>
                  </div>

                  <div className="grid-3">
                    <div>
                      <label className="field-label">Post Type</label>
                      <select className="select" value={bType} onChange={(e) => setBType(e.target.value as SocialPost['type'])}>
                        <option value="note">Announcement / Note</option>
                        <option value="poll">Live Poll</option>
                        <option value="photo">Banner / Photo Post</option>
                        <option value="test">Exam Alert</option>
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Target Course</label>
                      <select className="select" value={bCourse} onChange={(e) => setBCourse(e.target.value as CourseId)}>
                        {COURSE_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="field-label">Priority Tag</label>
                      <select className="select" value={bPriority} onChange={(e) => setBPriority(e.target.value)}>
                        <option>Official Update</option>
                        <option>Urgent Alert</option>
                        <option>Exam Notice</option>
                        <option>New Feature</option>
                        <option>Scholarship</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="field-label">Headline Title</label>
                    <input className="input" placeholder="e.g. New JEE & NEET 2026 Free Test Series Live!" value={bTitle} onChange={(e) => setBTitle(e.target.value)} required />
                  </div>

                  <div>
                    <label className="field-label">Message Body</label>
                    <textarea className="textarea" style={{ minHeight: 92 }} placeholder="Write announcement details for all students & teachers..." value={bBody} onChange={(e) => setBBody(e.target.value)} required />
                  </div>

                  {bType === 'poll' && (
                    <div>
                      <label className="field-label">Poll Options (one per line, max 5)</label>
                      <textarea className="textarea" style={{ minHeight: 74 }} value={bPollText} onChange={(e) => setBPollText(e.target.value)} />
                    </div>
                  )}

                  <div className="grid-2">
                    <div>
                      <label className="field-label">Optional Banner Image URL</label>
                      <input className="input" placeholder="https://... or upload locally" value={bMediaUrl} onChange={(e) => setBMediaUrl(e.target.value)} />
                    </div>
                    <div>
                      <label className="field-label">Or Upload Image From Device</label>
                      <input type="file" accept="image/*" className="input" onChange={handleBroadcastImageFile} />
                    </div>
                  </div>

                  {bMediaUrl && (
                    <img src={bMediaUrl} alt="Broadcast preview" style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--border-light)' }} />
                  )}

                  <div className="row" style={{ gap: 18, flexWrap: 'wrap' }}>
                    <label className="row" style={{ gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
                      <input type="checkbox" checked={bPin} onChange={(e) => setBPin(e.target.checked)} /> Pin to top of Feed
                    </label>
                    <label className="row" style={{ gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
                      <input type="checkbox" checked={bAlsoStory} onChange={(e) => setBAlsoStory(e.target.checked)} /> Also publish as Official Story
                    </label>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                    <Send size={15} /> Publish Broadcast Now
                  </button>
                </form>

                <div className="admin-card">
                  <h3 style={{ fontSize: '0.94rem' }}>Published Admin Broadcasts ({adminBroadcasts.length})</h3>
                  {adminBroadcasts.length === 0 ? (
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>No admin broadcasts published yet. Use the studio above to push your first update.</div>
                  ) : (
                    <div className="stack-sm">
                      {adminBroadcasts.map((p) => (
                        <div key={p.id} className="admin-item-row">
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem' }}>{p.pinned ? '📌 ' : ''}{p.title}</div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.subject} • {p.courseId.toUpperCase()} • {formatRelTime(p.createdAt)}</div>
                          </div>
                          <div className="row" style={{ gap: 6 }}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => { onTogglePinPost(p.id); logAction(p.pinned ? 'Unpinned Broadcast' : 'Pinned Broadcast', p.title, 'content'); }}>
                              <Pin size={13} /> {p.pinned ? 'Unpin' : 'Pin'}
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" onClick={() => { onDeletePost(p.id); logAction('Deleted Broadcast', p.title, 'content'); }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ==================== POSTS & COMMENTS MODERATION ==================== */}
            {section === 'content' && (
              <>
                <div className="admin-card">
                  <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
                      <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                      <input className="input" style={{ paddingLeft: 34 }} placeholder="Search posts, authors, subjects..." value={postQuery} onChange={(e) => setPostQuery(e.target.value)} />
                    </div>
                    <select className="select" style={{ width: 'auto', minWidth: 130 }} value={postTypeFilter} onChange={(e) => setPostTypeFilter(e.target.value as 'all' | SocialPost['type'])}>
                      <option value="all">All Types</option>
                      <option value="note">Notes</option>
                      <option value="book">Books</option>
                      <option value="poll">Polls</option>
                      <option value="test">Mock Tests</option>
                      <option value="photo">Photos</option>
                    </select>
                    <button type="button" className={`btn btn-sm ${pinnedOnly ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setPinnedOnly((v) => !v)}>
                      <Filter size={13} /> Pinned Only
                    </button>
                  </div>
                  <div className="row-between" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    <span>Showing {Math.min(40, filteredPosts.length)} of {filteredPosts.length} matched posts (out of {totalCommunityPosts.toLocaleString()}+)</span>
                    {deletedPostsCount > 0 && (
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { onClearDeletedPosts(); logAction('Restored Deleted Posts', `${deletedPostsCount} IDs cleared`, 'data'); }}>
                        <RefreshCw size={12} /> Restore {deletedPostsCount} Deleted
                      </button>
                    )}
                  </div>
                </div>

                <div className="stack-sm">
                  {filteredPosts.slice(0, 40).map((p) => {
                    const isOpen = expandedPostId === p.id;
                    return (
                      <div key={p.id} className="admin-card" style={{ padding: 12, gap: 8 }}>
                        <div className="row-between" style={{ gap: 10 }}>
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                              <span className="admin-pill content">{p.type.toUpperCase()}</span>
                              {p.pinned && <span className="admin-pill settings">PINNED</span>}
                              <strong style={{ fontSize: '0.88rem' }}>{p.title}</strong>
                            </div>
                            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                              {p.authorName} • {p.subject} • {p.likes} likes • {p.comments.length} comments
                            </div>
                          </div>
                          <div className="row" style={{ gap: 6, flexShrink: 0 }}>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setExpandedPostId(isOpen ? null : p.id)}>
                              <Eye size={13} /> {isOpen ? 'Hide' : 'Inspect'}
                            </button>
                            <button type="button" className={`btn btn-sm ${p.pinned ? 'btn-primary' : 'btn-secondary'}`} title="Pin / Unpin" onClick={() => { onTogglePinPost(p.id); logAction(p.pinned ? 'Unpinned Post' : 'Pinned Post', p.title.slice(0, 40), 'content'); }}>
                              <Pin size={13} />
                            </button>
                            <button type="button" className="btn btn-danger btn-sm" title="Delete Post" onClick={() => { onDeletePost(p.id); logAction('Deleted Post', p.title.slice(0, 40), 'content'); }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="surface-subtle stack-sm" style={{ padding: 10 }}>
                            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{p.caption}</p>
                            {p.comments.length > 0 && (
                              <div className="stack-sm">
                                <strong style={{ fontSize: '0.76rem' }}>Comments ({p.comments.length})</strong>
                                {p.comments.map((cm) => (
                                  <div key={cm.id} className="row-between" style={{ fontSize: '0.77rem', padding: '5px 8px', background: 'var(--bg-surface)', borderRadius: 8 }}>
                                    <div style={{ minWidth: 0 }}>
                                      <strong>{cm.authorName}:</strong> {cm.text}
                                    </div>
                                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-danger)' }} onClick={() => { onDeleteComment(p.id, cm.id); logAction('Removed Comment', `${cm.authorName} on ${p.id}`, 'content'); }}>
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {/* ==================== REELS & STORIES MANAGER ==================== */}
            {section === 'reels' && (
              <>
                <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <div className="row" style={{ gap: 6 }}>
                    <button type="button" className={`btn btn-sm ${mediaTab === 'reels' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMediaTab('reels')}>
                      Mock Reels ({reels.length})
                    </button>
                    <button type="button" className={`btn btn-sm ${mediaTab === 'stories' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setMediaTab('stories')}>
                      Stories ({stories.length})
                    </button>
                  </div>
                  {mediaTab === 'reels' && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowReelForm((v) => !v)}>
                      <Plus size={14} /> {showReelForm ? 'Cancel' : 'Create Official Reel'}
                    </button>
                  )}
                </div>

                {mediaTab === 'reels' && (
                  <>
                    {showReelForm && (
                      <form className="admin-card stack-sm" onSubmit={handleCreateReelSubmit}>
                        <h3>Create Official Mock Test Reel</h3>
                        <div className="grid-3">
                          <select className="select" value={rCourse} onChange={(e) => setRCourse(e.target.value as CourseId)}>
                            {COURSE_OPTIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                          </select>
                          <input className="input" placeholder="Subject" value={rSubject} onChange={(e) => setRSubject(e.target.value)} />
                          <select className="select" value={rDiff} onChange={(e) => setRDiff(e.target.value as MockReel['difficulty'])}>
                            <option value="easy">Easy</option>
                            <option value="medium">Medium</option>
                            <option value="hard">Hard</option>
                          </select>
                        </div>
                        <input className="input" placeholder="Topic tag (e.g. Kinematics)" value={rTopic} onChange={(e) => setRTopic(e.target.value)} />
                        <textarea className="textarea" style={{ minHeight: 68 }} placeholder="Write the MCQ question..." value={rQuestion} onChange={(e) => setRQuestion(e.target.value)} required />
                        <div className="grid-2">
                          {rOpts.map((opt, idx) => (
                            <input
                              key={idx}
                              className="input"
                              placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                              value={opt}
                              onChange={(e) => {
                                const next = [...rOpts] as [string, string, string, string];
                                next[idx] = e.target.value;
                                setROpts(next);
                              }}
                              required
                            />
                          ))}
                        </div>
                        <div className="row" style={{ gap: 10 }}>
                          <label className="field-label" style={{ marginBottom: 0 }}>Correct Option:</label>
                          <select className="select" style={{ width: 'auto' }} value={rCorrect} onChange={(e) => setRCorrect(Number(e.target.value))}>
                            <option value={0}>Option A</option>
                            <option value={1}>Option B</option>
                            <option value={2}>Option C</option>
                            <option value={3}>Option D</option>
                          </select>
                        </div>
                        <div className="grid-2">
                          <input className="input" placeholder="Explanation (English)" value={rExpEn} onChange={(e) => setRExpEn(e.target.value)} />
                          <input className="input" placeholder="Explanation (Hindi / Hinglish)" value={rExpHi} onChange={(e) => setRExpHi(e.target.value)} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                          <CheckCircle2 size={14} /> Publish Reel Live
                        </button>
                      </form>
                    )}

                    <input className="input" placeholder="Filter reels by question, subject or author..." value={reelQuery} onChange={(e) => setReelQuery(e.target.value)} />
                    <div className="stack-sm">
                      {filteredReels.slice(0, 35).map((r) => (
                        <div key={r.id} className="admin-item-row">
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{r.question}</div>
                            <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                              {r.authorName} • {r.subject} • {r.difficulty.toUpperCase()} • {r.likes} likes
                            </div>
                          </div>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => { onDeleteReel(r.id); logAction('Deleted Reel', r.question.slice(0, 40), 'content'); }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {mediaTab === 'stories' && (
                  <>
                    <form className="admin-card stack-sm" onSubmit={handleCreateStorySubmit}>
                      <h3>Publish Official Admin Story</h3>
                      <input className="input" placeholder="Story update text (e.g. Live SSC Marathon tonight at 8 PM!)" value={sText} onChange={(e) => setSText(e.target.value)} required />
                      <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                        <div className="row" style={{ gap: 8 }}>
                          {STORY_GRADIENTS.map((g, i) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setSGradIdx(i)}
                              style={{
                                width: 28,
                                height: 28,
                                borderRadius: '50%',
                                background: g,
                                border: sGradIdx === i ? '3px solid var(--text-primary)' : '2px solid transparent',
                                cursor: 'pointer',
                              }}
                              aria-label={`Gradient ${i + 1}`}
                            />
                          ))}
                        </div>
                        <button type="submit" className="btn btn-primary btn-sm"><Send size={13} /> Post Story</button>
                      </div>
                    </form>

                    <div className="grid-2">
                      {stories.slice(0, 24).map((s) => (
                        <div key={s.id} className="admin-item-row">
                          <div className="row" style={{ gap: 10, minWidth: 0 }}>
                            <div style={{ width: 36, height: 36, borderRadius: 10, background: s.bgColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.78rem', fontWeight: 700 }}>
                              {s.authorName.slice(0, 1)}
                            </div>
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>{s.authorName}</div>
                              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 210 }}>{s.text}</div>
                            </div>
                          </div>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => { onDeleteStory(s.id); logAction('Deleted Story', s.authorName, 'content'); }}>
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}

            {/* ==================== USERS & VERIFICATION CENTER ==================== */}
            {section === 'users' && (
              <>
                <div className="admin-card stack-sm">
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                      {([
                        ['all', 'All Creators'],
                        ['verified', 'Verified'],
                        ['unverified', 'Unverified'],
                        ['blocked', `Blocked (${blockedUserIds.length})`],
                        ['registered', `Local Registered (${registeredAccounts.length})`],
                      ] as const).map(([key, label]) => (
                        <button key={key} type="button" className={`chip ${userFilter === key ? 'active' : ''}`} onClick={() => setUserFilter(key)}>
                          {label}
                        </button>
                      ))}
                    </div>
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => setShowAddCreator((v) => !v)}>
                      <UserPlus size={14} /> {showAddCreator ? 'Close' : 'Add Educator'}
                    </button>
                  </div>
                  <input className="input" placeholder="Search name, @handle, qualification or subject..." value={userQuery} onChange={(e) => setUserQuery(e.target.value)} />
                </div>

                {showAddCreator && (
                  <form className="admin-card stack-sm" onSubmit={handleAddCreatorSubmit}>
                    <h3>Add Official Verified Educator</h3>
                    <div className="grid-2">
                      <input className="input" placeholder="Full Name" value={cName} onChange={(e) => setCName(e.target.value)} required />
                      <input className="input" placeholder="@handle" value={cHandle} onChange={(e) => setCHandle(e.target.value)} required />
                      <input className="input" placeholder="Subject" value={cSubject} onChange={(e) => setCSubject(e.target.value)} />
                      <input className="input" placeholder="Qualification" value={cQual} onChange={(e) => setCQual(e.target.value)} />
                    </div>
                    <label className="row" style={{ gap: 8, fontSize: '0.84rem', fontWeight: 600 }}>
                      <input type="checkbox" checked={cVerified} onChange={(e) => setCVerified(e.target.checked)} /> Grant Verified Blue Badge immediately
                    </label>
                    <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Create Profile</button>
                  </form>
                )}

                {userFilter === 'registered' ? (
                  <div className="stack-sm">
                    {registeredAccounts.length === 0 ? (
                      <div className="admin-card" style={{ color: 'var(--text-muted)', fontSize: '0.84rem' }}>No locally registered student/teacher accounts saved on this device yet.</div>
                    ) : (
                      registeredAccounts.map((acc) => {
                        const revealed = !!revealMobileIds[acc.id];
                        const masked = acc.mobile ? `${acc.mobile.slice(0, 2)}******${acc.mobile.slice(-2)}` : 'Not provided';
                        return (
                          <div key={acc.id} className="admin-item-row">
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                                <strong>{acc.name}</strong>
                                <span className={`admin-pill ${acc.role === 'teacher' ? 'group' : 'content'}`}>{acc.role.toUpperCase()}</span>
                              </div>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                @{acc.username} • {acc.email} • {acc.state || 'India'} • {acc.courseId.toUpperCase()}
                              </div>
                              <div className="row" style={{ gap: 6, fontSize: '0.74rem', marginTop: 2 }}>
                                <span>Mobile: {revealed ? acc.mobile : masked}</span>
                                <button type="button" className="btn btn-ghost btn-sm" style={{ padding: '1px 5px' }} onClick={() => setRevealMobileIds((p) => ({ ...p, [acc.id]: !p[acc.id] }))}>
                                  {revealed ? <EyeOff size={12} /> : <Eye size={12} />}
                                </button>
                              </div>
                            </div>
                            <button type="button" className="btn btn-soft btn-sm" onClick={() => { onClose(); onOpenUserDm(acc.id, acc.name); }}>
                              <MessageCircle size={13} /> DM
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                ) : (
                  <div className="stack-sm">
                    {filteredCreators.slice(0, 40).map((c) => {
                      const isBlocked = blockedUserIds.includes(c.id);
                      return (
                        <div key={c.id} className="admin-item-row">
                          <div className="row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
                            {c.photoUrl ? (
                              <img src={c.photoUrl} alt={c.name} className="post-avatar" style={{ width: 38, height: 38 }} />
                            ) : (
                              <div className="post-avatar" style={{ width: 38, height: 38, background: c.avatarColor }}>{c.name.slice(0, 1)}</div>
                            )}
                            <div style={{ minWidth: 0 }}>
                              <div className="row" style={{ gap: 4, flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: '0.88rem' }}>{c.name}</strong>
                                {c.verified && <BadgeCheck size={14} style={{ color: '#0284c7' }} />}
                                {c.isDeveloper && <span className="admin-pill settings">DEV</span>}
                                {isBlocked && <span className="admin-pill security">BLOCKED</span>}
                              </div>
                              <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
                                {c.handle} • {c.qualification} • {c.followers.toLocaleString()} followers
                              </div>
                            </div>
                          </div>
                          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                            <button type="button" className={`btn btn-sm ${c.verified ? 'btn-secondary' : 'btn-primary'}`} onClick={() => { onToggleVerifyCreator(c.id); logAction(c.verified ? 'Removed Verification' : 'Verified Creator', c.name, 'user'); }}>
                              <BadgeCheck size={13} /> {c.verified ? 'Unverify' : 'Verify'}
                            </button>
                            <button type="button" className={`btn btn-sm ${c.isDeveloper ? 'btn-primary' : 'btn-secondary'}`} title="Toggle Developer Badge" onClick={() => { onToggleDevBadgeCreator(c.id); logAction('Toggled Dev Badge', c.name, 'user'); }}>
                              <Crown size={13} />
                            </button>
                            <button type="button" className={`btn btn-sm ${isBlocked ? 'btn-soft' : 'btn-danger'}`} title={isBlocked ? 'Unblock user' : 'Block user'} onClick={() => { onToggleBlockUser(c.id, c.name); logAction(isBlocked ? 'Unblocked User' : 'Blocked User', c.name, 'user'); }}>
                              <Ban size={13} />
                            </button>
                            <button type="button" className="btn btn-secondary btn-sm" title="Direct Message" onClick={() => { onClose(); onOpenUserDm(c.id, c.name); }}>
                              <MessageCircle size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {/* ==================== GROUPS & INBOX MONITOR ==================== */}
            {section === 'groups' && (
              <>
                <form className="admin-card stack-sm" onSubmit={handleCreateGroupSubmit}>
                  <h3>Create Official Study Group</h3>
                  <div className="grid-2">
                    <input className="input" placeholder="Group Name (e.g. SSC CGL Rankers 2026)" value={gName} onChange={(e) => setGName(e.target.value)} required />
                    <input className="input" placeholder="Subject / Exam" value={gSubject} onChange={(e) => setGSubject(e.target.value)} />
                  </div>
                  <input className="input" placeholder="Group Description" value={gDesc} onChange={(e) => setGDesc(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>
                    <Plus size={14} /> Create Group
                  </button>
                </form>

                <div className="admin-card stack-sm">
                  <h3>Study Groups ({groups.length})</h3>
                  {groups.map((g) => (
                    <div key={g.id} className="surface-subtle stack-sm" style={{ padding: 12 }}>
                      <div className="row-between">
                        <div>
                          <strong style={{ fontSize: '0.9rem' }}>{g.name}</strong>
                          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{g.courseId.toUpperCase()} • {g.membersCount} members • {g.messages.length} msgs</div>
                        </div>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => { onDeleteGroup(g.id); logAction('Deleted Group', g.name, 'group'); }}>
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div className="row" style={{ gap: 6 }}>
                        <input
                          className="input"
                          style={{ padding: '7px 10px', fontSize: '0.82rem' }}
                          placeholder="Send official admin message into this group..."
                          value={groupReply[g.id] || ''}
                          onChange={(e) => setGroupReply((p) => ({ ...p, [g.id]: e.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => {
                            const txt = (groupReply[g.id] || '').trim();
                            if (!txt) return;
                            onSendGroupAdminMsg(g.id, txt);
                            logAction('Admin Group Notice', `${g.name}: ${txt.slice(0, 30)}`, 'group');
                            setGroupReply((p) => ({ ...p, [g.id]: '' }));
                          }}
                        >
                          <Send size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="admin-card stack-sm">
                  <h3>Direct Message Threads ({dmThreads.length})</h3>
                  {dmThreads.map((t) => (
                    <div key={t.id} className="admin-item-row">
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ fontSize: '0.88rem' }}>{t.peerName}</strong>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {t.messages.length} messages • Last: {t.messages[t.messages.length - 1]?.text?.slice(0, 48) || 'No messages yet'}
                        </div>
                      </div>
                      <button type="button" className="btn btn-soft btn-sm" onClick={() => { onClose(); onOpenUserDm(t.peerId, t.peerName); }}>
                        Open Chat
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ==================== REPORTS, ANALYTICS & BACKUPS ==================== */}
            {section === 'reports' && (
              <>
                <div className="grid-2">
                  <div className="admin-card">
                    <h3 style={{ fontSize: '0.93rem' }}>Top Courses by Content Volume</h3>
                    <div className="stack-sm">
                      {courseStats.map(([course, count]) => {
                        const max = Math.max(...courseStats.map((x) => x[1]), 1);
                        return (
                          <div key={course} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <div className="row-between" style={{ fontSize: '0.79rem' }}>
                              <strong style={{ textTransform: 'uppercase' }}>{course}</strong>
                              <span style={{ color: 'var(--text-muted)' }}>{count} items</span>
                            </div>
                            <div className="admin-bar-track">
                              <div className="admin-bar-fill" style={{ width: `${Math.max(8, Math.round((count / max) * 100))}%`, background: 'linear-gradient(90deg,#ea580c,#f59e0b)' }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="admin-card stack-sm">
                    <div className="row" style={{ gap: 7 }}>
                      <Database size={17} style={{ color: '#0284c7' }} />
                      <h3 style={{ fontSize: '0.93rem' }}>Export & Maintenance</h3>
                    </div>
                    <p style={{ fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                      Download clean backups or run local maintenance. No PINs or passwords are ever included in exports.
                    </p>
                    <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="btn btn-primary btn-sm" onClick={handleExportJson}>
                        <Download size={14} /> Export JSON Backup
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportUsersCsv}>
                        <FileSpreadsheet size={14} /> Creators CSV
                      </button>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={handleClearSwCache}>
                        <RefreshCw size={14} /> Clear App Cache
                      </button>
                    </div>
                  </div>
                </div>

                <div className="admin-card stack-sm">
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                    <div className="row" style={{ gap: 7 }}>
                      <Flag size={17} style={{ color: '#dc2626' }} />
                      <h3 style={{ fontSize: '0.93rem' }}>Moderation Reports Queue</h3>
                    </div>
                    <div className="row" style={{ gap: 6 }}>
                      {(['all', 'open', 'resolved', 'dismissed'] as const).map((st) => (
                        <button key={st} type="button" className={`chip ${reportFilter === st ? 'active' : ''}`} onClick={() => setReportFilter(st)}>
                          {st.toUpperCase()}
                        </button>
                      ))}
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setReports(DEFAULT_FLAGGED_REPORTS); saveFlaggedReports(DEFAULT_FLAGGED_REPORTS); }}>
                        Reset
                      </button>
                    </div>
                  </div>

                  {filteredReports.length === 0 ? (
                    <div style={{ fontSize: '0.83rem', color: 'var(--text-muted)' }}>Queue clear — no reports match this filter.</div>
                  ) : (
                    filteredReports.map((r) => (
                      <div key={r.id} className="admin-item-row">
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                            <span className={`admin-pill ${r.status === 'open' ? 'security' : r.status === 'resolved' ? 'user' : 'data'}`}>{r.status.toUpperCase()}</span>
                            <span className="admin-pill content">{r.targetType.toUpperCase()}</span>
                            <strong style={{ fontSize: '0.85rem' }}>{r.title}</strong>
                          </div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: 2 }}>
                            Reported by @{r.reporter} • {r.reason} • {formatRelTime(r.createdAt)}
                          </div>
                        </div>
                        {r.status === 'open' && (
                          <div className="row" style={{ gap: 6 }}>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => handleReportStatus(r.id, 'resolved')}>Resolve</button>
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleReportStatus(r.id, 'dismissed')}>Dismiss</button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </>
            )}

            {/* ==================== SECURITY, SETTINGS & AUDIT LOG ==================== */}
            {section === 'security' && (
              <>
                {/* Platform Controls */}
                <div className="admin-card stack-sm">
                  <div className="row" style={{ gap: 8 }}>
                    <Settings size={17} style={{ color: '#0284c7' }} />
                    <h3>Platform Controls & Feature Flags</h3>
                  </div>

                  <div className="admin-switch-row">
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>Maintenance Mode Banner</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Displays an alert bar across the top of the app (Admin stays unlocked).</div>
                    </div>
                    <ToggleSwitch
                      checked={adminSettings.maintenanceMode}
                      label="Maintenance mode"
                      onChange={(v) => {
                        onUpdateSettings({ ...adminSettings, maintenanceMode: v });
                        logAction(v ? 'Enabled Maintenance Mode' : 'Disabled Maintenance Mode', 'Global banner', 'settings');
                      }}
                    />
                  </div>
                  {adminSettings.maintenanceMode && (
                    <input
                      className="input"
                      placeholder="Maintenance banner text..."
                      value={adminSettings.maintenanceBanner}
                      onChange={(e) => onUpdateSettings({ ...adminSettings, maintenanceBanner: e.target.value })}
                    />
                  )}

                  <div className="admin-switch-row">
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>Global Notice Ticker</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Show a live announcement bar to every logged-in student & teacher.</div>
                    </div>
                    <ToggleSwitch
                      checked={adminSettings.showGlobalNotice}
                      label="Global notice ticker"
                      onChange={(v) => {
                        onUpdateSettings({ ...adminSettings, showGlobalNotice: v });
                        logAction(v ? 'Enabled Global Notice' : 'Disabled Global Notice', 'Ticker bar', 'settings');
                      }}
                    />
                  </div>
                  {adminSettings.showGlobalNotice && (
                    <input
                      className="input"
                      placeholder="Ticker text..."
                      value={adminSettings.globalNoticeText}
                      onChange={(e) => onUpdateSettings({ ...adminSettings, globalNoticeText: e.target.value })}
                    />
                  )}

                  <div className="admin-switch-row">
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>Allow New Student / Teacher Registrations</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Pause or resume new account sign-ups from the Welcome screen.</div>
                    </div>
                    <ToggleSwitch
                      checked={adminSettings.allowRegistrations}
                      label="Allow registrations"
                      onChange={(v) => {
                        onUpdateSettings({ ...adminSettings, allowRegistrations: v });
                        logAction('Toggled Registrations', v ? 'Open' : 'Paused', 'settings');
                      }}
                    />
                  </div>

                  <div className="admin-switch-row">
                    <div>
                      <strong style={{ fontSize: '0.86rem' }}>Mind Games Hub Enabled</strong>
                      <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Control student access to Ludo, Kaata-Zero, 2048 & Quiz Blitz.</div>
                    </div>
                    <ToggleSwitch
                      checked={adminSettings.gamesEnabled}
                      label="Games enabled"
                      onChange={(v) => {
                        onUpdateSettings({ ...adminSettings, gamesEnabled: v });
                        logAction('Toggled Mind Games', v ? 'Enabled' : 'Disabled', 'settings');
                      }}
                    />
                  </div>
                </div>

                {/* Change PIN & Credentials */}
                <div className="grid-2">
                  <form className="admin-card stack-sm" onSubmit={handlePinChangeSubmit}>
                    <div className="row" style={{ gap: 7 }}>
                      <KeyRound size={16} style={{ color: '#dc2626' }} />
                      <h3 style={{ fontSize: '0.93rem' }}>Change 4-Digit Admin PIN</h3>
                    </div>
                    <input className="input" type="password" inputMode="numeric" maxLength={4} placeholder="Current 4-digit PIN" value={oldPin} onChange={(e) => setOldPin(e.target.value.replace(/\D/g, '').slice(0, 4))} required />
                    <input className="input" type="password" inputMode="numeric" maxLength={4} placeholder="New 4-digit PIN" value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))} required />
                    <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Update PIN</button>
                  </form>

                  <form className="admin-card stack-sm" onSubmit={handleCredsUpdateSubmit}>
                    <div className="row" style={{ gap: 7 }}>
                      <ShieldAlert size={16} style={{ color: '#ea580c' }} />
                      <h3 style={{ fontSize: '0.93rem' }}>Update Email / Username / Passcode</h3>
                    </div>
                    <input className="input" type="password" placeholder="Current Passcode (required)" value={secPassCurr} onChange={(e) => setSecPassCurr(e.target.value)} required />
                    <input className="input" placeholder="New Username (optional)" value={secNewUser} onChange={(e) => setSecNewUser(e.target.value)} />
                    <input className="input" type="email" placeholder="New Admin Email (optional)" value={secNewEmail} onChange={(e) => setSecNewEmail(e.target.value)} />
                    <input className="input" type="password" placeholder="New Passcode (optional)" value={secNewPass} onChange={(e) => setSecNewPass(e.target.value)} />
                    <button type="submit" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>Save Login Details</button>
                  </form>
                </div>

                {secMsg && (
                  <div className="surface-subtle" style={{ border: `1px solid ${secMsg.kind === 'ok' ? '#16a34a' : '#dc2626'}`, color: secMsg.kind === 'ok' ? '#16a34a' : '#dc2626', fontWeight: 600, fontSize: '0.84rem' }}>
                    {secMsg.text}
                  </div>
                )}

                {/* Full Audit Log */}
                <div className="admin-card stack-sm">
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                    <div className="row" style={{ gap: 7 }}>
                      <Activity size={16} style={{ color: '#7c3aed' }} />
                      <h3 style={{ fontSize: '0.93rem' }}>Security & Admin Audit Log ({filteredAudit.length})</h3>
                    </div>
                    <div className="row" style={{ gap: 6, flexWrap: 'wrap' }}>
                      <select className="select" style={{ width: 'auto', padding: '5px 10px', fontSize: '0.78rem' }} value={auditFilter} onChange={(e) => setAuditFilter(e.target.value as 'all' | AuditCategory)}>
                        <option value="all">All Categories</option>
                        <option value="security">Security</option>
                        <option value="content">Content</option>
                        <option value="user">Users</option>
                        <option value="group">Groups</option>
                        <option value="settings">Settings</option>
                        <option value="data">Data</option>
                      </select>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => { clearAuditLog(); setAuditLog([]); }}>Clear</button>
                    </div>
                  </div>
                  <div className="stack-sm" style={{ maxHeight: 240, overflowY: 'auto' }}>
                    {filteredAudit.length === 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>No audit entries recorded yet.</div>
                    ) : (
                      filteredAudit.map((entry) => (
                        <div key={entry.id} className="row-between" style={{ fontSize: '0.79rem', padding: '8px 10px', background: 'var(--bg-subtle)', borderRadius: 10 }}>
                          <div style={{ minWidth: 0 }}>
                            <span className={`admin-pill ${entry.category}`} style={{ marginRight: 6 }}>{entry.category}</span>
                            <strong>{entry.action}</strong> — <span style={{ color: 'var(--text-secondary)' }}>{entry.target}</span>
                          </div>
                          <span className="row" style={{ gap: 4, fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                            <Clock size={11} /> {formatRelTime(entry.timestamp)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Danger Zone */}
                <div className="admin-card" style={{ borderColor: 'rgba(220,38,38,0.35)' }}>
                  <div className="row" style={{ gap: 7, color: '#dc2626' }}>
                    <AlertTriangle size={17} />
                    <h3 style={{ fontSize: '0.92rem' }}>Danger Zone</h3>
                  </div>
                  <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                      Lock session immediately or wipe your saved 4-digit PIN, Email & Passcode to reconfigure from scratch.
                    </span>
                    <div className="row" style={{ gap: 8 }}>
                      <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                        <Lock size={13} /> Lock Now
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (window.confirm('Reset 4-digit PIN, Email & Passcode? You will set them up again next time.')) {
                            clearAdminAccount();
                            onAdminChange(false);
                            onNotify('Admin Lock Reset', 'Security lock cleared.');
                          }
                        }}
                      >
                        Reset Admin Lock
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
