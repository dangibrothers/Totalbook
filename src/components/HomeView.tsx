import {
  BookOpen,
  Sparkles,
  ClipboardCheck,
  Timer,
  FileText,
  Briefcase,
  ArrowRight,
  Bell,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import type { AppTab, BookItem, RevisionItem, StudyStats, UserProfile } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSE_MAP } from '../data/courses';
import { daysUntil } from '../utils/storage';

interface HomeViewProps {
  user: UserProfile;
  t: UIStrings;
  stats: StudyStats;
  books: BookItem[];
  dueRevisions: RevisionItem[];
  onNavigate: (tab: AppTab) => void;
  onOpenBook: (book: BookItem) => void;
  onMarkRevised: (id: string) => void;
  onOpenSettings: () => void;
}

export function HomeView({
  user,
  t,
  stats,
  books,
  dueRevisions,
  onNavigate,
  onOpenBook,
  onMarkRevised,
  onOpenSettings,
}: HomeViewProps) {
  const course = COURSE_MAP[user.courseId];
  const countdown = daysUntil(user.examDate);
  const goalPct = Math.min(100, Math.round((stats.todayFocusMinutes / Math.max(1, user.dailyGoalMinutes)) * 100));

  const recommended = books.filter(
    (b) => user.courseId === 'general' || b.courses.includes(user.courseId)
  ).slice(0, 3);

  const quickDesk: { tab: AppTab; title: string; sub: string; icon: React.ReactNode }[] = [
    { tab: 'books', title: t.navBooks, sub: 'NCERT & Open PDFs', icon: <BookOpen size={20} /> },
    { tab: 'tutor', title: t.navTutor, sub: 'Browser Gemini Mode', icon: <Sparkles size={20} /> },
    { tab: 'tests', title: t.navTests, sub: course.shortName + ' drills', icon: <ClipboardCheck size={20} /> },
    { tab: 'focus', title: t.navFocus, sub: 'Timer & Calm Audio', icon: <Timer size={20} /> },
    { tab: 'pdf', title: t.navPdf, sub: 'Img/Text/Merge PDF', icon: <FileText size={20} /> },
    { tab: 'jobs', title: t.navJobs, sub: 'Govt Approved Sites', icon: <Briefcase size={20} /> },
  ];

  return (
    <div className="stack-lg">
      {/* Editorial Library Hero */}
      <section className="hero-banner">
        <img src="./assets/hero-library.jpg" alt="Sunlit TotalBook study desk" className="hero-bg-img" />
        <div className="hero-scrim" />
        <div className="hero-content">
          <div className="stack-sm">
            <span className="hero-eyebrow">{course.name} • {countdown} {t.daysLeft}</span>
            <h1>{t.welcomeBack}, {user.name.split(' ')[0]}</h1>
            <p>{t.heroSub}</p>
          </div>

          <div className="row-wrap">
            <button id="hero-start-test" className="btn btn-primary" onClick={() => onNavigate('tests')}>
              <ClipboardCheck size={17} />
              {t.startMockTest}
            </button>
            <button
              id="hero-open-books"
              className="btn btn-secondary"
              style={{ background: 'rgba(255,253,248,0.14)', color: '#fffdf8', borderColor: 'rgba(255,253,248,0.34)' }}
              onClick={() => onNavigate('books')}
            >
              <BookOpen size={17} />
              {t.continueReading}
            </button>
          </div>

          <div className="hero-stats">
            <div>
              <div className="hero-stat-val">{stats.streakDays}</div>
              <div className="hero-stat-label">{t.streakDays}</div>
            </div>
            <div>
              <div className="hero-stat-val">{stats.todayFocusMinutes}m</div>
              <div className="hero-stat-label">{t.focusToday} ({goalPct}%)</div>
            </div>
            <div>
              <div className="hero-stat-val">{stats.testsCompleted}</div>
              <div className="hero-stat-label">{t.testsDone}</div>
            </div>
            <div>
              <div className="hero-stat-val">{dueRevisions.length}</div>
              <div className="hero-stat-label">{t.dueRevisions}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Study Desk */}
      <section>
        <div className="section-header" style={{ marginBottom: 12 }}>
          <h2 style={{ fontSize: '1.22rem' }}>{t.quickActions}</h2>
          <button id="home-edit-target" className="btn btn-ghost btn-sm" onClick={onOpenSettings}>
            Target: {course.shortName} <ArrowRight size={14} />
          </button>
        </div>
        <div className="quick-strip">
          {quickDesk.map((item) => (
            <button key={item.tab} id={`quick-${item.tab}`} className="quick-tile" onClick={() => onNavigate(item.tab)}>
              <span className="quick-tile-icon">{item.icon}</span>
              <div>
                <div className="quick-tile-title">{item.title}</div>
                <div className="quick-tile-sub">{item.sub}</div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Daily Focus + Due Revisions */}
      <section className="grid-2">
        <div className="surface stack-md">
          <div className="row-between">
            <div className="row">
              <Flame size={19} style={{ color: 'var(--accent-saffron)' }} />
              <h3>Daily Focus Target</h3>
            </div>
            <span className="tag tag-saffron">{goalPct}%</span>
          </div>
          <div className="stack-sm">
            <div className="row-between" style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
              <span>{stats.todayFocusMinutes} / {user.dailyGoalMinutes} min studied today</span>
              <span>{stats.pagesRead} / {user.dailyPageGoal} chapters</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${goalPct}%` }} />
            </div>
          </div>
          <div className="row-wrap">
            <button id="home-go-focus" className="btn btn-soft btn-sm" onClick={() => onNavigate('focus')}>
              <Timer size={15} /> Start 25-Min Focus
            </button>
            <button id="home-go-gemini" className="btn btn-secondary btn-sm" onClick={() => onNavigate('tutor')}>
              <Sparkles size={15} /> {t.openGemini}
            </button>
          </div>
        </div>

        <div className="surface stack-md">
          <div className="row-between">
            <div className="row">
              <Bell size={19} style={{ color: 'var(--brand-text)' }} />
              <h3>{t.dueRevisions}</h3>
            </div>
            <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('reminders')}>
              Manage <ArrowRight size={14} />
            </button>
          </div>

          {dueRevisions.length === 0 ? (
            <div className="row" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', padding: '6px 0' }}>
              <CheckCircle2 size={18} style={{ color: 'var(--brand-text)' }} />
              <span>All revisions caught up! Add topics after your next mock test.</span>
            </div>
          ) : (
            <div className="stack-sm">
              {dueRevisions.slice(0, 3).map((item) => (
                <div
                  key={item.id}
                  className="row-between"
                  style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-subtle)' }}
                >
                  <div>
                    <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{item.topic}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                      {item.subject} • Due {item.nextDue}
                    </div>
                  </div>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => onMarkRevised(item.id)}
                  >
                    Done
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recommended Free Books */}
      <section>
        <div className="section-header">
          <div>
            <h2 style={{ fontSize: '1.25rem' }}>{t.recommendedBooks}</h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginTop: 3 }}>
              100% free official textbooks & built-in offline chapter summaries
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => onNavigate('books')}>
            View All Books <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-3">
          {recommended.map((book) => (
            <article key={book.id} className="book-card">
              <div className="book-spine" style={{ background: book.spineColor }}>
                <span className="book-spine-source">{book.sourceName}</span>
                <div className="book-spine-title">{book.title}</div>
              </div>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', flex: 1 }}>
                {book.summary}
              </p>
              <div className="row-between">
                <span className="tag">{book.subject}</span>
                <button className="btn btn-soft btn-sm" onClick={() => onOpenBook(book)}>
                  {t.readNow}
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
