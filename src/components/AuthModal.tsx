import { useState, useRef } from 'react';
import { X, CheckCircle2, Camera } from 'lucide-react';
import type { AccountRole, CourseId, LanguageCode, UserProfile } from '../types';
import { COURSES } from '../data/courses';
import { LANGUAGES } from '../data/translations';

interface AuthModalProps {
  currentUser: UserProfile;
  onClose: () => void;
  onSaveAccount: (profile: UserProfile) => void;
}

const AVATAR_COLORS = ['#14533C', '#24567A', '#8B4513', '#4B3A26', '#1D4E4F', '#6B4217'];

export function AuthModal({ currentUser, onClose, onSaveAccount }: AuthModalProps) {
  const [role, setRole] = useState<AccountRole>(currentUser.role || 'student');
  const [name, setName] = useState(currentUser.provider === 'google-local' ? currentUser.name : '');
  const [email, setEmail] = useState(currentUser.provider === 'google-local' ? currentUser.email : '');
  const [qualification, setQualification] = useState(currentUser.qualification || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [photoUrl, setPhotoUrl] = useState(currentUser.photoUrl || '');
  const [courseId, setCourseId] = useState<CourseId>(currentUser.courseId);
  const [language, setLanguage] = useState<LanguageCode>(currentUser.language);
  const photoRef = useRef<HTMLInputElement | null>(null);

  const handlePhoto = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleGoogleLocalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase() || 'student@gmail.com';
    const cleanName = name.trim() || cleanEmail.split('@')[0];
    onSaveAccount({
      ...currentUser,
      id: 'usr-' + Date.now(),
      name: cleanName,
      email: cleanEmail,
      role,
      qualification:
        qualification.trim() ||
        (role === 'teacher' ? 'Educator on TotalBook' : 'Student • ' + COURSES.find((c) => c.id === courseId)?.shortName),
      bio: bio.trim(),
      photoUrl: photoUrl || undefined,
      provider: 'google-local',
      avatarColor: AVATAR_COLORS[cleanName.length % AVATAR_COLORS.length],
      courseId,
      language,
    });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card stack-md" style={{ maxWidth: 520 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <div className="row" style={{ gap: 10 }}>
            <img src="./assets/icon-192.png" alt="TotalBook" className="brand-icon" />
            <div>
              <h2>TotalBook Account</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Choose Student or Teacher profile
              </p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close">
            <X size={19} />
          </button>
        </div>

        <form className="stack-md" onSubmit={handleGoogleLocalSubmit}>
          {/* Separate Student & Teacher Account Cards */}
          <div className="role-toggle-grid">
            <button
              type="button"
              id="auth-role-student"
              className={`role-card ${role === 'student' ? 'active' : ''}`}
              onClick={() => setRole('student')}
            >
              <strong>🎓 Student</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Learn, test, DM teachers</span>
            </button>
            <button
              type="button"
              id="auth-role-teacher"
              className={`role-card ${role === 'teacher' ? 'active' : ''}`}
              onClick={() => setRole('teacher')}
            >
              <strong>👨‍🏫 Teacher</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Create reels, polls, notes</span>
            </button>
          </div>

          <div className="row" style={{ gap: 12 }}>
            {photoUrl ? (
              <img src={photoUrl} alt="Preview" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div className="avatar" style={{ width: 52, height: 52, fontSize: '1.2rem' }}>
                {(name || 'S').slice(0, 1).toUpperCase()}
              </div>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => photoRef.current?.click()}>
              <Camera size={14} /> {photoUrl ? 'Change Photo' : 'Upload Profile Photo'}
            </button>
            <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhoto(e.target.files?.[0] || null)} />
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label" htmlFor="auth-name">Full Name</label>
              <input id="auth-name" className="input" placeholder="e.g. Rahul Verma" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="field-label" htmlFor="auth-email">Google / Gmail</label>
              <input id="auth-email" type="email" className="input" placeholder="yourname@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="auth-qual">
              {role === 'teacher' ? 'Teacher Qualification' : 'Student Qualification / Class'}
            </label>
            <input
              id="auth-qual"
              className="input"
              placeholder={role === 'teacher' ? 'e.g. M.Sc Physics, B.Ed • 6 yrs exp' : 'e.g. Class 12 PCM • CBSE Board'}
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
            />
          </div>

          <div>
            <label className="field-label" htmlFor="auth-bio">Short Bio</label>
            <input
              id="auth-bio"
              className="input"
              placeholder={role === 'teacher' ? 'Subjects you teach & exam focus' : 'Your dream exam or study goal'}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label" htmlFor="auth-course">Target Course</label>
              <select id="auth-course" className="select" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
                {COURSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="auth-lang">Language</label>
              <select id="auth-lang" className="select" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)}>
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
              </select>
            </div>
          </div>

          <button id="btn-auth-google-submit" type="submit" className="google-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.4H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z" />
              <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.2 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z" />
              <path fill="#FBBC05" d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10.1 0 12s.4 3.8 1.2 5.4l4-3.1z" />
              <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.6-4.9 6.8-4.9z" />
            </svg>
            Continue with Google ({role === 'teacher' ? 'Teacher' : 'Student'})
          </button>
        </form>

        <div className="surface-subtle row" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
          <CheckCircle2 size={15} style={{ color: 'var(--brand-text)', marginTop: 2, flexShrink: 0 }} />
          <span>
            Saved locally on your device. Ready for live Firebase Google Sign-In & cloud sync via <code>src/config/firebase.ts</code>.
          </span>
        </div>
      </div>
    </div>
  );
}
