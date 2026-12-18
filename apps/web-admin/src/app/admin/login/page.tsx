'use client';

import { useLanguage } from '../../../../../signature/Language';

import { useState, FormEvent, CSSProperties } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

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
  borderRadius: 12,
  boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
};

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  backgroundColor: 'var(--color-bg-base)',
  border: '1px solid var(--color-border-default)',
  borderRadius: 8,
  color: 'var(--color-text-primary)',
  fontSize: 15,
  outline: 'none',
  boxSizing: 'border-box',
};

const buttonStyle: CSSProperties = {
  width: '100%',
  padding: '12px 0',
  backgroundColor: 'var(--accent)',
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: 15,
  fontWeight: 600,
  cursor: 'pointer',
};

export default function AdminLoginPage() {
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
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      // Verify super_admin role
      const res = await fetch('/api/admin/me');
      if (!res.ok) {
        setError('Access denied.');
        await supabase.auth.signOut();
        setLoading(false);
        return;
      }

      router.push('/admin/overview');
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
          <h1 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 700 }}>
            {es ? 'Administración' : 'Nexera Admin'}
          </h1>
          <p style={{ margin: '0 0 24px', color: 'var(--color-text-secondary)', fontSize: 14 }}>
            {es
              ? 'Ingresa con tu correo y contraseña de administrador.'
              : 'Sign in with your admin credentials.'}
          </p>
        </header>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label
              htmlFor="email"
              style={{
                display: 'block',
                marginBottom: 6,
                fontSize: 13,
                color: 'var(--color-text-secondary)',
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
              placeholder="admin@nexera.io"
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
                fontSize: 13,
                color: 'var(--color-text-secondary)',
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
            <p role="alert" style={{ margin: 0, color: 'var(--color-red)', fontSize: 13 }}>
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
