import {
  Home,
  BookOpen,
  Sparkles,
  ClipboardCheck,
  Timer,
  Bell,
  FileText,
  Briefcase,
  MessageCircle,
  PlaySquare,
  User,
  Plus,
  Download,
  X,
  GraduationCap,
  Sun,
  Moon,
  Globe,
  BadgeCheck,
  Trophy,
  Gamepad2,
  Code2,
  Award,
  Search,
} from 'lucide-react';
import type { AppTab, LanguageCode, UserProfile } from '../types';
import type { UIStrings } from '../data/translations';
import { LANGUAGES } from '../data/translations';
import { COURSE_MAP } from '../data/courses';

interface SidebarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  t: UIStrings;
  user: UserProfile;
  isAdmin: boolean;
  theme: 'light' | 'dark';
  dueRevisionsCount: number;
  canInstall: boolean;
  onInstallApp: () => void;
  onOpenCreate: () => void;
  onSecretAdminTap: () => void;
  onOpenAdmin: () => void;
  onOpenSupport: () => void;
  onToggleTheme: () => void;
  onChangeLanguage: (lang: LanguageCode) => void;
  onOpenSettings: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  t,
  user,
  isAdmin,
  theme,
  dueRevisionsCount,
  canInstall,
  onInstallApp,
  onOpenCreate,
  onSecretAdminTap,
  onOpenAdmin,
  onOpenSupport,
  onToggleTheme,
  onChangeLanguage,
  onOpenSettings,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: { id: AppTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'home', label: 'Feed (10K+)', icon: <Home size={18} /> },
    { id: 'explore', label: 'Search Profiles', icon: <Search size={18} /> },
    { id: 'reels', label: 'Mock Reels (210+)', icon: <PlaySquare size={18} /> },
    { id: 'games', label: 'Mind Games (5)', icon: <Gamepad2 size={18} /> },
    { id: 'inbox', label: 'Inbox & Groups', icon: <MessageCircle size={18} /> },
    { id: 'leaderboard', label: 'Leaderboard (600)', icon: <Trophy size={18} /> },
    { id: 'books', label: t.navBooks, icon: <BookOpen size={18} /> },
    { id: 'courses', label: t.navCourses, icon: <GraduationCap size={18} /> },
    { id: 'certificates', label: 'Certificates & Badges', icon: <Award size={18} /> },
    { id: 'tests', label: 'Full Mock Tests', icon: <ClipboardCheck size={18} /> },
    { id: 'tutor', label: t.navTutor, icon: <Sparkles size={18} /> },
    { id: 'focus', label: t.navFocus, icon: <Timer size={18} /> },
    { id: 'reminders', label: t.navReminders, icon: <Bell size={18} />, badge: dueRevisionsCount || undefined },
    { id: 'pdf', label: t.navPdf, icon: <FileText size={18} /> },
    { id: 'jobs', label: t.navJobs, icon: <Briefcase size={18} /> },
    { id: 'profile', label: 'Profile', icon: <User size={18} /> },
  ];

  const handleNav = (id: AppTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  const renderContent = (isDrawer: boolean) => (
    <>
      <div className="brand-row" style={{ justifyContent: 'space-between' }}>
        <div
          className="row"
          style={{ gap: 10, cursor: 'pointer', userSelect: 'none' }}
          onClick={onSecretAdminTap}
          title="TotalBook"
        >
          <img src="./assets/icon-192.png" alt="TotalBook" className="brand-icon" />
          <div>
            <div className="brand-name">TotalBook</div>
            <div className="brand-tagline">by Mr. Ankit Dangi</div>
          </div>
        </div>
        {isDrawer && (
          <button id="btn-close-drawer" className="btn-icon" onClick={onCloseMobile} aria-label="Close menu">
            <X size={20} />
          </button>
        )}
      </div>

      <button
        id={`btn-sidebar-create-${isDrawer ? 'm' : 'd'}`}
        className="btn btn-primary"
        style={{ width: '100%', marginBottom: 12 }}
        onClick={() => {
          onCloseMobile();
          onOpenCreate();
        }}
      >
        <Plus size={17} /> Create Post / Reel
      </button>

      <nav className="nav-list" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            id={`nav-${isDrawer ? 'm-' : ''}${item.id}`}
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => handleNav(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
          </button>
        ))}
      </nav>

      {/* Extra controls neatly housed in Drawer for clean mobile header */}
      {isDrawer && (
        <div className="surface-subtle stack-sm" style={{ marginTop: 12, padding: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => { onCloseMobile(); onOpenSettings(); }}>
            Target: {COURSE_MAP[user.courseId].shortName}
          </button>
          <div className="row" style={{ gap: 6 }}>
            <Globe size={15} style={{ color: 'var(--text-muted)' }} />
            <select
              aria-label="Menu language selector"
              className="select"
              style={{ padding: '6px 8px', fontSize: '0.83rem' }}
              value={user.language}
              onChange={(e) => onChangeLanguage(e.target.value as LanguageCode)}
            >
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
            </select>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onToggleTheme}>
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            {theme === 'light' ? 'Dark Focus Mode' : 'Light Mode'}
          </button>
        </div>
      )}

      <div className="sidebar-footer">
        <button
          id={`btn-support-${isDrawer ? 'm' : 'd'}`}
          className="btn btn-saffron btn-sm"
          onClick={() => {
            onCloseMobile();
            onOpenSupport();
          }}
        >
          <Code2 size={14} /> Support: Ankit Dangi
        </button>
        {isAdmin && (
          <button
            id={`btn-admin-${isDrawer ? 'm' : 'd'}`}
            className="btn btn-secondary btn-sm"
            onClick={() => {
              onCloseMobile();
              onOpenAdmin();
            }}
          >
            <Trophy size={14} /> Admin Console (ON)
          </button>
        )}
        {canInstall && (
          <button id={`btn-install-${isDrawer ? 'm' : 'd'}`} className="btn btn-soft btn-sm" onClick={onInstallApp}>
            <Download size={15} />
            {t.installApp}
          </button>
        )}
        <button
          id={`btn-profile-${isDrawer ? 'm' : 'd'}`}
          className="nav-item"
          style={{ padding: '8px 10px', background: 'var(--bg-surface)', border: '1px solid var(--border-light)' }}
          onClick={() => handleNav('profile')}
        >
          {user.photoUrl ? (
            <img src={user.photoUrl} alt={user.name} style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
          ) : (
            <span className="avatar" style={{ width: 28, height: 28, fontSize: '0.78rem', background: user.avatarColor }}>
              {user.name.slice(0, 1).toUpperCase()}
            </span>
          )}
          <div style={{ minWidth: 0, textAlign: 'left' }}>
            <div style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</span>
              {user.role === 'teacher' && <BadgeCheck size={13} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />}
            </div>
            <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)' }}>
              {user.role === 'teacher' ? 'Teacher Account' : 'Student Account'}
            </div>
          </div>
        </button>
      </div>
    </>
  );

  return (
    <>
      <aside className="sidebar">{renderContent(false)}</aside>

      {mobileOpen && (
        <div className="drawer-backdrop" onClick={onCloseMobile}>
          <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
            {renderContent(true)}
          </div>
        </div>
      )}

      {/* 5-Tab Social Media Bottom Bar on Mobile */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <button
          id="bnav-home"
          className={`bottom-nav-btn ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => onSelectTab('home')}
        >
          <Home size={21} />
          <span>Feed</span>
        </button>
        <button
          id="bnav-reels"
          className={`bottom-nav-btn ${activeTab === 'reels' ? 'active' : ''}`}
          onClick={() => onSelectTab('reels')}
        >
          <PlaySquare size={21} />
          <span>Reels</span>
        </button>
        <button
          id="bnav-create"
          className="bottom-create-btn"
          onClick={onOpenCreate}
          aria-label="Create note, poll, mock reel, or story"
        >
          <Plus size={22} />
        </button>
        <button
          id="bnav-inbox"
          className={`bottom-nav-btn ${activeTab === 'inbox' ? 'active' : ''}`}
          onClick={() => onSelectTab('inbox')}
        >
          <MessageCircle size={21} />
          <span>Inbox</span>
        </button>
        <button
          id="bnav-profile"
          className={`bottom-nav-btn ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => onSelectTab('profile')}
        >
          <User size={21} />
          <span>Profile</span>
        </button>
      </nav>
    </>
  );
}
