import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { AppShell } from '@/components/AppShell';
import '@/styles/tokens.css';
import '@/styles/animations.css';
import '@/styles/scan-flow.css';
import './globals.css';

// Use the same pinned font files as Expo. No font service is needed at build time.
const inter = localFont({
  src: [
    { path: '../../node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf', weight: '400' },
    { path: '../../node_modules/@expo-google-fonts/inter/500Medium/Inter_500Medium.ttf', weight: '500' },
    { path: '../../node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf', weight: '600' },
    { path: '../../node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf', weight: '700' },
    { path: '../../node_modules/@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf', weight: '800' },
  ],
  variable: '--font-inter',
  display: 'swap',
  preload: false,
});
const jetbrainsMono = localFont({
  src: [
    { path: '../../node_modules/@expo-google-fonts/jetbrains-mono/400Regular/JetBrainsMono_400Regular.ttf', weight: '400' },
    { path: '../../node_modules/@expo-google-fonts/jetbrains-mono/500Medium/JetBrainsMono_500Medium.ttf', weight: '500' },
    { path: '../../node_modules/@expo-google-fonts/jetbrains-mono/700Bold/JetBrainsMono_700Bold.ttf', weight: '700' },
  ],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
});
const playfair = localFont({
  src: [
    { path: '../../node_modules/@expo-google-fonts/playfair-display/600SemiBold/PlayfairDisplay_600SemiBold.ttf', weight: '600' },
    { path: '../../node_modules/@expo-google-fonts/playfair-display/700Bold/PlayfairDisplay_700Bold.ttf', weight: '700' },
  ],
  variable: '--font-playfair',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: 'Nexera Fitness',
  description: 'Nexera AI-powered gym fitness platform',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} ${playfair.variable}`}>
      <body style={{ margin: 0, fontFamily: 'var(--font-sans)', backgroundColor: 'var(--color-bg-base)', color: 'var(--color-text-primary)', colorScheme: 'dark' as const, WebkitFontSmoothing: 'antialiased' }}>
        <AppShell>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
