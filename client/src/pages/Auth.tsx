import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ArrowRight } from 'lucide-react';

interface AuthProps {
  onBackToLanding?: () => void;
  initialIsLogin?: boolean;
}

const PetalMarkSVG: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 2C8.5 7.5 4 10.5 4 14.5C4 18.5 7.5 22 12 22C16.5 22 20 18.5 20 14.5C20 10.5 15.5 7.5 12 2Z" fill="url(#auth-petal-grad)" />
    <defs>
      <linearGradient id="auth-petal-grad" x1="12" y1="2" x2="12" y2="22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f472b6" />
        <stop offset="1" stopColor="#e11d48" />
      </linearGradient>
    </defs>
  </svg>
);

export const Auth: React.FC<AuthProps> = ({ onBackToLanding, initialIsLogin = true }) => {
  const { login, register, error, clearError } = useAuth();
  const [isLogin, setIsLogin] = useState<boolean>(initialIsLogin);
  
  const [username, setUsername] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  
  const [loading, setLoading] = useState<boolean>(false);

  const [localError, setLocalError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleToggle = (loginState: boolean) => {
    setIsLogin(loginState);
    setLocalError(null);
    setSuccessMessage(null);
    clearError();
    setUsername('');
    setEmail('');
    setPassword('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !username)) return;

    setLoading(true);
    setLocalError(null);
    setSuccessMessage(null);

    if (isLogin) {
      const res = await login(email, password);
      if (!res.success) {
        setLocalError(res.message || 'Invalid login details.');
      }
    } else {
      const res = await register(username, email, password);
      if (res.success) {
        setSuccessMessage(res.message || 'Account created successfully! Welcome to Campusly.');
      } else {
        setLocalError(res.message || 'Registration failed.');
      }
    }

    setLoading(false);
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--cream)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1.5rem',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background Atmosphere */}
      <div className="rule-grid" style={{ position: 'absolute', inset: 0, opacity: 0.5, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '450px', height: '450px', borderRadius: '50%', background: 'rgba(244, 114, 182, 0.18)', filter: 'blur(100px)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-100px', left: '-100px', width: '450px', height: '450px', borderRadius: '50%', background: 'rgba(233, 213, 255, 0.25)', filter: 'blur(110px)', pointerEvents: 'none' }} />

      <div style={{
        maxWidth: '1020px',
        width: '100%',
        background: 'rgba(255, 253, 249, 0.88)',
        border: '1px solid var(--line)',
        borderRadius: '28px',
        boxShadow: 'var(--shadow-lift)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        display: 'grid',
        gridTemplateColumns: '1.1fr 1fr',
        overflow: 'hidden',
        position: 'relative'
      }}>
        
        {/* Left Editorial Promo Panel */}
        <div style={{
          background: 'var(--plum)',
          color: 'var(--cream)',
          padding: '3.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden'
        }} className="hidden md:flex">
          {/* Subtle grid in promo */}
          <div className="rule-grid" style={{ position: 'absolute', inset: 0, opacity: 0.15, pointerEvents: 'none' }} />

          <div>
            <div 
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2.5rem', cursor: onBackToLanding ? 'pointer' : 'default' }}
              onClick={onBackToLanding}
            >
              <PetalMarkSVG size={22} />
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.25rem', color: 'var(--cream)' }}>
                Campusly
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.62rem', color: 'rgba(250, 246, 240, 0.5)', letterSpacing: '0.05em' }}>
              </span>
            </div>

            <span className="sci-fi-tag" style={{ color: 'var(--petal)', background: 'rgba(244, 114, 182, 0.15)', padding: '0.25rem 0.65rem', borderRadius: '9999px' }}>
              [ STUDENT ACCESS ]
            </span>

            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '2.4rem',
              fontWeight: 400,
              lineHeight: 1.15,
              margin: '1rem 0 1.2rem 0',
              color: 'var(--cream)'
            }}>
              Your campus, <br />
              <span style={{ fontStyle: 'italic', color: 'var(--petal)' }}>arranged</span> in calm.
            </h2>

            <p style={{ fontSize: '0.92rem', color: 'rgba(250, 246, 240, 0.75)', lineHeight: 1.6, maxWidth: '380px' }}>
              Sign in to access your timetable, track attendance, organize assignments, and settle into your daily focus room.
            </p>
          </div>

          <div style={{ paddingTop: '2rem', borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'rgba(250, 246, 240, 0.45)' }}>
            <span> SPRING TERM </span>
            <span style={{ fontFamily: 'var(--font-mono)' }}> YOUR CAMPUS, YOUR SPACE </span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div style={{ padding: '3.5rem 3rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          
          {onBackToLanding && (
            <button 
              onClick={onBackToLanding}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--ink-soft)',
                fontSize: '0.78rem',
                fontWeight: 650,
                cursor: 'pointer',
                marginBottom: '1.5rem',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: 0,
                alignSelf: 'flex-start'
              }}
            >
              ← Back to campus
            </button>
          )}

          <div style={{ display: 'flex', background: 'var(--cream)', padding: '0.3rem', borderRadius: '9999px', border: '1px solid var(--line)', marginBottom: '1.8rem' }}>
            <button
              type="button"
              onClick={() => handleToggle(true)}
              style={{
                flex: 1,
                padding: '0.55rem',
                border: 'none',
                borderRadius: '9999px',
                background: isLogin ? 'var(--pearl)' : 'transparent',
                color: isLogin ? 'var(--ink)' : 'var(--ink-soft)',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: isLogin ? 'var(--shadow-soft)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleToggle(false)}
              style={{
                flex: 1,
                padding: '0.55rem',
                border: 'none',
                borderRadius: '9999px',
                background: !isLogin ? 'var(--pearl)' : 'transparent',
                color: !isLogin ? 'var(--ink)' : 'var(--ink-soft)',
                fontWeight: 700,
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: !isLogin ? 'var(--shadow-soft)' : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              Create Account
            </button>
          </div>

          {(error || localError) && (
            <div style={{ padding: '0.75rem 1rem', background: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca', borderRadius: '12px', fontSize: '0.82rem', marginBottom: '1.2rem' }}>
              {localError || error}
            </div>
          )}

          {successMessage && (
            <div style={{ padding: '0.75rem 1rem', background: '#ecfdf5', color: '#065f46', border: '1px solid #a7f3d0', borderRadius: '12px', fontSize: '0.82rem', marginBottom: '1.2rem' }}>
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {!isLogin && (
              <div>
                <label style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--ink-soft)', display: 'block', marginBottom: '0.4rem' }}>Display Name</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. Diya K."
                  style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid var(--line)', borderRadius: '12px', background: '#ffffff', outline: 'none', fontSize: '0.88rem' }}
                  required
                />
              </div>
            )}

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--ink-soft)', display: 'block', marginBottom: '0.4rem' }}>Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid var(--line)', borderRadius: '12px', background: '#ffffff', outline: 'none', fontSize: '0.88rem' }}
                required
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', fontWeight: 650, color: 'var(--ink-soft)', display: 'block', marginBottom: '0.4rem' }}>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', padding: '0.75rem 1rem', border: '1px solid var(--line)', borderRadius: '12px', background: '#ffffff', outline: 'none', fontSize: '0.88rem' }}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                padding: '0.85rem',
                background: 'var(--plum)',
                color: 'var(--cream)',
                border: 'none',
                borderRadius: '9999px',
                fontWeight: 700,
                fontSize: '0.92rem',
                cursor: 'pointer',
                marginTop: '0.6rem',
                boxShadow: 'var(--shadow-soft)',
                transition: 'all 0.2s ease',
                opacity: loading ? 0.7 : 1
              }}
            >
              <span>{loading ? 'Processing...' : (isLogin ? 'Sign In to Campusly' : 'Create Account')}</span>
              <ArrowRight size={15} style={{ color: 'var(--petal)' }} />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
