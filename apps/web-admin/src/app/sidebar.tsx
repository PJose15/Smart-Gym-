'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './sidebar.module.css';

const navItems = [
  { href: '/', label: 'Today' },
  { href: '/machines', label: 'Machines & QR' },
  { href: '/programs', label: 'Program library' },
  { href: '/members', label: 'Member roster' },
  { href: '/members/discomfort', label: 'Safety Alerts' },
  { href: '/copilot', label: 'Copilot inbox' },
  { href: '/assignments', label: 'Assignments' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/gamification/badges', label: 'Badges' },
  { href: '/leaderboard', label: 'Leaderboard' },
  { href: '/owner/dashboard', label: 'Owner Dashboard' },
  { href: '/settings', label: 'Settings' },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <h1 className={styles.logo}>
          NEXERA
        </h1>
        <p className={styles.subtitle}>
          Admin
        </p>
      </div>
      <nav className={styles.nav}>
        {navItems.map((item) => {
          const isActive =
            item.href === '/'
              ? pathname === '/'
              : (pathname === item.href || (pathname.startsWith(item.href + '/') && !navItems.some(other=>other.href===pathname)));

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive?'page':undefined}
              className={`${styles.link} ${isActive ? styles.linkActive : ''}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
