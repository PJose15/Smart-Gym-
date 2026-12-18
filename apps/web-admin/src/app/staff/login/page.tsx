'use client';

import { useLanguage } from '../../../../../signature/Language';

import { useState, FormEvent, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';

const pageStyle: CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  minHeight: '100vh',
  backgroundColor: 'var(--color-bg-base)',
  color: 'var(--color-text-primary)',
};

const cardStyle: CSSProperties = {
  width: '100%',
  maxWidth: 400,
  boxSizing: 'border-box',
  padding: 'clamp(18px, 6vw, 32px)',
  backgroundColor: 'var(--color-bg-raised)',
  borderRadius: 'var(--radius-lg)',
  boxShadow: 'var(--shadow-lg)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  backgroundColor: 'var(--color-bg-base)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 'var(--radius-md)',
  color: 'var(--color-text-primary)',
  fontSize: 'var(--text-base)',
  outline: 'none',
  boxSizing: 'border-box',
};

const buttonStyle: CSSProperties = {
  width: '100%',
  padding: '12px 0',
  backgroundColor: 'var(--accent)',
  color: 'var(--color-text-primary)',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  fontSize: 'var(--text-base)',
  fontWeight: 600,
  cursor: 'pointer',
};

export default function StaffLoginPage() {
  const { es, setLanguage } = useLanguage();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Server-side sign-in sets the cookie session that the staff API
      // routes read — the localStorage client session never reaches them.
      const res = await fetch('/api/auth/staff/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error ?? 'Account does not have staff access.');
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (data.role === 'owner') {
        router.push('/owner/dashboard');
      } else {
        router.push('/trainer/today');
      }
    } catch {
      setError('An unexpected error occurred.');
      setLoading(false);
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <button
          type="button"
          onClick={() => setLanguage(es ? 'en' : 'es')}
          style={{
            display: 'block',
            marginLeft: 'auto',
            background: 'none',
            color: 'var(--color-blue-light)',
            border: 0,
            minHeight: 44,
            cursor: 'pointer',
          }}
        >
          {es ? 'English' : 'Español'}
        </button>
        <header className="signature-brand">
          <h1 style={{ margin: '0 0 8px', fontSize: 'var(--text-xl)', fontWeight: 600 }}>
            {es ? 'Personal del gimnasio' : 'Staff Login'}
          </h1>
          <p
            style={{
              margin: '0 0 24px',
              color: 'var(--color-text-muted)',
              fontSize: 'var(--text-sm)',
            }}
          >
            {es
              ? 'Ingresa con tu correo y contraseña de personal.'
              : 'Sign in with your staff email and password.'}
          </p>
        </header>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                marginBottom: 6,
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
              }}
            >
              {es ? 'Correo electrónico' : 'Email'}
            </label>
            <input
              id="email"
              autoComplete="username"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="trainer@gym.com"
              required
              style={inputStyle}
            />
          </div>

          <div>
            <label
              htmlFor="password"
              style={{
                display: 'block',
                marginBottom: 6,
                fontSize: 'var(--text-sm)',
                color: 'var(--color-text-muted)',
              }}
            >
              {es ? 'Contraseña' : 'Password'}
            </label>
            <input
              id="password"
              autoComplete="current-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={es ? 'Ingresa tu contraseña' : 'Enter your password'}
              required
              style={inputStyle}
            />
          </div>

          {error && (
            <p
              role="alert"
              style={{ margin: 0, color: 'var(--color-red-light)', fontSize: 'var(--text-sm)' }}
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{ ...buttonStyle, opacity: loading ? 0.6 : 1 }}
          >
            {es ? (loading ? 'Ingresando…' : 'Ingresar') : loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
