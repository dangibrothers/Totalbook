import { useState, useRef } from 'react';
import {
  Code2,
  BookOpen,
  PlaySquare,
  Users,
  Camera,
  LogIn,
  UserPlus,
  MapPin,
  Phone,
  GraduationCap,
  Lock,
  Eye,
  EyeOff,
  KeyRound,
  ArrowLeft,
  Mail,
} from 'lucide-react';
import type { AccountRole, CourseId, LanguageCode, UserProfile } from '../types';
import { COURSES } from '../data/courses';
import { LANGUAGES } from '../data/translations';
import { INDIAN_STATES } from '../data/states';
import { hashUserPassword, verifyUserPassword } from '../utils/userAuth';
import { confirmPasswordResetOtp, requestPasswordResetEmail } from '../utils/cloudApi';

interface WelcomeScreenProps {
  savedAccounts: UserProfile[];
  onCompleteAuth: (profile: UserProfile, isNew: boolean, plainPassword?: string) => void;
  onResetPassword: (userId: string, newPasswordHash: string) => void;
  onSecretAdminTrigger: () => void;
}

const AVATAR_COLORS = ['#0f5c41', '#0369a1', '#b45309', '#be123c', '#0f766e', '#4b3a26'];

export function WelcomeScreen({
  savedAccounts,
  onCompleteAuth,
  onResetPassword,
  onSecretAdminTrigger,
}: WelcomeScreenProps) {
  const [mode, setMode] = useState<'register' | 'login' | 'forgot'>(savedAccounts.length > 0 ? 'login' : 'register');
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Login fields
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPass, setShowLoginPass] = useState(false);

  // Forgot password fields
  const [forgotMethod, setForgotMethod] = useState<'email' | 'mobile'>('email');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [forgotLast4, setForgotLast4] = useState('');
  const [forgotNewPass, setForgotNewPass] = useState('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState('');

  // Registration fields
  const [role, setRole] = useState<AccountRole>('student');
  const [photoUrl, setPhotoUrl] = useState('');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPass, setShowRegPass] = useState(false);
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [stateName, setStateName] = useState('Haryana');
  const [pincode, setPincode] = useState('');
  const [qualification, setQualification] = useState('');
  const [institute, setInstitute] = useState('');
  const [subjectsTaught, setSubjectsTaught] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [bio, setBio] = useState('');
  const [courseId, setCourseId] = useState<CourseId>('class-10');
  const [language, setLanguage] = useState<LanguageCode>('hg');

  const photoRef = useRef<HTMLInputElement | null>(null);

  // Two- or three-finger swipe-up gesture (like a screenshot gesture!) + 5-tap logo trigger for hidden Admin
  const touchStartYRef = useRef<number | null>(null);
  const swipeTriggeredRef = useRef(false);
  const logoTapsRef = useRef(0);
  const logoTapTimerRef = useRef<number | null>(null);

  const handleLogoSecretTap = () => {
    logoTapsRef.current += 1;
    if (logoTapTimerRef.current) window.clearTimeout(logoTapTimerRef.current);
    if (logoTapsRef.current >= 5) {
      logoTapsRef.current = 0;
      onSecretAdminTrigger();
      return;
    }
    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapsRef.current = 0;
    }, 2200);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length >= 2) {
      let sum = 0;
      for (let i = 0; i < e.touches.length; i += 1) sum += e.touches[i].clientY;
      touchStartYRef.current = sum / e.touches.length;
      swipeTriggeredRef.current = false;
    } else {
      touchStartYRef.current = null;
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length >= 2 && touchStartYRef.current !== null && !swipeTriggeredRef.current) {
      let sum = 0;
      for (let i = 0; i < e.touches.length; i += 1) sum += e.touches[i].clientY;
      const avgY = sum / e.touches.length;
      if (touchStartYRef.current - avgY > 55) {
        swipeTriggeredRef.current = true;
        touchStartYRef.current = null;
        onSecretAdminTrigger();
      }
    }
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
  };

  const handlePhoto = (file: File | null) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setPhotoUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const q = loginIdentifier.trim().toLowerCase();
    const digits = q.replace(/\D/g, '');
    if (!q) return setError('Enter your registered email, username, or mobile number.');

    const match = savedAccounts.find(
      (acc) =>
        acc.email.toLowerCase() === q ||
        acc.username.toLowerCase() === q.replace(/^@/, '') ||
        (digits.length >= 10 && acc.mobile.replace(/\D/g, '') === digits)
    );

    if (!match) {
      return setError('Account not found on this device. Please switch to Register to create your account first.');
    }

    if (match.passwordHash) {
      if (!loginPassword) return setError('Please enter your password.');
      const ok = await verifyUserPassword(loginPassword, match.passwordHash);
      if (!ok) return setError('Incorrect password! Use "Forgot Password?" to reset it.');
    }

    onCompleteAuth({ ...match, registered: true }, false, loginPassword || undefined);
  };

  const handleSendEmailOtp = async () => {
    setError('');
    setInfoMsg('');
    const cleanEmail = forgotIdentifier.trim().toLowerCase();
    if (!cleanEmail.includes('@')) return setError('Enter a valid email address to receive OTP.');
    setEmailSending(true);
    const res = await requestPasswordResetEmail(cleanEmail);
    setEmailSending(false);
    if (!res.ok) return setError(res.error || 'Could not send reset email.');
    setEmailOtpSent(true);
    setInfoMsg(res.message || '6-digit OTP sent to your email! Check inbox or spam.');
  };

  const handleForgotReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const q = forgotIdentifier.trim().toLowerCase();
    if (!q) return setError('Enter your registered email, @username, or mobile number.');
    if (forgotNewPass.length < 4) return setError('New password must be at least 4 characters.');
    if (forgotNewPass !== forgotConfirmPass) return setError('Passwords do not match.');

    if (forgotMethod === 'email') {
      if (!/^\d{6}$/.test(forgotOtp.trim())) return setError('Enter the 6-digit OTP sent to your email.');
      const res = await confirmPasswordResetOtp(q, forgotOtp.trim(), forgotNewPass);
      if (!res.ok) return setError(res.error || 'OTP verification failed.');
      // Also update local saved hash if account exists on this device
      const localAcc = savedAccounts.find((a) => a.email.toLowerCase() === q);
      if (localAcc) onResetPassword(localAcc.id, await hashUserPassword(forgotNewPass));
      setMode('login');
      setLoginIdentifier(q);
      setLoginPassword('');
      setForgotOtp('');
      setEmailOtpSent(false);
      setForgotNewPass('');
      setForgotConfirmPass('');
      setInfoMsg(res.message || 'Password reset via email successful! Login now.');
      return;
    }

    const digits = q.replace(/\D/g, '');
    if (forgotLast4.length !== 4) return setError('Enter the last 4 digits of your registered mobile number.');

    const match = savedAccounts.find(
      (acc) =>
        acc.email.toLowerCase() === q ||
        acc.username.toLowerCase() === q.replace(/^@/, '') ||
        (digits.length >= 10 && acc.mobile.replace(/\D/g, '') === digits)
    );

    if (!match) return setError('Account not found on this device.');
    if ((match.mobile || '').replace(/\D/g, '').slice(-4) !== forgotLast4) {
      return setError('Mobile number last 4 digits did not match.');
    }

    const newHash = await hashUserPassword(forgotNewPass);
    onResetPassword(match.id, newHash);
    setMode('login');
    setLoginIdentifier(match.email);
    setLoginPassword('');
    setForgotLast4('');
    setForgotNewPass('');
    setForgotConfirmPass('');
    setInfoMsg('Password reset successful! Login with your new password.');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const cleanName = name.trim();
    const cleanUser = username.trim().replace(/^@+/, '').replace(/\s+/g, '.').toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMobile = mobile.replace(/\D/g, '');
    const cleanAddress = address.trim();
    const cleanQual = qualification.trim();

    if (cleanName.length < 2) return setError('Please enter your full name.');
    if (cleanUser.length < 3) return setError('Username must be at least 3 characters.');
    if (!cleanEmail.includes('@')) return setError('Please enter a valid email address.');
    if (regPassword.length < 4) return setError('Create a password (at least 4 characters).');
    if (cleanMobile.length !== 10) return setError('Please enter a valid 10-digit mobile number.');
    if (cleanAddress.length < 4) return setError('Please enter your complete address / city.');
    if (!stateName) return setError('Please select your State.');
    if (!cleanQual) return setError(role === 'teacher' ? 'Please enter your teaching qualification.' : 'Please enter your class or qualification.');
    if (role === 'teacher' && !subjectsTaught.trim()) return setError('Please enter subjects you teach.');

    const passwordHash = await hashUserPassword(regPassword);
    const d = new Date();
    d.setDate(d.getDate() + 90);
    const examDate = d.toISOString().slice(0, 10);

    const profile: UserProfile = {
      id: 'usr-' + Date.now(),
      name: cleanName,
      username: cleanUser,
      email: cleanEmail,
      mobile: cleanMobile,
      address: cleanAddress,
      state: stateName,
      pincode: pincode.trim() || undefined,
      institute: institute.trim() || undefined,
      subjectsTaught: role === 'teacher' ? subjectsTaught.trim() : undefined,
      experienceYears: role === 'teacher' ? experienceYears.trim() || '1+' : undefined,
      role,
      registered: true,
      provider: 'email-local',
      avatarColor: AVATAR_COLORS[cleanName.length % AVATAR_COLORS.length],
      photoUrl: photoUrl || undefined,
      bio:
        bio.trim() ||
        (role === 'teacher'
          ? `${subjectsTaught.trim()} Educator • ${cleanQual}`
          : `${cleanQual} • Preparing on TotalBook`),
      qualification: cleanQual,
      statusText: role === 'teacher' ? 'Available for student doubts!' : 'Focused on daily study target!',
      courseId,
      language,
      dailyGoalMinutes: 90,
      dailyPageGoal: 4,
      examDate,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    onCompleteAuth(profile, true, regPassword);
  };

  return (
    <div
      className="welcome-screen"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <img src="./assets/hero-library.jpg" alt="TotalBook Library" className="welcome-bg" />
      <div className="welcome-scrim" />

      <div className="welcome-card auth-gate-card">
        {/* Brand Header (5 rapid taps also opens Hidden Admin) */}
        <div
          className="row"
          style={{ gap: 12, justifyContent: 'center', cursor: 'pointer', userSelect: 'none' }}
          onClick={handleLogoSecretTap}
        >
          <img
            src="./assets/icon-192.png"
            alt="TotalBook"
            style={{ width: 48, height: 48, borderRadius: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}
          />
          <div style={{ textAlign: 'left' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', color: '#fffdf8', lineHeight: 1.05 }}>
              TotalBook
            </h1>
            <span style={{ fontSize: '0.78rem', color: '#fde68a', fontWeight: 600 }}>
              Login Required • Free Social Study App
            </span>
          </div>
        </div>

        {/* Highlighted Developer Credit */}
        <div className="welcome-dev-pill">
          <img
            src="./assets/dp-ankit.jpg"
            alt="Mr. Ankit Dangi"
            style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }}
          />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.68rem', color: '#fde68a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Developed By
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#fffdf8', display: 'flex', alignItems: 'center', gap: 6 }}>
              Mr. Ankit Dangi
              <span className="dev-badge" style={{ fontSize: '0.62rem' }}>
                <Code2 size={10} /> Verified Dev
              </span>
            </div>
          </div>
        </div>

        {/* Mini highlights */}
        <div className="welcome-stats">
          <div>
            <BookOpen size={15} />
            <strong>70K+</strong>
            <span>Free Books</span>
          </div>
          <div>
            <Users size={15} />
            <strong>10K+</strong>
            <span>Posts</span>
          </div>
          <div>
            <PlaySquare size={15} />
            <strong>210+</strong>
            <span>Mock Reels</span>
          </div>
        </div>

        {/* Register / Login Tabs — NO Guest Option */}
        <div className="tabs" style={{ width: '100%', background: 'rgba(255,255,255,0.14)' }}>
          <button
            id="gate-tab-register"
            type="button"
            className="tab-btn"
            style={{
              flex: 1,
              justifyContent: 'center',
              background: mode === 'register' ? '#fffdf8' : 'transparent',
              color: mode === 'register' ? '#14533C' : 'rgba(255,253,248,0.9)',
              fontWeight: mode === 'register' ? 700 : 500,
            }}
            onClick={() => { setMode('register'); setError(''); }}
          >
            <UserPlus size={14} /> Register
          </button>
          <button
            id="gate-tab-login"
            type="button"
            className="tab-btn"
            style={{
              flex: 1,
              justifyContent: 'center',
              background: mode === 'login' ? '#fffdf8' : 'transparent',
              color: mode === 'login' ? '#14533C' : 'rgba(255,253,248,0.9)',
              fontWeight: mode === 'login' ? 700 : 500,
            }}
            onClick={() => { setMode('login'); setError(''); }}
          >
            <LogIn size={14} /> Login
          </button>
        </div>

        {mode === 'login' && (
          <form className="stack-md auth-gate-form" onSubmit={handleLogin}>
            <div style={{ textAlign: 'left' }}>
              <label className="gate-label" htmlFor="login-identifier">
                Email, @Username, or 10-Digit Mobile
              </label>
              <input
                id="login-identifier"
                className="gate-input"
                placeholder="e.g. rahul@gmail.com or 9876543210"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                required
              />
            </div>

            <div style={{ textAlign: 'left' }}>
              <label className="gate-label" htmlFor="login-password">
                <Lock size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="login-password"
                  type={showLoginPass ? 'text' : 'password'}
                  className="gate-input"
                  style={{ paddingRight: 38 }}
                  placeholder="Enter your password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowLoginPass((v) => !v)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#fffdf8', cursor: 'pointer', opacity: 0.85 }}
                >
                  {showLoginPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {savedAccounts.length > 0 && (
              <div className="stack-sm" style={{ textAlign: 'left' }}>
                <span style={{ fontSize: '0.74rem', opacity: 0.8 }}>Saved on this device (tap to prefill):</span>
                <div className="row-wrap" style={{ gap: 6 }}>
                  {savedAccounts.slice(0, 4).map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      className="btn btn-sm"
                      style={{ background: 'rgba(255,255,255,0.16)', color: '#fffdf8', fontSize: '0.76rem' }}
                      onClick={() => {
                        setLoginIdentifier(acc.email);
                        setError('');
                        if (!acc.passwordHash) {
                          onCompleteAuth({ ...acc, registered: true }, false);
                        }
                      }}
                    >
                      @{acc.username} ({acc.role === 'teacher' ? 'Teacher' : 'Student'})
                    </button>
                  ))}
                </div>
              </div>
            )}

            {infoMsg && <div style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid #4ade80', color: '#dcfce7', padding: '8px 12px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 600 }}>{infoMsg}</div>}
            {error && <div className="gate-error">{error}</div>}

            <button id="btn-gate-login" type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }}>
              <LogIn size={16} /> Login to TotalBook
            </button>

            <div className="row-between" style={{ fontSize: '0.79rem', flexWrap: 'wrap', gap: 6 }}>
              <button
                id="btn-forgot-password"
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#fde68a', padding: '4px 6px' }}
                onClick={() => { setMode('forgot'); setError(''); setInfoMsg(''); setForgotIdentifier(loginIdentifier); }}
              >
                <KeyRound size={13} /> Forgot Password?
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ color: '#fffdf8', padding: '4px 6px', opacity: 0.9 }}
                onClick={() => { setMode('register'); setError(''); setInfoMsg(''); }}
              >
                Create Account →
              </button>
            </div>
          </form>
        )}

        {mode === 'forgot' && (
          <form className="stack-sm auth-gate-form" onSubmit={handleForgotReset}>
            <div className="tabs" style={{ width: '100%', background: 'rgba(255,255,255,0.14)' }}>
              <button
                type="button"
                id="forgot-tab-email"
                className="tab-btn"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  background: forgotMethod === 'email' ? '#fffdf8' : 'transparent',
                  color: forgotMethod === 'email' ? '#0095f6' : 'rgba(255,253,248,0.9)',
                  fontWeight: forgotMethod === 'email' ? 700 : 500,
                }}
                onClick={() => { setForgotMethod('email'); setError(''); setInfoMsg(''); }}
              >
                <Mail size={13} /> Email OTP
              </button>
              <button
                type="button"
                id="forgot-tab-mobile"
                className="tab-btn"
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  background: forgotMethod === 'mobile' ? '#fffdf8' : 'transparent',
                  color: forgotMethod === 'mobile' ? '#0095f6' : 'rgba(255,253,248,0.9)',
                  fontWeight: forgotMethod === 'mobile' ? 700 : 500,
                }}
                onClick={() => { setForgotMethod('mobile'); setError(''); setInfoMsg(''); }}
              >
                <Phone size={13} /> Mobile Last-4
              </button>
            </div>

            <div style={{ textAlign: 'left' }}>
              <label className="gate-label" htmlFor="forgot-id">
                {forgotMethod === 'email' ? 'Registered Email Address' : 'Email, @Username, or Mobile'}
              </label>
              <div className="row" style={{ gap: 6 }}>
                <input
                  id="forgot-id"
                  type={forgotMethod === 'email' ? 'email' : 'text'}
                  className="gate-input"
                  style={{ flex: 1 }}
                  placeholder={forgotMethod === 'email' ? 'name@gmail.com' : 'email / @username'}
                  value={forgotIdentifier}
                  onChange={(e) => setForgotIdentifier(e.target.value)}
                  required
                />
                {forgotMethod === 'email' && (
                  <button
                    type="button"
                    id="btn-send-reset-otp"
                    className="btn btn-primary btn-sm"
                    disabled={emailSending}
                    onClick={handleSendEmailOtp}
                    style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                  >
                    {emailSending ? 'Sending...' : emailOtpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                )}
              </div>
            </div>

            {forgotMethod === 'email' ? (
              <div style={{ textAlign: 'left' }}>
                <label className="gate-label" htmlFor="forgot-otp">6-Digit Email OTP</label>
                <input
                  id="forgot-otp"
                  maxLength={6}
                  inputMode="numeric"
                  className="gate-input"
                  placeholder="Enter 6-digit OTP from email"
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            ) : (
              <div style={{ textAlign: 'left' }}>
                <label className="gate-label" htmlFor="forgot-last4">Last 4 Digits of Registered Mobile</label>
                <input
                  id="forgot-last4"
                  maxLength={4}
                  inputMode="numeric"
                  className="gate-input"
                  placeholder="e.g. 3210"
                  value={forgotLast4}
                  onChange={(e) => setForgotLast4(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            )}

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="forgot-newpass">New Password *</label>
                <input
                  id="forgot-newpass"
                  type="password"
                  className="gate-input"
                  placeholder="Min 4 chars"
                  value={forgotNewPass}
                  onChange={(e) => setForgotNewPass(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="gate-label" htmlFor="forgot-confirmpass">Confirm Password *</label>
                <input
                  id="forgot-confirmpass"
                  type="password"
                  className="gate-input"
                  placeholder="Re-enter password"
                  value={forgotConfirmPass}
                  onChange={(e) => setForgotConfirmPass(e.target.value)}
                  required
                />
              </div>
            </div>

            {infoMsg && <div style={{ background: 'rgba(34,197,94,0.2)', border: '1px solid #4ade80', color: '#dcfce7', padding: '8px 12px', borderRadius: 10, fontSize: '0.82rem', fontWeight: 600 }}>{infoMsg}</div>}
            {error && <div className="gate-error">{error}</div>}
            <button id="btn-reset-password-submit" type="submit" className="btn btn-primary" style={{ width: '100%', padding: '11px' }}>
              Reset Password &amp; Continue
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ color: '#fffdf8', alignSelf: 'center' }}
              onClick={() => { setMode('login'); setError(''); setInfoMsg(''); }}
            >
              <ArrowLeft size={13} /> Back to Login
            </button>
          </form>
        )}

        {mode === 'register' && (
          <form className="stack-sm auth-gate-form" onSubmit={handleRegister}>
            {/* Role Selection */}
            <div className="role-toggle-grid">
              <button
                type="button"
                id="reg-role-student"
                className={`gate-role-card ${role === 'student' ? 'active' : ''}`}
                onClick={() => setRole('student')}
              >
                <strong>🎓 Student</strong>
                <span>Class, Exam & Bio</span>
              </button>
              <button
                type="button"
                id="reg-role-teacher"
                className={`gate-role-card ${role === 'teacher' ? 'active' : ''}`}
                onClick={() => setRole('teacher')}
              >
                <strong>👨‍🏫 Teacher</strong>
                <span>Degree, Subjects & Exp</span>
              </button>
            </div>

            {/* DP Photo Upload */}
            <div className="row" style={{ gap: 10, justifyContent: 'center', marginTop: 4 }}>
              {photoUrl ? (
                <img src={photoUrl} alt="DP preview" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fde68a' }} />
              ) : (
                <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', fontWeight: 700 }}>
                  {(name || 'U').slice(0, 1).toUpperCase()}
                </div>
              )}
              <button
                type="button"
                className="btn btn-sm"
                style={{ background: 'rgba(255,255,255,0.18)', color: '#fffdf8' }}
                onClick={() => photoRef.current?.click()}
              >
                <Camera size={14} /> {photoUrl ? 'Change DP' : 'Upload DP'}
              </button>
              <input ref={photoRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handlePhoto(e.target.files?.[0] || null)} />
            </div>

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="reg-name">Full Name *</label>
                <input id="reg-name" className="gate-input" placeholder="e.g. Rahul Verma" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="gate-label" htmlFor="reg-username">@Username *</label>
                <input id="reg-username" className="gate-input" placeholder="rahul.verma" value={username} onChange={(e) => setUsername(e.target.value)} required />
              </div>
            </div>

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="reg-email">Email *</label>
                <input id="reg-email" type="email" className="gate-input" placeholder="name@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div>
                <label className="gate-label" htmlFor="reg-mobile">
                  <Phone size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                  Mobile Number *
                </label>
                <input
                  id="reg-mobile"
                  type="tel"
                  maxLength={10}
                  className="gate-input"
                  placeholder="10-digit number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  required
                />
              </div>
            </div>

            <div>
              <label className="gate-label" htmlFor="reg-password">
                <Lock size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                Create Password *
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-password"
                  type={showRegPass ? 'text' : 'password'}
                  className="gate-input"
                  style={{ paddingRight: 38 }}
                  placeholder="Min 4 chars (saved securely as hash)"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  aria-label="Toggle password visibility"
                  onClick={() => setShowRegPass((v) => !v)}
                  style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#fffdf8', cursor: 'pointer', opacity: 0.85 }}
                >
                  {showRegPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div>
              <label className="gate-label" htmlFor="reg-address">
                <MapPin size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                Full Address / City *
              </label>
              <input id="reg-address" className="gate-input" placeholder="House/Street, Area, City" value={address} onChange={(e) => setAddress(e.target.value)} required />
            </div>

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="reg-state">State / UT *</label>
                <select id="reg-state" className="gate-input" value={stateName} onChange={(e) => setStateName(e.target.value)} required>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st} style={{ color: '#1c1b18' }}>{st}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="gate-label" htmlFor="reg-pincode">Pin Code</label>
                <input
                  id="reg-pincode"
                  maxLength={6}
                  className="gate-input"
                  placeholder="e.g. 122001"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                />
              </div>
            </div>

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="reg-qual">
                  <GraduationCap size={11} style={{ display: 'inline', verticalAlign: '-1px', marginRight: 3 }} />
                  {role === 'teacher' ? 'Qualification / Degree *' : 'Class / Qualification *'}
                </label>
                <input
                  id="reg-qual"
                  className="gate-input"
                  placeholder={role === 'teacher' ? 'e.g. M.Sc Physics, B.Ed' : 'e.g. Class 12 PCM / B.Tech'}
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="gate-label" htmlFor="reg-institute">
                  {role === 'teacher' ? 'School / Coaching Name' : 'School / College Name'}
                </label>
                <input
                  id="reg-institute"
                  className="gate-input"
                  placeholder={role === 'teacher' ? 'e.g. Apex Academy' : 'e.g. KV / DU College'}
                  value={institute}
                  onChange={(e) => setInstitute(e.target.value)}
                />
              </div>
            </div>

            {role === 'teacher' && (
              <div className="gate-grid-2">
                <div>
                  <label className="gate-label" htmlFor="reg-subjects">Subjects Taught *</label>
                  <input
                    id="reg-subjects"
                    className="gate-input"
                    placeholder="e.g. Physics, Maths"
                    value={subjectsTaught}
                    onChange={(e) => setSubjectsTaught(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label className="gate-label" htmlFor="reg-exp">Experience (Years)</label>
                  <input
                    id="reg-exp"
                    className="gate-input"
                    placeholder="e.g. 5 yrs"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="gate-grid-2">
              <div>
                <label className="gate-label" htmlFor="reg-course">Target Course</label>
                <select id="reg-course" className="gate-input" value={courseId} onChange={(e) => setCourseId(e.target.value as CourseId)}>
                  {COURSES.map((c) => (
                    <option key={c.id} value={c.id} style={{ color: '#1c1b18' }}>{c.shortName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="gate-label" htmlFor="reg-lang">Language</label>
                <select id="reg-lang" className="gate-input" value={language} onChange={(e) => setLanguage(e.target.value as LanguageCode)}>
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code} style={{ color: '#1c1b18' }}>{l.native}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="gate-label" htmlFor="reg-bio">Short Bio (shown on Instagram-style profile)</label>
              <input
                id="reg-bio"
                className="gate-input"
                placeholder={role === 'teacher' ? 'Teaching style & achievements' : 'Your target exam & study motto'}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </div>

            {error && <div className="gate-error">{error}</div>}

            <button id="btn-gate-register" type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: 4 }}>
              <UserPlus size={16} /> Create {role === 'teacher' ? 'Teacher' : 'Student'} Account & Enter
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
