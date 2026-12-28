import { useState } from 'react';
import { Bell, BellRing, Plus, CheckCircle2, Trash2, Calendar } from 'lucide-react';
import type { CourseId, RevisionItem } from '../types';
import type { UIStrings } from '../data/translations';
import { COURSE_MAP } from '../data/courses';
import { daysUntil, getTodayISO } from '../utils/storage';
import {
  getNotificationPermission,
  requestNotificationPermission,
  sendBrowserNotification,
  playSoftChime,
} from '../utils/notifications';

interface NotificationsViewProps {
  t: UIStrings;
  courseId: CourseId;
  examDate: string;
  revisions: RevisionItem[];
  reminderIntervalMin: number;
  onChangeInterval: (mins: number) => void;
  onAddRevision: (topic: string, subject: string, daysFromNow: number) => void;
  onMarkRevised: (id: string) => void;
  onDeleteRevision: (id: string) => void;
  onUpdateExamDate: (date: string) => void;
  onNotify: (title: string, body: string) => void;
}

export function NotificationsView({
  t,
  courseId,
  examDate,
  revisions,
  reminderIntervalMin,
  onChangeInterval,
  onAddRevision,
  onMarkRevised,
  onDeleteRevision,
  onUpdateExamDate,
  onNotify,
}: NotificationsViewProps) {
  const course = COURSE_MAP[courseId];
  const [perm, setPerm] = useState(getNotificationPermission());
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState(course.subjects[0]);
  const [daysDelay, setDaysDelay] = useState(1);

  const today = getTodayISO();
  const due = revisions.filter((r) => r.nextDue <= today);
  const upcoming = revisions.filter((r) => r.nextDue > today);

  const handleEnablePerm = async () => {
    const res = await requestNotificationPermission();
    setPerm(res);
    if (res === 'granted') {
      sendBrowserNotification('TotalBook Revision Alerts Active', 'You will receive timely reminders to revise your weak chapters.');
      onNotify('Browser Notifications Enabled', 'Revision alerts will now appear automatically.');
    } else {
      onNotify('In-App Alerts Active', 'Browser notifications are blocked or unsupported, so TotalBook will show gentle in-app popups + chime.');
    }
  };

  const handleTestAlert = () => {
    playSoftChime();
    const sentOS = sendBrowserNotification(
      'TotalBook Revision Check',
      `Time for a 5-minute active recall on ${due[0]?.topic || course.subjects[0]}!`
    );
    onNotify(
      'Revision Reminder!',
      sentOS
        ? `Sent OS notification + chime for ${course.shortName}!`
        : `Time to revise: ${due[0]?.topic || course.subjects[0]} (stay on track for ${daysUntil(examDate)} days left!)`
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onAddRevision(topic.trim(), subject, daysDelay);
    setTopic('');
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <h1>{t.remindersTitle}</h1>
        <p className="page-subtitle">{t.remindersSub}</p>
      </div>

      {/* Permission & Repeating Interval Card */}
      <div className="grid-2">
        <div className="surface stack-md">
          <div className="row-between">
            <div className="row">
              <BellRing size={20} style={{ color: 'var(--accent-saffron)' }} />
              <h3>Repeating Revision Nudges</h3>
            </div>
            <span className={`tag ${perm === 'granted' ? 'tag-green' : 'tag-saffron'}`}>
              {perm === 'granted' ? 'OS Enabled' : 'In-App Ready'}
            </span>
          </div>

          <div>
            <label className="field-label" htmlFor="interval-select">Send revision notification every</label>
            <select
              id="interval-select"
              className="select"
              value={reminderIntervalMin}
              onChange={(e) => onChangeInterval(Number(e.target.value))}
            >
              <option value={0}>Off (Manual only)</option>
              <option value={15}>Every 15 minutes (Exam crunch)</option>
              <option value={30}>Every 30 minutes (Recommended)</option>
              <option value={45}>Every 45 minutes</option>
              <option value={60}>Every 60 minutes</option>
            </select>
          </div>

          <div className="row-wrap">
            {perm !== 'granted' && (
              <button id="btn-enable-notif" className="btn btn-primary btn-sm" onClick={handleEnablePerm}>
                <Bell size={15} /> Enable Browser Notifications
              </button>
            )}
            <button id="btn-test-notif" className="btn btn-secondary btn-sm" onClick={handleTestAlert}>
              Send Test Alert Now
            </button>
          </div>
        </div>

        <div className="surface stack-md">
          <div className="row">
            <Calendar size={20} style={{ color: 'var(--brand-text)' }} />
            <h3>Target Exam Countdown</h3>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.2rem', fontWeight: 600, lineHeight: 1.1 }}>
              {daysUntil(examDate)} {t.daysLeft}
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>
              Course: {course.name}
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="target-exam-date">Target Date</label>
            <input
              id="target-exam-date"
              type="date"
              className="input"
              value={examDate}
              onChange={(e) => onUpdateExamDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Add Spaced-Repetition Topic */}
      <form className="surface stack-md" onSubmit={handleSubmit}>
        <h3>Add Topic to Spaced-Repetition Queue</h3>
        <div className="grid-3">
          <div>
            <label className="field-label" htmlFor="rev-topic">Topic / Chapter</label>
            <input
              id="rev-topic"
              className="input"
              placeholder="e.g. Fundamental Rights, Integration"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="rev-subj">Subject</label>
            <select id="rev-subj" className="select" value={subject} onChange={(e) => setSubject(e.target.value)}>
              {course.subjects.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="rev-delay">First Revision</label>
            <select id="rev-delay" className="select" value={daysDelay} onChange={(e) => setDaysDelay(Number(e.target.value))}>
              <option value={0}>Due Today</option>
              <option value={1}>Tomorrow (Day 1)</option>
              <option value={3}>In 3 Days</option>
              <option value={7}>In 7 Days</option>
            </select>
          </div>
        </div>
        <div>
          <button className="btn btn-primary btn-sm" type="submit">
            <Plus size={15} /> Schedule Revision
          </button>
        </div>
      </form>

      {/* Queue Lists */}
      <div className="grid-2">
        <div className="surface stack-sm">
          <div className="row-between">
            <h3>Due Now ({due.length})</h3>
            <span className="tag tag-saffron">Active Recall</span>
          </div>
          {due.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>No topics due right now. Great work!</p>
          ) : (
            due.map((r) => (
              <div key={r.id} className="row-between" style={{ padding: '10px 12px', background: 'var(--accent-saffron-soft)', borderRadius: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{r.topic}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                    {r.subject} • Cycle {r.completedCount + 1} (Next: +{r.intervalDays * 2}d)
                  </div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => onMarkRevised(r.id)}>
                    <CheckCircle2 size={14} /> Revised
                  </button>
                  <button className="btn-icon" onClick={() => onDeleteRevision(r.id)} aria-label="Delete reminder">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="surface stack-sm">
          <h3>Upcoming ({upcoming.length})</h3>
          {upcoming.length === 0 ? (
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>Schedule chapters above to automate 1d → 3d → 7d → 14d revisions.</p>
          ) : (
            upcoming.map((r) => (
              <div key={r.id} className="row-between" style={{ padding: '10px 12px', background: 'var(--bg-subtle)', borderRadius: 8 }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{r.topic}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                    {r.subject} • Next due {r.nextDue}
                  </div>
                </div>
                <button className="btn-icon" onClick={() => onDeleteRevision(r.id)} aria-label="Delete reminder">
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
