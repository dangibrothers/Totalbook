import { useState, useRef } from 'react';
import { X, CheckCircle2, Camera } from 'lucide-react';
import type { AccountRole, CourseId, LanguageCode, UserProfile } from '../types';
import { COURSES } from '../data/courses';
import { LANGUAGES } from '../data/translations';
import { INDIAN_STATES } from '../data/states';

interface AuthModalProps {
  currentUser: UserProfile;
  onClose: () => void;
  onSaveAccount: (profile: UserProfile) => void;
  onSecretAdminTrigger?: () => void;
}

const AVATAR_COLORS = ['#14533C', '#24567A', '#8B4513', '#4B3A26', '#1D4E4F', '#6B4217'];

export function AuthModal({
  currentUser,
  onClose,
  onSaveAccount,
  onSecretAdminTrigger,
}: AuthModalProps) {
  const [role, setRole] = useState<AccountRole>(currentUser.role || 'student');
  const [name, setName] = useState(currentUser.name || '');
  const [username, setUsername] = useState(currentUser.username || '');
  const [email, setEmail] = useState(currentUser.email || '');
  const [mobile, setMobile] = useState(currentUser.mobile || '');
  const [address, setAddress] = useState(currentUser.address || '');
  const [stateName, setStateName] = useState(currentUser.state || 'Haryana');
  const [pincode, setPincode] = useState(currentUser.pincode || '');
  const [qualification, setQualification] = useState(currentUser.qualification || '');
  const [institute, setInstitute] = useState(currentUser.institute || '');
  const [subjectsTaught, setSubjectsTaught] = useState(currentUser.subjectsTaught || '');
  const [experienceYears, setExperienceYears] = useState(currentUser.experienceYears || '');
  const [bio, setBio] = useState(currentUser.bio || '');
  const [photoUrl, setPhotoUrl] = useState(currentUser.photoUrl || '');
  const [courseId, setCourseId] = useState<CourseId>(currentUser.courseId);
  const [language, setLanguage] = useState<LanguageCode>(currentUser.language);
  const [error, setError] = useState('');
  const photoRef = useRef<HTMLInputElement | null>(null);

  // Two-finger swipe-up hidden Admin trigger inside AuthModal
  const touchStartYRef = useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    touchStartYRef.current = e.touches.length === 2 ? (e.touches[0].clientY + e.touches[1].clientY) / 2 : null;
  };
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && touchStartYRef.current !== null && onSecretAdminTrigger) {
      const avgY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      if (touchStartYRef.current - avgY > 85) {
        touchStartYRef.current = null;
        onSecretAdminTrigger();
      }
    }
  };

  const handlePhoto = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const cleanDigits = mobile.replace(/\D/g, '');
    if (!name.trim()) return setError('Full name is required.');
    if (!username.trim()) return setError('@Username is required.');
    if (cleanDigits.length !== 10) return setError('Enter a valid 10-digit mobile number.');
    if (!address.trim()) return setError('Address / City is required.');

    onSaveAccount({
      ...currentUser,
      name: name.trim(),
      username: username.trim().replace(/^@+/, '').replace(/\s+/g, '.').toLowerCase(),
      email: email.trim().toLowerCase(),
      mobile: cleanDigits,
      address: address.trim(),
      state: stateName,
      pincode: pincode.trim() || undefined,
      institute: institute.trim() || undefined,
      subjectsTaught: role === 'teacher' ? subjectsTaught.trim() : undefined,
      experienceYears: role === 'teacher' ? experienceYears.trim() : undefined,
      role,
      registered: true,
      qualification: qualification.trim(),
      bio: bio.trim(),
      photoUrl: photoUrl || undefined,
      provider: 'email-local',
      avatarColor: AVATAR_COLORS[name.trim().length % AVATAR_COLORS.length],
      courseId,
      language,
    });
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      <div className="modal-card stack-md" style={{ maxWidth: 560 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ marginBottom: 0 }}>
          <div className="row" style={{ gap: 10 }}>
            <img src="./assets/icon-192.png" alt="TotalBook" className="brand-icon" />
            <div>
              <h2>Edit Account Details</h2>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student or Teacher complete profile</p>
            </div>
          </div>
          <button className="btn-icon" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>

        <form className="stack-sm" onSubmit={handleSubmit}>
          <div className="role-toggle-grid">
            <button type="button" className={`role-card ${role === 'student' ? 'active' : ''}`} onClick={() => setRole('student')}>
              <strong>🎓 Student</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Class, Course & Goals</span>
            </button>
            <button type="button" className={`role-card ${role === 'teacher' ? 'active' : ''}`} onClick={() => setRole('teacher')}>
              <strong>👨‍🏫 Teacher</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Degree, Subjects & Exp</span>
            </button>
          </div>

          <div className="row" style={{ gap: 12, marginTop: 4 }}>
            {photoUrl ? (
              <img src={photoUrl} alt="Preview" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover' }} />
            ) : (
              <div className="avatar" style={{ width: 52, height: 52, fontSize: '1.2rem' }}>{(name || 'S').slice(0, 1).toUpperCase()}</div>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => photoRef.current?.click()}>
              <Camera size={14} /> {photoUrl ? 'Change DP' : 'Upload DP'}
            </button>
            <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhoto(e.target.files?.[0] || null)} />
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">Full Name *</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">@Username *</label>
              <input className="input" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">Email *</label>
              <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">Mobile Number *</label>
              <input type="tel" maxLength={10} className="input" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))} required />
            </div>
          </div>

          <div>
            <label className="field-label">Full Address / City *</label>
            <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">State / UT *</label>
              <select className="select" value={stateName} onChange={(e) => setStateName(e.target.value)}>
                {INDIAN_STATES.map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Pin Code</label>
              <input maxLength={6} className="input" value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} />
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="field-label">{role === 'teacher' ? 'Teaching Qualification *' : 'Class / Qualification *'}</label>
              <input className="input" value={qualification} onChange={(e) => setQualification(e.target.value)} required />
            </div>
            <div>
              <label className="field-label">{role === 'teacher' ? 'School / Coaching' : 'School / College'}</label>
              <input className="input" value={institute} onChange={(e) => setInstitute(e.target.value)} />
            </div>
          </div>

          {role === 'teacher' && (
            <div className="grid-2">
              <div>
                <label className="field-label">Subjects Taught</label>
                <input className="input" value={subjectsTaught} onChange={(e) => setSubjectsTaught(e.target.value)} />
              </div>
              <div>
                <label className="field-label">Experience (Years)</label>
                <input className="input" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
              </div>
            </div>
          )}

          <div className="grid-2">
            <div>
              <label className="field-label">Target Course</label>
              <select className="select" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
                {COURSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Language</label>
              <select className="select" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)}>
                {LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.native}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="field-label">Bio</label>
            <input className="input" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>

          {error && <div style={{ color: 'var(--accent-danger)', fontSize: '0.84rem', fontWeight: 600 }}>{error}</div>}

          <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
            Save Account Details
          </button>
        </form>

        <div className="surface-subtle row" style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', alignItems: 'flex-start' }}>
          <CheckCircle2 size={15} style={{ color: 'var(--brand-text)', marginTop: 2, flexShrink: 0 }} />
          <span>Saved locally on this device. Connect Firebase later for multi-device cloud login.</span>
        </div>
      </div>
    </div>
  );
}
