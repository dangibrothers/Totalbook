import { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Bookmark,
  Send,
  BadgeCheck,
  Trophy,
  X,
  ClipboardCheck,
  Plus,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import type { CourseId, LanguageCode, MockReel, TestAttempt } from '../types';
import { COURSE_MAP } from '../data/courses';

interface ReelsViewProps {
  reels: MockReel[];
  courseId: CourseId;
  language: LanguageCode;
  latestAttempt: TestAttempt | null;
  onToggleLike: (reelId: string) => void;
  onToggleSave: (reelId: string) => void;
  onAddComment: (reelId: string, text: string, scoreBadge?: string) => void;
  onMessageTeacher: (teacherId: string, teacherName: string) => void;
  onOpenFullTests: () => void;
  onCreateReel: () => void;
}

export function ReelsView({
  reels,
  courseId,
  language,
  latestAttempt,
  onToggleLike,
  onToggleSave,
  onAddComment,
  onMessageTeacher,
  onOpenFullTests,
  onCreateReel,
}: ReelsViewProps) {
  const [filter, setFilter] = useState<'all' | 'course'>('all');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [commentReelId, setCommentReelId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [attachScore, setAttachScore] = useState(true);

  const visibleReels =
    filter === 'course'
      ? reels.filter((r) => courseId === 'general' || r.courseId === courseId)
      : reels;

  const listToRender = visibleReels.length > 0 ? visibleReels : reels;
  const activeCommentReel = reels.find((r) => r.id === commentReelId) || null;
  const useHindi = language === 'hi' || language === 'hg';

  const latestScoreBadge = latestAttempt
    ? `Score ${latestAttempt.score}/${latestAttempt.maxScore}`
    : `${Object.keys(answers).length} Reels Solved`;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCommentReel) return;
    if (!commentText.trim() && !attachScore) return;
    onAddComment(
      activeCommentReel.id,
      commentText.trim() || 'Attempted this Mock Reel!',
      attachScore ? latestScoreBadge : undefined
    );
    setCommentText('');
  };

  return (
    <div className="reel-wrapper">
      {/* Top Bar Controls */}
      <div className="row-between" style={{ width: '100%', maxWidth: 440, gap: 8 }}>
        <div className="row" style={{ gap: 6 }}>
          <button
            className={`chip ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            For You
          </button>
          <button
            className={`chip ${filter === 'course' ? 'active' : ''}`}
            onClick={() => setFilter('course')}
          >
            {COURSE_MAP[courseId].shortName}
          </button>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <button className="btn btn-secondary btn-sm" onClick={onOpenFullTests}>
            <ClipboardCheck size={14} /> Full Test
          </button>
          <button className="btn btn-primary btn-sm" onClick={onCreateReel}>
            <Plus size={14} /> Create
          </button>
        </div>
      </div>

      {/* Vertical Snap-Scroll Reel Feed */}
      <div className="reel-shell" aria-label="Mock Test Reels">
        {listToRender.map((reel, idx) => {
          const picked = answers[reel.id];
          const answered = picked !== undefined;
          const isCorrect = picked === reel.correctIndex;

          return (
            <article key={reel.id} className="reel-card" style={{ background: reel.bgGradient }}>
              {/* Top Meta */}
              <div className="row-between" style={{ position: 'relative', zIndex: 2 }}>
                <div className="row" style={{ gap: 6 }}>
                  <span className="tag" style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}>
                    Reel {idx + 1}/{listToRender.length}
                  </span>
                  <span className="tag" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff' }}>
                    {reel.subject} • {reel.difficulty}
                  </span>
                </div>
              </div>

              {/* Center Interactive Quiz Question */}
              <div className="stack-md" style={{ position: 'relative', zIndex: 2 }}>
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.22rem, 3.8vw, 1.52rem)',
                    lineHeight: 1.35,
                    color: '#fffdf8',
                  }}
                >
                  {reel.question}
                </h2>

                <div className="stack-sm">
                  {reel.options.map((opt, optIdx) => {
                    let cls = 'reel-option';
                    if (answered) {
                      if (optIdx === reel.correctIndex) cls += ' correct';
                      else if (optIdx === picked) cls += ' wrong';
                    }
                    return (
                      <button
                        key={optIdx}
                        className={cls}
                        onClick={() => setAnswers((prev) => ({ ...prev, [reel.id]: optIdx }))}
                      >
                        <strong style={{ width: 22 }}>{String.fromCharCode(65 + optIdx)}.</strong>
                        <span style={{ flex: 1 }}>{opt}</span>
                        {answered && optIdx === reel.correctIndex && <CheckCircle2 size={17} />}
                        {answered && optIdx === picked && optIdx !== reel.correctIndex && <XCircle size={17} />}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    style={{
                      padding: '10px 13px',
                      borderRadius: 12,
                      background: 'rgba(0,0,0,0.34)',
                      backdropFilter: 'blur(6px)',
                      fontSize: '0.84rem',
                      lineHeight: 1.45,
                    }}
                  >
                    <strong>{isCorrect ? 'Correct! 🎉 ' : 'Explanation: '}</strong>
                    {useHindi ? reel.explanationHi : reel.explanationEn}
                  </div>
                )}
              </div>

              {/* Bottom Teacher Attribution */}
              <div className="row-between" style={{ position: 'relative', zIndex: 2 }}>
                <div className="row" style={{ gap: 9, minWidth: 0 }}>
                  {reel.authorPhotoUrl ? (
                    <img
                      src={reel.authorPhotoUrl}
                      alt={reel.authorName}
                      className="post-avatar"
                      style={{ width: 38, height: 38, border: '2px solid rgba(255,255,255,0.8)' }}
                    />
                  ) : (
                    <div className="post-avatar" style={{ width: 38, height: 38, background: reel.avatarColor, border: '2px solid rgba(255,255,255,0.6)' }}>
                      {reel.authorName.slice(0, 1)}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {reel.authorName}
                      {reel.authorRole === 'teacher' && <BadgeCheck size={14} color="#7CC4F8" />}
                    </div>
                    <div style={{ fontSize: '0.73rem', opacity: 0.85, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {reel.authorQualification}
                    </div>
                  </div>
                </div>
              </div>

              {/* Right-Side Social Action Rail */}
              <div className="reel-rail">
                <button
                  id={`reel-like-${reel.id}`}
                  className={`reel-rail-btn ${reel.likedByMe ? 'liked' : ''}`}
                  onClick={() => onToggleLike(reel.id)}
                >
                  <Heart size={20} fill={reel.likedByMe ? '#ff6b6b' : 'none'} />
                  <span>{reel.likes}</span>
                </button>
                <button
                  id={`reel-comment-${reel.id}`}
                  className="reel-rail-btn"
                  onClick={() => setCommentReelId(reel.id)}
                >
                  <MessageCircle size={20} />
                  <span>{reel.comments.length}</span>
                </button>
                <button
                  className="reel-rail-btn"
                  onClick={() => onToggleSave(reel.id)}
                >
                  <Bookmark size={20} fill={reel.savedByMe ? '#fffdf8' : 'none'} />
                  <span>Save</span>
                </button>
                <button
                  className="reel-rail-btn"
                  onClick={() => onMessageTeacher(reel.authorId, reel.authorName)}
                  title="Message Teacher"
                >
                  <Send size={18} />
                  <span>DM</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
        Scroll / swipe up & down for the next Mock Test Reel
      </p>

      {/* Comments & Score Share Sheet */}
      {activeCommentReel && (
        <div className="modal-backdrop" onClick={() => setCommentReelId(null)}>
          <div className="modal-card stack-md" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header" style={{ marginBottom: 0 }}>
              <div>
                <h3>Reel Comments ({activeCommentReel.comments.length})</h3>
                <p style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>{activeCommentReel.topic} by {activeCommentReel.authorName}</p>
              </div>
              <button className="btn-icon" onClick={() => setCommentReelId(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="stack-sm" style={{ maxHeight: 280, overflowY: 'auto' }}>
              {activeCommentReel.comments.length === 0 ? (
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)' }}>Share your score or trick for this question!</p>
              ) : (
                activeCommentReel.comments.map((cm) => (
                  <div key={cm.id} className="surface-subtle stack-sm" style={{ padding: '10px 12px', gap: 4 }}>
                    <div className="row-wrap" style={{ gap: 6 }}>
                      <strong style={{ fontSize: '0.86rem' }}>{cm.authorName}</strong>
                      {cm.scoreBadge && (
                        <span className="score-badge-pill">
                          <Trophy size={11} /> {cm.scoreBadge}
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{cm.text}</p>
                  </div>
                ))
              )}
            </div>

            <form className="stack-sm" onSubmit={handleCommentSubmit}>
              <label className="row" style={{ fontSize: '0.8rem', cursor: 'pointer', gap: 6 }}>
                <input type="checkbox" checked={attachScore} onChange={(e) => setAttachScore(e.target.checked)} />
                <span>Share my score badge: <strong style={{ color: 'var(--accent-saffron-text)' }}>{latestScoreBadge}</strong></span>
              </label>
              <div className="row" style={{ gap: 8 }}>
                <input
                  className="input"
                  placeholder="Write your comment or trick..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" aria-label="Post reel comment">
                  <Send size={15} />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
