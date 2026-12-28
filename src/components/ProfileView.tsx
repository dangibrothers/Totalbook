import { useState, useRef } from 'react';
import {
  Camera,
  BadgeCheck,
  GraduationCap,
  Plus,
  Bookmark,
  PlaySquare,
  Grid3x3,
  AtSign,
  MapPin,
  Phone,
  Eye,
  EyeOff,
  Building2,
  Share2,
  LogOut,
  Sun,
  Moon,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  LanguageCode,
  MockReel,
  SocialPost,
  StudyStats,
  UserProfile,
} from '../types';
import { COURSE_MAP } from '../data/courses';
import { LANGUAGES } from '../data/translations';

interface ProfileViewProps {
  user: UserProfile;
  theme: 'light' | 'dark';
  stats: StudyStats;
  posts: SocialPost[];
  reels: MockReel[];
  followedCount: number;
  onUpdateUser: (next: UserProfile) => void;
  onToggleTheme: () => void;
  onOpenEditProfile: () => void;
  onOpenSettings: () => void;
  onOpenCreate: (kind: 'note' | 'poll' | 'test' | 'story') => void;
  onOpenReels: () => void;
  onLogout: () => void;
  onNotify: (title: string, body: string) => void;
}

export function ProfileView({
  user,
  theme,
  stats,
  posts,
  reels,
  followedCount,
  onUpdateUser,
  onToggleTheme,
  onOpenEditProfile,
  onOpenSettings,
  onOpenCreate,
  onOpenReels,
  onLogout,
  onNotify,
}: ProfileViewProps) {
  const [tab, setTab] = useState<'posts' | 'reels' | 'mentions' | 'saved'>('posts');
  const [showPhone, setShowPhone] = useState(false);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const myPosts = posts.filter((p) => p.authorId === user.id);
  const savedPosts = posts.filter((p) => p.savedByMe);
  const myReels = reels.filter((r) => r.authorId === user.id);

  // Real @mention detection across posts & comments
  const handleNeedle = `@${(user.username || '').toLowerCase()}`;
  const mentionedPosts = user.username
    ? posts.filter(
        (p) =>
          p.caption.toLowerCase().includes(handleNeedle) ||
          p.title.toLowerCase().includes(handleNeedle) ||
          p.comments.some((c) => c.text.toLowerCase().includes(handleNeedle))
      )
    : [];

  const handlePhotoUpload = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateUser({ ...user, photoUrl: reader.result });
        onNotify('Profile Photo Updated!', 'Visible across Feed, Reels & Inbox.');
      }
    };
    reader.readAsDataURL(file);
  };

  const shareProfile = async () => {
    const txt = `Follow ${user.name} (@${user.username}) on TotalBook!`;
    try {
      await navigator.clipboard.writeText(txt);
    } catch {
      // ignore
    }
    onNotify('Profile Link Copied!', `@${user.username} copied to clipboard.`);
  };

  const maskedMobile = user.mobile
    ? `••••••${user.mobile.slice(-4)}`
    : 'Not added';

  return (
    <div className="stack-md" style={{ maxWidth: 720, margin: '0 auto' }}>
      {/* Instagram-Style Top Profile Header */}
      <section className="profile-card">
        <div className="row-between" style={{ flexWrap: 'nowrap', gap: 6 }}>
          <div className="row" style={{ gap: 6, flexWrap: 'nowrap', minWidth: 0 }}>
            <strong style={{ fontSize: '1.06rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              @{user.username || 'student'}
            </strong>
            {user.role === 'teacher' ? (
              <span className="verified-badge" style={{ flexShrink: 0 }}><BadgeCheck size={12} /> Teacher</span>
            ) : (
              <span className="tag tag-green" style={{ flexShrink: 0 }}><GraduationCap size={12} /> Student</span>
            )}
          </div>
          <div className="row" style={{ gap: 2, flexShrink: 0 }}>
            <button className="btn-icon" onClick={onToggleTheme} aria-label="Toggle theme">
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button className="btn-icon" onClick={onOpenSettings} aria-label="Study preferences">
              <SlidersHorizontal size={18} />
            </button>
            <button id="btn-profile-logout" className="btn-icon" onClick={onLogout} title="Logout" aria-label="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Classic IG Avatar + Stats Row */}
        <div className="ig-profile-hero">
          <div style={{ position: 'relative', flexShrink: 0 }}>
            <div className="story-ring" style={{ width: 88, height: 88, padding: 3 }}>
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} className="story-ring-inner" />
              ) : (
                <div className="story-ring-inner" style={{ background: user.avatarColor, fontSize: '2rem' }}>
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <button
              onClick={() => photoInputRef.current?.click()}
              aria-label="Upload DP"
              className="story-add-badge"
              style={{ width: 26, height: 26 }}
            >
              <Camera size={13} />
            </button>
            <input ref={photoInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null)} />
          </div>

          <div className="ig-profile-stats">
            <div>
              <strong>{myPosts.length}</strong>
              <span>Posts</span>
            </div>
            <div>
              <strong>{myReels.length}</strong>
              <span>Reels</span>
            </div>
            <div>
              <strong>{stats.testsCompleted}</strong>
              <span>Tests</span>
            </div>
            <div>
              <strong>{followedCount}</strong>
              <span>Following</span>
            </div>
          </div>
        </div>

        {/* Bio & Full Registered Details */}
        <div className="stack-sm" style={{ gap: 5 }}>
          <div style={{ fontWeight: 700, fontSize: '1rem' }}>{user.name}</div>
          <div style={{ fontSize: '0.86rem', fontWeight: 600, color: 'var(--brand-text)' }}>
            {user.qualification}
            {user.role === 'teacher' && user.experienceYears ? ` • ${user.experienceYears} exp` : ''}
          </div>
          {user.subjectsTaught && (
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Subjects: <strong>{user.subjectsTaught}</strong>
            </div>
          )}
          {user.institute && (
            <div className="row" style={{ gap: 5, fontSize: '0.83rem', color: 'var(--text-secondary)' }}>
              <Building2 size={13} /> {user.institute}
            </div>
          )}
          {user.bio && (
            <p style={{ fontSize: '0.89rem', color: 'var(--text-primary)', marginTop: 2 }}>{user.bio}</p>
          )}

          {/* Location & Mobile */}
          <div className="row-wrap" style={{ gap: 6, marginTop: 4 }}>
            {(user.address || user.state) && (
              <span className="tag">
                <MapPin size={11} /> {user.address ? `${user.address}, ` : ''}{user.state}{user.pincode ? ` - ${user.pincode}` : ''}
              </span>
            )}
            {user.mobile && (
              <button
                type="button"
                className="tag"
                style={{ border: 'none', cursor: 'pointer' }}
                onClick={() => setShowPhone((v) => !v)}
              >
                <Phone size={11} /> {showPhone ? user.mobile : maskedMobile} {showPhone ? <EyeOff size={11} /> : <Eye size={11} />}
              </button>
            )}
            <span className="tag tag-saffron">{COURSE_MAP[user.courseId].shortName} • {stats.streakDays}d Streak</span>
          </div>

          {user.statusText && (
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 2 }}>
              “{user.statusText}”
            </div>
          )}
        </div>

        {/* Instagram Action Buttons */}
        <div className="row-wrap" style={{ gap: 8 }}>
          <button
            id="btn-edit-profile-ig"
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={onOpenEditProfile}
          >
            Edit Profile
          </button>
          <button
            className="btn btn-secondary btn-sm"
            style={{ flex: 1 }}
            onClick={shareProfile}
          >
            <Share2 size={14} /> Share Profile
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => onOpenCreate('story')}
          >
            <Plus size={14} /> Story
          </button>
        </div>

        {/* Compact Language Switcher */}
        <div className="row" style={{ gap: 6, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <Globe size={14} />
          <span>App Language:</span>
          <select
            aria-label="Profile language"
            className="select-compact"
            value={user.language}
            onChange={(e) => onUpdateUser({ ...user, language: e.target.value as LanguageCode })}
          >
            {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
          </select>
        </div>
      </section>

      {/* Instagram 4-Icon Tab Bar: Posts | Reels | @Mentions | Saved */}
      <div className="ig-tab-bar">
        <button id="ptab-posts" className={`ig-tab-btn ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
          <Grid3x3 size={19} /> <span>Posts</span>
        </button>
        <button id="ptab-reels" className={`ig-tab-btn ${tab === 'reels' ? 'active' : ''}`} onClick={() => setTab('reels')}>
          <PlaySquare size={19} /> <span>Reels</span>
        </button>
        <button id="ptab-mentions" className={`ig-tab-btn ${tab === 'mentions' ? 'active' : ''}`} onClick={() => setTab('mentions')}>
          <AtSign size={19} /> <span>Mentions</span>
        </button>
        <button id="ptab-saved" className={`ig-tab-btn ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
          <Bookmark size={19} /> <span>Saved</span>
        </button>
      </div>

      {/* 3-Column Square Grid: Posts */}
      {tab === 'posts' && (
        myPosts.length === 0 ? (
          <div className="surface stack-sm" style={{ textAlign: 'center', padding: 36 }}>
            <p style={{ color: 'var(--text-muted)' }}>Share your first photo, study note, or poll!</p>
            <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => onOpenCreate('note')}>Upload Post / Note</button>
              <button className="btn btn-secondary btn-sm" onClick={() => onOpenCreate('poll')}>Create Poll</button>
            </div>
          </div>
        ) : (
          <div className="ig-grid-3">
            {myPosts.map((p) => (
              <div key={p.id} className="ig-grid-tile">
                {p.mediaUrl || p.attachmentUrl ? (
                  <img src={p.mediaUrl || p.attachmentUrl} alt={p.title} />
                ) : (
                  <div className="ig-grid-fallback" style={{ background: p.coverColor || '#0f5c41' }}>
                    <span className="tag" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: '0.62rem' }}>{p.type.toUpperCase()}</span>
                    <strong>{p.title}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* 3-Column Reels Grid */}
      {tab === 'reels' && (
        myReels.length === 0 ? (
          <div className="surface stack-sm" style={{ textAlign: 'center', padding: 36 }}>
            <p style={{ color: 'var(--text-muted)' }}>No created Mock Reels yet.</p>
            <button className="btn btn-primary btn-sm" style={{ alignSelf: 'center' }} onClick={() => onOpenCreate('test')}>
              Create Mock Reel
            </button>
          </div>
        ) : (
          <div className="ig-grid-3">
            {myReels.map((r) => (
              <button key={r.id} className="ig-grid-tile" style={{ border: 'none', padding: 0 }} onClick={onOpenReels}>
                <div className="ig-grid-fallback" style={{ background: r.bgGradient }}>
                  <PlaySquare size={18} color="#fff" />
                  <strong>{r.topic}</strong>
                  <span style={{ fontSize: '0.68rem', opacity: 0.85 }}>❤️ {r.likes}</span>
                </div>
              </button>
            ))}
          </div>
        )
      )}

      {/* @Mentions Tab */}
      {tab === 'mentions' && (
        <div className="stack-sm">
          {/* Welcome mention from Developer */}
          <div className="surface row" style={{ gap: 12, alignItems: 'flex-start' }}>
            <img src="./assets/dp-ankit.jpg" alt="Mr. Ankit Dangi" className="post-avatar" style={{ width: 42, height: 42 }} />
            <div className="stack-sm" style={{ gap: 3 }}>
              <div className="row-wrap" style={{ gap: 6 }}>
                <strong>Mr. Ankit Dangi</strong>
                <span className="dev-badge">Verified Dev</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                Welcome <strong style={{ color: 'var(--brand-text)' }}>@{user.username}</strong> to TotalBook! Tag friends using <code>@username</code> in posts or comments to see them here.
              </p>
            </div>
          </div>

          {mentionedPosts.map((mp) => (
            <div key={mp.id} className="surface stack-sm">
              <div className="row-between">
                <strong>{mp.authorName}</strong>
                <span className="tag">{mp.type}</span>
              </div>
              <p style={{ fontSize: '0.87rem', color: 'var(--text-secondary)' }}>{mp.caption}</p>
            </div>
          ))}
        </div>
      )}

      {/* Saved Grid */}
      {tab === 'saved' && (
        savedPosts.length === 0 ? (
          <div className="surface" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
            Bookmark books, photos, or notes from the Feed to see them here.
          </div>
        ) : (
          <div className="ig-grid-3">
            {savedPosts.map((p) => (
              <div key={p.id} className="ig-grid-tile">
                {p.mediaUrl || p.attachmentUrl ? (
                  <img src={p.mediaUrl || p.attachmentUrl} alt={p.title} />
                ) : (
                  <div className="ig-grid-fallback" style={{ background: p.coverColor || '#1e4f73' }}>
                    <strong>{p.title}</strong>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
