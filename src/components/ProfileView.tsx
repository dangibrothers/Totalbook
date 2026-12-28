import { useState, useRef } from 'react';
import {
  Camera,
  BadgeCheck,
  GraduationCap,
  Edit3,
  Plus,
  Bookmark,
  PlaySquare,
  FileText,
  Sun,
  Moon,
  Globe,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  AccountRole,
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
  onUpdateUser: (next: UserProfile) => void;
  onToggleTheme: () => void;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
  onOpenCreate: (kind: 'note' | 'poll' | 'test' | 'story') => void;
  onOpenReels: () => void;
  onNotify: (title: string, body: string) => void;
}

export function ProfileView({
  user,
  theme,
  stats,
  posts,
  reels,
  onUpdateUser,
  onToggleTheme,
  onOpenAuth,
  onOpenSettings,
  onOpenCreate,
  onOpenReels,
  onNotify,
}: ProfileViewProps) {
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(user.bio);
  const [qualDraft, setQualDraft] = useState(user.qualification);
  const [statusDraft, setStatusDraft] = useState(user.statusText);
  const [tab, setTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const myPosts = posts.filter((p) => p.authorId === user.id);
  const savedPosts = posts.filter((p) => p.savedByMe);
  const myReels = reels.filter((r) => r.authorId === user.id);

  const handlePhotoUpload = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateUser({ ...user, photoUrl: reader.result });
        onNotify('Profile Photo Updated!', 'Looking sharp on TotalBook.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({
      ...user,
      bio: bioDraft.trim(),
      qualification: qualDraft.trim(),
      statusText: statusDraft.trim(),
    });
    setEditingBio(false);
    onNotify('Profile Updated!', 'Your qualification, bio & status are saved.');
  };

  const switchRole = (role: AccountRole) => {
    onUpdateUser({
      ...user,
      role,
      qualification:
        role === 'teacher' && !user.qualification.includes('Exp') && !user.qualification.includes('M.') && !user.qualification.includes('Ph.')
          ? 'B.Sc / M.Sc • Educator on TotalBook'
          : user.qualification,
    });
    onNotify(
      role === 'teacher' ? 'Teacher Mode Enabled' : 'Student Mode Enabled',
      role === 'teacher'
        ? 'You can now publish Mock Test Reels, upload notes, and show your Teacher qualification badge!'
        : 'Switched to Student profile!'
    );
  };

  return (
    <div className="stack-lg">
      {/* Profile Card */}
      <section className="profile-card">
        <div className="row-wrap" style={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <div className="row" style={{ gap: 18, alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative' }}>
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} className="profile-avatar-lg" />
              ) : (
                <div className="profile-avatar-lg" style={{ background: user.avatarColor }}>
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                onClick={() => photoInputRef.current?.click()}
                aria-label="Upload profile photo"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 30,
                  height: 30,
                  borderRadius: '50%',
                  background: 'var(--brand-primary)',
                  color: '#fff',
                  border: '2px solid var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Camera size={14} />
              </button>
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handlePhotoUpload(e.target.files?.[0] || null)}
              />
            </div>

            <div className="stack-sm" style={{ gap: 5 }}>
              <div className="row-wrap" style={{ gap: 8 }}>
                <h1 style={{ fontSize: '1.55rem' }}>{user.name}</h1>
                {user.role === 'teacher' ? (
                  <span className="verified-badge"><BadgeCheck size={13} /> Verified Teacher</span>
                ) : (
                  <span className="tag tag-green"><GraduationCap size={13} /> Student</span>
                )}
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--brand-text)' }}>
                {user.qualification || (user.role === 'teacher' ? 'Add teaching qualification' : `${COURSE_MAP[user.courseId].name}`)}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', maxWidth: 520 }}>
                {user.bio || 'Add a bio to tell students or teachers about your goals, subjects, and achievements.'}
              </p>
              {user.statusText && (
                <span className="tag tag-saffron" style={{ alignSelf: 'flex-start' }}>
                  Status: {user.statusText}
                </span>
              )}
            </div>
          </div>

          <div className="row-wrap" style={{ gap: 8 }}>
            <button id="btn-edit-bio" className="btn btn-secondary btn-sm" onClick={() => setEditingBio((v) => !v)}>
              <Edit3 size={14} /> Edit Bio
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => onOpenCreate('story')}>
              <Plus size={14} /> Add Story
            </button>
          </div>
        </div>

        {/* Role Switcher (Student vs Teacher) */}
        <div className="role-toggle-grid">
          <button
            className={`role-card ${user.role === 'student' ? 'active' : ''}`}
            onClick={() => switchRole('student')}
          >
            <strong style={{ fontSize: '0.9rem' }}>🎓 Student Account</strong>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Share scores, study reels, DM teachers
            </span>
          </button>
          <button
            className={`role-card ${user.role === 'teacher' ? 'active' : ''}`}
            onClick={() => switchRole('teacher')}
          >
            <strong style={{ fontSize: '0.9rem' }}>👨‍🏫 Teacher Account</strong>
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
              Create mock reels, polls, upload notes
            </span>
          </button>
        </div>

        {/* Inline Bio / Qualification / Status Editor */}
        {editingBio && (
          <form className="surface-subtle stack-md" onSubmit={handleSaveBio}>
            <div className="grid-2">
              <div>
                <label className="field-label">
                  {user.role === 'teacher' ? 'Teacher Qualification (shown on bio & reels)' : 'Student Qualification / Class'}
                </label>
                <input
                  className="input"
                  value={qualDraft}
                  onChange={(e) => setQualDraft(e.target.value)}
                  placeholder={user.role === 'teacher' ? 'e.g. M.Sc Physics, B.Ed • 6 yrs exp' : 'e.g. Class 12 PCM • CBSE Board'}
                />
              </div>
              <div>
                <label className="field-label">Story / Live Status Line</label>
                <input
                  className="input"
                  value={statusDraft}
                  onChange={(e) => setStatusDraft(e.target.value)}
                  placeholder="e.g. Revising Electrostatics today!"
                />
              </div>
            </div>
            <div>
              <label className="field-label">Bio</label>
              <textarea
                className="textarea"
                style={{ minHeight: 74 }}
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                placeholder="Tell everyone about your target exam, subjects, or teaching style..."
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingBio(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary btn-sm">Save Profile</button>
            </div>
          </form>
        )}

        {/* Stats Row */}
        <div className="profile-stats-row">
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700 }}>{myPosts.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Posts & Notes</div>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700 }}>{myReels.length}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Created Reels</div>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700 }}>{stats.testsCompleted}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tests Taken</div>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700 }}>{stats.streakDays}d</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Study Streak</div>
          </div>
        </div>

        {/* Quick App Preferences */}
        <div className="row-wrap" style={{ gap: 8, paddingTop: 6 }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenSettings}>
            <SlidersHorizontal size={14} /> Target: {COURSE_MAP[user.courseId].shortName}
          </button>
          <div className="row" style={{ gap: 5 }}>
            <Globe size={15} style={{ color: 'var(--text-muted)' }} />
            <select
              aria-label="Profile language selector"
              className="select-compact"
              value={user.language}
              onChange={(e) => onUpdateUser({ ...user, language: e.target.value as LanguageCode })}
            >
              {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
            </select>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={onToggleTheme}>
            {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>
          <button className="btn btn-soft btn-sm" onClick={onOpenAuth}>
            Google Account
          </button>
        </div>
      </section>

      {/* Profile Content Tabs */}
      <div className="tabs">
        <button className={`tab-btn ${tab === 'posts' ? 'active' : ''}`} onClick={() => setTab('posts')}>
          <FileText size={14} /> My Posts ({myPosts.length})
        </button>
        <button className={`tab-btn ${tab === 'reels' ? 'active' : ''}`} onClick={() => setTab('reels')}>
          <PlaySquare size={14} /> My Mock Reels ({myReels.length})
        </button>
        <button className={`tab-btn ${tab === 'saved' ? 'active' : ''}`} onClick={() => setTab('saved')}>
          <Bookmark size={14} /> Saved ({savedPosts.length})
        </button>
      </div>

      {tab === 'posts' && (
        myPosts.length === 0 ? (
          <div className="surface stack-sm" style={{ textAlign: 'center', padding: 36 }}>
            <p style={{ color: 'var(--text-muted)' }}>You haven’t uploaded any notes or polls yet.</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn btn-primary btn-sm" onClick={() => onOpenCreate('note')}>Upload Notes</button>
              <button className="btn btn-secondary btn-sm" onClick={() => onOpenCreate('poll')}>Create Poll</button>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            {myPosts.map((p) => (
              <div key={p.id} className="surface stack-sm">
                <span className="tag tag-green" style={{ alignSelf: 'flex-start' }}>{p.type.toUpperCase()}</span>
                <h3>{p.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{p.caption}</p>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'reels' && (
        myReels.length === 0 ? (
          <div className="surface stack-sm" style={{ textAlign: 'center', padding: 36 }}>
            <p style={{ color: 'var(--text-muted)' }}>Publish a quick question reel for students to like, solve & comment their scores!</p>
            <button className="btn btn-primary btn-sm" style={{ alignSelf: 'center' }} onClick={() => onOpenCreate('test')}>
              Create Mock Reel
            </button>
          </div>
        ) : (
          <div className="grid-2">
            {myReels.map((r) => (
              <div key={r.id} className="surface stack-sm">
                <span className="tag">{r.subject} • {r.likes} likes</span>
                <p style={{ fontWeight: 600 }}>{r.question}</p>
                <button className="btn btn-soft btn-sm" style={{ alignSelf: 'flex-start' }} onClick={onOpenReels}>
                  Open in Reels
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {tab === 'saved' && (
        savedPosts.length === 0 ? (
          <div className="surface" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
            Bookmark free book posts and notes from the Feed to find them here anytime.
          </div>
        ) : (
          <div className="grid-2">
            {savedPosts.map((p) => (
              <div key={p.id} className="surface stack-sm">
                <span className="tag">{p.authorName}</span>
                <h3>{p.title}</h3>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{p.caption}</p>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
