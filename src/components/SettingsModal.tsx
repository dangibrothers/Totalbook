import { useState } from 'react';
import { X, Sun, Moon, Trash2, Smartphone } from 'lucide-react';
import type { CourseId, LanguageCode, UserProfile } from '../types';
import { COURSES } from '../data/courses';
import { LANGUAGES } from '../data/translations';

interface SettingsModalProps {
  user: UserProfile;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onUpdateUser: (next: UserProfile) => void;
  onResetAllData: () => void;
  onClose: () => void;
}

export function SettingsModal({
  user,
  theme,
  onToggleTheme,
  onUpdateUser,
  onResetAllData,
  onClose,
}: SettingsModalProps) {
  const [courseId, setCourseId] = useState<CourseId>(user.courseId);
  const [language, setLanguage] = useState<LanguageCode>(user.language);
  const [examDate, setExamDate] = useState(user.examDate);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(user.dailyGoalMinutes);
  const [dailyPageGoal, setDailyPageGoal] = useState(user.dailyPageGoal);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateUser({ ...user, courseId, language, examDate, dailyGoalMinutes, dailyPageGoal });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal-card stack-md" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <h2>Study Target & Preferences</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <div>
          <label className="field-label" htmlFor="set-course">Target Course (adapts Books & Mock Tests)</label>
          <select id="set-course" className="select" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
            {COURSES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="set-lang">App Language</label>
            <select id="set-lang" className="select" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)}>
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.native} ({l.label})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="set-date">Target Exam Date</label>
            <input id="set-date" type="date" className="input" value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </div>
        </div>

        <div className="grid-2">
          <div>
            <label className="field-label" htmlFor="set-mins">Daily Focus Goal (min)</label>
            <input
              id="set-mins"
              type="number"
              min={15}
              max={600}
              className="input"
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
            />
          </div>
          <div>
            <label className="field-label" htmlFor="set-pages">Daily Chapters Goal</label>
            <input
              id="set-pages"
              type="number"
              min={1}
              max={20}
              className="input"
              value={dailyPageGoal}
              onChange={(e) => setDailyPageGoal(Number(e.target.value))}
            />
          </div>
        </div>

        <div className="row-between surface-subtle" style={{ padding: '10px 14px' }}>
          <span style={{ fontSize: '0.89rem', fontWeight: 500 }}>Night Study Focus Theme</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onToggleTheme}>
            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
            {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
          </button>
        </div>

        <div className="surface-subtle stack-sm" style={{ fontSize: '0.81rem', color: 'var(--text-secondary)', padding: '12px 14px' }}>
          <div className="row" style={{ gap: 7, fontWeight: 600, color: 'var(--text-primary)' }}>
            <Smartphone size={15} /> Android APK Ready
          </div>
          <span>
            Includes PWA manifest, offline service worker, and <code>capacitor.config.ts</code>. See <code>APK_BUILD_GUIDE.md</code> to export a signed <code>.apk</code>.
          </span>
        </div>

        <div className="row-between" style={{ paddingTop: 4 }}>
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              if (window.confirm('Reset all local TotalBook progress, reminders, and custom groups?')) {
                onResetAllData();
                onClose();
              }
            }}
          >
            <Trash2 size={14} /> Reset Data
          </button>
          <div className="row">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button id="btn-save-settings" type="submit" className="btn btn-primary">Save Preferences</button>
          </div>
        </div>
      </form>
    </div>
  );
}
