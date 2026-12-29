import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Code2,
  GraduationCap,
  Grid3x3,
  MessageCircle,
  PlaySquare,
  Search,
  Share2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { MockReel, SocialPost, TeacherProfile, UserProfile } from '../types';
import { COURSE_MAP } from '../data/courses';

interface ExploreProfilesViewProps {
  currentUser: UserProfile;
  creators: TeacherProfile[];
  savedAccounts: UserProfile[];
  followedIds: string[];
  posts: SocialPost[];
  reels: MockReel[];
  onToggleFollow: (id: string) => void;
  onMessagePeer: (peerId: string, peerName: string) => void;
  onOpenReels: () => void;
  onNotify: (title: string, body: string) => void;
}

interface UnifiedProfile {
  id: string;
  name: string;
  handle: string;
  role: 'student' | 'teacher';
  verified: boolean;
  isDeveloper?: boolean;
  qualification: string;
  subject: string;
  bio: string;
  avatarColor: string;
  photoUrl?: string;
  followers: number;
  courseLabel: string;
}

export function ExploreProfilesView({
  currentUser,
  creators,
  savedAccounts,
  followedIds,
  posts,
  reels,
  onToggleFollow,
  onMessagePeer,
  onOpenReels,
  onNotify,
}: ExploreProfilesViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'verified' | 'teachers' | 'students' | 'following' | 'popular'>('all');
  const [selected, setSelected] = useState<UnifiedProfile | null>(null);
  const [modalTab, setModalTab] = useState<'posts' | 'reels'>('posts');
  const [visibleCount, setVisibleCount] = useState(36);

  const allProfiles = useMemo<UnifiedProfile[]>(() => {
    const map = new Map<string, UnifiedProfile>();

    for (const c of creators) {
      const courseId = c.courses?.[0] || 'general';
      map.set(c.id, {
        id: c.id,
        name: c.name,
        handle: c.handle.startsWith('@') ? c.handle : `@${c.handle}`,
        role: c.isDeveloper || c.qualification.toLowerCase().includes('b.ed') || c.qualification.toLowerCase().includes('phd') || c.qualification.toLowerCase().includes('m.sc') || c.qualification.toLowerCase().includes('faculty') || c.qualification.toLowerCase().includes('educator') || c.qualification.toLowerCase().includes('teacher') ? 'teacher' : 'student',
        verified: c.verified,
        isDeveloper: c.isDeveloper,
        qualification: c.qualification,
        subject: c.subject,
        bio: c.bio,
        avatarColor: c.avatarColor,
        photoUrl: c.photoUrl,
        followers: c.followers,
        courseLabel: COURSE_MAP[courseId]?.shortName || 'General',
      });
    }

    for (const acc of savedAccounts) {
      if (acc.id === currentUser.id) continue;
      map.set(acc.id, {
        id: acc.id,
        name: acc.name,
        handle: `@${acc.username}`,
        role: acc.role,
        verified: acc.role === 'teacher',
        qualification: acc.qualification || (acc.role === 'teacher' ? 'Educator' : 'Student'),
        subject: acc.subjectsTaught || COURSE_MAP[acc.courseId]?.shortName || 'General',
        bio: acc.bio || `${acc.state || 'India'} • TotalBook Member`,
        avatarColor: acc.avatarColor,
        photoUrl: acc.photoUrl,
        followers: 24,
        courseLabel: COURSE_MAP[acc.courseId]?.shortName || 'General',
      });
    }

    return Array.from(map.values());
  }, [creators, savedAccounts, currentUser.id]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^@/, '');
    let list = allProfiles.filter((p) => {
      if (filter === 'verified' && !p.verified && !p.isDeveloper) return false;
      if (filter === 'teachers' && p.role !== 'teacher') return false;
      if (filter === 'students' && p.role !== 'student') return false;
      if (filter === 'following' && !followedIds.includes(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.handle.toLowerCase().includes(q) ||
        p.qualification.toLowerCase().includes(q) ||
        p.subject.toLowerCase().includes(q) ||
        p.courseLabel.toLowerCase().includes(q)
      );
    });

    if (filter === 'popular') {
      list = [...list].sort((a, b) => b.followers - a.followers);
    }
    return list;
  }, [allProfiles, query, filter, followedIds]);

  const selectedPosts = useMemo(
    () => (selected ? posts.filter((p) => p.authorId === selected.id || p.authorName === selected.name) : []),
    [selected, posts]
  );
  const selectedReels = useMemo(
    () => (selected ? reels.filter((r) => r.authorId === selected.id || r.authorName === selected.name) : []),
    [selected, reels]
  );

  const shareProfile = async (p: UnifiedProfile) => {
    try {
      await navigator.clipboard.writeText(`Follow ${p.name} (${p.handle}) on TotalBook!`);
    } catch {
      // ignore
    }
    onNotify('Profile Copied!', `${p.handle} ready to share.`);
  };

  return (
    <div className="stack-md">
      <div className="page-header">
        <div>
          <h1 className="page-title">Search &amp; Discover Profiles</h1>
          <p className="page-subtitle">
            Find students, verified teachers &amp; mentors — follow profiles and send direct messages just like Instagram.
          </p>
        </div>
        <span className="tag tag-green" style={{ alignSelf: 'flex-start' }}>
          <Users size={13} /> {allProfiles.length} Profiles • {followedIds.length} Following
        </span>
      </div>

      {/* Instagram Search Bar */}
      <div className="card stack-sm">
        <div style={{ position: 'relative' }}>
          <Search
            size={18}
            style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            id="explore-search-input"
            className="input"
            style={{ paddingLeft: 42, paddingRight: query ? 38 : 14, borderRadius: 999 }}
            placeholder="Search by name, @username, subject, exam (e.g. ankit, neet, upsc, physics)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(36);
            }}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="row-wrap" style={{ gap: 6 }}>
          {([
            ['all', 'All'],
            ['verified', 'Verified'],
            ['teachers', 'Teachers'],
            ['students', 'Students'],
            ['following', `Following (${followedIds.length})`],
            ['popular', 'Top Followers'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              id={`explore-filter-${key}`}
              type="button"
              className={`chip ${filter === key ? 'active' : ''}`}
              onClick={() => {
                setFilter(key);
                setVisibleCount(36);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Profiles Grid */}
      {filtered.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 36, color: 'var(--text-muted)' }}>
          No profiles matched "{query}". Try searching by course, subject, or clear filters.
        </div>
      ) : (
        <div className="grid-2">
          {filtered.slice(0, visibleCount).map((p) => {
            const isFollowing = followedIds.includes(p.id);
            return (
              <div key={p.id} className="card stack-sm" style={{ padding: 14 }}>
                <div className="row" style={{ gap: 12, alignItems: 'center', cursor: 'pointer' }} onClick={() => { setSelected(p); setModalTab('posts'); }}>
                  <div className="story-ring" style={{ width: 58, height: 58, padding: 2.5, flexShrink: 0 }}>
                    {p.photoUrl ? (
                      <img src={p.photoUrl} alt={p.name} className="story-ring-inner" />
                    ) : (
                      <div className="story-ring-inner" style={{ background: p.avatarColor, fontSize: '1.25rem' }}>
                        {p.name.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="row" style={{ gap: 5, flexWrap: 'wrap' }}>
                      <strong style={{ fontSize: '0.94rem' }}>{p.name}</strong>
                      {p.isDeveloper ? (
                        <span className="dev-badge" style={{ fontSize: '0.62rem' }}><Code2 size={9} /> Dev</span>
                      ) : p.verified ? (
                        <BadgeCheck size={15} style={{ color: '#0284c7', flexShrink: 0 }} />
                      ) : null}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {p.handle} • {p.followers.toLocaleString()} followers
                    </div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--brand-text)', fontWeight: 600, marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.qualification} • {p.courseLabel}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {p.bio}
                </p>

                <div className="row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${isFollowing ? 'btn-secondary' : 'btn-primary'}`}
                    style={{ flex: 1 }}
                    onClick={() => onToggleFollow(p.id)}
                  >
                    {isFollowing ? <><UserCheck size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => onMessagePeer(p.id, p.name)}
                  >
                    <MessageCircle size={14} /> Message
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => { setSelected(p); setModalTab('posts'); }}
                  >
                    View
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {filtered.length > visibleCount && (
        <button
          type="button"
          className="btn btn-secondary"
          style={{ alignSelf: 'center' }}
          onClick={() => setVisibleCount((c) => c + 36)}
        >
          Load More Profiles ({filtered.length - visibleCount} remaining)
        </button>
      )}

      {/* Full Instagram Profile Preview Modal */}
      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card stack-md" style={{ maxWidth: 620 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ marginBottom: 0 }}>
              <div className="row" style={{ gap: 8 }}>
                <strong>{selected.handle}</strong>
                {selected.isDeveloper ? (
                  <span className="dev-badge"><Code2 size={10} /> Verified Dev</span>
                ) : selected.verified ? (
                  <span className="verified-badge"><BadgeCheck size={12} /> Verified</span>
                ) : (
                  <span className="tag tag-green"><GraduationCap size={12} /> {selected.role === 'teacher' ? 'Teacher' : 'Student'}</span>
                )}
              </div>
              <button type="button" className="btn-icon" onClick={() => setSelected(null)} aria-label="Close">
                <X size={19} />
              </button>
            </div>

            <div className="ig-profile-hero">
              <div className="story-ring" style={{ width: 84, height: 84, padding: 3, flexShrink: 0 }}>
                {selected.photoUrl ? (
                  <img src={selected.photoUrl} alt={selected.name} className="story-ring-inner" />
                ) : (
                  <div className="story-ring-inner" style={{ background: selected.avatarColor, fontSize: '1.9rem' }}>
                    {selected.name.slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="ig-profile-stats">
                <div><strong>{selectedPosts.length}</strong><span>Posts</span></div>
                <div><strong>{selectedReels.length}</strong><span>Reels</span></div>
                <div>
                  <strong>{(selected.followers + (followedIds.includes(selected.id) ? 1 : 0)).toLocaleString()}</strong>
                  <span>Followers</span>
                </div>
              </div>
            </div>

            <div className="stack-sm" style={{ gap: 4 }}>
              <strong style={{ fontSize: '1.02rem' }}>{selected.name}</strong>
              <span style={{ fontSize: '0.84rem', fontWeight: 600, color: 'var(--brand-text)' }}>
                {selected.qualification} • {selected.subject}
              </span>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: 0 }}>{selected.bio}</p>
            </div>

            <div className="row" style={{ gap: 8 }}>
              <button
                type="button"
                className={`btn btn-sm ${followedIds.includes(selected.id) ? 'btn-secondary' : 'btn-primary'}`}
                style={{ flex: 1 }}
                onClick={() => onToggleFollow(selected.id)}
              >
                {followedIds.includes(selected.id) ? <><UserCheck size={14} /> Following</> : <><UserPlus size={14} /> Follow</>}
              </button>
              <button
                type="button"
                className="btn btn-soft btn-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  const p = selected;
                  setSelected(null);
                  onMessagePeer(p.id, p.name);
                }}
              >
                <MessageCircle size={14} /> Message
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => shareProfile(selected)}>
                <Share2 size={14} />
              </button>
            </div>

            <div className="ig-tab-bar">
              <button type="button" className={`ig-tab-btn ${modalTab === 'posts' ? 'active' : ''}`} onClick={() => setModalTab('posts')}>
                <Grid3x3 size={17} /> <span>Posts ({selectedPosts.length})</span>
              </button>
              <button type="button" className={`ig-tab-btn ${modalTab === 'reels' ? 'active' : ''}`} onClick={() => setModalTab('reels')}>
                <PlaySquare size={17} /> <span>Reels ({selectedReels.length})</span>
              </button>
            </div>

            {modalTab === 'posts' && (
              selectedPosts.length === 0 ? (
                <div className="surface-subtle" style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  No recent posts loaded from {selected.name} yet.
                </div>
              ) : (
                <div className="ig-grid-3">
                  {selectedPosts.slice(0, 9).map((p) => (
                    <div key={p.id} className="ig-grid-tile">
                      {p.mediaUrl || p.attachmentUrl ? (
                        <img src={p.mediaUrl || p.attachmentUrl} alt={p.title} />
                      ) : (
                        <div className="ig-grid-fallback" style={{ background: p.coverColor || '#0f5c41' }}>
                          <strong>{p.title}</strong>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )
            )}

            {modalTab === 'reels' && (
              selectedReels.length === 0 ? (
                <div className="surface-subtle" style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                  No quiz reels from {selected.name} yet.
                </div>
              ) : (
                <div className="ig-grid-3">
                  {selectedReels.slice(0, 9).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      className="ig-grid-tile"
                      style={{ border: 'none', padding: 0 }}
                      onClick={() => { setSelected(null); onOpenReels(); }}
                    >
                      <div className="ig-grid-fallback" style={{ background: r.bgGradient }}>
                        <PlaySquare size={16} color="#fff" />
                        <strong>{r.topic}</strong>
                      </div>
                    </button>
                  ))}
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}
