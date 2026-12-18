'use client';

import { useLanguage } from '../../../../signature/Language';
import { useEffect, useState, CSSProperties, FormEvent } from 'react';

const containerStyle: CSSProperties = {
  width: '100%',
  maxWidth: 400,
  backgroundColor: 'var(--color-bg-raised)',
  borderRadius: 'var(--radius-lg)',
  boxSizing: 'border-box',
  padding: 'clamp(18px, 6vw, 36px)',
  border: '1px solid var(--color-border-subtle)',
};

const logoStyle: CSSProperties = {
  fontSize: 'var(--text-2xl)',
  fontWeight: 600,
  margin: 0,
  textAlign: 'center',
  color: 'var(--color-text-primary)',
  letterSpacing: 3,
  fontFamily: 'var(--font-serif)',
};

const subtitleStyle: CSSProperties = {
  textAlign: 'center',
  color: 'var(--color-text-muted)',
  fontSize: 'var(--text-sm)',
  margin: '8px 0 32px',
};

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: 'var(--text-sm)',
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  marginBottom: 6,
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: 'var(--text-base)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 'var(--radius-sm)',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
  backgroundColor: 'var(--color-bg-elevated)',
  color: 'var(--color-text-primary)',
};

const buttonStyle: CSSProperties = {
  width: '100%',
  padding: '12px',
  fontSize: 'var(--text-base)',
  fontWeight: 600,
  color: 'var(--color-text-primary)',
  backgroundColor: 'var(--color-blue)',
  border: 'none',
  borderRadius: 'var(--radius-sm)',
  cursor: 'pointer',
  transition: 'background-color 0.15s',
  marginTop: 8,
};

const buttonDisabledStyle: CSSProperties = {
  ...buttonStyle,
  backgroundColor: 'var(--color-text-disabled)',
  cursor: 'not-allowed',
};

const errorStyle: CSSProperties = {
  backgroundColor: 'var(--color-red-subtle)',
  color: 'var(--color-red-light)',
  padding: '10px 14px',
  borderRadius: 'var(--radius-sm)',
  fontSize: 'var(--text-sm)',
  marginBottom: 16,
};

const toggleStyle: CSSProperties = {
  textAlign: 'center',
  marginTop: 20,
  fontSize: 'var(--text-sm)',
  color: 'var(--color-text-secondary)',
};

const toggleLinkStyle: CSSProperties = {
  color: 'var(--color-blue-light)',
  fontWeight: 600,
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  fontSize: 'var(--text-sm)',
  textDecoration: 'underline',
  padding: 0,
};

const footerStyle: CSSProperties = {
  textAlign: 'center',
  color: 'var(--color-text-muted)',
  fontSize: 'var(--text-xs)',
  marginTop: 24,
  marginBottom: 0,
};

type Mode = 'phone' | 'email';
type PhoneStep = 'enter' | 'code';

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>('phone');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { es, setLanguage } = useLanguage();
  // Phone sign-in
  const [returning, setReturning] = useState(false);
  useEffect(() => {
    try {
      setReturning(localStorage.getItem('nexera:visited') === 'yes');
    } catch {
      /* private browsing */
    }
  }, []);
  const [phoneStep, setPhoneStep] = useState<PhoneStep>('enter');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');

  // Email sign-in (staff / owners)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
    setPhoneStep('enter');
    setCode('');
  }

  // ── Phone: request a sign-in code ─────────────────────────────
  async function handleSendCode(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(
          data?.error ?? "We couldn't send a code. Make sure you're registered at your gym.",
        );
        setLoading(false);
        return;
      }
      setPhoneStep('code');
    } catch {
      setError(es ? 'Error de conexión. Inténtalo de nuevo.' : 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  // ── Phone: verify code → session cookie → member home ─────────
  async function handleVerifyCode(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? 'Invalid code. Please try again.');
        setCode('');
        setLoading(false);
        return;
      }
      // Cookie session is set by the response; full nav so MemberContext hydrates.
      try {
        localStorage.setItem('nexera:visited', 'yes');
      } catch {
        /* optional */
      }
      window.location.href = '/home';
    } catch {
      setError(es ? 'Error de conexión. Inténtalo de nuevo.' : 'Network error. Please try again.');
      setLoading(false);
    }
  }

  // ── Email: staff / owner sign-in ──────────────────────────────
  async function handleEmailSignIn(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/member/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? 'Sign in failed.');
        setLoading(false);
        return;
      }
      const data = await res.json();
      // Members land on /home; staff/owner accounts (no member row) on the dashboard.
      window.location.href = data.member_id ? '/home' : '/';
    } catch {
      setError(es ? 'Error de conexión. Inténtalo de nuevo.' : 'Network error. Please try again.');
      setLoading(false);
    }
  }

  const maskedPhone = phone.replace(/(\+?\d{0,2})(\d{3})(\d{3})(\d{4})/, '$1 ($2) $3-$4');

  return (
    <div style={containerStyle} className="auth-card-enter">
      <div style={{ textAlign: 'right', marginBottom: 12 }}>
        <button
          type="button"
          style={{ ...toggleLinkStyle, minHeight: 36 }}
          onClick={() => setLanguage(es ? 'en' : 'es')}
        >
          {es ? 'English' : 'Español'}
        </button>
      </div>
      <header className="signature-brand">
        <h1 style={logoStyle}>NEXERA</h1>
        <p style={subtitleStyle}>
          {es
            ? mode === 'phone'
              ? returning
                ? 'Qué bueno verte'
                : 'Tu entrenamiento comienza aquí'
              : 'Acceso del personal'
            : mode === 'phone'
              ? returning
                ? 'Welcome back'
                : 'Your training starts here'
              : 'Staff access'}
        </p>
      </header>

      {error && (
        <div role="alert" style={errorStyle} className="error-shake">
          {error}
        </div>
      )}

      {mode === 'phone' ? (
        phoneStep === 'enter' ? (
          <form onSubmit={handleSendCode}>
            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle} htmlFor="phone">
                {es ? 'Número de teléfono' : 'Phone number'}
              </label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                style={inputStyle}
                className="input-animate"
                placeholder="+1 (787) 555-1234"
                required
                autoComplete="tel"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary"
              style={loading ? buttonDisabledStyle : buttonStyle}
            >
              {es
                ? loading
                  ? 'Enviando…'
                  : 'Enviar código'
                : loading
                  ? 'Sending code...'
                  : 'Send code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode}>
            <p style={{ ...subtitleStyle, margin: '0 0 20px' }}>
              {es ? 'Enviamos un código de 6 dígitos a' : 'We sent a 6-digit code to'}{' '}
              <span style={{ color: 'var(--color-text-secondary)' }}>{maskedPhone}</span>
            </p>
            <div style={{ marginBottom: 24 }}>
              <label style={labelStyle} htmlFor="code">
                {es ? 'Código de verificación' : 'Verification code'}
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                style={inputStyle}
                className="input-animate"
                placeholder="123456"
                required
                autoComplete="one-time-code"
                maxLength={6}
              />
            </div>
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="btn-primary"
              style={loading || code.length !== 6 ? buttonDisabledStyle : buttonStyle}
            >
              {es
                ? loading
                  ? 'Verificando…'
                  : 'Verificar e ingresar'
                : loading
                  ? 'Verifying...'
                  : 'Verify & sign in'}
            </button>
            <div style={toggleStyle}>
              <button
                type="button"
                style={toggleLinkStyle}
                onClick={() => {
                  setPhoneStep('enter');
                  setCode('');
                  setError(null);
                }}
              >
                {es ? '← Usar otro número' : '← Use a different number'}
              </button>
            </div>
          </form>
        )
      ) : (
        <form onSubmit={handleEmailSignIn}>
          <div style={{ marginBottom: 20 }}>
            <label style={labelStyle} htmlFor="email">
              {es ? 'Correo electrónico' : 'Email'}
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
              className="input-animate"
              placeholder="you@gym.com"
              required
              autoComplete="email"
            />
          </div>
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle} htmlFor="password">
              {es ? 'Contraseña' : 'Password'}
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              className="input-animate"
              placeholder={es ? 'Ingresa tu contraseña' : 'Enter your password'}
              required
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={loading ? buttonDisabledStyle : buttonStyle}
          >
            {es ? (loading ? 'Ingresando…' : 'Ingresar') : loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      )}

      <div style={toggleStyle}>
        {mode === 'phone' ? (
          <>
            {es ? '¿Trabajas en el gimnasio?' : 'Staff or gym owner?'}{' '}
            <button type="button" style={toggleLinkStyle} onClick={() => switchMode('email')}>
              {es ? 'Ingresar con correo' : 'Sign in with email'}
            </button>
          </>
        ) : (
          <>
            {es ? '¿Eres miembro?' : 'Member?'}{' '}
            <button type="button" style={toggleLinkStyle} onClick={() => switchMode('phone')}>
              {es ? 'Ingresar con teléfono' : 'Sign in with phone'}
            </button>
          </>
        )}
      </div>

      <nav
        style={footerStyle}
        aria-label={es ? 'Otras opciones de acceso' : 'Other sign-in options'}
      >
        <a href="/staff/login" style={toggleLinkStyle}>
          {es ? 'Entrenador o propietario' : 'Trainer or gym owner'}
        </a>{' '}
        ·{' '}
        <a style={toggleLinkStyle} href="/admin/login">
          {es ? 'Administrador de la plataforma' : 'Platform admin'}
        </a>
      </nav>
    </div>
  );
}
