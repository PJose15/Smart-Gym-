'use client';

import { LanguageProvider, useLanguage } from '../../../signature/Language';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/app/sidebar';
import { AuthGate } from '@/components/AuthGate';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <LanguageProvider storage={storage}>
      <Shell>{children}</Shell>
    </LanguageProvider>
  );
}

const storage = {
  getItem: async (key: string) => localStorage.getItem(key),
  setItem: async (key: string, value: string) => localStorage.setItem(key, value),
};

function Shell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { es } = useLanguage();
  useEffect(() => {
    document.documentElement.lang = es ? 'es' : 'en';
  }, [es]);

  // /m/* routes → mobile scan flow (dark, full-bleed, no sidebar, no auth)
  if (pathname?.startsWith('/m/') || pathname === '/m') {
    return <>{children}</>;
  }

  // Member routes → handled by (member) layout (dark theme, BottomNav, MemberAuthGate)
  const memberPaths = [
    '/home',
    '/feed',
    '/program',
    '/progress',
    '/gym',
    '/profile',
    '/check-ins',
    '/readiness',
  ];
  if (memberPaths.some((p) => pathname === p || pathname?.startsWith(p + '/'))) {
    return <>{children}</>;
  }

  // Staff routes → handled by their own layouts (trainer layout, owner pages, staff login)
  const staffPaths = ['/trainer', '/staff', '/owner', '/admin'];
  if (staffPaths.some((p) => pathname === p || pathname?.startsWith(p + '/'))) {
    return <>{children}</>;
  }

  // Onboarding routes → public self-serve flow, full-bleed (no sidebar, no admin AuthGate)
  const onboardPaths = ['/signup', '/verify-email', '/subscribe', '/setup'];
  if (onboardPaths.some((p) => pathname === p || pathname?.startsWith(p + '/'))) {
    return <>{children}</>;
  }

  if (pathname === '/auth' || pathname?.startsWith('/auth/')) return <>{children}</>;
  // Everything else → sidebar + AuthGate (existing admin behavior)
  return (
    <AuthGate>
      <div
        className="signature-shell"
        style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--color-bg-base)' }}
      >
        <Sidebar />
        <main
          style={{ flex: 1, padding: 'var(--space-8)', backgroundColor: 'var(--color-bg-base)' }}
        >
          {children}
        </main>
      </div>
    </AuthGate>
  );
}
