import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Share2,
  BookOpen,
  ExternalLink,
  BadgeCheck,
  FileText,
  Download,
  Send,
  Trophy,
  Plus,
  PlaySquare,
  Sparkles,
  Timer,
  Briefcase,
  GraduationCap,
  Code2,
  Pin,
  Trash2,
  ShieldCheck,
  Search,
} from 'lucide-react';
import type {
  AppTab,
  BookItem,
  SocialPost,
  StoryItem,
  StudyStats,
  TeacherProfile,
  TestAttempt,
  UserProfile,
} from '../types';
import { COURSE_MAP } from '../data/courses';
import { StoryBar } from './StoryBar';

interface FeedViewProps {
  user: UserProfile;
  isAdmin: boolean;
  stats: StudyStats;
  stories: StoryItem[];
  posts: SocialPost[];
  totalCommunityPosts: number;
  hasMorePosts: boolean;
  feedSearch: string;
  onFeedSearchChange: (q: string) => void;
  onLoadMorePosts: () => void;
  teachers: TeacherProfile[];
  books: BookItem[];
  latestAttempt: TestAttempt | null;
  onAddStoryClick: () => void;
  onOpenCreate: (kind: 'note' | 'poll' | 'test' | 'story') => void;
  onToggleLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onVotePoll: (postId: string, optionId: string) => void;
  onAddComment: (postId: string, text: string, scoreBadge?: string) => void;
  onDeletePost: (postId: string) => void;
  onTogglePinPost: (postId: string) => void;
  onOpenAdmin: () => void;
  onReadBook: (book: BookItem) => void;
  onOpenReels: () => void;
  onMessageTeacher: (teacherId: string, teacherName: string) => void;
  onNavigate: (tab: AppTab) => void;
  onNotify: (title: string, body: string) => void;
}

export function FeedView({
  user,
  isAdmin,
  stats,
  stories,
  posts,
  totalCommunityPosts,
  hasMorePosts,
  feedSearch,
  onFeedSearchChange,
  onLoadMorePosts,
  teachers,
  books,
  latestAttempt,
  onAddStoryClick,
  onOpenCreate,
  onToggleLike,
  onToggleSave,
  onVotePoll,
  onAddComment,
  onDeletePost,
  onTogglePinPost,
  onOpenAdmin,
  onReadBook,
  onOpenReels,
  onMessageTeacher,
  onNavigate,
  onNotify,
}: FeedViewProps) {
  const [filter, setFilter] = useState<'all' | 'photo' | 'book' | 'note' | 'poll' | 'test'>('all');
  const [openCommentsFor, setOpenCommentsFor] = useState<string | null>(posts[0]?.id ?? null);
  const [commentDraft, setCommentDraft] = useState<Record<string, string>>({});
  const [attachScoreFor, setAttachScoreFor] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);

  const sortedPosts = [...posts].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  const filtered = sortedPosts.filter((p) => (filter === 'all' ? true : p.type === filter));
  const latestScoreBadge = latestAttempt
    ? `Score ${latestAttempt.score}/${latestAttempt.maxScore}`
    : stats.testsCompleted > 0
      ? `${stats.testsCompleted} Tests • ${stats.streakDays}d`
      : `Streak ${stats.streakDays}d`;

  const triggerDoubleTapLike = (post: SocialPost) => {
    if (!post.likedByMe) onToggleLike(post.id);
    setBurstId(post.id);
    setTimeout(() => setBurstId((cur) => (cur === post.id ? null : cur)), 700);
  };

  const handleSubmitComment = (postId: string) => {
    const txt = (commentDraft[postId] || '').trim();
    if (!txt && !attachScoreFor[postId]) return;
    onAddComment(
      postId,
      txt || 'Shared my latest TotalBook mock test progress!',
      attachScoreFor[postId] ? latestScoreBadge : undefined
    );
    setCommentDraft((prev) => ({ ...prev, [postId]: '' }));
    setAttachScoreFor((prev) => ({ ...prev, [postId]: false }));
  };

  return (
    <div className="stack-md">
      <StoryBar
        user={user}
        stories={stories}
        onAddStoryClick={onAddStoryClick}
        onMessageAuthor={onMessageTeacher}
      />

      {/* Quick Study Shortcuts — 1-tap Instagram chip strip */}
      <div className="ig-study-strip" aria-label="Quick study shortcuts">
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('books')}>
          <BookOpen size={14} style={{ color: '#0095f6' }} /> Books 70K+
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('courses')}>
          <GraduationCap size={14} style={{ color: '#833ab4' }} /> Courses 128+
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('certificates')}>
          <Trophy size={14} style={{ color: '#d97706' }} /> Certificates
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('tests')}>
          <PlaySquare size={14} style={{ color: '#e1306c' }} /> Mock Tests
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('tutor')}>
          <Sparkles size={14} style={{ color: '#16a34a' }} /> AI Tutor
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('focus')}>
          <Timer size={14} style={{ color: '#f77737' }} /> Focus ({stats.streakDays}d)
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('games')}>
          <Sparkles size={14} style={{ color: '#7c3aed' }} /> Mind Games
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('jobs')}>
          <Briefcase size={14} style={{ color: '#0284c7' }} /> Govt Jobs
        </button>
        <button type="button" className="ig-study-pill" onClick={() => onNavigate('explore')}>
          <Search size={14} style={{ color: '#262626' }} /> Find People
        </button>
      </div>

      <div className="feed-layout">
        <div className="stack-md">
          {/* Quick Colorful Composer Strip */}
          <div className="surface stack-sm" style={{ padding: '14px 16px' }}>
            <div className="row" style={{ gap: 10 }}>
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} className="post-avatar" />
              ) : (
                <div className="post-avatar" style={{ background: user.avatarColor }}>
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                id="btn-feed-composer"
                onClick={() => onOpenCreate('note')}
                style={{
                  flex: 1,
                  textAlign: 'left',
                  padding: '10px 14px',
                  borderRadius: 999,
                  border: '1px solid var(--border-strong)',
                  background: 'var(--bg-subtle)',
                  color: 'var(--text-muted)',
                  fontSize: '0.88rem',
                }}
              >
                Share photo, video, notes, poll, or mock reel...
              </button>
            </div>
            <div className="row-wrap" style={{ gap: 6, paddingTop: 4 }}>
              <button className="btn btn-soft btn-sm" onClick={() => onOpenCreate('note')}>
                <FileText size={14} /> Photo / Video / Notes
              </button>
              <button className="btn btn-saffron btn-sm" onClick={() => onOpenCreate('poll')}>
                <Plus size={14} /> Poll
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => onOpenCreate('test')}>
                <PlaySquare size={14} /> Mock Reel
              </button>
              {isAdmin && (
                <button className="btn btn-sm" style={{ background: '#fef3c7', color: '#92400e' }} onClick={onOpenAdmin}>
                  <ShieldCheck size={14} /> Admin Panel
                </button>
              )}
            </div>
          </div>

          <div className="row-wrap" style={{ justifyContent: 'space-between', gap: 8 }}>
            <div style={{ position: 'relative', flex: '1 1 220px' }}>
              <Search size={15} style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                id="feed-search-input"
                className="input"
                style={{ paddingLeft: 34, paddingTop: 7, paddingBottom: 7, fontSize: '0.86rem' }}
                placeholder={`Search ${totalCommunityPosts.toLocaleString()}+ posts, topics, JEE, NEET, UPSC...`}
                value={feedSearch}
                onChange={(e) => onFeedSearchChange(e.target.value)}
              />
            </div>
            <span className="tag tag-green">{totalCommunityPosts.toLocaleString()}+ Posts</span>
          </div>

          <div className="chip-row">
            {[
              { id: 'all', label: 'All Feed' },
              { id: 'photo', label: 'Photos & Updates' },
              { id: 'book', label: 'Book Posts' },
              { id: 'note', label: 'Notes & Files' },
              { id: 'poll', label: 'Polls' },
              { id: 'test', label: 'Mock Tests' },
            ].map((f) => (
              <button
                key={f.id}
                className={`chip ${filter === f.id ? 'active' : ''}`}
                onClick={() => setFilter(f.id as typeof filter)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {filtered.map((post) => {
            const commentsOpen = openCommentsFor === post.id;
            const totalVotes = (post.pollOptions || []).reduce((acc, o) => acc + o.votes, 0);
            const linkedBook = post.bookId ? books.find((b) => b.id === post.bookId) : undefined;

            return (
              <article key={post.id} className="post-card">
                <div className="post-header">
                  <div className="row" style={{ gap: 10, minWidth: 0, flex: 1 }}>
                    {post.authorPhotoUrl ? (
                      <img src={post.authorPhotoUrl} alt={post.authorName} className="post-avatar story-ring-sm" />
                    ) : (
                      <div className="post-avatar" style={{ background: post.avatarColor }}>
                        {post.authorName.slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div className="post-author-name" style={{ flexWrap: 'wrap' }}>
                        <span>{post.authorName}</span>
                        {post.isDeveloper ? (
                          <span className="dev-badge"><Code2 size={11} /> Verified Dev</span>
                        ) : (
                          post.authorRole === 'teacher' && (
                            <span className="verified-badge"><BadgeCheck size={12} /> Teacher</span>
                          )
                        )}
                        {post.pinned && (
                          <span className="tag tag-saffron" style={{ fontSize: '0.66rem', padding: '1px 6px' }}>
                            <Pin size={10} /> Pinned
                          </span>
                        )}
                      </div>
                      <div className="post-author-meta">
                        {post.authorQualification} • {COURSE_MAP[post.courseId].shortName}
                      </div>
                    </div>
                  </div>
                  <div className="row" style={{ gap: 4, flexShrink: 0 }}>
                    {isAdmin && (
                      <>
                        <button className="btn-icon" style={{ width: 30, height: 30 }} onClick={() => onTogglePinPost(post.id)} title="Admin Pin/Unpin">
                          <Pin size={14} />
                        </button>
                        <button className="btn-icon" style={{ width: 30, height: 30, color: 'var(--accent-danger)' }} onClick={() => onDeletePost(post.id)} title="Admin Delete">
                          <Trash2 size={14} />
                        </button>
                      </>
                    )}
                    {post.authorId !== user.id && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => onMessageTeacher(post.authorId, post.authorName)}
                      >
                        <MessageCircle size={15} /> DM
                      </button>
                    )}
                  </div>
                </div>

                {/* Instagram Full-Bleed Photo / Video Post */}
                {post.type === 'photo' && post.mediaUrl && (
                  <div
                    className="ig-media-wrap"
                    onDoubleClick={() => triggerDoubleTapLike(post)}
                  >
                    {post.mediaType === 'video' ? (
                      <video src={post.mediaUrl} controls playsInline className="ig-media" />
                    ) : (
                      <img src={post.mediaUrl} alt={post.title} className="ig-media" />
                    )}
                    {burstId === post.id && (
                      <div className="heart-burst" aria-hidden="true">
                        <Heart size={84} fill="#ff3040" color="#ff3040" />
                      </div>
                    )}
                  </div>
                )}

                {post.type === 'photo' && (
                  <div style={{ padding: '12px 16px 4px' }}>
                    <strong style={{ fontSize: '0.96rem', display: 'block', marginBottom: 4 }}>{post.title}</strong>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>{post.caption}</p>
                  </div>
                )}

                {post.type !== 'photo' && (
                  <div style={{ padding: '0 16px 12px', fontSize: '0.92rem', color: 'var(--text-primary)', whiteSpace: 'pre-wrap' }}>
                    {post.caption}
                  </div>
                )}

                {post.type === 'book' && (
                  <div className="post-media-book" style={{ background: post.coverColor || '#14533C' }}>
                    <div className="row-between">
                      <span style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', opacity: 0.92 }}>
                        {post.bookSource || 'Official Free Book'} • {post.subject}
                      </span>
                      <span className="tag" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff' }}>FREE</span>
                    </div>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.38rem', color: '#fffdf8', marginBottom: 12 }}>
                        {post.title}
                      </h3>
                      <div className="row-wrap" style={{ gap: 8 }}>
                        {linkedBook && (
                          <button
                            className="btn btn-sm"
                            style={{ background: '#fffdf8', color: '#14533C' }}
                            onClick={() => onReadBook(linkedBook)}
                          >
                            <BookOpen size={14} /> Read Inside App
                          </button>
                        )}
                        {post.bookOfficialUrl && (
                          <a
                            href={post.bookOfficialUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="btn btn-sm"
                            style={{ background: 'rgba(255,255,255,0.2)', color: '#fffdf8' }}
                          >
                            <ExternalLink size={14} /> Official PDF
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {post.type === 'note' && (
                  <div className="post-media-note stack-sm">
                    <div className="row-between">
                      <div className="row" style={{ gap: 8 }}>
                        <FileText size={18} style={{ color: 'var(--brand-text)' }} />
                        <strong>{post.title}</strong>
                      </div>
                      <span className="tag tag-green">Notes</span>
                    </div>
                    {post.attachmentType === 'image' && post.attachmentUrl && (
                      <img
                        src={post.attachmentUrl}
                        alt={post.title}
                        style={{ width: '100%', maxHeight: 360, objectFit: 'cover', borderRadius: 10, border: '1px solid var(--border-light)' }}
                      />
                    )}
                    {post.attachmentType === 'video' && post.attachmentUrl && (
                      <video src={post.attachmentUrl} controls playsInline style={{ width: '100%', maxHeight: 340, borderRadius: 10, background: '#000' }} />
                    )}
                    {post.attachmentName && (
                      <div className="row-between" style={{ padding: '8px 10px', background: 'var(--bg-surface)', borderRadius: 8, border: '1px solid var(--border-light)' }}>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', wordBreak: 'break-all' }}>
                          {post.attachmentName}
                        </span>
                        {post.attachmentUrl ? (
                          <a href={post.attachmentUrl} download={post.attachmentName} className="btn btn-soft btn-sm">
                            <Download size={13} /> Download
                          </a>
                        ) : (
                          <button className="btn btn-soft btn-sm" onClick={() => onNavigate('pdf')}>
                            Export PDF
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {post.type === 'poll' && post.pollOptions && (
                  <div className="post-media-note stack-sm">
                    <strong>{post.title}</strong>
                    <div className="stack-sm">
                      {post.pollOptions.map((opt) => {
                        const pct = totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
                        const isVoted = post.votedOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            className={`post-poll-opt ${isVoted ? 'voted' : ''}`}
                            onClick={() => onVotePoll(post.id, opt.id)}
                          >
                            {post.votedOptionId && (
                              <span className="post-poll-bar" style={{ width: `${pct}%` }} />
                            )}
                            <span className="post-poll-content">{opt.text}</span>
                            {post.votedOptionId && (
                              <span className="post-poll-content" style={{ fontWeight: 700, color: 'var(--brand-text)' }}>
                                {pct}%
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {totalVotes} votes {post.votedOptionId ? '• You voted' : '• Tap an option to vote'}
                    </div>
                  </div>
                )}

                {post.type === 'test' && (
                  <div className="post-media-book" style={{ background: 'linear-gradient(145deg, #0284c7, #059669)' }}>
                    <span className="tag" style={{ background: 'rgba(255,255,255,0.22)', color: '#fff', alignSelf: 'flex-start' }}>
                      New Mock Test Reel
                    </span>
                    <div>
                      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem', color: '#fff', marginBottom: 10 }}>
                        {post.title}
                      </h3>
                      <button
                        className="btn btn-sm"
                        style={{ background: '#fffdf8', color: '#0f5c41' }}
                        onClick={onOpenReels}
                      >
                        <PlaySquare size={14} /> Attempt in Reels
                      </button>
                    </div>
                  </div>
                )}

                <div className="post-actions">
                  <div className="row" style={{ gap: 2 }}>
                    <button
                      id={`like-post-${post.id}`}
                      className={`action-btn ${post.likedByMe ? 'liked' : ''}`}
                      onClick={() => onToggleLike(post.id)}
                    >
                      <Heart size={19} fill={post.likedByMe ? '#ef4444' : 'none'} />
                      {post.likes.toLocaleString()}
                    </button>
                    <button
                      id={`comment-toggle-${post.id}`}
                      className="action-btn"
                      onClick={() => setOpenCommentsFor(commentsOpen ? null : post.id)}
                    >
                      <MessageCircle size={19} />
                      {post.comments.length}
                    </button>
                    <button
                      className="action-btn"
                      onClick={() => {
                        navigator.clipboard?.writeText(`${post.title} — on TotalBook`).catch(() => undefined);
                        onNotify('Link Copied', 'Share with classmates!');
                      }}
                    >
                      <Share2 size={18} />
                    </button>
                  </div>
                  <button
                    className={`action-btn ${post.savedByMe ? 'saved' : ''}`}
                    onClick={() => onToggleSave(post.id)}
                    aria-label="Bookmark post"
                  >
                    <Bookmark size={19} fill={post.savedByMe ? 'var(--brand-text)' : 'none'} />
                  </button>
                </div>

                {commentsOpen && (
                  <div className="post-comments">
                    {post.comments.length === 0 ? (
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                        Be the first to comment or share your score!
                      </div>
                    ) : (
                      post.comments.map((cm) => (
                        <div key={cm.id} style={{ fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <div className="row-wrap" style={{ gap: 6 }}>
                            <strong>{cm.authorName}</strong>
                            {cm.authorRole === 'teacher' && (
                              <span className="verified-badge" style={{ fontSize: '0.64rem' }}>Teacher</span>
                            )}
                            {cm.scoreBadge && (
                              <span className="score-badge-pill">
                                <Trophy size={11} /> {cm.scoreBadge}
                              </span>
                            )}
                          </div>
                          <span style={{ color: 'var(--text-secondary)' }}>{cm.text}</span>
                        </div>
                      ))
                    )}

                    <form
                      className="stack-sm"
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSubmitComment(post.id);
                      }}
                    >
                      <div className="row" style={{ gap: 8 }}>
                        <input
                          className="input"
                          style={{ padding: '7px 11px', fontSize: '0.86rem' }}
                          placeholder="Write a comment..."
                          value={commentDraft[post.id] || ''}
                          onChange={(e) => setCommentDraft((prev) => ({ ...prev, [post.id]: e.target.value }))}
                        />
                        <button type="submit" className="btn btn-primary btn-sm" aria-label="Post comment">
                          <Send size={14} />
                        </button>
                      </div>
                      <label className="row" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', cursor: 'pointer', gap: 6 }}>
                        <input
                          type="checkbox"
                          checked={Boolean(attachScoreFor[post.id])}
                          onChange={(e) => setAttachScoreFor((prev) => ({ ...prev, [post.id]: e.target.checked }))}
                        />
                        <span>Attach score: <strong style={{ color: 'var(--accent-saffron-text)' }}>{latestScoreBadge}</strong></span>
                      </label>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
          {hasMorePosts && (
            <div style={{ textAlign: 'center', padding: '8px 0 18px' }}>
              <button id="btn-load-more-posts" className="btn btn-secondary" onClick={onLoadMorePosts}>
                Load More Posts ({totalCommunityPosts.toLocaleString()}+ total)
              </button>
            </div>
          )}
        </div>

        {/* Authentic Instagram Desktop Right Rail */}
        <aside className="ig-right-rail">
          {/* Current User Row */}
          <div className="ig-switch-row">
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="row"
              style={{ gap: 12, background: 'none', border: 'none', padding: 0, textAlign: 'left', minWidth: 0, flex: 1, cursor: 'pointer' }}
            >
              {user.photoUrl ? (
                <img src={user.photoUrl} alt={user.name} className="post-avatar" style={{ width: 46, height: 46 }} />
              ) : (
                <div className="post-avatar" style={{ width: 46, height: 46, background: user.avatarColor }}>
                  {user.name.slice(0, 1).toUpperCase()}
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.username || 'student'}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {user.name}
                </div>
              </div>
            </button>
            <button type="button" className="ig-inline-link" onClick={() => onNavigate('profile')}>
              Profile
            </button>
          </div>

          {/* Suggested for you Header */}
          <div className="row-between" style={{ padding: '0 2px' }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-muted)' }}>Suggested for you</span>
            <button type="button" className="ig-inline-link muted" onClick={() => onNavigate('explore')}>
              See All
            </button>
          </div>

          {/* Featured Dev Support + Verified Educators */}
          <div className="stack-sm" style={{ gap: 12 }}>
            <div className="ig-suggest-row">
              <div className="row" style={{ gap: 10, minWidth: 0, flex: 1, flexWrap: 'nowrap' }}>
                <img src="./assets/dp-ankit.jpg" alt="Mr. Ankit Dangi" className="post-avatar" style={{ width: 40, height: 40, border: '2px solid #f59e0b' }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>ankit.dangi</span>
                    <Code2 size={13} style={{ color: '#d97706', flexShrink: 0 }} />
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Founder &amp; Verified Dev</div>
                </div>
              </div>
              <button
                id="btn-support-ankit"
                type="button"
                className="ig-inline-link"
                onClick={() => onMessageTeacher('dev-ankit', 'Mr. Ankit Dangi')}
              >
                Support
              </button>
            </div>

            {teachers.filter((tc) => !tc.isDeveloper).slice(0, 5).map((tch) => (
              <div key={tch.id} className="ig-suggest-row">
                <div className="row" style={{ gap: 10, minWidth: 0, flex: 1, flexWrap: 'nowrap' }}>
                  {tch.photoUrl ? (
                    <img src={tch.photoUrl} alt={tch.name} className="post-avatar" style={{ width: 40, height: 40 }} />
                  ) : (
                    <div className="post-avatar" style={{ width: 40, height: 40, background: tch.avatarColor }}>
                      {tch.name.slice(0, 1)}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {tch.name}
                      </span>
                      {tch.verified && <BadgeCheck size={13} style={{ color: '#0095f6', flexShrink: 0 }} />}
                    </div>
                    <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {tch.qualification}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="ig-inline-link"
                  onClick={() => onMessageTeacher(tch.id, tch.name)}
                >
                  Message
                </button>
              </div>
            ))}
          </div>

          {isAdmin && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenAdmin}>
              <ShieldCheck size={14} /> Open Admin Console
            </button>
          )}

          {/* Minimal Instagram-Style Footer */}
          <div className="ig-footer-links">
            <button type="button" onClick={() => onNavigate('books')}>Books</button> ·{' '}
            <button type="button" onClick={() => onNavigate('courses')}>Courses</button> ·{' '}
            <button type="button" onClick={() => onNavigate('certificates')}>Certificates</button> ·{' '}
            <button type="button" onClick={() => onNavigate('tests')}>Mock Tests</button> ·{' '}
            <button type="button" onClick={() => onNavigate('jobs')}>Jobs</button> ·{' '}
            <button type="button" onClick={() => onNavigate('games')}>Games</button> ·{' '}
            <button type="button" onClick={() => onNavigate('leaderboard')}>Leaderboard</button> ·{' '}
            <button type="button" onClick={() => onNavigate('pdf')}>PDF Tools</button>
            <div style={{ marginTop: 10, fontSize: '0.68rem', letterSpacing: '0.03em' }}>
              © 2026 TOTALBOOK BY MR. ANKIT DANGI
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
