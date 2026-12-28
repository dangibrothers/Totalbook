import { useState, useRef } from 'react';
import { X, FileText, BarChart3, PlaySquare, Sparkles, Upload } from 'lucide-react';
import type { CourseId, MockReel, SocialPost, StoryItem, UserProfile } from '../types';
import { COURSES } from '../data/courses';

export type CreateKind = 'note' | 'poll' | 'test' | 'story';

interface CreateModalProps {
  initialKind: CreateKind;
  user: UserProfile;
  onClose: () => void;
  onPublishPost: (post: SocialPost) => void;
  onPublishReel: (reel: MockReel) => void;
  onPublishStory: (story: StoryItem) => void;
}

const STORY_COLORS = ['#14533C', '#24567A', '#4B3A26', '#6B4217', '#1D4E4F', '#7A3E1D'];

export function CreateModal({
  initialKind,
  user,
  onClose,
  onPublishPost,
  onPublishReel,
  onPublishStory,
}: CreateModalProps) {
  const [kind, setKind] = useState<CreateKind>(initialKind);
  const [courseId, setCourseId] = useState<CourseId>(user.courseId);
  const [subject, setSubject] = useState('General');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');

  // Note attachment
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentType, setAttachmentType] = useState<'image' | 'pdf' | 'video' | 'file' | 'text'>('text');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Poll options
  const [pollOpts, setPollOpts] = useState(['', '', '']);

  // Mock Reel
  const [reelQ, setReelQ] = useState('');
  const [reelOpts, setReelOpts] = useState<[string, string, string, string]>(['', '', '', '']);
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');

  // Story
  const [storyText, setStoryText] = useState('');
  const [storyBg, setStoryBg] = useState(STORY_COLORS[0]);
  const [storyImg, setStoryImg] = useState('');
  const storyFileRef = useRef<HTMLInputElement | null>(null);

  const handleNoteFile = (file: File | null) => {
    if (!file) return;
    setAttachmentName(file.name);
    if (file.type.startsWith('image/')) setAttachmentType('image');
    else if (file.type.startsWith('video/')) setAttachmentType('video');
    else if (file.type === 'application/pdf') setAttachmentType('pdf');
    else setAttachmentType('file');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAttachmentUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleStoryFile = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setStoryImg(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date().toISOString();
    const baseAuthor = {
      authorId: user.id,
      authorName: user.name,
      authorRole: user.role,
      authorQualification:
        user.qualification || (user.role === 'teacher' ? 'TotalBook Educator' : 'Student'),
      avatarColor: user.avatarColor,
      authorPhotoUrl: user.photoUrl,
    };

    if (kind === 'note') {
      if (!title.trim()) return;
      onPublishPost({
        id: 'post-' + Date.now(),
        type: 'note',
        ...baseAuthor,
        title: title.trim(),
        caption: caption.trim() || 'Shared new study notes on TotalBook!',
        courseId,
        subject: subject.trim() || 'Notes',
        createdAt: now,
        likes: 1,
        likedByMe: true,
        comments: [],
        attachmentName: attachmentName || undefined,
        attachmentType: attachmentUrl ? attachmentType : 'text',
        attachmentUrl: attachmentUrl || undefined,
      });
      onClose();
      return;
    }

    if (kind === 'poll') {
      const valid = pollOpts.map((s) => s.trim()).filter(Boolean);
      if (!title.trim() || valid.length < 2) return;
      onPublishPost({
        id: 'poll-' + Date.now(),
        type: 'poll',
        ...baseAuthor,
        title: title.trim(),
        caption: caption.trim() || 'Vote and share your opinion in the comments!',
        courseId,
        subject: subject.trim() || 'Poll',
        createdAt: now,
        likes: 1,
        likedByMe: true,
        comments: [],
        pollOptions: valid.map((txt, idx) => ({ id: `po-${Date.now()}-${idx}`, text: txt, votes: 0 })),
      });
      onClose();
      return;
    }

    if (kind === 'test') {
      if (!reelQ.trim() || reelOpts.some((o) => !o.trim())) return;
      const newReelId = 'reel-' + Date.now();
      onPublishReel({
        id: newReelId,
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        authorQualification: baseAuthor.authorQualification,
        avatarColor: user.avatarColor,
        courseId,
        subject: subject.trim() || 'Quiz',
        topic: title.trim() || 'Quick Mock Drill',
        difficulty: 'medium',
        question: reelQ.trim(),
        options: [reelOpts[0].trim(), reelOpts[1].trim(), reelOpts[2].trim(), reelOpts[3].trim()],
        correctIndex: correctIdx,
        explanationEn: explanation.trim() || 'Great practice question! Check comments for tips.',
        explanationHi: explanation.trim() || 'Bahut badhiya practice sawaal! Comments mein apna score share karein.',
        bgGradient: `linear-gradient(160deg, ${storyBg} 0%, #101916 100%)`,
        likes: 1,
        likedByMe: true,
        comments: [],
        createdAt: now,
      });
      onPublishPost({
        id: 'post-test-' + Date.now(),
        type: 'test',
        ...baseAuthor,
        title: title.trim() || reelQ.trim().slice(0, 60),
        caption: `New interactive Mock Test Reel: "${reelQ.trim()}" — Attempt it in Reels and drop your score in comments!`,
        courseId,
        subject: subject.trim() || 'Mock Test',
        reelId: newReelId,
        createdAt: now,
        likes: 1,
        likedByMe: true,
        comments: [],
      });
      onClose();
      return;
    }

    if (kind === 'story') {
      if (!storyText.trim() && !storyImg) return;
      onPublishStory({
        id: 'st-' + Date.now(),
        authorId: user.id,
        authorName: user.name,
        authorRole: user.role,
        authorQualification: baseAuthor.authorQualification,
        avatarColor: user.avatarColor,
        photoUrl: user.photoUrl,
        text: storyText.trim() || 'Study update on TotalBook!',
        imageUrl: storyImg || undefined,
        bgColor: storyBg,
        createdAt: now,
        views: 1,
      });
      onClose();
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card stack-md" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <h2>Create on TotalBook</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div className="tabs" style={{ width: '100%', justifyContent: 'space-between' }}>
          <button type="button" className={`tab-btn ${kind === 'note' ? 'active' : ''}`} onClick={() => setKind('note')}>
            <FileText size={14} /> Notes
          </button>
          <button type="button" className={`tab-btn ${kind === 'poll' ? 'active' : ''}`} onClick={() => setKind('poll')}>
            <BarChart3 size={14} /> Poll
          </button>
          <button type="button" className={`tab-btn ${kind === 'test' ? 'active' : ''}`} onClick={() => setKind('test')}>
            <PlaySquare size={14} /> Mock Reel
          </button>
          <button type="button" className={`tab-btn ${kind === 'story' ? 'active' : ''}`} onClick={() => setKind('story')}>
            <Sparkles size={14} /> Story
          </button>
        </div>

        {kind !== 'story' && (
          <div className="grid-2">
            <div>
              <label className="field-label">Course</label>
              <select className="select" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
                {COURSES.map((c) => <option key={c.id} value={c.id}>{c.shortName}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Subject</label>
              <input className="input" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g. Physics, Polity" />
            </div>
          </div>
        )}

        {kind === 'note' && (
          <>
            <div>
              <label className="field-label">Note Title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Class 10 Light Chapter Formulas" />
            </div>
            <div>
              <label className="field-label">Summary / Caption</label>
              <textarea className="textarea" value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Write quick bullet points or tips..." />
            </div>
            <div className="dropzone" style={{ padding: '18px 14px' }} onClick={() => fileRef.current?.click()}>
              <Upload size={20} style={{ color: 'var(--brand-text)', marginBottom: 4 }} />
              <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                {attachmentName ? `Attached: ${attachmentName}` : 'Attach Photo, Video, GIF, PDF or Any File'}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="*/*"
                style={{ display: 'none' }}
                onChange={(e) => handleNoteFile(e.target.files?.[0] || null)}
              />
            </div>
          </>
        )}

        {kind === 'poll' && (
          <>
            <div>
              <label className="field-label">Poll Question</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Which mock test should we run tonight?" />
            </div>
            <div>
              <label className="field-label">Options (at least 2)</label>
              <div className="stack-sm">
                {pollOpts.map((opt, idx) => (
                  <input
                    key={idx}
                    className="input"
                    value={opt}
                    placeholder={`Option ${idx + 1}`}
                    onChange={(e) => {
                      const next = [...pollOpts];
                      next[idx] = e.target.value;
                      setPollOpts(next);
                    }}
                  />
                ))}
                {pollOpts.length < 4 && (
                  <button type="button" className="btn btn-ghost btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setPollOpts([...pollOpts, ''])}>
                    + Add Option
                  </button>
                )}
              </div>
            </div>
          </>
        )}

        {kind === 'test' && (
          <>
            <div>
              <label className="field-label">Reel Topic Title</label>
              <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 10-Second Ohm’s Law Challenge" />
            </div>
            <div>
              <label className="field-label">Question</label>
              <textarea className="textarea" style={{ minHeight: 74 }} value={reelQ} onChange={(e) => setReelQ(e.target.value)} required placeholder="Type your MCQ question..." />
            </div>
            <div className="stack-sm">
              <label className="field-label">4 Options (select the correct one)</label>
              {reelOpts.map((opt, idx) => (
                <div key={idx} className="row" style={{ gap: 8 }}>
                  <input
                    type="radio"
                    name="correct-reel"
                    checked={correctIdx === idx}
                    onChange={() => setCorrectIdx(idx)}
                    aria-label={`Mark option ${idx + 1} correct`}
                  />
                  <input
                    className="input"
                    value={opt}
                    required
                    placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                    onChange={(e) => {
                      const next = [...reelOpts] as [string, string, string, string];
                      next[idx] = e.target.value;
                      setReelOpts(next);
                    }}
                  />
                </div>
              ))}
            </div>
            <div>
              <label className="field-label">Short Explanation (shown after answer)</label>
              <input className="input" value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Why is this option correct?" />
            </div>
          </>
        )}

        {kind === 'story' && (
          <>
            <div>
              <label className="field-label">Story / Status Message</label>
              <textarea
                className="textarea"
                style={{ minHeight: 96 }}
                value={storyText}
                onChange={(e) => setStoryText(e.target.value)}
                placeholder="Share a daily study tip, target status, or achievement!"
              />
            </div>
            <div className="row-wrap" style={{ gap: 8 }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Card Color:</span>
              {STORY_COLORS.map((clr) => (
                <button
                  key={clr}
                  type="button"
                  onClick={() => setStoryBg(clr)}
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    background: clr,
                    border: storyBg === clr ? '3px solid var(--text-primary)' : '2px solid transparent',
                  }}
                />
              ))}
            </div>
            <button type="button" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => storyFileRef.current?.click()}>
              <Upload size={14} /> {storyImg ? 'Photo Added (Change)' : 'Add Story Photo (optional)'}
            </button>
            <input ref={storyFileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleStoryFile(e.target.files?.[0] || null)} />
          </>
        )}

        <div className="row" style={{ justifyContent: 'flex-end', paddingTop: 4 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button id="btn-publish-create" type="submit" className="btn btn-primary">
            Publish {kind === 'test' ? 'Mock Reel' : kind === 'poll' ? 'Poll' : kind === 'story' ? 'Story' : 'Notes'}
          </button>
        </div>
      </form>
    </div>
  );
}
