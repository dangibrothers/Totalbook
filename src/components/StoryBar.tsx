import { useState, useEffect } from 'react';
import { Plus, X, ChevronLeft, ChevronRight, MessageCircle, Eye, BadgeCheck } from 'lucide-react';
import type { StoryItem, UserProfile } from '../types';

interface StoryBarProps {
  user: UserProfile;
  stories: StoryItem[];
  onAddStoryClick: () => void;
  onMessageAuthor: (authorId: string, authorName: string) => void;
}

export function StoryBar({ user, stories, onAddStoryClick, onMessageAuthor }: StoryBarProps) {
  const [viewerIdx, setViewerIdx] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (viewerIdx === null) return;
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          setViewerIdx((cur) => {
            if (cur === null) return null;
            return cur < stories.length - 1 ? cur + 1 : null;
          });
          return 0;
        }
        return p + 2.5;
      });
    }, 150);
    return () => clearInterval(interval);
  }, [viewerIdx, stories.length]);

  const activeStory = viewerIdx !== null ? stories[viewerIdx] : null;

  return (
    <>
      <div className="stories-bar" aria-label="Study Stories">
        {/* Own Story Button */}
        <button id="btn-add-story" className="story-tile" onClick={onAddStoryClick}>
          <div className="story-ring own">
            {user.photoUrl ? (
              <img src={user.photoUrl} alt={user.name} className="story-ring-inner" />
            ) : (
              <div className="story-ring-inner" style={{ background: user.avatarColor }}>
                {user.name.slice(0, 1).toUpperCase()}
              </div>
            )}
            <span className="story-add-badge">
              <Plus size={13} />
            </span>
          </div>
          <span className="story-label">Your Story</span>
        </button>

        {stories.map((st, idx) => (
          <button
            key={st.id}
            id={`story-tile-${st.id}`}
            className="story-tile"
            onClick={() => setViewerIdx(idx)}
          >
            <div className="story-ring">
              {st.photoUrl ? (
                <img src={st.photoUrl} alt={st.authorName} className="story-ring-inner" />
              ) : (
                <div className="story-ring-inner" style={{ background: st.avatarColor }}>
                  {st.authorName.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <span className="story-label">{st.authorName}</span>
          </button>
        ))}
      </div>

      {activeStory && viewerIdx !== null && (
        <div className="story-viewer-backdrop" onClick={() => setViewerIdx(null)}>
          <div
            className="story-viewer-card"
            style={{
              background: activeStory.imageUrl
                ? '#111'
                : `linear-gradient(160deg, ${activeStory.bgColor} 0%, #111916 100%)`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {activeStory.imageUrl && (
              <img
                src={activeStory.imageUrl}
                alt="Story"
                style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.72 }}
              />
            )}

            {/* Progress & Header */}
            <div style={{ position: 'relative', zIndex: 2 }} className="stack-sm">
              <div className="row" style={{ gap: 5 }}>
                {stories.map((s, i) => (
                  <div key={s.id} className="story-progress-track">
                    <div
                      className="story-progress-fill"
                      style={{ width: i < viewerIdx ? '100%' : i === viewerIdx ? `${progress}%` : '0%' }}
                    />
                  </div>
                ))}
              </div>
              <div className="row-between" style={{ marginTop: 4 }}>
                <div className="row" style={{ gap: 9 }}>
                  <div className="post-avatar" style={{ width: 34, height: 34, background: activeStory.avatarColor }}>
                    {activeStory.authorName.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 5 }}>
                      {activeStory.authorName}
                      {activeStory.authorRole === 'teacher' && <BadgeCheck size={14} color="#7CC4F8" />}
                    </div>
                    <div style={{ fontSize: '0.73rem', opacity: 0.85 }}>{activeStory.authorQualification}</div>
                  </div>
                </div>
                <button
                  onClick={() => setViewerIdx(null)}
                  style={{ border: 'none', background: 'rgba(0,0,0,0.35)', color: '#fff', borderRadius: '50%', width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                  aria-label="Close story"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '0 10px' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', lineHeight: 1.45, textShadow: '0 2px 12px rgba(0,0,0,0.4)' }}>
                {activeStory.text}
              </p>
            </div>

            {/* Controls */}
            <div style={{ position: 'relative', zIndex: 2 }} className="row-between">
              <div className="row" style={{ gap: 6, fontSize: '0.78rem', opacity: 0.85 }}>
                <Eye size={14} /> {activeStory.views} views
              </div>
              <div className="row" style={{ gap: 8 }}>
                {activeStory.authorId !== user.id && (
                  <button
                    className="btn btn-sm"
                    style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', backdropFilter: 'blur(8px)' }}
                    onClick={() => {
                      setViewerIdx(null);
                      onMessageAuthor(activeStory.authorId, activeStory.authorName);
                    }}
                  >
                    <MessageCircle size={14} /> Reply DM
                  </button>
                )}
                <button
                  className="btn-icon"
                  style={{ color: '#fff', background: 'rgba(0,0,0,0.25)' }}
                  disabled={viewerIdx === 0}
                  onClick={() => setViewerIdx((i) => Math.max(0, (i ?? 0) - 1))}
                  aria-label="Previous story"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className="btn-icon"
                  style={{ color: '#fff', background: 'rgba(0,0,0,0.25)' }}
                  disabled={viewerIdx === stories.length - 1}
                  onClick={() => setViewerIdx((i) => Math.min(stories.length - 1, (i ?? 0) + 1))}
                  aria-label="Next story"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
