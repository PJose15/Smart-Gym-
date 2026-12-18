import AsyncStorage from '@react-native-async-storage/async-storage';
import { LanguageProvider, useLanguage } from '../../signature/Language';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { Stack, Redirect, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import {
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
} from '@expo-google-fonts/playfair-display';
import * as Notifications from 'expo-notifications';
import type { Session } from '@supabase/supabase-js';
import { ErrorBoundary } from '../src/components/ErrorBoundary';
import { OfflineBanner } from '../src/components/OfflineBanner';
import { colors } from '../src/theme/colors';
import { supabase } from '../src/lib/supabase';
import {
  registerForPushNotifications,
  setupNotificationListeners,
  handleNotificationResponse,
} from '../src/lib/notificationService';
import {
  isFeatureEnabled,
  refreshFeatureFlags,
  needsRefresh,
} from '../src/lib/featureFlags';
import { useOfflineSync } from '../src/lib/hooks/useOfflineSync';

// On web, the phone-designed UI is previewed inside a centered phone-width
// frame instead of stretching across the desktop viewport.
function PhoneFrame({ children }: { children: React.ReactNode }) {
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={frameStyles.backdrop}>
      <View style={frameStyles.frame}>{children}</View>
    </View>
  );
}

const frameStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  frame: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: colors.background,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});

export default function RootLayout() {
  return <LanguageProvider storage={AsyncStorage}><RootNavigation /></LanguageProvider>;
}

function RootNavigation() {
  const { es } = useLanguage();
  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') document.documentElement.lang = es ? 'es' : 'en';
  }, [es]);
  // Cold-start notification dedupe — keyed by the notification identifier so
  // the same tap is never handled twice, even if the effect re-runs.
  const handledNotificationIdRef = useRef<string | null>(null);
  const segments = useSegments();

  // Brand fonts (DOC_03 §3). Keys must match theme/typography.ts font names.
  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Inter-ExtraBold': Inter_800ExtraBold,
    'Mono-Regular': JetBrainsMono_400Regular,
    'Mono-Bold': JetBrainsMono_700Bold,
    'Serif-SemiBold': PlayfairDisplay_600SemiBold,
    'Serif-Bold': PlayfairDisplay_700Bold,
  });

  // Auth state: undefined = loading, null = no session, Session = authenticated
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
      },
    );

    return () => subscription.unsubscribe();
  }, []);

  // Keyed on the user id (not the session object) — token refreshes produce a
  // new session object for the same user and must not tear down the listeners.
  const sessionUserId = session?.user?.id;
  useOfflineSync(sessionUserId);
  useEffect(() => {
    if (!sessionUserId) return;

    let active = true;
    let cleanup: (() => void) | undefined;

    (async () => {
      if (needsRefresh()) await refreshFeatureFlags();
      if (!active || !isFeatureEnabled('push_notifications')) return;

      void Promise.resolve(registerForPushNotifications()).catch(() => {});

      cleanup = setupNotificationListeners();

      // Handle cold-start: app opened from a notification tap.
      // Dedupe by notification identifier — getLastNotificationResponseAsync
      // keeps returning the same response on subsequent calls.
      const lastResponse =
        await Notifications.getLastNotificationResponseAsync();
      if (!active) return;
      const identifier = lastResponse?.notification.request.identifier;
      if (lastResponse && identifier && handledNotificationIdRef.current !== identifier) {
        handledNotificationIdRef.current = identifier;
        handleNotificationResponse(lastResponse);
      }
    })().catch(() => { /* Push is optional and must not block navigation. */ });

    return () => {
      active = false;
      cleanup?.();
    };
  }, [sessionUserId]);

  // Loading state — wait for auth AND fonts (proceed anyway if fonts error)
  if (session === undefined || (!fontsLoaded && !fontError)) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.dark }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Determine if we're on the auth screen
  const inAuthGroup = segments[0] === 'auth';

  return (
    <ErrorBoundary>
      <PhoneFrame>
      <StatusBar style="light" />
      <OfflineBanner />
      {/* Redirect unauthenticated users to auth */}
      {!session && !inAuthGroup && <Redirect href="/auth" />}
      {/* Auth owns the post-verification route so new members can complete intake. */}
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.dark },
          headerTintColor: colors.white,
          headerTitleStyle: { fontWeight: '600' },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="auth"
          options={{ title: es ? 'Ingresar' : 'Sign In', headerShown: false }}
        />
        <Stack.Screen
          name="machine/[slug]"
          options={{ title: es ? 'Detalles de la máquina' : 'Machine Details' }}
        />
        <Stack.Screen
          name="workout/[id]"
          options={{ title: es ? 'Entrenamiento' : 'Workout' }}
        />
        <Stack.Screen
          name="workout/complete/[id]"
          options={{ title: es ? 'Entrenamiento completado' : 'Workout Complete', headerShown: false }}
        />
        <Stack.Screen
          name="exercise/[name]"
          options={{ title: es ? 'Detalles del ejercicio' : 'Exercise Details' }}
        />
        <Stack.Screen
          name="coach-notes/index"
          options={{ title: es ? 'Mensajes del entrenador' : 'Coach Notes' }}
        />
        <Stack.Screen
          name="coach-notes/[id]"
          options={{ title: es ? 'Mensaje del entrenador' : 'Coach Note' }}
        />
        <Stack.Screen
          name="challenges/[id]"
          options={{ title: es ? 'Reto' : 'Challenge', headerShown: true }}
        />
        <Stack.Screen
          name="program/index"
          options={{ title: es ? 'Tu programa' : 'Your Program' }}
        />
        <Stack.Screen
          name="notifications/index"
          options={{ title: es ? 'Notificaciones' : 'Notifications' }}
        />
      </Stack>
      </PhoneFrame>
    </ErrorBoundary>
  );
}
