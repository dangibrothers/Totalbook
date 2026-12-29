export type AppTab =
  | 'home'
  | 'reels'
  | 'inbox'
  | 'profile'
  | 'leaderboard'
  | 'games'
  | 'books'
  | 'courses'
  | 'tutor'
  | 'tests'
  | 'focus'
  | 'reminders'
  | 'pdf'
  | 'jobs'
  | 'groups'
  | 'certificates'
  | 'explore';

export type AccountRole = 'student' | 'teacher';

export type LanguageCode = 'en' | 'hi' | 'hg' | 'bn' | 'mr' | 'ta' | 'te' | 'gu';

export type CourseId =
  | 'class-10'
  | 'class-12'
  | 'jee'
  | 'neet'
  | 'upsc'
  | 'ssc'
  | 'banking'
  | 'coding'
  | 'commerce'
  | 'general';

export interface CourseInfo {
  id: CourseId;
  name: string;
  shortName: string;
  description: string;
  subjects: string[];
  accentColor: string;
  examHint: string;
}

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email: string;
  mobile: string;
  address: string;
  state: string;
  pincode?: string;
  institute?: string;
  subjectsTaught?: string;
  experienceYears?: string;
  role: AccountRole;
  registered: boolean;
  provider: 'google-local' | 'email-local';
  avatarColor: string;
  photoUrl?: string;
  bio: string;
  qualification: string;
  statusText: string;
  courseId: CourseId;
  language: LanguageCode;
  dailyGoalMinutes: number;
  dailyPageGoal: number;
  examDate: string;
  passwordHash?: string;
  lastLoginAt?: string;
  lastLogoutAt?: string;
  lastActiveAt?: string;
  loginCount?: number;
  createdAt: string;
}

export interface TeacherProfile {
  id: string;
  name: string;
  handle: string;
  email: string;
  subject: string;
  qualification: string;
  bio: string;
  avatarColor: string;
  photoUrl?: string;
  isDeveloper?: boolean;
  verified: boolean;
  followers: number;
  courses: CourseId[];
}

export interface StoryItem {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: AccountRole;
  isDeveloper?: boolean;
  authorQualification: string;
  avatarColor: string;
  photoUrl?: string;
  text: string;
  imageUrl?: string;
  videoUrl?: string;
  bgColor: string;
  createdAt: string;
  views: number;
}

export interface PostComment {
  id: string;
  authorName: string;
  authorRole: AccountRole;
  isDeveloper?: boolean;
  text: string;
  timestamp: string;
  scoreBadge?: string;
  gifLabel?: string;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface SocialPost {
  id: string;
  type: 'book' | 'note' | 'poll' | 'test' | 'photo';
  authorId: string;
  authorName: string;
  authorRole: AccountRole;
  isDeveloper?: boolean;
  authorQualification: string;
  avatarColor: string;
  authorPhotoUrl?: string;
  title: string;
  caption: string;
  courseId: CourseId;
  subject: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  pinned?: boolean;
  comments: PostComment[];
  // Media photo / video post
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'gif';
  // Book specific
  bookId?: string;
  bookSource?: string;
  bookOfficialUrl?: string;
  coverColor?: string;
  // Note upload specific
  attachmentName?: string;
  attachmentType?: 'image' | 'pdf' | 'video' | 'file' | 'text';
  attachmentUrl?: string;
  // Poll specific
  pollOptions?: PollOption[];
  votedOptionId?: string;
  // Test highlight specific
  reelId?: string;
}

export interface MockReel {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: AccountRole;
  isDeveloper?: boolean;
  authorQualification: string;
  avatarColor: string;
  authorPhotoUrl?: string;
  courseId: CourseId;
  subject: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
  bgGradient: string;
  likes: number;
  likedByMe?: boolean;
  savedByMe?: boolean;
  comments: PostComment[];
  createdAt: string;
}

export interface BookChapter {
  title: string;
  readMinutes: number;
  paragraphs: string[];
  keyTakeaways: string[];
}

export interface BookItem {
  id: string;
  title: string;
  author: string;
  courses: CourseId[];
  subject: string;
  language: string;
  sourceName: string;
  officialUrl: string;
  spineColor: string;
  pages: number;
  level: string;
  summary: string;
  chapters: BookChapter[];
}

export interface MockQuestion {
  id: string;
  courses: CourseId[];
  subject: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
}

export interface TestAttempt {
  id: string;
  date: string;
  courseId: CourseId;
  subject: string;
  totalQuestions: number;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  maxScore: number;
  durationSec: number;
  weakTopics: string[];
}

export interface RevisionItem {
  id: string;
  topic: string;
  subject: string;
  courseId: CourseId;
  nextDue: string;
  intervalDays: number;
  completedCount: number;
  createdAt: string;
}

export interface FocusTask {
  id: string;
  text: string;
  done: boolean;
}

export interface StudyStats {
  totalFocusMinutes: number;
  todayFocusMinutes: number;
  lastStudyDate: string;
  streakDays: number;
  pagesRead: number;
  testsCompleted: number;
}

export interface JobPortalItem {
  id: string;
  title: string;
  organization: string;
  category: 'central' | 'state' | 'railways' | 'banking' | 'defence' | 'teaching' | 'private';
  qualification: '10th' | '12th' | 'Graduate' | 'B.Tech' | 'Any';
  domain: string;
  officialUrl: string;
  badge: string;
  summary: string;
  courses: CourseId[];
  frequency: string;
}

export interface ChatAttachment {
  name: string;
  mimeType: string;
  sizeBytes?: number;
  dataUrl: string;
  kind: 'image' | 'video' | 'gif' | 'file';
}

export interface ChatMessage {
  id: string;
  senderName: string;
  senderEmail: string;
  senderRole?: AccountRole;
  isDeveloper?: boolean;
  text: string;
  timestamp: string;
  status?: 'sent' | 'delivered' | 'seen';
  deliveredAt?: string;
  seenAt?: string;
  pinned?: boolean;
  reactions?: Record<string, number>;
  tag?: 'note' | 'score' | 'doubt';
  attachment?: ChatAttachment;
  gifSticker?: { label: string; emoji: string; bg: string };
}

export interface StudyGroup {
  id: string;
  name: string;
  courseId: CourseId;
  description: string;
  inviteCode: string;
  membersCount: number;
  messages: ChatMessage[];
}

export interface DirectThread {
  id: string;
  peerId: string;
  peerName: string;
  peerRole: AccountRole;
  isDeveloper?: boolean;
  peerQualification: string;
  peerSubject: string;
  avatarColor: string;
  photoUrl?: string;
  peerOnline?: boolean;
  peerLastActive?: string;
  messages: ChatMessage[];
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  suggestedPrompt?: string;
}

export interface ToastNotice {
  id: string;
  title: string;
  body: string;
  kind?: 'info' | 'reminder' | 'success';
}
