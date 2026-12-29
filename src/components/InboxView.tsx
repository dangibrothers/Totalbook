import { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Send,
  Copy,
  Pin,
  Users,
  X,
  Check,
  CheckCheck,
  BadgeCheck,
  MessageCircle,
  Paperclip,
  Image as ImageIcon,
  Download,
  FileText,
  Smile,
  Code2,
} from 'lucide-react';
import type {
  ChatAttachment,
  ChatMessage,
  CourseId,
  DirectThread,
  StudyGroup,
  UserProfile,
} from '../types';
import { COURSES, COURSE_MAP } from '../data/courses';

interface InboxViewProps {
  user: UserProfile;
  dmThreads: DirectThread[];
  groups: StudyGroup[];
  initialThreadKey?: string;
  onSendDm: (threadId: string, text: string, extra?: Pick<ChatMessage, 'attachment' | 'gifSticker'>) => void;
  onSendGroupMsg: (
    groupId: string,
    text: string,
    tag?: 'note' | 'score' | 'doubt',
    extra?: Pick<ChatMessage, 'attachment' | 'gifSticker'>
  ) => void;
  onReactGroupMsg: (groupId: string, msgId: string, emoji: string) => void;
  onTogglePin: (groupId: string, msgId: string) => void;
  onCreateGroup: (name: string, courseId: CourseId, description: string) => void;
  onMarkThreadSeen?: (threadId: string) => void;
  onNotify: (title: string, body: string) => void;
}

const GIF_STICKERS = [
  { id: 'g1', emoji: '🔥', label: 'Full Focus!', bg: 'linear-gradient(135deg,#f97316,#dc2626)' },
  { id: 'g2', emoji: '🚀', label: 'Exam Ready', bg: 'linear-gradient(135deg,#0284c7,#0f766e)' },
  { id: 'g3', emoji: '💯', label: 'Top Score!', bg: 'linear-gradient(135deg,#059669,#15803d)' },
  { id: 'g4', emoji: '📚', label: 'Padhai Mode', bg: 'linear-gradient(135deg,#b45309,#eab308)' },
  { id: 'g5', emoji: '🎉', label: 'Congrats!', bg: 'linear-gradient(135deg,#e11d48,#f97316)' },
  { id: 'g6', emoji: '🤝', label: 'Thank You Sir', bg: 'linear-gradient(135deg,#0f766e,#0ea5e9)' },
  { id: 'g7', emoji: '🤔', label: 'Doubt Hai!', bg: 'linear-gradient(135deg,#475569,#0f172a)' },
  { id: 'g8', emoji: '✅', label: 'Done Revision', bg: 'linear-gradient(135deg,#16a34a,#047857)' },
];

function formatBytes(n?: number): string {
  if (!n) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatClock(iso?: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

function formatPresence(online?: boolean, lastActive?: string): { text: string; isOnline: boolean } {
  if (online) return { text: 'Active now', isOnline: true };
  if (!lastActive) return { text: 'Active recently', isOnline: false };
  const diffMin = Math.max(0, Math.floor((Date.now() - new Date(lastActive).getTime()) / 60000));
  if (diffMin < 2) return { text: 'Active now', isOnline: true };
  if (diffMin < 60) return { text: `Last seen ${diffMin}m ago`, isOnline: false };
  const hrs = Math.floor(diffMin / 60);
  if (hrs < 24) return { text: `Last seen ${hrs}h ago`, isOnline: false };
  return { text: `Last seen ${Math.floor(hrs / 24)}d ago`, isOnline: false };
}

export function InboxView({
  user,
  dmThreads,
  groups,
  initialThreadKey,
  onSendDm,
  onSendGroupMsg,
  onReactGroupMsg,
  onTogglePin,
  onCreateGroup,
  onMarkThreadSeen,
  onNotify,
}: InboxViewProps) {
  const [filter, setFilter] = useState<'all' | 'dm' | 'group'>('all');
  const [activeKey, setActiveKey] = useState<string>(
    initialThreadKey || (dmThreads[0] ? `dm:${dmThreads[0].id}` : `grp:${groups[0]?.id}`)
  );
  const [composer, setComposer] = useState('');
  const [msgTag, setMsgTag] = useState<'doubt' | 'note' | undefined>(undefined);
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [showGifTray, setShowGifTray] = useState(false);
  const [gifUrlDraft, setGifUrlDraft] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCourse, setNewCourse] = useState<CourseId>(user.courseId);
  const [newDesc, setNewDesc] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialThreadKey) setActiveKey(initialThreadKey);
  }, [initialThreadKey]);

  const isDm = activeKey.startsWith('dm:');
  const activeId = activeKey.slice(isDm ? 3 : 4);
  const activeDm = isDm ? dmThreads.find((d) => d.id === activeId) : undefined;
  const activeGroup = !isDm ? groups.find((g) => g.id === activeId) : undefined;

  useEffect(() => {
    if (activeDm && onMarkThreadSeen) {
      onMarkThreadSeen(activeDm.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDm?.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeKey, activeDm?.messages.length, activeGroup?.messages.length]);

  const readFileAsAttachment = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const mime = file.type || 'application/octet-stream';
      const kind: ChatAttachment['kind'] =
        mime === 'image/gif'
          ? 'gif'
          : mime.startsWith('image/')
            ? 'image'
            : mime.startsWith('video/')
              ? 'video'
              : 'file';
      setPendingAttachment({
        name: file.name || `paste-${Date.now()}.${kind === 'gif' ? 'gif' : 'png'}`,
        mimeType: mime,
        sizeBytes: file.size,
        dataUrl: reader.result,
        kind,
      });
    };
    reader.readAsDataURL(file);
  };

  // Supports Google Keyboard / Gboard GIF & clipboard image paste directly into chat!
  const handleComposerPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const mediaItem = items.find(
      (it) => it.kind === 'file' && (it.type.startsWith('image/') || it.type.startsWith('video/'))
    );
    if (mediaItem) {
      const f = mediaItem.getAsFile();
      if (f) {
        e.preventDefault();
        readFileAsAttachment(f);
        onNotify('Media Attached!', 'Ready to send your GIF / photo / video.');
      }
    }
  };

  const dispatchMessage = (
    text: string,
    extra?: Pick<ChatMessage, 'attachment' | 'gifSticker'>
  ) => {
    if (activeDm) {
      onSendDm(activeDm.id, text, extra);
    } else if (activeGroup) {
      onSendGroupMsg(activeGroup.id, text, msgTag, extra);
      setMsgTag(undefined);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composer.trim() && !pendingAttachment) return;
    dispatchMessage(composer.trim(), pendingAttachment ? { attachment: pendingAttachment } : undefined);
    setComposer('');
    setPendingAttachment(null);
  };

  const handleSendSticker = (sticker: (typeof GIF_STICKERS)[number]) => {
    dispatchMessage('', { gifSticker: { label: sticker.label, emoji: sticker.emoji, bg: sticker.bg } });
    setShowGifTray(false);
  };

  const handleSendGifUrl = () => {
    const url = gifUrlDraft.trim();
    if (!url) return;
    dispatchMessage('', {
      attachment: {
        name: 'shared.gif',
        mimeType: 'image/gif',
        dataUrl: url,
        kind: 'gif',
      },
    });
    setGifUrlDraft('');
    setShowGifTray(false);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateGroup(newName.trim(), newCourse, newDesc.trim() || 'Study circle on TotalBook.');
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
  };

  const copyInvite = async () => {
    if (!activeGroup) return;
    try {
      await navigator.clipboard.writeText(`Join "${activeGroup.name}" on TotalBook (code: ${activeGroup.inviteCode})`);
    } catch {
      // ignore
    }
    setCopiedCode(true);
    onNotify('Invite Copied', `Share code ${activeGroup.inviteCode}!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const renderMessageContent = (msg: ChatMessage, mine: boolean) => (
    <>
      {msg.gifSticker && (
        <div className="gif-sticker-bubble" style={{ background: msg.gifSticker.bg }}>
          <span className="gif-sticker-emoji">{msg.gifSticker.emoji}</span>
          <strong>{msg.gifSticker.label}</strong>
          <span className="gif-pill-tag">GIF</span>
        </div>
      )}

      {msg.attachment && (msg.attachment.kind === 'image' || msg.attachment.kind === 'gif') && (
        <div style={{ position: 'relative', marginTop: 2 }}>
          <img
            src={msg.attachment.dataUrl}
            alt={msg.attachment.name}
            style={{ width: '100%', maxWidth: 260, maxHeight: 260, objectFit: 'cover', borderRadius: 10, display: 'block' }}
          />
          <a
            href={msg.attachment.dataUrl}
            download={msg.attachment.name}
            className="msg-dl-btn"
            title="Download locally"
          >
            <Download size={13} /> Save
          </a>
        </div>
      )}

      {msg.attachment && msg.attachment.kind === 'video' && (
        <div className="stack-sm" style={{ gap: 6, marginTop: 2 }}>
          <video
            src={msg.attachment.dataUrl}
            controls
            playsInline
            style={{ width: '100%', maxWidth: 270, maxHeight: 220, borderRadius: 10, background: '#000' }}
          />
          <a
            href={msg.attachment.dataUrl}
            download={msg.attachment.name}
            className="btn btn-sm"
            style={{ alignSelf: 'flex-start', background: mine ? 'rgba(255,255,255,0.2)' : 'var(--bg-surface)', color: mine ? '#fff' : 'var(--text-primary)' }}
          >
            <Download size={13} /> Download Video
          </a>
        </div>
      )}

      {msg.attachment && msg.attachment.kind === 'file' && (
        <div
          className="row-between"
          style={{
            gap: 10,
            padding: '9px 11px',
            borderRadius: 10,
            background: mine ? 'rgba(255,255,255,0.16)' : 'var(--bg-surface)',
            border: mine ? 'none' : '1px solid var(--border-light)',
            marginTop: 2,
          }}
        >
          <div className="row" style={{ gap: 8, minWidth: 0 }}>
            <FileText size={19} style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.83rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 160 }}>
                {msg.attachment.name}
              </div>
              <div style={{ fontSize: '0.7rem', opacity: 0.78 }}>
                {formatBytes(msg.attachment.sizeBytes) || 'File attachment'}
              </div>
            </div>
          </div>
          <a
            href={msg.attachment.dataUrl}
            download={msg.attachment.name}
            className="btn btn-sm"
            style={{
              background: mine ? '#fffdf8' : 'var(--brand-soft)',
              color: '#14533C',
              padding: '5px 9px',
            }}
            aria-label={`Download ${msg.attachment.name}`}
          >
            <Download size={14} />
          </a>
        </div>
      )}

      {msg.text && <div style={{ fontSize: '0.91rem', whiteSpace: 'pre-wrap', marginTop: msg.attachment ? 4 : 0 }}>{msg.text}</div>}
    </>
  );

  const showDms = filter === 'all' || filter === 'dm';
  const showGroups = filter === 'all' || filter === 'group';

  return (
    <div className="stack-md">
      <div className="section-header" style={{ marginBottom: 4 }}>
        <div>
          <h1>Inbox</h1>
          <p className="page-subtitle">
            Send photos, videos, GIFs (Gboard supported!), & any file with local download.
          </p>
        </div>
        <button id="btn-inbox-create-group" className="btn btn-primary btn-sm" onClick={() => setShowCreate(true)}>
          <Plus size={15} /> New Group
        </button>
      </div>

      <div className="tabs">
        <button className={`tab-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All ({dmThreads.length + groups.length})
        </button>
        <button className={`tab-btn ${filter === 'dm' ? 'active' : ''}`} onClick={() => setFilter('dm')}>
          <MessageCircle size={14} /> DMs & Support ({dmThreads.length})
        </button>
        <button className={`tab-btn ${filter === 'group' ? 'active' : ''}`} onClick={() => setFilter('group')}>
          <Users size={14} /> Groups ({groups.length})
        </button>
      </div>

      <div className="groups-layout">
        <aside className="groups-list-pane">
          {showDms && (
            <>
              <div style={{ padding: '10px 14px', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-light)' }}>
                DEVELOPER SUPPORT & TEACHERS
              </div>
              {dmThreads.map((dm) => (
                <button
                  key={dm.id}
                  id={`dm-item-${dm.id}`}
                  className={`group-item ${activeKey === `dm:${dm.id}` ? 'active' : ''}`}
                  onClick={() => setActiveKey(`dm:${dm.id}`)}
                >
                  <div className="row" style={{ gap: 9, flexWrap: 'nowrap' }}>
                    {dm.photoUrl ? (
                      <img src={dm.photoUrl} alt={dm.peerName} className="post-avatar" style={{ width: 36, height: 36 }} />
                    ) : (
                      <div className="post-avatar" style={{ width: 36, height: 36, fontSize: '0.8rem', background: dm.avatarColor }}>
                        {dm.peerName.slice(0, 1)}
                      </div>
                    )}
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                        <strong style={{ fontSize: '0.86rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {dm.peerName}
                        </strong>
                        {dm.isDeveloper ? (
                          <Code2 size={13} style={{ color: '#d97706', flexShrink: 0 }} />
                        ) : (
                          dm.peerRole === 'teacher' && <BadgeCheck size={13} style={{ color: '#0284c7', flexShrink: 0 }} />
                        )}
                      </div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {dm.messages[dm.messages.length - 1]?.text || dm.messages[dm.messages.length - 1]?.attachment?.name || dm.peerSubject}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </>
          )}

          {showGroups && (
            <>
              <div style={{ padding: '10px 14px', fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-muted)', borderBottom: '1px solid var(--border-light)' }}>
                STUDY GROUPS
              </div>
              {groups.map((grp) => (
                <button
                  key={grp.id}
                  id={`group-item-${grp.id}`}
                  className={`group-item ${activeKey === `grp:${grp.id}` ? 'active' : ''}`}
                  onClick={() => setActiveKey(`grp:${grp.id}`)}
                >
                  <div className="row-between" style={{ flexWrap: 'nowrap', gap: 6 }}>
                    <strong style={{ fontSize: '0.87rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
                      {grp.name}
                    </strong>
                    <span className="tag" style={{ fontSize: '0.67rem', padding: '1px 6px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                      {COURSE_MAP[grp.courseId].shortName}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {grp.messages[grp.messages.length - 1]?.text || grp.description}
                  </div>
                </button>
              ))}
            </>
          )}
        </aside>

        <section className="chat-pane">
          {activeDm && (
            <>
              <div className="chat-header">
                <div className="row" style={{ gap: 10, minWidth: 0 }}>
                  {activeDm.photoUrl ? (
                    <img src={activeDm.photoUrl} alt={activeDm.peerName} className="post-avatar" style={{ width: 40, height: 40 }} />
                  ) : (
                    <div className="post-avatar" style={{ width: 40, height: 40, background: activeDm.avatarColor }}>
                      {activeDm.peerName.slice(0, 1)}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div className="row-wrap" style={{ gap: 5 }}>
                      <strong style={{ fontSize: '0.94rem' }}>{activeDm.peerName}</strong>
                      {activeDm.isDeveloper ? (
                        <span className="dev-badge"><Code2 size={11} /> Verified Dev</span>
                      ) : (
                        <span className="verified-badge"><BadgeCheck size={11} /> Teacher</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      {(() => {
                        const p = formatPresence(activeDm.peerOnline ?? activeDm.isDeveloper, activeDm.peerLastActive);
                        return (
                          <span style={{ color: p.isOnline ? '#16a34a' : 'var(--text-muted)', fontWeight: p.isOnline ? 600 : 400, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: p.isOnline ? '#22c55e' : '#94a3b8', display: 'inline-block' }} />
                            {p.text}
                          </span>
                        );
                      })()}
                      <span>• {activeDm.peerQualification}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="chat-messages">
                {activeDm.messages.map((msg) => {
                  const mine = msg.senderEmail === user.email;
                  const status = msg.status || (msg.seenAt ? 'seen' : msg.deliveredAt ? 'delivered' : 'sent');
                  const sentTime = formatClock(msg.timestamp);
                  const delivTime = formatClock(msg.deliveredAt);
                  const seenTime = formatClock(msg.seenAt);
                  return (
                    <div key={msg.id} className={`msg-bubble ${mine ? 'mine' : ''}`}>
                      <div className="msg-meta">
                        <strong>{mine ? 'You' : msg.senderName}</strong>
                        <span>Sent {sentTime}</span>
                      </div>
                      {renderMessageContent(msg, mine)}
                      {mine && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: 4,
                            fontSize: '0.66rem',
                            marginTop: 4,
                            opacity: 0.92,
                          }}
                          title={`Sent: ${sentTime}${delivTime ? ` • Received: ${delivTime}` : ''}${seenTime ? ` • Seen: ${seenTime}` : ''}`}
                        >
                          {status === 'seen' ? (
                            <>
                              <CheckCheck size={13} style={{ color: '#7dd3fc' }} />
                              <span>Seen {seenTime || sentTime}</span>
                            </>
                          ) : status === 'delivered' ? (
                            <>
                              <CheckCheck size={13} style={{ color: 'rgba(255,255,255,0.8)' }} />
                              <span>Received {delivTime || sentTime}</span>
                            </>
                          ) : (
                            <>
                              <Check size={12} style={{ color: 'rgba(255,255,255,0.8)' }} />
                              <span>Sent {sentTime}</span>
                            </>
                          )}
                        </div>
                      )}
                      {!mine && (
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 3 }}>
                          Received {formatClock(msg.deliveredAt || msg.timestamp)}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>
            </>
          )}

          {activeGroup && (
            <>
              <div className="chat-header">
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {activeGroup.name}
                  </h3>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {activeGroup.membersCount} students • Code: {activeGroup.inviteCode}
                  </div>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={copyInvite}>
                  {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode ? 'Copied' : 'Invite'}
                </button>
              </div>

              <div className="chat-messages">
                {activeGroup.messages.map((msg) => {
                  const mine = msg.senderEmail === user.email;
                  return (
                    <div key={msg.id} className={`msg-bubble ${mine ? 'mine' : ''}`}>
                      <div className="msg-meta">
                        <strong>{mine ? 'You' : msg.senderName}</strong>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                      {renderMessageContent(msg, mine)}
                      <div className="row" style={{ gap: 6, marginTop: 4 }}>
                        {['👍', '🔥', '📚'].map((em) => (
                          <button
                            key={em}
                            onClick={() => onReactGroupMsg(activeGroup.id, msg.id, em)}
                            style={{
                              border: 'none',
                              borderRadius: 999,
                              padding: '2px 7px',
                              fontSize: '0.73rem',
                              background: mine ? 'rgba(255,255,255,0.18)' : 'var(--bg-surface)',
                              color: mine ? '#fff' : 'var(--text-secondary)',
                            }}
                          >
                            {em} {msg.reactions?.[em] ? msg.reactions[em] : ''}
                          </button>
                        ))}
                        <button
                          onClick={() => onTogglePin(activeGroup.id, msg.id)}
                          aria-label="Pin message"
                          style={{ border: 'none', background: 'transparent', color: mine ? '#fff' : 'var(--text-muted)', display: 'flex' }}
                        >
                          <Pin size={12} />
                        </button>
                      </div>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>
            </>
          )}

          {/* Pending Attachment Preview */}
          {pendingAttachment && (
            <div className="row-between" style={{ padding: '8px 14px', background: 'var(--brand-soft)', borderTop: '1px solid var(--border-light)' }}>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brand-text)' }}>
                Ready to send: {pendingAttachment.name} ({pendingAttachment.kind.toUpperCase()})
              </span>
              <button className="btn-icon" style={{ width: 26, height: 26 }} onClick={() => setPendingAttachment(null)} aria-label="Remove attachment">
                <X size={15} />
              </button>
            </div>
          )}

          {/* GIF & Gboard Sticker Tray */}
          {showGifTray && (
            <div style={{ padding: '12px 14px', background: 'var(--bg-subtle)', borderTop: '1px solid var(--border-light)' }} className="stack-sm">
              <div className="row-between">
                <strong style={{ fontSize: '0.82rem' }}>Study GIFs & Google Keyboard (Gboard) Ready</strong>
                <button className="btn-icon" style={{ width: 24, height: 24 }} onClick={() => setShowGifTray(false)} aria-label="Close GIF tray">
                  <X size={14} />
                </button>
              </div>
              <div className="gif-grid">
                {GIF_STICKERS.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className="gif-sticker-tile"
                    style={{ background: st.bg }}
                    onClick={() => handleSendSticker(st)}
                  >
                    <span style={{ fontSize: '1.45rem' }}>{st.emoji}</span>
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
              <div className="row" style={{ gap: 6 }}>
                <input
                  className="input"
                  style={{ padding: '6px 10px', fontSize: '0.82rem' }}
                  placeholder="Paste any GIF URL or tap GIF on Gboard directly..."
                  value={gifUrlDraft}
                  onChange={(e) => setGifUrlDraft(e.target.value)}
                />
                <button type="button" className="btn btn-primary btn-sm" onClick={handleSendGifUrl}>Send GIF</button>
              </div>
            </div>
          )}

          {/* Full Media Composer */}
          <form className="chat-composer" onSubmit={handleSend} style={{ flexWrap: 'nowrap', gap: 5 }}>
            <button
              type="button"
              id="btn-chat-gif"
              className="btn-icon"
              title="GIFs & Stickers (Gboard supported)"
              aria-label="Open GIF picker"
              onClick={() => setShowGifTray((v) => !v)}
            >
              <Smile size={19} />
            </button>
            <button
              type="button"
              id="btn-chat-media"
              className="btn-icon"
              title="Upload Photo / Video / GIF"
              aria-label="Upload photo or video"
              onClick={() => mediaInputRef.current?.click()}
            >
              <ImageIcon size={19} />
            </button>
            <button
              type="button"
              id="btn-chat-file"
              className="btn-icon"
              title="Share any file (PDF, ZIP, DOC, MP3, APK...)"
              aria-label="Attach any file"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip size={18} />
            </button>

            <input
              ref={mediaInputRef}
              type="file"
              accept="image/*,video/*,image/gif"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) readFileAsAttachment(f);
                e.target.value = '';
              }}
            />
            <input
              ref={fileInputRef}
              type="file"
              accept="*/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) readFileAsAttachment(f);
                e.target.value = '';
              }}
            />

            <input
              id="group-chat-input"
              className="input"
              placeholder="Message or paste Gboard GIF..."
              value={composer}
              onPaste={handleComposerPaste}
              onChange={(e) => setComposer(e.target.value)}
            />
            <button id="group-chat-send" className="btn btn-primary btn-sm" type="submit" aria-label="Send message">
              <Send size={15} />
            </button>
          </form>
        </section>
      </div>

      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <form className="modal-card stack-md" onClick={(e) => e.stopPropagation()} onSubmit={handleCreate}>
            <div className="modal-header" style={{ marginBottom: 0 }}>
              <h2>Create Study Group</h2>
              <button type="button" className="btn-icon" onClick={() => setShowCreate(false)} aria-label="Close"><X size={19} /></button>
            </div>
            <div>
              <label className="field-label">Group Name</label>
              <input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g. Mission NEET 2027" />
            </div>
            <div>
              <label className="field-label">Course</label>
              <select className="select" value={newCourse} onChange={(e) => setNewCourse(e.target.value as CourseId)}>
                {COURSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Description</label>
              <textarea className="textarea" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Daily revision rules & goals..." />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Group</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
