import type { AppTab } from '../types';

const TAB_SEO: Record<AppTab, { title: string; description: string }> = {
  home: {
    title: 'TotalBook — Free Books, Mock Tests, Study Feed & Community',
    description: 'Explore 10,000+ study posts, free NCERT books, notes, polls, and connect with verified Indian educators.',
  },
  reels: {
    title: 'Mock Test Reels (210+) — TotalBook',
    description: 'Swipe vertical interactive quiz reels for JEE, NEET, UPSC, SSC, Banking, Class 10 & 12.',
  },
  inbox: {
    title: 'Study Groups & Teacher Inbox — TotalBook',
    description: 'Chat privately with teachers & support or collaborate in subject study groups with file sharing.',
  },
  profile: {
    title: 'Student & Teacher Profile — TotalBook',
    description: 'Manage your TotalBook profile, posts, saved reels, course target, and achievements.',
  },
  leaderboard: {
    title: 'Community Leaderboard — TotalBook',
    description: 'Top 600 students and educators ranked by study XP, streaks, and completed mock tests.',
  },
  games: {
    title: 'Mind Games Hub (5 Brain Games) — TotalBook',
    description: 'Play Kaata-Zero, Mini Ludo, Memory Match, Math Speed Blitz, and 2048 Slide to earn study XP.',
  },
  books: {
    title: '70,000+ Free Books Library — TotalBook',
    description: 'Read NCERT, ePathshala, DIKSHA, Open Library & Gutendex books completely free with offline reader.',
  },
  courses: {
    title: '128+ Free Courses & Exam Tracks — TotalBook',
    description: 'Pick your school, college, coding, or competitive exam course track with tailored mock tests.',
  },
  tutor: {
    title: 'Free AI Study Tutor (No API Key) — TotalBook',
    description: 'Generate study notes, flashcards, and smart Gemini browser-mode prompts with zero API cost.',
  },
  tests: {
    title: 'Adaptive Mock Tests — TotalBook',
    description: 'Timed exam mock tests with negative marking, bilingual solutions, and weak-topic analysis.',
  },
  focus: {
    title: 'Focus Mode & Pomodoro Timer — TotalBook',
    description: 'Deep study sessions with ambient sounds, fullscreen mode, tasks, and streak tracking.',
  },
  reminders: {
    title: 'Revision Alerts & Targets — TotalBook',
    description: 'Spaced repetition reminders and exam countdown alerts so you never miss revision.',
  },
  pdf: {
    title: 'Free PDF Converter & Tools — TotalBook',
    description: 'Convert images or notes to PDF, merge, and split PDFs right in your browser for free.',
  },
  jobs: {
    title: 'Official Govt & Private Job Portals — TotalBook',
    description: 'Browse verified government recruitment portals including SSC, UPSC, RRB, IBPS, SBI, DRDO, and ISRO.',
  },
  groups: {
    title: 'Study Groups — TotalBook',
    description: 'Collaborate in exam-focused study groups and share notes.',
  },
  certificates: {
    title: 'Course Certificates & Achievements — TotalBook',
    description: 'Download verified TotalBook course completion certificates (PNG/PDF) and unlock XP achievement badges.',
  },
  explore: {
    title: 'Search & Explore Profiles — TotalBook',
    description: 'Search 600+ students, verified teachers, and educators on TotalBook. Follow profiles and send direct messages.',
  },
};

export function applyTabSeo(tab: AppTab): void {
  const entry = TAB_SEO[tab] || TAB_SEO.home;
  document.title = entry.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', entry.description);
  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute('content', entry.title);
}
