'use client';

import { useLanguage } from '../../../signature/Language';
import { useMember } from '@/lib/contexts/MemberContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

interface MemberAuthGateProps {
  children: React.ReactNode;
}

export function MemberAuthGate({ children }: MemberAuthGateProps) {
  const { member, loading, unavailable, retry } = useMember();
  const { es } = useLanguage();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !unavailable && !member) {
      // Signed-out (or expired) members go to the sign-in page — /m/welcome
      // is the scan-flow landing for non-members and has no login path.
      router.replace('/auth');
    }
  }, [loading, unavailable, member, router]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          backgroundColor: 'var(--color-bg-base)',
        }}
      >
        <div
          className="skeleton"
          style={{ width: 40, height: 40, borderRadius: '50%' }}
          role="status"
          aria-label={es ? 'Cargando' : 'Loading'}
        />
      </div>
    );
  }

  if (unavailable)
    return (
      <main style={{ maxWidth: 420, margin: '12vh auto', padding: 24 }}>
        <p role="alert">
          {es
            ? 'No se pudo cargar tu membresía. Verifica la conexión.'
            : 'Could not load your membership. Check your connection.'}
        </p>
        <div className="signature-shortcuts">
          <button type="button" onClick={retry}>
            {es ? 'Reintentar' : 'Retry'}
          </button>
          <a href="/auth">{es ? 'Ingresar' : 'Sign in'}</a>
        </div>
      </main>
    );
  if (!member) return null;

  return <>{children}</>;
}
