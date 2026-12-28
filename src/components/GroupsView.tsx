import { useState, useRef, useEffect } from 'react';
import {
  Plus,
  Send,
  Copy,
  Pin,
  Users,
  X,
  Check,
  Info,
} from 'lucide-react';
import type { CourseId, StudyGroup, UserProfile } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSES, COURSE_MAP } from '../data/courses';

interface GroupsViewProps {
  t: UIStrings;
  user: UserProfile;
  groups: StudyGroup[];
  activeGroupId: string;
  onSelectGroup: (id: string) => void;
  onSendMessage: (groupId: string, text: string, tag?: 'note' | 'score' | 'doubt') => void;
  onReactMessage: (groupId: string, msgId: string, emoji: string) => void;
  onTogglePin: (groupId: string, msgId: string) => void;
  onCreateGroup: (name: string, courseId: CourseId, description: string) => void;
  onNotify: (title: string, body: string) => void;
}

export function GroupsView({
  t,
  user,
  groups,
  activeGroupId,
  onSelectGroup,
  onSendMessage,
  onReactMessage,
  onTogglePin,
  onCreateGroup,
  onNotify,
}: GroupsViewProps) {
  const [composer, setComposer] = useState('');
  const [msgTag, setMsgTag] = useState<'doubt' | 'note' | undefined>(undefined);
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCourse, setNewCourse] = useState<CourseId>(user.courseId);
  const [newDesc, setNewDesc] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const endRef = useRef<HTMLDivElement | null>(null);
  const activeGroup = groups.find((g) => g.id === activeGroupId) || groups[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeGroup?.messages.length, activeGroup?.id]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!composer.trim() || !activeGroup) return;
    onSendMessage(activeGroup.id, composer.trim(), msgTag);
    setComposer('');
    setMsgTag(undefined);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateGroup(newName.trim(), newCourse, newDesc.trim() || 'Focused study group on TotalBook.');
    setNewName('');
    setNewDesc('');
    setShowCreate(false);
  };

  const copyInvite = async () => {
    if (!activeGroup) return;
    const text = `Join my TotalBook study group "${activeGroup.name}" using invite code: ${activeGroup.inviteCode}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // ignore
    }
    setCopiedCode(true);
    onNotify('Invite Copied!', `Share code ${activeGroup.inviteCode} with your classmates.`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const pinnedMessages = activeGroup?.messages.filter((m) => m.pinned) || [];

  return (
    <div className="stack-lg">
      <div className="section-header" style={{ marginBottom: 0 }}>
        <div>
          <h1>{t.groupsTitle}</h1>
          <p className="page-subtitle">{t.groupsSub}</p>
        </div>
        <button id="btn-open-create-group" className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> {t.createGroup}
        </button>
      </div>

      <div className="surface-subtle row" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', padding: '11px 14px' }}>
        <Info size={16} style={{ color: 'var(--brand-text)', flexShrink: 0 }} />
        <span>
          Messages save locally and sync live across open browser tabs on this device. Connect Firebase/Google Cloud later in <code>src/config/firebase.ts</code> for worldwide multi-device group sync.
        </span>
      </div>

      <div className="groups-layout">
        {/* Group List */}
        <aside className="groups-list-pane">
          <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--border-light)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            STUDY CIRCLES ({groups.length})
          </div>
          {groups.map((grp) => (
            <button
              key={grp.id}
              id={`group-item-${grp.id}`}
              className={`group-item ${grp.id === activeGroup?.id ? 'active' : ''}`}
              onClick={() => onSelectGroup(grp.id)}
            >
              <div className="row-between" style={{ flexWrap: 'nowrap', gap: 6 }}>
                <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>{grp.name}</strong>
                <span className="tag" style={{ fontSize: '0.68rem', padding: '1px 6px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {COURSE_MAP[grp.courseId].shortName}
                </span>
              </div>
              <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {grp.messages[grp.messages.length - 1]?.text || grp.description}
              </div>
            </button>
          ))}
        </aside>

        {/* Active Chat */}
        {activeGroup && (
          <section className="chat-pane">
            <div className="chat-header">
              <div style={{ minWidth: 0 }}>
                <h3 style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {activeGroup.name}
                </h3>
                <div className="row" style={{ fontSize: '0.77rem', color: 'var(--text-muted)', gap: 8 }}>
                  <span className="row" style={{ gap: 4 }}>
                    <Users size={13} /> {activeGroup.membersCount} students
                  </span>
                  <span>• Code: {activeGroup.inviteCode}</span>
                </div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={copyInvite}>
                {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                {copiedCode ? 'Copied' : 'Invite'}
              </button>
            </div>

            {pinnedMessages.length > 0 && (
              <div style={{ padding: '8px 16px', background: 'var(--accent-saffron-soft)', borderBottom: '1px solid var(--border-light)', fontSize: '0.82rem', display: 'flex', gap: 8, alignItems: 'center' }}>
                <Pin size={13} style={{ color: 'var(--accent-saffron-text)', flexShrink: 0 }} />
                <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: 'var(--accent-saffron-text)' }}>
                  <strong>Pinned:</strong> {pinnedMessages[0].text}
                </span>
              </div>
            )}

            <div className="chat-messages">
              {activeGroup.messages.map((msg) => {
                const mine = msg.senderEmail === user.email;
                return (
                  <div key={msg.id} className={`msg-bubble ${mine ? 'mine' : ''}`}>
                    <div className="msg-meta">
                      <strong>{mine ? 'You' : msg.senderName}</strong>
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.tag && (
                        <span style={{ textTransform: 'uppercase', fontSize: '0.67rem', fontWeight: 700 }}>
                          • {msg.tag}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.92rem', whiteSpace: 'pre-wrap' }}>{msg.text}</div>
                    <div className="row" style={{ gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
                      {['👍', '🔥', '📚'].map((em) => (
                        <button
                          key={em}
                          onClick={() => onReactMessage(activeGroup.id, msg.id, em)}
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
                        title="Pin / Unpin"
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: mine ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
                          padding: 2,
                          display: 'flex',
                        }}
                      >
                        <Pin size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
              <div ref={endRef} />
            </div>

            <form className="chat-composer" onSubmit={handleSend}>
              <button
                type="button"
                className={`chip ${msgTag === 'doubt' ? 'active' : ''}`}
                style={{ padding: '6px 10px', fontSize: '0.76rem' }}
                onClick={() => setMsgTag(msgTag === 'doubt' ? undefined : 'doubt')}
              >
                Doubt
              </button>
              <button
                type="button"
                className={`chip ${msgTag === 'note' ? 'active' : ''}`}
                style={{ padding: '6px 10px', fontSize: '0.76rem' }}
                onClick={() => setMsgTag(msgTag === 'note' ? undefined : 'note')}
              >
                Note
              </button>
              <input
                id="group-chat-input"
                className="input"
                placeholder="Ask a doubt, share a formula, or plan a focus sprint..."
                value={composer}
                onChange={(e) => setComposer(e.target.value)}
              />
              <button id="group-chat-send" className="btn btn-primary btn-sm" type="submit" aria-label="Send message">
                <Send size={15} />
              </button>
            </form>
          </section>
        )}
      </div>

      {/* Create Group Modal */}
      {showCreate && (
        <div className="modal-backdrop" onClick={() => setShowCreate(false)}>
          <form className="modal-card stack-md" onClick={(e) => e.stopPropagation()} onSubmit={handleCreate}>
            <div className="modal-header" style={{ marginBottom: 4 }}>
              <h2>{t.createGroup}</h2>
              <button type="button" className="btn-icon" onClick={() => setShowCreate(false)}>
                <X size={19} />
              </button>
            </div>
            <div>
              <label className="field-label" htmlFor="new-group-name">Group Name</label>
              <input
                id="new-group-name"
                className="input"
                placeholder="e.g. Mission UPSC 2027 Hindi Medium"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="field-label" htmlFor="new-group-course">Course Focus</label>
              <select
                id="new-group-course"
                className="select"
                value={newCourse}
                onChange={(e) => setNewCourse(e.target.value as CourseId)}
              >
                {COURSES.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="new-group-desc">Description</label>
              <textarea
                id="new-group-desc"
                className="textarea"
                placeholder="What will students revise and discuss here?"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
              />
            </div>
            <div className="row" style={{ justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
              <button id="btn-submit-create-group" type="submit" className="btn btn-primary">{t.createGroup}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
