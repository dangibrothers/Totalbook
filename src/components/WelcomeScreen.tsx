import { Code2, BookOpen, PlaySquare, Users, ArrowRight } from 'lucide-react';

interface WelcomeScreenProps {
  onRegister: () => void;
  onLogin: () => void;
  onContinueGuest: () => void;
}

export function WelcomeScreen({ onRegister, onLogin, onContinueGuest }: WelcomeScreenProps) {
  return (
    <div className="welcome-screen">
      <img src="./assets/hero-library.jpg" alt="TotalBook Library" className="welcome-bg" />
      <div className="welcome-scrim" />

      <div className="welcome-card">
        <div className="row" style={{ gap: 12, justifyContent: 'center' }}>
          <img
            src="./assets/icon-192.png"
            alt="TotalBook"
            style={{ width: 56, height: 56, borderRadius: 15, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}
          />
          <div style={{ textAlign: 'left' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2.05rem', color: '#fffdf8', lineHeight: 1.05 }}>
              TotalBook
            </h1>
            <span style={{ fontSize: '0.82rem', color: '#fde68a', fontWeight: 600 }}>
              India’s Free Social Study Platform
            </span>
          </div>
        </div>

        {/* Highlighted Developer Credit */}
        <div className="welcome-dev-pill">
          <img src="./assets/dp-ankit.jpg" alt="Mr. Ankit Dangi" style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', border: '2px solid #fbbf24' }} />
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontSize: '0.73rem', color: '#fde68a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Developed By
            </div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: '#fffdf8', display: 'flex', alignItems: 'center', gap: 6 }}>
              Mr. Ankit Dangi
              <span className="dev-badge" style={{ fontSize: '0.65rem' }}>
                <Code2 size={10} /> Verified Dev
              </span>
            </div>
          </div>
        </div>

        <div className="welcome-stats">
          <div>
            <BookOpen size={17} />
            <strong>70,000+</strong>
            <span>Free Books</span>
          </div>
          <div>
            <Users size={17} />
            <strong>10,000+</strong>
            <span>Study Posts</span>
          </div>
          <div>
            <PlaySquare size={17} />
            <strong>210+</strong>
            <span>Mock Reels</span>
          </div>
        </div>

        <div className="stack-sm" style={{ width: '100%' }}>
          <button
            id="btn-welcome-register"
            className="btn btn-primary"
            style={{ width: '100%', padding: '12px 18px', fontSize: '0.96rem' }}
            onClick={onRegister}
          >
            Register Account (Student / Teacher)
          </button>
          <button
            id="btn-welcome-login"
            className="btn btn-secondary"
            style={{ width: '100%', padding: '11px 18px', background: 'rgba(255,253,248,0.16)', color: '#fffdf8', borderColor: 'rgba(255,253,248,0.38)' }}
            onClick={onLogin}
          >
            Login with Google / Email
          </button>
          <button
            id="btn-welcome-guest"
            className="btn btn-ghost"
            style={{ width: '100%', color: 'rgba(255,253,248,0.88)' }}
            onClick={onContinueGuest}
          >
            Explore App First <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}
