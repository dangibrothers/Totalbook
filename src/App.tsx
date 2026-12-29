import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
  Menu,
  Bell,
  Sun,
  Moon,
  Globe,
  SlidersHorizontal,
  X,
  Plus,
  MessageCircle,
  ShieldCheck,
  Search,
} from 'lucide-react';
import type {
  AppTab,
  BookItem,
  ChatMessage,
  CourseId,
  DirectThread,
  FocusTask,
  JobPortalItem,
  LanguageCode,
  MockReel,
  RevisionItem,
  SocialPost,
  StoryItem,
  StudyGroup,
  StudyStats,
  TeacherProfile,
  TestAttempt,
  ToastNotice,
  UserProfile,
} from './types';
import { BOOKS } from './data/books';
import { JOB_PORTALS } from './data/jobs';
import { SEED_GROUPS } from './data/groups';
import {
  SEED_DM_THREADS,
  SEED_FEED_POSTS,
  SEED_REELS,
  SEED_STORIES,
  SEED_TEACHERS,
} from './data/socialSeed';
import {
  generateCommunityReels,
  generateCommunityStories,
  getGeneratedPostsSlice,
  TOTAL_COMMUNITY_USERS,
  TOTAL_GENERATED_POSTS,
} from './utils/communityGenerator';
import { COURSE_MAP } from './data/courses';
import { LANGUAGES, TRANSLATIONS } from './data/translations';
import {
  addDaysISO,
  clearTotalBookStorage,
  createSyncChannel,
  getTodayISO,
  readStorage,
  writeStorage,
} from './utils/storage';
import {
  getAdminSettings,
  getBlockedUserIds,
  isAdminSessionActive,
  saveAdminSettings,
  saveBlockedUserIds,
  type AdminSettings,
} from './utils/adminAuth';
import { playSoftChime, sendBrowserNotification } from './utils/notifications';
import { applyTabSeo } from './utils/seo';
import {
  checkCloudHealth,
  syncActivityEvent,
  syncCommentToCloud,
  syncMarkSeenToCloud,
  syncMessageToCloud,
  syncPostToCloud,
  syncRegisterUser,
} from './utils/cloudApi';
import { Sidebar } from './components/Sidebar';
import { WelcomeScreen } from './components/WelcomeScreen';
import { FeedView } from './components/FeedView';
import { ReelsView } from './components/ReelsView';
import { InboxView } from './components/InboxView';
import { ProfileView } from './components/ProfileView';
import { LeaderboardView } from './components/LeaderboardView';
import { GamesView } from './components/GamesView';
import { CertificatesView } from './components/CertificatesView';
import { ExploreProfilesView } from './components/ExploreProfilesView';
import { CreateModal, type CreateKind } from './components/CreateModal';
import { AdminPanel, type BroadcastPayload } from './components/AdminPanel';
import { BooksView } from './components/BooksView';
import { CoursesView } from './components/CoursesView';
import { TutorView } from './components/TutorView';
import { MockTestView } from './components/MockTestView';
import { FocusView } from './components/FocusView';
import { NotificationsView } from './components/NotificationsView';
import { PdfToolsView } from './components/PdfToolsView';
import { JobsView } from './components/JobsView';
import { AuthModal } from './components/AuthModal';
import { SettingsModal } from './components/SettingsModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DEFAULT_USER: UserProfile = {
  id: 'unregistered',
  name: 'Student',
  username: 'student',
  email: '',
  mobile: '',
  address: '',
  state: 'Haryana',
  role: 'student',
  registered: false,
  provider: 'email-local',
  avatarColor: '#0f5c41',
  bio: 'Learning daily on TotalBook with 70,000+ free books, 10,000+ posts & mock reels!',
  qualification: '',
  statusText: 'Focused on today’s target!',
  courseId: 'class-10',
  language: 'hg',
  dailyGoalMinutes: 90,
  dailyPageGoal: 4,
  examDate: addDaysISO(90),
  createdAt: new Date().toISOString(),
};

const DEFAULT_REVISIONS: RevisionItem[] = [
  {
    id: 'rev-seed-1',
    topic: 'Ohm’s Law & Parallel Circuits',
    subject: 'Science',
    courseId: 'class-10',
    nextDue: getTodayISO(),
    intervalDays: 1,
    completedCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'rev-seed-2',
    topic: 'Fundamental Rights (Art 12–35)',
    subject: 'Polity',
    courseId: 'upsc',
    nextDue: getTodayISO(),
    intervalDays: 3,
    completedCount: 1,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_STATS: StudyStats = {
  totalFocusMinutes: 75,
  todayFocusMinutes: 25,
  lastStudyDate: getTodayISO(),
  streakDays: 3,
  pagesRead: 1,
  testsCompleted: 1,
};

const DEFAULT_TASKS: FocusTask[] = [
  { id: 't1', text: 'Read 1 free book post inside TotalBook Feed', done: false },
  { id: 't2', text: 'Solve 3 Mock Test Reels & share score', done: false },
  { id: 't3', text: 'Mark due revision alert done', done: false },
];

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isAdminSessionActive());
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(() => getAdminSettings());
  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => getBlockedUserIds());
  const [createKind, setCreateKind] = useState<CreateKind | null>(null);
  const [readingBook, setReadingBook] = useState<BookItem | null>(null);
  const [tutorTopicSeed, setTutorTopicSeed] = useState<string | undefined>(undefined);
  const [testSubjectSeed, setTestSubjectSeed] = useState<string | undefined>(undefined);
  const [inboxTargetKey, setInboxTargetKey] = useState<string | undefined>(undefined);

  // Lazy 10,000+ community feed state
  const [feedSearch, setFeedSearch] = useState('');
  const [loadedGenCount, setLoadedGenCount] = useState(14);
  const [genOverrides, setGenOverrides] = useState<Record<string, Partial<SocialPost>>>({});
  const [deletedPostIds, setDeletedPostIds] = useState<string[]>([]);

  // Persisted State — mandatory registration/login (no guest mode)
  const [savedAccounts, setSavedAccounts] = useState<UserProfile[]>(() => readStorage('accounts_v5', []));
  const [user, setUser] = useState<UserProfile>(() => {
    const stored = readStorage<Partial<UserProfile>>('user_v5', {});
    return { ...DEFAULT_USER, ...stored, registered: Boolean(stored.registered) };
  });
  const showWelcome = !user.registered;
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStorage('theme', 'light'));
  const [savedBookIds, setSavedBookIds] = useState<string[]>(() => readStorage('saved_books', ['ncert-sci-10']));
  const [savedJobIds, setSavedJobIds] = useState<string[]>(() => readStorage('saved_jobs', ['ncs', 'ssc']));
  const [followedIds, setFollowedIds] = useState<string[]>(() => readStorage('followed_ids', ['dev-ankit', 'tch-meera']));
  const [revisions, setRevisions] = useState<RevisionItem[]>(() => readStorage('revisions', DEFAULT_REVISIONS));
  const [reminderIntervalMin, setReminderIntervalMin] = useState<number>(() => readStorage('reminder_interval', 30));
  const [stats, setStats] = useState<StudyStats>(() => readStorage('stats', DEFAULT_STATS));
  const [attempts, setAttempts] = useState<TestAttempt[]>(() => readStorage('attempts', []));
  const [focusTasks, setFocusTasks] = useState<FocusTask[]>(() => readStorage('focus_tasks', DEFAULT_TASKS));
  const [groups, setGroups] = useState<StudyGroup[]>(() => readStorage('groups', SEED_GROUPS));

  const [creators, setCreators] = useState<TeacherProfile[]>(() => readStorage('creators_v2', SEED_TEACHERS));
  const [customStories, setCustomStories] = useState<StoryItem[]>(() => readStorage('stories_v2', SEED_STORIES));
  const [customPosts, setCustomPosts] = useState<SocialPost[]>(() => readStorage('posts_v2', SEED_FEED_POSTS));
  const [customReels, setCustomReels] = useState<MockReel[]>(() => readStorage('reels_v2', SEED_REELS));
  const [dmThreads, setDmThreads] = useState<DirectThread[]>(() => readStorage('dm_threads_v2', SEED_DM_THREADS));

  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const syncChannelRef = useRef<BroadcastChannel | null>(null);

  // Secret Admin 7-Tap Counter
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  const handleSecretAdminTap = useCallback(() => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 7) {
      tapCountRef.current = 0;
      setShowAdminModal(true);
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 2400);
  }, []);

  // Secret Desktop Keyboard Shortcut: Ctrl + Shift + A
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        setShowAdminModal(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Combined Stories (SEED + User + 32 Community Stories)
  const communityStories = useMemo(() => generateCommunityStories(), []);
  const allStories = useMemo(() => [...customStories, ...communityStories], [customStories, communityStories]);

  // Combined Reels (User/SEED + 210 Generated Reels)
  const communityReels = useMemo(() => generateCommunityReels(), []);
  const allReels = useMemo(() => [...customReels, ...communityReels], [customReels, communityReels]);

  // Combined Feed (Custom/SEED + Lazy Slice of 10,000+ Community Posts)
  const genSlice = useMemo(
    () => getGeneratedPostsSlice(0, loadedGenCount, feedSearch, 'all'),
    [loadedGenCount, feedSearch]
  );

  const combinedPosts = useMemo(() => {
    const q = feedSearch.trim().toLowerCase();
    const matchingCustom = customPosts.filter((p) => {
      if (deletedPostIds.includes(p.id)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.caption.toLowerCase().includes(q) ||
        p.authorName.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q)
      );
    });
    const hydratedGen = genSlice.items
      .filter((p) => !deletedPostIds.includes(p.id))
      .map((p) => (genOverrides[p.id] ? { ...p, ...genOverrides[p.id] } : p));
    return [...matchingCustom, ...hydratedGen];
  }, [customPosts, genSlice.items, feedSearch, deletedPostIds, genOverrides]);

  const totalCommunityPosts = customPosts.length + TOTAL_GENERATED_POSTS;
  const hasMorePosts = loadedGenCount < genSlice.totalMatches;

  const t = TRANSLATIONS[user.language] || TRANSLATIONS.en;
  const activeCourse = COURSE_MAP[user.courseId];
  const todayISO = getTodayISO();
  const dueRevisions = revisions.filter((r) => r.nextDue <= todayISO);

  const pushToast = useCallback((title: string, body: string, kind: ToastNotice['kind'] = 'info') => {
    const id = 'toast-' + Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, title, body, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4800);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage('theme', theme);
  }, [theme]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    applyTabSeo(activeTab);
  }, [activeTab]);

  useEffect(() => {
    void checkCloudHealth();
  }, []);

  useEffect(() => writeStorage('user_v5', user), [user]);
  useEffect(() => writeStorage('accounts_v5', savedAccounts), [savedAccounts]);

  // Global 2/3-finger swipe-up gesture + #admin & sitemap hash shortcuts
  useEffect(() => {
    const checkHash = () => {
      const h = window.location.hash.toLowerCase();
      if (h === '#admin') {
        setShowAdminModal(true);
      } else if (
        h === '#certificates' ||
        h === '#books' ||
        h === '#courses' ||
        h === '#tests' ||
        h === '#jobs' ||
        h === '#pdf' ||
        h === '#explore'
      ) {
        setActiveTab(h.slice(1) as AppTab);
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);

    let startAvgY: number | null = null;
    let fired = false;
    const onStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        let sum = 0;
        for (let i = 0; i < e.touches.length; i += 1) sum += e.touches[i].clientY;
        startAvgY = sum / e.touches.length;
        fired = false;
      } else {
        startAvgY = null;
      }
    };
    const onMove = (e: TouchEvent) => {
      if (e.touches.length >= 2 && startAvgY !== null && !fired) {
        let sum = 0;
        for (let i = 0; i < e.touches.length; i += 1) sum += e.touches[i].clientY;
        const avgY = sum / e.touches.length;
        if (startAvgY - avgY > 55) {
          fired = true;
          startAvgY = null;
          setShowAdminModal(true);
        }
      }
    };
    const onEnd = () => {
      startAvgY = null;
    };
    window.addEventListener('touchstart', onStart, { passive: true, capture: true });
    window.addEventListener('touchmove', onMove, { passive: true, capture: true });
    window.addEventListener('touchend', onEnd, { passive: true, capture: true });
    return () => {
      window.removeEventListener('hashchange', checkHash);
      window.removeEventListener('touchstart', onStart, true);
      window.removeEventListener('touchmove', onMove, true);
      window.removeEventListener('touchend', onEnd, true);
    };
  }, []);
  useEffect(() => writeStorage('saved_books', savedBookIds), [savedBookIds]);
  useEffect(() => writeStorage('saved_jobs', savedJobIds), [savedJobIds]);
  useEffect(() => writeStorage('followed_ids', followedIds), [followedIds]);
  useEffect(() => writeStorage('revisions', revisions), [revisions]);
  useEffect(() => writeStorage('reminder_interval', reminderIntervalMin), [reminderIntervalMin]);
  useEffect(() => writeStorage('stats', stats), [stats]);
  useEffect(() => writeStorage('attempts', attempts), [attempts]);
  useEffect(() => writeStorage('focus_tasks', focusTasks), [focusTasks]);
  useEffect(() => writeStorage('groups', groups), [groups]);
  useEffect(() => writeStorage('creators_v2', creators), [creators]);
  useEffect(() => writeStorage('stories_v2', customStories), [customStories]);
  useEffect(() => writeStorage('posts_v2', customPosts), [customPosts]);
  useEffect(() => writeStorage('reels_v2', customReels), [customReels]);
  useEffect(() => writeStorage('dm_threads_v2', dmThreads), [dmThreads]);

  useEffect(() => {
    const ch = createSyncChannel();
    syncChannelRef.current = ch;
    if (!ch) return;
    ch.onmessage = (ev) => {
      if (ev.data?.type === 'groups-updated' && Array.isArray(ev.data.groups)) {
        setGroups(ev.data.groups);
      }
    };
    return () => ch.close();
  }, []);

  const broadcastGroups = (next: StudyGroup[]) => {
    setGroups(next);
    syncChannelRef.current?.postMessage({ type: 'groups-updated', groups: next });
  };

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
      pushToast('TotalBook Installed!', 'Open TotalBook from your home screen.', 'success');
    }
  };

  useEffect(() => {
    if (!reminderIntervalMin || reminderIntervalMin <= 0) return;
    const ms = reminderIntervalMin * 60 * 1000;
    const timer = setInterval(() => {
      const nextDue = revisions.filter((r) => r.nextDue <= getTodayISO());
      const topicMsg =
        nextDue.length > 0
          ? `Revise "${nextDue[0].topic}" (${nextDue.length} pending)`
          : `Take a quick Mock Reel on ${COURSE_MAP[user.courseId].shortName}!`;
      playSoftChime();
      sendBrowserNotification('TotalBook Revision Reminder', topicMsg);
      pushToast('Revision Reminder', topicMsg, 'reminder');
    }, ms);
    return () => clearInterval(timer);
  }, [reminderIntervalMin, revisions, user.courseId, pushToast]);

  // Presence heartbeat — updates lastActiveAt locally & syncs to Vercel Postgres every 30s
  useEffect(() => {
    if (!user.registered || !user.id) return;
    const ping = () => {
      const now = new Date().toISOString();
      setUser((prev) => ({ ...prev, lastActiveAt: now }));
      void syncActivityEvent(user.id, 'heartbeat');
    };
    const timer = setInterval(ping, 30000);
    return () => clearInterval(timer);
  }, [user.registered, user.id]);

  const handleCompleteAuth = (profile: UserProfile, isNew: boolean, plainPassword?: string) => {
    const now = new Date().toISOString();
    const enriched: UserProfile = {
      ...profile,
      lastLoginAt: now,
      lastActiveAt: now,
      loginCount: (profile.loginCount || 0) + 1,
    };
    setUser(enriched);
    setSavedAccounts((prev) => {
      const others = prev.filter((a) => a.email.toLowerCase() !== enriched.email.toLowerCase());
      return [enriched, ...others];
    });
    setActiveTab('home');
    if (isNew) {
      void syncRegisterUser(enriched, plainPassword);
    } else {
      void syncActivityEvent(enriched.id, 'login');
    }
    pushToast(
      isNew ? 'Account Created!' : 'Welcome Back!',
      `Logged in as ${enriched.name} (@${enriched.username} • ${enriched.role === 'teacher' ? 'Teacher' : 'Student'})`,
      'success'
    );
  };

  const handleResetPassword = (userId: string, newPasswordHash: string) => {
    setSavedAccounts((prev) => prev.map((a) => (a.id === userId ? { ...a, passwordHash: newPasswordHash } : a)));
    if (user.id === userId) {
      setUser((prev) => ({ ...prev, passwordHash: newPasswordHash }));
    }
    pushToast('Password Reset', 'You can now login with your new password.', 'success');
  };

  const handleLogout = () => {
    const now = new Date().toISOString();
    if (user.id) {
      setSavedAccounts((prev) =>
        prev.map((a) => (a.id === user.id ? { ...a, lastLogoutAt: now, lastActiveAt: now } : a))
      );
      void syncActivityEvent(user.id, 'logout');
    }
    setUser({ ...DEFAULT_USER, registered: false });
    setShowAuthModal(false);
    pushToast('Logged Out', 'Logout time recorded. Sign in again anytime!', 'info');
  };

  // Update helper supporting both custom & generated 10K posts
  const updateAnyPost = (postId: string, updater: (p: SocialPost) => SocialPost) => {
    if (postId.startsWith('gen-post-')) {
      const existing = combinedPosts.find((p) => p.id === postId);
      if (!existing) return;
      const updated = updater(existing);
      setGenOverrides((prev) => ({ ...prev, [postId]: updated }));
    } else {
      setCustomPosts((prev) => prev.map((p) => (p.id === postId ? updater(p) : p)));
    }
  };

  const togglePostLike = (postId: string) => {
    updateAnyPost(postId, (p) => ({
      ...p,
      likedByMe: !p.likedByMe,
      likes: p.likes + (p.likedByMe ? -1 : 1),
    }));
  };

  const togglePostSave = (postId: string) => {
    updateAnyPost(postId, (p) => ({ ...p, savedByMe: !p.savedByMe }));
  };

  const votePoll = (postId: string, optionId: string) => {
    updateAnyPost(postId, (p) => {
      if (!p.pollOptions || p.votedOptionId === optionId) return p;
      const already = p.votedOptionId;
      return {
        ...p,
        votedOptionId: optionId,
        pollOptions: p.pollOptions.map((o) => {
          if (o.id === optionId) return { ...o, votes: o.votes + 1 };
          if (o.id === already) return { ...o, votes: Math.max(0, o.votes - 1) };
          return o;
        }),
      };
    });
  };

  const addPostComment = (postId: string, text: string, scoreBadge?: string) => {
    const newComment = {
      id: 'cm-' + Date.now(),
      authorName: user.name,
      authorRole: user.role,
      text,
      scoreBadge,
      timestamp: new Date().toISOString(),
    };
    updateAnyPost(postId, (p) => ({
      ...p,
      comments: [...p.comments, newComment],
    }));
    void syncCommentToCloud(postId, newComment, user.id);
    pushToast('Comment Posted', scoreBadge ? `Attached ${scoreBadge}` : 'Added to post!', 'success');
  };

  const toggleReelLike = (reelId: string) => {
    if (reelId.startsWith('gen-reel-')) {
      const target = communityReels.find((r) => r.id === reelId);
      if (!target) return;
      setCustomReels((prev) => [{ ...target, likedByMe: true, likes: target.likes + 1 }, ...prev]);
      return;
    }
    setCustomReels((prev) =>
      prev.map((r) => (r.id === reelId ? { ...r, likedByMe: !r.likedByMe, likes: r.likes + (r.likedByMe ? -1 : 1) } : r))
    );
  };

  const toggleReelSave = (reelId: string) => {
    setCustomReels((prev) => prev.map((r) => (r.id === reelId ? { ...r, savedByMe: !r.savedByMe } : r)));
  };

  const addReelComment = (reelId: string, text: string, scoreBadge?: string) => {
    const newComment = {
      id: 'rcm-' + Date.now(),
      authorName: user.name,
      authorRole: user.role,
      text,
      scoreBadge,
      timestamp: new Date().toISOString(),
    };
    if (reelId.startsWith('gen-reel-')) {
      const target = communityReels.find((r) => r.id === reelId);
      if (!target) return;
      setCustomReels((prev) => [{ ...target, comments: [...target.comments, newComment] }, ...prev]);
    } else {
      setCustomReels((prev) => prev.map((r) => (r.id === reelId ? { ...r, comments: [...r.comments, newComment] } : r)));
    }
    pushToast('Comment Shared', scoreBadge ? `Attached ${scoreBadge}!` : 'Visible on Reel.', 'success');
  };

  const toggleFollow = (id: string) => {
    setFollowedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleMessagePeer = (peerId: string, peerName: string) => {
    const existing = dmThreads.find((d) => d.peerId === peerId);
    if (existing) {
      setInboxTargetKey(`dm:${existing.id}`);
      setActiveTab('inbox');
      return;
    }
    const creator = creators.find((tc) => tc.id === peerId);
    const newThread: DirectThread = {
      id: 'dm-' + peerId + '-' + Date.now(),
      peerId,
      peerName: creator?.name || peerName,
      peerRole: creator ? 'teacher' : 'student',
      isDeveloper: creator?.isDeveloper,
      peerQualification: creator?.qualification || 'TotalBook Community',
      peerSubject: creator?.subject || 'Study Discussion',
      avatarColor: creator?.avatarColor || '#0f5c41',
      photoUrl: creator?.photoUrl,
      messages: [
        {
          id: 'dm-init-' + Date.now(),
          senderName: creator?.name || peerName,
          senderEmail: creator?.email || 'member@totalbook.local',
          senderRole: creator ? 'teacher' : 'student',
          isDeveloper: creator?.isDeveloper,
          text: `Hi ${user.name}! Ask doubts, share photo/video/file/GIF, or discuss mock scores here.`,
          timestamp: new Date().toISOString(),
        },
      ],
    };
    setDmThreads((prev) => [newThread, ...prev]);
    setInboxTargetKey(`dm:${newThread.id}`);
    setActiveTab('inbox');
  };

  const handleMarkThreadSeen = (threadId: string) => {
    const now = new Date().toISOString();
    setDmThreads((prev) =>
      prev.map((d) =>
        d.id !== threadId
          ? d
          : {
              ...d,
              messages: d.messages.map((m) =>
                m.senderEmail !== user.email && m.status !== 'seen'
                  ? { ...m, status: 'seen', deliveredAt: m.deliveredAt || now, seenAt: now }
                  : m
              ),
            }
      )
    );
    void syncMarkSeenToCloud(threadId, user.id);
  };

  const handleSendDm = (threadId: string, text: string, extra?: Pick<ChatMessage, 'attachment' | 'gifSticker'>) => {
    const msgId = 'dmm-' + Date.now();
    const sentAt = new Date().toISOString();
    const target = dmThreads.find((d) => d.id === threadId);
    setDmThreads((prev) =>
      prev.map((d) =>
        d.id !== threadId
          ? d
          : {
              ...d,
              messages: [
                ...d.messages,
                {
                  id: msgId,
                  senderName: user.name,
                  senderEmail: user.email,
                  senderRole: user.role,
                  text,
                  timestamp: sentAt,
                  status: 'sent',
                  ...extra,
                },
              ],
            }
      )
    );
    void syncMessageToCloud({
      id: msgId,
      threadId,
      threadType: 'dm',
      senderId: user.id,
      senderName: user.name,
      senderEmail: user.email,
      recipientId: target?.peerId,
      text,
      sentAt,
    });
    // Record Delivered (received) timestamp
    window.setTimeout(() => {
      const deliveredAt = new Date().toISOString();
      setDmThreads((prev) =>
        prev.map((d) =>
          d.id !== threadId
            ? d
            : {
                ...d,
                messages: d.messages.map((m) =>
                  m.id === msgId && m.status === 'sent'
                    ? { ...m, status: 'delivered', deliveredAt }
                    : m
                ),
              }
        )
      );
    }, 900);
    // Record Seen timestamp when peer is active/developer
    window.setTimeout(() => {
      const seenAt = new Date().toISOString();
      setDmThreads((prev) =>
        prev.map((d) =>
          d.id !== threadId
            ? d
            : {
                ...d,
                peerOnline: true,
                peerLastActive: seenAt,
                messages: d.messages.map((m) =>
                  m.id === msgId ? { ...m, status: 'seen', deliveredAt: m.deliveredAt || seenAt, seenAt } : m
                ),
              }
        )
      );
    }, 2400);
  };

  const handleSendGroupMsg = (
    groupId: string,
    text: string,
    tag?: 'note' | 'score' | 'doubt',
    extra?: Pick<ChatMessage, 'attachment' | 'gifSticker'>
  ) => {
    const msg: ChatMessage = {
      id: 'm-' + Date.now(),
      senderName: user.name,
      senderEmail: user.email,
      senderRole: user.role,
      text,
      timestamp: new Date().toISOString(),
      tag,
      reactions: {},
      ...extra,
    };
    broadcastGroups(groups.map((g) => (g.id === groupId ? { ...g, messages: [...g.messages, msg] } : g)));
  };

  // Admin Handlers
  const handleUpdateAdminSettings = (next: AdminSettings) => {
    setAdminSettings(next);
    saveAdminSettings(next);
  };
  const handleToggleBlockUser = (userId: string, label: string) => {
    setBlockedUserIds((prev) => {
      const exists = prev.includes(userId);
      const next = exists ? prev.filter((id) => id !== userId) : [...prev, userId];
      saveBlockedUserIds(next);
      pushToast(exists ? 'User Unblocked' : 'User Blocked', `${label} status updated.`, exists ? 'success' : 'info');
      return next;
    });
  };
  const handleDeletePost = (id: string) => {
    setDeletedPostIds((prev) => [...prev, id]);
    setCustomPosts((prev) => prev.filter((p) => p.id !== id));
    pushToast('Post Deleted', 'Removed by Admin.', 'info');
  };
  const handleDeleteComment = (postId: string, commentId: string) => {
    updateAnyPost(postId, (p) => ({ ...p, comments: p.comments.filter((c) => c.id !== commentId) }));
    pushToast('Comment Removed', 'Moderated by Admin.', 'info');
  };
  const handleClearDeletedPosts = () => {
    setDeletedPostIds([]);
    pushToast('Posts Restored', 'Deleted post filter cleared.', 'success');
  };
  const handleTogglePinPost = (id: string) => {
    updateAnyPost(id, (p) => ({ ...p, pinned: !p.pinned }));
    pushToast('Pin Updated', 'Feed ordering refreshed.', 'success');
  };
  const handleDeleteReel = (id: string) => {
    setCustomReels((prev) => prev.filter((r) => r.id !== id));
    pushToast('Reel Deleted', 'Removed by Admin.', 'info');
  };
  const handleCreateAdminReel = (reel: MockReel) => {
    setCustomReels((prev) => [reel, ...prev]);
    pushToast('Official Reel Live!', 'Added to Mock Reels feed.', 'success');
  };
  const handleCreateAdminStory = (story: StoryItem) => {
    setCustomStories((prev) => [story, ...prev]);
    pushToast('Admin Story Live!', 'Visible at front of Stories bar.', 'success');
  };
  const handleDeleteStory = (id: string) => {
    setCustomStories((prev) => prev.filter((s) => s.id !== id));
    pushToast('Story Deleted', 'Removed by Admin.', 'info');
  };
  const handleToggleVerifyCreator = (id: string) => {
    setCreators((prev) => prev.map((c) => (c.id === id ? { ...c, verified: !c.verified } : c)));
    pushToast('Badge Updated', 'Verification toggled.', 'success');
  };
  const handleToggleDevBadgeCreator = (id: string) => {
    setCreators((prev) => prev.map((c) => (c.id === id ? { ...c, isDeveloper: !c.isDeveloper } : c)));
    pushToast('Role Badge Updated', 'Developer badge toggled.', 'success');
  };
  const handleAddCreator = (creator: TeacherProfile) => {
    setCreators((prev) => [creator, ...prev]);
    pushToast('Educator Added', `${creator.name} is now in directory.`, 'success');
  };
  const handleCreateAdminGroup = (name: string, subject: string, description: string) => {
    const validCourseIds: CourseId[] = ['class-10', 'class-12', 'jee', 'neet', 'upsc', 'ssc', 'banking', 'coding', 'commerce', 'general'];
    const courseKey = validCourseIds.includes(subject.toLowerCase() as CourseId) ? (subject.toLowerCase() as CourseId) : 'general';
    const newGrp: StudyGroup = {
      id: 'grp-adm-' + Date.now(),
      name,
      courseId: courseKey,
      description,
      membersCount: 1,
      inviteCode: 'TB-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      messages: [
        {
          id: 'gm-' + Date.now(),
          senderName: 'TotalBook Admin',
          senderEmail: 'admin@totalbook.in',
          senderRole: 'teacher',
          isDeveloper: true,
          text: `Welcome to ${name}! Official study group created by Admin.`,
          timestamp: new Date().toISOString(),
          pinned: true,
        },
      ],
    };
    setGroups((prev) => [newGrp, ...prev]);
    pushToast('Group Created', `${name} is now active.`, 'success');
  };
  const handleDeleteAdminGroup = (groupId: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    pushToast('Group Deleted', 'Removed from study groups.', 'info');
  };
  const handleSendGroupAdminMsg = (groupId: string, text: string) => {
    const msg: ChatMessage = {
      id: 'gm-adm-' + Date.now(),
      senderName: 'TotalBook Admin',
      senderEmail: 'admin@totalbook.in',
      senderRole: 'teacher',
      isDeveloper: true,
      text,
      timestamp: new Date().toISOString(),
      pinned: true,
    };
    setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, messages: [...g.messages, msg] } : g)));
    pushToast('Admin Notice Sent', 'Delivered inside group chat.', 'success');
  };
  const handleBroadcastAnnouncement = (payload: BroadcastPayload) => {
    const annPost: SocialPost = {
      id: 'ann-' + Date.now(),
      type: payload.type,
      pinned: payload.pin,
      authorId: user.id,
      authorName: 'TotalBook Admin',
      authorRole: 'teacher',
      isDeveloper: true,
      authorQualification: `Official Admin • ${payload.priority}`,
      avatarColor: '#dc2626',
      title: payload.title,
      caption: payload.message,
      courseId: payload.courseId,
      subject: payload.priority,
      createdAt: new Date().toISOString(),
      likes: 1,
      likedByMe: true,
      comments: [],
      mediaUrl: payload.mediaUrl,
      mediaType: payload.mediaUrl ? 'image' : undefined,
      pollOptions: payload.pollOptions?.map((text, idx) => ({ id: `opt-${idx}`, text, votes: idx === 0 ? 1 : 0 })),
    };
    setCustomPosts((prev) => [annPost, ...prev]);
    if (payload.alsoStory) {
      setCustomStories((prev) => [
        {
          id: 'ann-story-' + Date.now(),
          authorId: 'dev-ankit',
          authorName: 'TotalBook Admin',
          authorRole: 'teacher',
          isDeveloper: true,
          authorQualification: payload.priority,
          avatarColor: '#dc2626',
          text: `${payload.title} — ${payload.message.slice(0, 90)}`,
          bgColor: 'linear-gradient(135deg,#dc2626,#ea580c)',
          createdAt: new Date().toISOString(),
          views: 1,
        },
        ...prev,
      ]);
    }
    pushToast('Broadcast Live!', payload.pin ? 'Pinned to top of Feed.' : 'Published to Feed.', 'success');
  };

  // Standard Handlers
  const toggleSaveBook = (bookId: string) => {
    setSavedBookIds((prev) => (prev.includes(bookId) ? prev.filter((id) => id !== bookId) : [...prev, bookId]));
  };
  const toggleSaveJob = (jobId: string) => {
    setSavedJobIds((prev) => (prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]));
  };
  const addRevision = (topic: string, subject: string, daysFromNow = 1) => {
    setRevisions((prev) => [
      {
        id: 'rev-' + Date.now() + Math.random(),
        topic,
        subject,
        courseId: user.courseId,
        nextDue: addDaysISO(daysFromNow),
        intervalDays: Math.max(1, daysFromNow || 1),
        completedCount: 0,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
    pushToast('Revision Scheduled', `"${topic}" added.`, 'success');
  };
  const markRevised = (id: string) => {
    setRevisions((prev) =>
      prev.map((item) =>
        item.id !== id
          ? item
          : {
              ...item,
              intervalDays: Math.min(30, item.intervalDays * 2),
              completedCount: item.completedCount + 1,
              nextDue: addDaysISO(Math.min(30, item.intervalDays * 2)),
            }
      )
    );
    pushToast('Great Recall!', 'Next revision scheduled.', 'success');
  };
  const logStudyMinutes = useCallback((mins: number) => {
    const today = getTodayISO();
    setStats((prev) => {
      const sameDay = prev.lastStudyDate === today;
      return {
        ...prev,
        totalFocusMinutes: prev.totalFocusMinutes + mins,
        todayFocusMinutes: sameDay ? prev.todayFocusMinutes + mins : mins,
        lastStudyDate: today,
        streakDays: sameDay ? prev.streakDays : prev.streakDays + 1,
      };
    });
  }, []);
  const handleCompleteAttempt = useCallback((attempt: TestAttempt) => {
    setAttempts((prev) => [attempt, ...prev].slice(0, 30));
    setStats((prev) => ({ ...prev, testsCompleted: prev.testsCompleted + 1 }));
  }, []);
  const handleReactGroupMsg = (groupId: string, msgId: string, emoji: string) => {
    broadcastGroups(
      groups.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              messages: g.messages.map((m) =>
                m.id !== msgId
                  ? m
                  : { ...m, reactions: { ...(m.reactions || {}), [emoji]: ((m.reactions || {})[emoji] || 0) + 1 } }
              ),
            }
      )
    );
  };
  const handleTogglePin = (groupId: string, msgId: string) => {
    broadcastGroups(
      groups.map((g) =>
        g.id !== groupId
          ? g
          : { ...g, messages: g.messages.map((m) => (m.id === msgId ? { ...m, pinned: !m.pinned } : m)) }
      )
    );
  };
  const handleCreateGroup = (name: string, courseId: CourseId, description: string) => {
    const newGrp: StudyGroup = {
      id: 'grp-' + Date.now(),
      name,
      courseId,
      description,
      inviteCode: 'TB-' + Math.random().toString(36).slice(2, 7).toUpperCase(),
      membersCount: 1,
      messages: [
        {
          id: 'welcome-' + Date.now(),
          senderName: user.name,
          senderEmail: user.email,
          text: `Welcome to "${name}"! Share photos, videos, PDFs, GIFs & mock scores here.`,
          timestamp: new Date().toISOString(),
          pinned: true,
        },
      ],
    };
    broadcastGroups([newGrp, ...groups]);
    setInboxTargetKey(`grp:${newGrp.id}`);
    pushToast('Group Created!', `Invite code: ${newGrp.inviteCode}`, 'success');
  };
  const handleShareScoreToGroup = (summaryText: string) => {
    const targetGrp = groups.find((g) => g.courseId === user.courseId) || groups[0];
    if (!targetGrp) return;
    handleSendGroupMsg(targetGrp.id, summaryText, 'score');
    setInboxTargetKey(`grp:${targetGrp.id}`);
    setActiveTab('inbox');
    pushToast('Score Shared!', `Posted to ${targetGrp.name}.`, 'success');
  };
  const handleRemindJob = (portal: JobPortalItem) => {
    addRevision(`Check ${portal.domain} (${portal.badge})`, 'Job Alert', 1);
  };
  const handleResetAll = () => {
    clearTotalBookStorage();
    setUser(DEFAULT_USER);
    setTheme('light');
    setSavedBookIds(['ncert-sci-10']);
    setSavedJobIds(['ncs', 'ssc']);
    setRevisions(DEFAULT_REVISIONS);
    setStats(DEFAULT_STATS);
    setAttempts([]);
    setFocusTasks(DEFAULT_TASKS);
    setGroups(SEED_GROUPS);
    setCreators(SEED_TEACHERS);
    setCustomStories(SEED_STORIES);
    setCustomPosts(SEED_FEED_POSTS);
    setCustomReels(SEED_REELS);
    setDmThreads(SEED_DM_THREADS);
    setSavedAccounts([]);
    setIsAdmin(false);
    pushToast('Data Reset', 'Restored default TotalBook data.', 'info');
  };

  return (
    <div className="app-shell">
      {showWelcome && (
        <WelcomeScreen
          savedAccounts={savedAccounts}
          onCompleteAuth={handleCompleteAuth}
          onResetPassword={handleResetPassword}
          onSecretAdminTrigger={() => setShowAdminModal(true)}
        />
      )}

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        t={t}
        user={user}
        isAdmin={isAdmin}
        theme={theme}
        dueRevisionsCount={dueRevisions.length}
        canInstall={Boolean(installPrompt)}
        onInstallApp={handleInstallApp}
        onOpenCreate={() => setCreateKind('note')}
        onSecretAdminTap={handleSecretAdminTap}
        onOpenAdmin={() => setShowAdminModal(true)}
        onOpenSupport={() => handleMessagePeer('dev-ankit', 'Mr. Ankit Dangi')}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        onChangeLanguage={(lang) => setUser((prev) => ({ ...prev, language: lang }))}
        onOpenSettings={() => setShowSettingsModal(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <div className="mobile-brand">
              <button
                id="btn-open-menu"
                className="btn-icon"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open menu"
              >
                <Menu size={22} />
              </button>
              <div
                className="row"
                style={{ gap: 6, cursor: 'pointer', userSelect: 'none' }}
                onClick={handleSecretAdminTap}
              >
                <span className="ig-wordmark" style={{ fontSize: '1.78rem', whiteSpace: 'nowrap' }}>
                  TotalBook
                </span>
              </div>
            </div>

            <button
              id="topbar-course-btn"
              className="course-chip-btn desktop-only"
              onClick={() => setShowSettingsModal(true)}
              title="Change target course"
            >
              <SlidersHorizontal size={13} />
              <span>{activeCourse.shortName}</span>
            </button>
            {isAdmin && (
              <button
                className="admin-badge desktop-only"
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() => setShowAdminModal(true)}
              >
                <ShieldCheck size={13} /> ADMIN
              </button>
            )}
          </div>

          <div className="topbar-right">
            <div className="row desktop-only" style={{ gap: 5 }}>
              <Globe size={15} style={{ color: 'var(--text-muted)' }} />
              <select
                id="lang-selector"
                aria-label="Select language"
                className="select-compact"
                value={user.language}
                onChange={(e) => setUser((prev) => ({ ...prev, language: e.target.value as LanguageCode }))}
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>{l.native}</option>
                ))}
              </select>
            </div>

            <button
              id="btn-theme-toggle"
              className="btn-icon desktop-only"
              onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              aria-label="Toggle focus theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            <button
              id="btn-topbar-search"
              className="btn-icon desktop-only"
              onClick={() => setActiveTab('explore')}
              aria-label="Search profiles"
              title="Search Profiles"
            >
              <Search size={19} />
            </button>

            <button
              id="btn-topbar-create"
              className="btn-icon"
              onClick={() => setCreateKind('note')}
              aria-label="Create post"
              title="Create"
            >
              <Plus size={20} />
            </button>

            <button
              id="btn-topbar-bell"
              className="btn-icon"
              onClick={() => setActiveTab('reminders')}
              aria-label="Revision alerts"
              title="Revision Alerts"
            >
              <Bell size={19} />
              {dueRevisions.length > 0 && <span className="icon-dot" />}
            </button>

            <button
              id="btn-topbar-inbox"
              className="btn-icon"
              onClick={() => setActiveTab('inbox')}
              aria-label="Open Inbox"
              title="Inbox & Support"
            >
              <MessageCircle size={19} />
            </button>

            <button
              id="btn-topbar-account"
              className="avatar desktop-only"
              style={{ border: 'none', background: user.avatarColor, overflow: 'hidden', padding: 0 }}
              onClick={() => setActiveTab('profile')}
              title={`${user.name} — Profile`}
            >
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                user.name.slice(0, 1).toUpperCase()
              )}
            </button>
          </div>
        </header>

        <main className="page-content">
          {adminSettings.maintenanceMode && (
            <div className="global-notice-banner warn" role="alert">
              <span>⚠️ {adminSettings.maintenanceBanner}</span>
              {isAdmin && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAdminModal(true)}>Manage</button>}
            </div>
          )}
          {adminSettings.showGlobalNotice && adminSettings.globalNoticeText.trim() && (
            <div className="global-notice-banner info" role="status">
              <span>📢 {adminSettings.globalNoticeText}</span>
              {isAdmin && <button type="button" className="btn btn-secondary btn-sm" onClick={() => setShowAdminModal(true)}>Edit</button>}
            </div>
          )}
          {activeTab === 'home' && (
            <FeedView
              user={user}
              isAdmin={isAdmin}
              stats={stats}
              stories={allStories}
              posts={combinedPosts}
              totalCommunityPosts={totalCommunityPosts}
              hasMorePosts={hasMorePosts}
              feedSearch={feedSearch}
              onFeedSearchChange={(q) => {
                setFeedSearch(q);
                setLoadedGenCount(14);
              }}
              onLoadMorePosts={() => setLoadedGenCount((c) => c + 15)}
              teachers={creators}
              books={BOOKS}
              latestAttempt={attempts[0] || null}
              onAddStoryClick={() => setCreateKind('story')}
              onOpenCreate={(k) => setCreateKind(k)}
              onToggleLike={togglePostLike}
              onToggleSave={togglePostSave}
              onVotePoll={votePoll}
              onAddComment={addPostComment}
              onDeletePost={handleDeletePost}
              onTogglePinPost={handleTogglePinPost}
              onOpenAdmin={() => setShowAdminModal(true)}
              onReadBook={(book) => {
                setReadingBook(book);
                setActiveTab('books');
              }}
              onOpenReels={() => setActiveTab('reels')}
              onMessageTeacher={handleMessagePeer}
              onNavigate={setActiveTab}
              onNotify={(title, body) => pushToast(title, body, 'info')}
            />
          )}

          {activeTab === 'reels' && (
            <ReelsView
              reels={allReels}
              courseId={user.courseId}
              language={user.language}
              latestAttempt={attempts[0] || null}
              onToggleLike={toggleReelLike}
              onToggleSave={toggleReelSave}
              onAddComment={addReelComment}
              onMessageTeacher={handleMessagePeer}
              onOpenFullTests={() => setActiveTab('tests')}
              onCreateReel={() => setCreateKind('test')}
            />
          )}

          {(activeTab === 'inbox' || activeTab === 'groups') && (
            <InboxView
              user={user}
              dmThreads={dmThreads}
              groups={groups}
              initialThreadKey={inboxTargetKey}
              onSendDm={handleSendDm}
              onSendGroupMsg={handleSendGroupMsg}
              onReactGroupMsg={handleReactGroupMsg}
              onTogglePin={handleTogglePin}
              onCreateGroup={handleCreateGroup}
              onMarkThreadSeen={handleMarkThreadSeen}
              onNotify={(title, body) => pushToast(title, body, 'success')}
            />
          )}

          {activeTab === 'leaderboard' && (
            <LeaderboardView
              user={user}
              stats={stats}
              followedIds={followedIds}
              onToggleFollow={toggleFollow}
              onMessageUser={handleMessagePeer}
            />
          )}

          {activeTab === 'certificates' && (
            <CertificatesView
              user={user}
              stats={stats}
              attempts={attempts}
              savedBooksCount={savedBookIds.length}
              customPostsCount={customPosts.length}
              followedCount={followedIds.length}
              onShareToFeed={(title, caption) => {
                const post: SocialPost = {
                  id: 'cert-post-' + Date.now(),
                  type: 'test',
                  authorId: user.id,
                  authorName: user.name,
                  authorRole: user.role,
                  authorQualification: user.qualification || 'TotalBook Learner',
                  avatarColor: user.avatarColor,
                  authorPhotoUrl: user.photoUrl,
                  title,
                  caption,
                  courseId: user.courseId,
                  subject: 'Achievement',
                  createdAt: new Date().toISOString(),
                  likes: 1,
                  likedByMe: true,
                  comments: [],
                };
                setCustomPosts((prev) => [post, ...prev]);
                void syncPostToCloud(post);
                pushToast('Shared to Feed!', 'Your achievement is now live in the community.', 'success');
                setActiveTab('home');
              }}
              onNotify={(title, body) => pushToast(title, body, 'success')}
            />
          )}

          {activeTab === 'games' && (
            <GamesView
              onEarnXp={(mins, gameName) => {
                logStudyMinutes(mins);
                pushToast(`${gameName} Win!`, `Earned +${mins * 8} XP toward your Leaderboard rank!`, 'success');
              }}
            />
          )}

          {activeTab === 'explore' && (
            <ExploreProfilesView
              currentUser={user}
              creators={creators}
              savedAccounts={savedAccounts}
              followedIds={followedIds}
              posts={combinedPosts}
              reels={allReels}
              onToggleFollow={toggleFollow}
              onMessagePeer={handleMessagePeer}
              onOpenReels={() => setActiveTab('reels')}
              onNotify={(title, body) => pushToast(title, body, 'success')}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={user}
              theme={theme}
              stats={stats}
              posts={customPosts}
              reels={customReels}
              creators={creators}
              followedIds={followedIds}
              followedCount={followedIds.length}
              onUpdateUser={(next) => {
                setUser(next);
                setSavedAccounts((prev) =>
                  prev.map((a) => (a.email.toLowerCase() === next.email.toLowerCase() ? next : a))
                );
              }}
              onToggleFollow={toggleFollow}
              onMessagePeer={handleMessagePeer}
              onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
              onOpenEditProfile={() => setShowAuthModal(true)}
              onOpenSettings={() => setShowSettingsModal(true)}
              onOpenSearch={() => setActiveTab('explore')}
              onOpenCertificates={() => setActiveTab('certificates')}
              onOpenCreate={(k) => setCreateKind(k)}
              onOpenReels={() => setActiveTab('reels')}
              onLogout={handleLogout}
              onNotify={(title, body) => pushToast(title, body, 'success')}
            />
          )}

          {activeTab === 'books' && (
            <BooksView
              books={BOOKS}
              savedBookIds={savedBookIds}
              activeCourse={user.courseId}
              t={t}
              readingBook={readingBook}
              onSetReadingBook={setReadingBook}
              onToggleSave={toggleSaveBook}
              onChapterCompleted={() => {
                setStats((prev) => ({ ...prev, pagesRead: prev.pagesRead + 1 }));
                pushToast('Chapter Completed!', 'Progress saved.', 'success');
              }}
              onAskGeminiAbout={(topic) => {
                setTutorTopicSeed(topic);
                setActiveTab('tutor');
              }}
              onStartSubjectTest={(subj) => {
                setTestSubjectSeed(subj);
                setActiveTab('tests');
              }}
            />
          )}

          {activeTab === 'courses' && (
            <CoursesView
              activeCourseId={user.courseId}
              onSelectCourse={(cid, label) => {
                setUser((prev) => ({ ...prev, courseId: cid }));
                pushToast('Course Selected!', `Now focused on ${label}.`, 'success');
                setActiveTab('home');
              }}
              onOpenBooksFor={(cid) => {
                setUser((prev) => ({ ...prev, courseId: cid }));
                setActiveTab('books');
              }}
              onOpenTestsFor={(cid) => {
                setUser((prev) => ({ ...prev, courseId: cid }));
                setActiveTab('tests');
              }}
            />
          )}

          {activeTab === 'tutor' && (
            <TutorView
              courseId={user.courseId}
              language={user.language}
              t={t}
              initialTopic={tutorTopicSeed}
              onNotify={(title, body) => pushToast(title, body, 'info')}
            />
          )}

          {activeTab === 'tests' && (
            <MockTestView
              courseId={user.courseId}
              language={user.language}
              t={t}
              history={attempts}
              initialSubject={testSubjectSeed}
              onCompleteAttempt={handleCompleteAttempt}
              onAddRevisionTopics={(topics) => {
                topics.forEach((tk) => addRevision(tk.topic, tk.subject, 1));
                setActiveTab('reminders');
              }}
              onShareScoreToGroup={handleShareScoreToGroup}
              onAskGeminiAbout={(topic) => {
                setTutorTopicSeed(topic);
                setActiveTab('tutor');
              }}
            />
          )}

          {activeTab === 'focus' && (
            <FocusView
              t={t}
              stats={stats}
              dailyGoalMinutes={user.dailyGoalMinutes}
              tasks={focusTasks}
              onSaveTasks={setFocusTasks}
              onLogMinutes={logStudyMinutes}
              onNotify={(title, body) => pushToast(title, body, 'success')}
            />
          )}

          {activeTab === 'reminders' && (
            <NotificationsView
              t={t}
              courseId={user.courseId}
              examDate={user.examDate}
              revisions={revisions}
              reminderIntervalMin={reminderIntervalMin}
              onChangeInterval={(m) => {
                setReminderIntervalMin(m);
                pushToast('Reminder Updated', m === 0 ? 'Off' : `Every ${m} min`, 'info');
              }}
              onAddRevision={addRevision}
              onMarkRevised={markRevised}
              onDeleteRevision={(id) => setRevisions((prev) => prev.filter((r) => r.id !== id))}
              onUpdateExamDate={(date) => setUser((prev) => ({ ...prev, examDate: date }))}
              onNotify={(title, body) => pushToast(title, body, 'reminder')}
            />
          )}

          {activeTab === 'pdf' && (
            <PdfToolsView t={t} onNotify={(title, body) => pushToast(title, body, 'success')} />
          )}

          {activeTab === 'jobs' && (
            <JobsView
              portals={JOB_PORTALS}
              savedJobIds={savedJobIds}
              t={t}
              onToggleSave={toggleSaveJob}
              onRemindToApply={handleRemindJob}
            />
          )}
        </main>
      </div>

      {createKind && (
        <CreateModal
          initialKind={createKind}
          user={user}
          onClose={() => setCreateKind(null)}
          onPublishPost={(post) => {
            setCustomPosts((prev) => [post, ...prev]);
            void syncPostToCloud(post);
            pushToast('Published!', `"${post.title}" is now live in Feed.`, 'success');
            if (activeTab !== 'home') setActiveTab('home');
          }}
          onPublishReel={(reel) => {
            setCustomReels((prev) => [reel, ...prev]);
            pushToast('Mock Reel Live!', 'Students can solve, like & comment!', 'success');
          }}
          onPublishStory={(story) => {
            setCustomStories((prev) => [story, ...prev]);
            setUser((prev) => ({ ...prev, statusText: story.text }));
            pushToast('Story Posted!', 'Visible in Stories.', 'success');
          }}
        />
      )}

      {showAdminModal && (
        <AdminPanel
          isAdmin={isAdmin}
          onAdminChange={setIsAdmin}
          posts={combinedPosts}
          deletedPostsCount={deletedPostIds.length}
          totalCommunityPosts={totalCommunityPosts}
          totalCommunityUsers={TOTAL_COMMUNITY_USERS}
          reels={allReels}
          stories={allStories}
          groups={groups}
          dmThreads={dmThreads}
          creators={creators}
          registeredAccounts={savedAccounts}
          blockedUserIds={blockedUserIds}
          adminSettings={adminSettings}
          onUpdateSettings={handleUpdateAdminSettings}
          onToggleBlockUser={handleToggleBlockUser}
          onDeletePost={handleDeletePost}
          onDeleteComment={handleDeleteComment}
          onTogglePinPost={handleTogglePinPost}
          onDeleteReel={handleDeleteReel}
          onCreateReel={handleCreateAdminReel}
          onCreateStory={handleCreateAdminStory}
          onDeleteStory={handleDeleteStory}
          onToggleVerifyCreator={handleToggleVerifyCreator}
          onToggleDevBadgeCreator={handleToggleDevBadgeCreator}
          onAddCreator={handleAddCreator}
          onCreateGroup={handleCreateAdminGroup}
          onDeleteGroup={handleDeleteAdminGroup}
          onSendGroupAdminMsg={handleSendGroupAdminMsg}
          onBroadcastAnnouncement={handleBroadcastAnnouncement}
          onClearDeletedPosts={handleClearDeletedPosts}
          onOpenSupportDm={() => handleMessagePeer('dev-ankit', 'Mr. Ankit Dangi')}
          onOpenUserDm={(peerId, peerName) => handleMessagePeer(peerId, peerName)}
          onClose={() => setShowAdminModal(false)}
          onNotify={(title, body) => pushToast(title, body, 'success')}
        />
      )}

      {showAuthModal && (
        <AuthModal
          currentUser={user}
          onClose={() => setShowAuthModal(false)}
          onSecretAdminTrigger={() => setShowAdminModal(true)}
          onSaveAccount={(profile) => {
            setUser(profile);
            setSavedAccounts((prev) => {
              const others = prev.filter((a) => a.email.toLowerCase() !== profile.email.toLowerCase());
              return [profile, ...others];
            });
            pushToast(
              'Profile Updated!',
              `Saved details for ${profile.name} (@${profile.username}).`,
              'success'
            );
          }}
        />
      )}

      {showSettingsModal && (
        <SettingsModal
          user={user}
          theme={theme}
          onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
          onUpdateUser={(next) => {
            setUser(next);
            pushToast('Saved!', `Course set to ${COURSE_MAP[next.courseId].shortName}.`, 'success');
          }}
          onResetAllData={handleResetAll}
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast">
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: '0.89rem', display: 'block' }}>{toast.title}</strong>
              <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{toast.body}</span>
            </div>
            <button
              className="btn-icon"
              style={{ width: 26, height: 26 }}
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== toast.id))}
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
