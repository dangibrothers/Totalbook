import { useEffect, useMemo, useRef, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Award,
  BadgeCheck,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileDown,
  Flame,
  Gamepad2,
  Lock,
  Search,
  Share2,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Users,
} from 'lucide-react';
import type { CourseId, StudyStats, TestAttempt, UserProfile } from '../types';
import { COURSE_MAP, COURSES } from '../data/courses';
import {
  syncCertificateToCloud,
  verifyCertificateOnCloud,
  type IssuedCertificateRecord,
} from '../utils/cloudApi';
import { readStorage, writeStorage } from '../utils/storage';

interface CertificatesViewProps {
  user: UserProfile;
  stats: StudyStats;
  attempts: TestAttempt[];
  savedBooksCount: number;
  customPostsCount: number;
  followedCount: number;
  onShareToFeed: (title: string, caption: string) => void;
  onNotify: (title: string, body: string) => void;
}

interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  xp: number;
  icon: React.ReactNode;
  current: number;
  target: number;
}

const CERTS_STORAGE_KEY = 'issued_certs_v1';

function computeGrade(stats: StudyStats, bestPct: number): string {
  if (bestPct >= 85 || (stats.testsCompleted >= 5 && stats.pagesRead >= 40)) return 'Distinction (A+)';
  if (bestPct >= 70 || (stats.testsCompleted >= 2 && stats.pagesRead >= 20)) return 'First Class (A)';
  if (stats.testsCompleted >= 1 || stats.pagesRead >= 5 || stats.totalFocusMinutes >= 25) return 'Merit (B+)';
  return 'Completion';
}

function makeCertId(userId: string, courseId: string): string {
  const seed = `${userId}:${courseId}`;
  let hash = 5381;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 33) ^ seed.charCodeAt(i);
  }
  const code = (hash >>> 0).toString(36).toUpperCase().padStart(6, '0').slice(0, 6);
  return `TB-2026-${code}`;
}

function drawCertificateCanvas(
  canvas: HTMLCanvasElement,
  params: {
    studentName: string;
    courseName: string;
    institute: string;
    state: string;
    certId: string;
    grade: string;
    issuedDate: string;
    testsCompleted: number;
    pagesRead: number;
    focusMinutes: number;
  }
) {
  const W = 1600;
  const H = 1130;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Ivory background gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fffdf7');
  bg.addColorStop(0.5, '#fcf6e8');
  bg.addColorStop(1, '#f7eed9');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle top emerald ribbon
  const topBand = ctx.createLinearGradient(0, 0, W, 0);
  topBand.addColorStop(0, '#0f3f2d');
  topBand.addColorStop(0.5, '#14533c');
  topBand.addColorStop(1, '#0f3f2d');
  ctx.fillStyle = topBand;
  ctx.fillRect(0, 0, W, 24);
  ctx.fillRect(0, H - 24, W, 24);

  // Double border (emerald outer, gold inner)
  ctx.strokeStyle = '#14533c';
  ctx.lineWidth = 8;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.strokeStyle = '#c6922b';
  ctx.lineWidth = 3;
  ctx.strokeRect(66, 66, W - 132, H - 132);

  // Corner gold diamonds
  const corners = [
    [66, 66],
    [W - 66, 66],
    [66, H - 66],
    [W - 66, H - 66],
  ];
  ctx.fillStyle = '#c6922b';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16);
    ctx.lineTo(cx + 16, cy);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx - 16, cy);
    ctx.closePath();
    ctx.fill();
  }

  // Watermark monogram
  ctx.save();
  ctx.translate(W / 2, H / 2 + 20);
  ctx.font = '700 220px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(20, 83, 60, 0.04)';
  ctx.fillText('TB', 0, 0);
  ctx.restore();

  // Brand header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#14533c';
  ctx.font = '700 34px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('TOTALBOOK LEARNING PLATFORM', W / 2, 165);

  ctx.fillStyle = '#9a6b15';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('INDIA’S FREE OPEN EDUCATION & MOCK TEST NETWORK', W / 2, 200);

  // Divider line
  ctx.strokeStyle = '#c6922b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 210, 224);
  ctx.lineTo(W / 2 + 210, 224);
  ctx.stroke();

  // Title
  ctx.fillStyle = '#111827';
  ctx.font = '700 68px Georgia, serif';
  ctx.fillText('Certificate of Completion', W / 2, 315);

  ctx.fillStyle = '#4b5563';
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText('This proudly certifies that', W / 2, 385);

  // Student Name
  ctx.fillStyle = '#0f3f2d';
  ctx.font = '700 64px Georgia, serif';
  const safeName = params.studentName.trim() || 'TotalBook Learner';
  ctx.fillText(safeName.slice(0, 32), W / 2, 470);

  // Underline beneath name
  const nameW = Math.min(820, Math.max(360, ctx.measureText(safeName.slice(0, 32)).width + 60));
  ctx.strokeStyle = '#c6922b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - nameW / 2, 495);
  ctx.lineTo(W / 2 + nameW / 2, 495);
  ctx.stroke();

  // Subtitle
  const subOrg = [params.institute, params.state].filter(Boolean).join(' • ') || 'TotalBook Verified Student';
  ctx.fillStyle = '#6b7280';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(subOrg, W / 2, 535);

  ctx.fillStyle = '#374151';
  ctx.font = '400 25px Georgia, serif';
  ctx.fillText('has successfully completed the study track & practice requirements for', W / 2, 595);

  // Course Pill
  ctx.font = '700 38px "Plus Jakarta Sans", system-ui, sans-serif';
  const courseText = params.courseName.slice(0, 40);
  const pillW = Math.min(980, Math.max(460, ctx.measureText(courseText).width + 90));
  ctx.fillStyle = 'rgba(20, 83, 60, 0.1)';
  ctx.beginPath();
  ctx.roundRect(W / 2 - pillW / 2, 626, pillW, 74, 37);
  ctx.fill();
  ctx.strokeStyle = '#14533c';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#14533c';
  ctx.fillText(courseText, W / 2, 676);

  // Stats strip
  ctx.fillStyle = '#374151';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    `Grade: ${params.grade}   •   Mock Tests: ${params.testsCompleted}   •   Pages Read: ${params.pagesRead}   •   Focus: ${params.focusMinutes} mins`,
    W / 2,
    755
  );

  // Embossed Gold Seal (center bottom)
  const sx = W / 2;
  const sy = 900;
  ctx.save();
  ctx.fillStyle = '#c6922b';
  ctx.beginPath();
  ctx.arc(sx, sy, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#14533c';
  ctx.beginPath();
  ctx.arc(sx, sy, 60, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('VERIFIED', sx, sy - 10);
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('TB 2026', sx, sy + 18);
  ctx.restore();

  // Left signature — Date & ID
  ctx.textAlign = 'left';
  ctx.fillStyle = '#111827';
  ctx.font = '700 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(params.issuedDate, 170, 910);
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(170, 926);
  ctx.lineTo(470, 926);
  ctx.stroke();
  ctx.fillStyle = '#6b7280';
  ctx.font = '600 17px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('DATE OF ISSUE', 170, 956);
  ctx.fillStyle = '#14533c';
  ctx.font = '700 18px monospace';
  ctx.fillText(`ID: ${params.certId}`, 170, 990);

  // Right signature — Mr. Ankit Dangi
  ctx.textAlign = 'right';
  ctx.fillStyle = '#0f3f2d';
  ctx.font = 'italic 700 38px Georgia, serif';
  ctx.fillText('Ankit Dangi', W - 170, 906);
  ctx.strokeStyle = '#6b7280';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W - 470, 926);
  ctx.lineTo(W - 170, 926);
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('MR. ANKIT DANGI', W - 170, 956);
  ctx.fillStyle = '#6b7280';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Founder & Developer, TotalBook', W - 170, 984);

  // Footer verification note
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9ca3af';
  ctx.font = '500 15px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Verify at dangibrothers.github.io/Totalbook/#certificates', W / 2, H - 72);
}

export function CertificatesView({
  user,
  stats,
  attempts,
  savedBooksCount,
  customPostsCount,
  followedCount,
  onShareToFeed,
  onNotify,
}: CertificatesViewProps) {
  const [subTab, setSubTab] = useState<'certificate' | 'achievements'>('certificate');
  const [courseId, setCourseId] = useState<CourseId>(user.courseId);
  const [displayName, setDisplayName] = useState(user.name || 'TotalBook Learner');
  const [issuedCerts, setIssuedCerts] = useState<IssuedCertificateRecord[]>(() => readStorage(CERTS_STORAGE_KEY, []));
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyResult, setVerifyResult] = useState<{ found: boolean; record?: IssuedCertificateRecord; msg: string } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const selectedCourse = COURSE_MAP[courseId] || COURSE_MAP.general;
  const bestPct = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.max(...attempts.map((a) => (a.maxScore > 0 ? Math.round((a.score / a.maxScore) * 100) : 0)));
  }, [attempts]);

  const grade = useMemo(() => computeGrade(stats, bestPct), [stats, bestPct]);
  const certId = useMemo(() => makeCertId(user.id || user.username, courseId), [user.id, user.username, courseId]);
  const issuedDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      }),
    []
  );

  // Redraw certificate whenever details change
  useEffect(() => {
    if (subTab !== 'certificate' || !canvasRef.current) return;
    drawCertificateCanvas(canvasRef.current, {
      studentName: displayName,
      courseName: selectedCourse.name,
      institute: user.institute || user.qualification || 'TotalBook Academy',
      state: user.state || 'India',
      certId,
      grade,
      issuedDate,
      testsCompleted: stats.testsCompleted,
      pagesRead: stats.pagesRead,
      focusMinutes: stats.totalFocusMinutes,
    });
  }, [subTab, displayName, selectedCourse.name, user.institute, user.qualification, user.state, certId, grade, issuedDate, stats.testsCompleted, stats.pagesRead, stats.totalFocusMinutes]);

  const handleSaveAndIssue = async (): Promise<IssuedCertificateRecord> => {
    const record: IssuedCertificateRecord = {
      certId,
      userId: user.id,
      studentName: displayName.trim() || user.name,
      courseId,
      courseName: selectedCourse.name,
      grade,
      testsCompleted: stats.testsCompleted,
      pagesRead: stats.pagesRead,
      focusMinutes: stats.totalFocusMinutes,
      issuedAt: new Date().toISOString(),
    };
    const synced = await syncCertificateToCloud(record);
    record.syncedToCloud = synced;
    const next = [record, ...issuedCerts.filter((c) => c.certId !== certId)].slice(0, 30);
    setIssuedCerts(next);
    writeStorage(CERTS_STORAGE_KEY, next);
    onNotify(
      'Certificate Issued!',
      synced ? `ID ${certId} saved to Vercel Cloud DB & locally.` : `ID ${certId} saved locally.`
    );
    return record;
  };

  const handleDownloadPng = async () => {
    if (!canvasRef.current) return;
    await handleSaveAndIssue();
    const url = canvasRef.current.toDataURL('image/png', 1.0);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TotalBook-Certificate-${courseId}.png`;
    a.click();
  };

  const handleDownloadPdf = async () => {
    if (!canvasRef.current) return;
    await handleSaveAndIssue();
    const imgData = canvasRef.current.toDataURL('image/jpeg', 0.94);
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    doc.addImage(imgData, 'JPEG', 0, 0, 297, 210);
    doc.save(`TotalBook-Certificate-${courseId}.pdf`);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = verifyInput.trim().toUpperCase();
    if (!q) return;
    const local = issuedCerts.find((c) => c.certId.toUpperCase() === q);
    if (local) {
      setVerifyResult({ found: true, record: local, msg: 'Verified in TotalBook Registry (Local).' });
      return;
    }
    const cloud = await verifyCertificateOnCloud(q);
    if (cloud) {
      setVerifyResult({ found: true, record: cloud, msg: 'Verified in Vercel Cloud Postgres DB.' });
      return;
    }
    setVerifyResult({ found: false, msg: `No issued certificate found for ID "${q}".` });
  };

  // ---------------- Achievements System ----------------
  const achievements: AchievementDef[] = useMemo(
    () => [
      { id: 'first-login', title: 'Verified Learner', desc: 'Created your TotalBook account', rarity: 'Common', xp: 50, icon: <BadgeCheck size={20} />, current: user.registered ? 1 : 0, target: 1 },
      { id: 'book-starter', title: 'First Chapter', desc: 'Save 1 free book to your shelf', rarity: 'Common', xp: 80, icon: <BookOpen size={20} />, current: savedBooksCount, target: 1 },
      { id: 'bookworm', title: 'Bookworm Scholar', desc: 'Read 25+ pages across library', rarity: 'Rare', xp: 180, icon: <BookOpen size={20} />, current: stats.pagesRead, target: 25 },
      { id: 'quiz-starter', title: 'Mock Test Rookie', desc: 'Complete your first mock test', rarity: 'Common', xp: 100, icon: <ClipboardCheck size={20} />, current: stats.testsCompleted, target: 1 },
      { id: 'quiz-pro', title: 'Ranker in Making', desc: 'Complete 5 mock tests', rarity: 'Epic', xp: 300, icon: <Trophy size={20} />, current: stats.testsCompleted, target: 5 },
      { id: 'high-scorer', title: 'Top Scorer 80%+', desc: 'Score 80%+ in any mock test', rarity: 'Epic', xp: 250, icon: <Star size={20} />, current: bestPct, target: 80 },
      { id: 'focus-25', title: 'Pomodoro Starter', desc: 'Focus for 25+ study minutes', rarity: 'Common', xp: 90, icon: <Timer size={20} />, current: stats.totalFocusMinutes, target: 25 },
      { id: 'focus-120', title: 'Deep Focus Monk', desc: 'Log 120+ total focus minutes', rarity: 'Rare', xp: 220, icon: <Timer size={20} />, current: stats.totalFocusMinutes, target: 120 },
      { id: 'streak-3', title: '3-Day Fire Streak', desc: 'Study 3 days in a row', rarity: 'Rare', xp: 160, icon: <Flame size={20} />, current: stats.streakDays, target: 3 },
      { id: 'streak-7', title: 'Unstoppable Week', desc: 'Keep a 7-day study streak', rarity: 'Legendary', xp: 450, icon: <Flame size={20} />, current: stats.streakDays, target: 7 },
      { id: 'social-star', title: 'Community Builder', desc: 'Follow 3+ teachers or peers', rarity: 'Common', xp: 100, icon: <Users size={20} />, current: followedCount, target: 3 },
      { id: 'cert-grad', title: 'Certified Graduate', desc: 'Issue your 1st course certificate', rarity: 'Legendary', xp: 500, icon: <Award size={20} />, current: issuedCerts.length, target: 1 },
      { id: 'creator', title: 'Knowledge Sharer', desc: 'Publish a note, reel or post', rarity: 'Rare', xp: 150, icon: <Sparkles size={20} />, current: customPostsCount, target: 1 },
      { id: 'gamer', title: 'Sharp Mind Player', desc: 'Stay active across study & games', rarity: 'Rare', xp: 120, icon: <Gamepad2 size={20} />, current: stats.totalFocusMinutes > 0 || stats.testsCompleted > 0 ? 1 : 0, target: 1 },
    ],
    [user.registered, savedBooksCount, stats.pagesRead, stats.testsCompleted, stats.totalFocusMinutes, stats.streakDays, bestPct, followedCount, issuedCerts.length, customPostsCount]
  );

  const unlockedAchievements = achievements.filter((a) => a.current >= a.target);
  const totalXp = unlockedAchievements.reduce((sum, a) => sum + a.xp, 0) + stats.pagesRead * 5 + stats.testsCompleted * 40;
  const level = totalXp >= 1800 ? 5 : totalXp >= 1100 ? 4 : totalXp >= 600 ? 3 : totalXp >= 250 ? 2 : 1;
  const levelTitles = ['Rookie', 'Scholar', 'Ranker', 'Master', 'TotalBook Legend'];
  const nextThresholds = [250, 600, 1100, 1800, 3000];
  const levelPct = Math.min(100, Math.round((totalXp / nextThresholds[level - 1]) * 100));

  const rarityColor = (r: AchievementDef['rarity']) =>
    r === 'Legendary' ? '#d97706' : r === 'Epic' ? '#7c3aed' : r === 'Rare' ? '#0284c7' : '#16a34a';

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Certificates &amp; Achievements</h1>
          <p className="page-subtitle">
            Download your verified TotalBook course certificate (PNG/PDF) and unlock XP badges as you learn.
          </p>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'certificate' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSubTab('certificate')}
          >
            <Award size={15} /> Course Certificate
          </button>
          <button
            type="button"
            className={`btn btn-sm ${subTab === 'achievements' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSubTab('achievements')}
          >
            <Trophy size={15} /> Achievements ({unlockedAchievements.length}/{achievements.length})
          </button>
        </div>
      </div>

      {/* Level & XP Strip */}
      <div className="card" style={{ background: 'linear-gradient(120deg, #0f3f2d 0%, #14533c 60%, #1e6b4e 100%)', color: '#fffdf7', border: 'none' }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="row" style={{ gap: 12 }}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(254,243,199,0.4)' }}>
              <Trophy size={26} style={{ color: '#fde68a' }} />
            </div>
            <div>
              <div style={{ fontSize: '0.76rem', color: '#d1fae5', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                Level {level} • {levelTitles[level - 1]}
              </div>
              <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>{totalXp.toLocaleString()} XP Earned</div>
            </div>
          </div>
          <div className="row" style={{ gap: 14, flexWrap: 'wrap', fontSize: '0.84rem' }}>
            <span><strong>{unlockedAchievements.length}</strong> Badges</span>
            <span><strong>{issuedCerts.length}</strong> Certificates</span>
            <span><strong>{grade}</strong> Current Grade</span>
          </div>
        </div>
        <div style={{ marginTop: 12, height: 9, borderRadius: 99, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${levelPct}%`, background: 'linear-gradient(90deg, #fde68a, #f59e0b)', borderRadius: 99, transition: 'width 0.35s ease' }} />
        </div>
        <div style={{ fontSize: '0.74rem', color: '#d1fae5', marginTop: 5 }}>
          {levelPct}% toward next tier ({nextThresholds[level - 1]} XP)
        </div>
      </div>

      {/* ==================== TAB 1: CERTIFICATE ==================== */}
      {subTab === 'certificate' && (
        <div className="stack-lg">
          <div className="card stack-md">
            <div className="grid-2">
              <div>
                <label className="field-label" htmlFor="cert-name-input">Full Name on Certificate</label>
                <input
                  id="cert-name-input"
                  className="input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>
              <div>
                <label className="field-label" htmlFor="cert-course-select">Select Course Track</label>
                <select
                  id="cert-course-select"
                  className="select"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value as CourseId)}
                >
                  {COURSES.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ width: '100%', overflow: 'hidden', borderRadius: 14, border: '1px solid var(--border-light)', boxShadow: '0 14px 36px rgba(15,23,42,0.12)', background: '#fffdf7' }}>
              <canvas
                ref={canvasRef}
                style={{ width: '100%', height: 'auto', display: 'block' }}
                aria-label="TotalBook course completion certificate preview"
              />
            </div>

            <div className="row" style={{ gap: 10, flexWrap: 'wrap' }}>
              <button id="btn-download-cert-png" type="button" className="btn btn-primary" onClick={handleDownloadPng}>
                <Download size={16} /> Download Certificate (PNG)
              </button>
              <button id="btn-download-cert-pdf" type="button" className="btn btn-secondary" onClick={handleDownloadPdf}>
                <FileDown size={16} /> Download PDF (A4)
              </button>
              <button
                type="button"
                className="btn btn-soft"
                onClick={async () => {
                  await handleSaveAndIssue();
                  onShareToFeed(
                    `Earned ${selectedCourse.shortName} Certificate!`,
                    `I just earned my verified TotalBook Course Certificate (${certId}) in ${selectedCourse.name} with grade ${grade}! Join me on TotalBook for free books & mock tests.`
                  );
                }}
              >
                <Share2 size={16} /> Share to Feed
              </button>
            </div>
          </div>

          {/* Verify Certificate ID */}
          <form className="card stack-sm" onSubmit={handleVerify}>
            <div className="row" style={{ gap: 7 }}>
              <Search size={17} style={{ color: 'var(--brand-text)' }} />
              <h3>Verify Certificate ID</h3>
            </div>
            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <input
                className="input"
                style={{ flex: 1, minWidth: 200 }}
                placeholder="Enter ID e.g. TB-2026-XXXXXX"
                value={verifyInput}
                onChange={(e) => setVerifyInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary btn-sm">Verify ID</button>
            </div>
            {verifyResult && (
              <div
                className="surface-subtle"
                style={{
                  border: `1px solid ${verifyResult.found ? '#16a34a' : '#dc2626'}`,
                  color: verifyResult.found ? '#15803d' : '#dc2626',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                {verifyResult.found ? <CheckCircle2 size={14} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} /> : null}
                {verifyResult.msg}
                {verifyResult.record && (
                  <div style={{ color: 'var(--text-secondary)', fontWeight: 500, marginTop: 4 }}>
                    Awarded to <strong>{verifyResult.record.studentName}</strong> for <strong>{verifyResult.record.courseName}</strong> ({verifyResult.record.grade})
                  </div>
                )}
              </div>
            )}
          </form>

          {issuedCerts.length > 0 && (
            <div className="card stack-sm">
              <h3>Your Issued Certificates ({issuedCerts.length})</h3>
              {issuedCerts.map((c) => (
                <div key={c.certId} className="row-between surface-subtle" style={{ padding: '10px 12px', flexWrap: 'wrap', gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: '0.88rem' }}>{c.courseName}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {c.studentName} • ID: <code>{c.certId}</code> • {c.grade}
                    </div>
                  </div>
                  <span className="tag tag-green">{c.syncedToCloud ? 'Cloud Verified' : 'Saved Locally'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 2: ACHIEVEMENTS ==================== */}
      {subTab === 'achievements' && (
        <div className="grid-2">
          {achievements.map((a) => {
            const unlocked = a.current >= a.target;
            const pct = Math.min(100, Math.round((a.current / Math.max(1, a.target)) * 100));
            const color = rarityColor(a.rarity);
            return (
              <div
                key={a.id}
                className="card stack-sm"
                style={{
                  opacity: unlocked ? 1 : 0.78,
                  borderColor: unlocked ? color : 'var(--border-light)',
                  position: 'relative',
                }}
              >
                <div className="row-between" style={{ gap: 10 }}>
                  <div className="row" style={{ gap: 10 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 12,
                        background: unlocked ? `${color}22` : 'var(--bg-subtle)',
                        color: unlocked ? color : 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {unlocked ? a.icon : <Lock size={18} />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{a.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{a.desc}</div>
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 99,
                      background: `${color}1f`,
                      color,
                      flexShrink: 0,
                    }}
                  >
                    {a.rarity}
                  </span>
                </div>

                <div style={{ height: 7, borderRadius: 99, background: 'var(--bg-subtle)', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pct}%`, background: unlocked ? color : '#94a3b8', borderRadius: 99 }} />
                </div>

                <div className="row-between" style={{ fontSize: '0.76rem' }}>
                  <span style={{ color: 'var(--text-muted)', fontWeight: 600 }}>
                    {unlocked ? `Unlocked • +${a.xp} XP` : `${Math.min(a.current, a.target)} / ${a.target} • +${a.xp} XP`}
                  </span>
                  {unlocked && (
                    <button
                      type="button"
                      className="btn btn-soft btn-sm"
                      style={{ padding: '3px 10px', fontSize: '0.72rem' }}
                      onClick={() =>
                        onShareToFeed(
                          `Achievement Unlocked: ${a.title}!`,
                          `I just unlocked the "${a.title}" (${a.rarity}) badge worth +${a.xp} XP on TotalBook!`
                        )
                      }
                    >
                      <Share2 size={12} /> Share
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
