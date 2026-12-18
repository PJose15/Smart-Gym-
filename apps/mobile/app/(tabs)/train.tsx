import NetInfo from '@react-native-community/netinfo';
import { ink } from '../../../signature/community';
import { pendingTrainingSets, flushMemberQueue, removePendingSet } from '../../src/lib/offlineQueue';
import { replayQueuedSet } from '../../src/lib/sessionApi';
import { apiFetch } from '../../src/lib/api';
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Image,
  ImageBackground,
  TextInput,
  StyleSheet,
  Share,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { hasPendingWorkout } from '../../src/lib/offlineQueue';
import { fetchFeedContext } from '../../src/lib/feedService';
import { supabase } from '../../src/lib/supabase';
import { getWeightUnit } from '../../src/lib/weightUnit';
import { colors } from '../../src/theme/colors';
import { typography as fonts } from '../../src/theme/typography';
import { Training } from '../../../signature/Training';
import { connect, type Source } from '../../../signature/data';
import { sections, type Kit, type Destination } from '../../../signature/kit';

const kit: Kit = {
  Brand: ({ club: c, full }) => (
    <View
      style={{
        borderLeftWidth: 5,
        borderColor: c.color,
        borderRadius: 10,
        backgroundColor: c.background,
        padding: full ? 20 : 10,
        gap: 6,
      }}
    >
      {full && c.logo?.startsWith('https://') && (
        <Image source={{ uri: c.logo }} style={{ width: 60, height: 60, resizeMode: 'contain' }} />
      )}
      <Text
        style={{ fontFamily: fonts.fontBold, fontSize: full ? 26 : 14, color: ink(c.background) }}
      >
        {c.name}
        {c.clubOnly ? '' : ' × Nexera'}
      </Text>
      {full && (
        <>
          {!!c.headline && <Text style={{ color: ink(c.background) }}>{c.headline}</Text>}
          {c.opens && c.closes && (
            <Text style={{ color: ink(c.background) }}>
              {c.opens.slice(0, 5)} — {c.closes.slice(0, 5)}
            </Text>
          )}
        </>
      )}
    </View>
  ),
  Meter: ({ fraction }) => (
    <View style={{ backgroundColor: colors.border, height: 8, borderRadius: 5 }}>
      <View
        style={{
          backgroundColor: '#ff7189',
          height: 8,
          borderRadius: 5,
          width: `${fraction * 100}%`,
        }}
      />
    </View>
  ),
  Box: ({ children, kind = 'stack' }) =>
    kind === 'hero' ? (
      <ImageBackground source={require('../../assets/signature-training.webp')} style={s.cover}>
        <LinearGradient colors={['#09090c22', '#09090cf5']} style={s.hero}>
          {children}
        </LinearGradient>
      </ImageBackground>
    ) : (
      <View style={s[kind]}>{children}</View>
    ),
  T: ({ children, kind = 'body', large }) => (
    <Text
      accessibilityRole={kind === 'title' || kind === 'sub' ? 'header' : undefined}
      accessibilityLiveRegion={kind === 'notice' ? 'polite' : undefined}
      style={[
        s.body,
        s[kind],
        large && {
          fontSize: kind === 'title' ? 44 : kind === 'sub' ? 26 : kind === 'stat' ? 32 : 20,
          lineHeight: kind === 'title' ? 52 : kind === 'stat' ? 40 : 32,
        },
      ]}
    >
      {children}
    </Text>
  ),
  Button: ({ children, onPress, active, primary, disabled, large }) => (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected: active }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        active && s.active,
        primary && s.primary,
        (pressed || disabled) && { opacity: disabled ? 0.43 : 0.78 },
      ]}
    >
      <Text style={[s.action, large && { fontSize: 19 }]}>{children}</Text>
    </Pressable>
  ),
  Field: ({ label, value, onChange, numeric, placeholder, multi, large }) => (
    <View style={s.field}>
      <Text style={[s.caption, large && { fontSize: 19 }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        value={value}
        onChangeText={onChange}
        keyboardType={numeric ? 'decimal-pad' : 'default'}
        multiline={multi}
        style={[
          s.input,
          numeric && s.number,
          large && { fontSize: 24 },
          multi && { minHeight: 112, textAlignVertical: 'top' },
        ]}
      />
    </View>
  ),
};
const routes: Record<Destination, string> = {
  program: '/program',
  coaching: '/coach-notes',
  community: '/(tabs)/feed',
  challenges: '/(tabs)/challenges',
  league: '/leaderboard',
  progress: '/(tabs)/progress',
  recovery: '/recovery',
  profile: '/(tabs)/profile',
  settings: '/settings',
  scan: '/(tabs)/scan',
  alerts: '/notifications',
  gym: '/(tabs)/feed',
};

export default function Train() {
  const router = useRouter();
  const { view } = useLocalSearchParams<{ view?: string }>();
  const initial = sections.find((p) => p === view) || 'Train';
  const scroll = useRef<ScrollView>(null);
  const [source, setSource] = useState<Source>();
  const [unit, setUnit] = useState<'kg' | 'lbs'>('lbs');
  const [problem, error] = useState('');
  const [offline, markOffline] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    let active = true;
    error('');
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && active) {
        active = false;
        setSource(undefined);
        error('Sign in to view your journal.');
      }
    });
    void (async () => {
      const session = (await supabase.auth.getSession()).data.session;
      if (!session || !active) {
        if (active) error('Sign in to view your journal.');
        return;
      }
      const cache = 'signature:context:' + session.user.id;
      const network = await NetInfo.fetch();
      if (network.isConnected === false || network.isInternetReachable === false) {
        const saved = await AsyncStorage.getItem(cache);
        if (!active) return;
        if (!saved) {
          error('Connect once to open your gym.');
          return;
        }
        const { who, u } = JSON.parse(saved);
        setUnit(u);
        markOffline(true);
        setSource(connect(supabase, who, AsyncStorage));
        return;
      }
      const [ctx, u] = await Promise.all([fetchFeedContext(), getWeightUnit()]);
      if (!active) return;
      if (!ctx || ctx === 'signed-out') {
        error('Sign in with a gym membership to train.');
        return;
      }
      const who = { member: ctx.memberId, gym: ctx.gymId, club: ctx.gymName || 'Nexera' };
      if ((await supabase.auth.getSession()).data.session?.user.id !== session.user.id || !active)
        return;
      setUnit(u);
      markOffline(false);
      setSource(connect(supabase, who, AsyncStorage));
      await AsyncStorage.setItem(cache, JSON.stringify({ who, u })).catch(() => {});
    })().catch(() => {
      if (active) error('Unable to open your gym. Check your connection.');
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [attempt]);
  return (
    <ScrollView
      ref={scroll}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={s.screen}
    >
      {offline && source && (
        <kit.Button onPress={() => retry((n) => n + 1)}>Offline · Reconnect</kit.Button>
      )}
      {source ? (
        <Training
          key={source.who.gym + source.who.member}
          source={source}
          conversation={(url, body) => apiFetch(url, body ? { method: 'POST', body } : {})}
          queued={() => pendingTrainingSets(source.who.member, source.who.gym)}
          replay={() => flushMemberQueue(source.who.member, source.who.gym, replayQueuedSet)}
          discardPending={(id) => removePendingSet(source.who.member, source.who.gym, id)}
          pending={(date) => hasPendingWorkout(source.who.member, source.who.gym, date)}
          unit={unit}
          kit={kit}
          initial={initial}
          scroll={() => scroll.current?.scrollTo({ y: 0, animated: false })}
          open={(to) => router.push(routes[to] as never)}
          station={(slug) => router.push({ pathname: '/machine/[slug]', params: { slug } })}
          share={(message) => {
            void Share.share({ message }).catch(() => Alert.alert('Sharing unavailable'));
          }}
        />
      ) : (
        <View style={s.card}>
          <Text style={s.body}>{problem || 'Opening your gym…'}</Text>
          {!!problem && <kit.Button onPress={() => retry((n) => n + 1)}>Try again</kit.Button>}
        </View>
      )}
    </ScrollView>
  );
}
const card = {
  gap: 14,
  padding: 18,
  borderRadius: 21,
  borderWidth: 1,
  borderColor: colors.border,
  backgroundColor: colors.surfaceElevated,
};
const s = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 130 },
  stack: { gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  card,
  cover: { borderRadius: 21, overflow: 'hidden' },
  hero: { gap: 14, padding: 22, minHeight: 275, justifyContent: 'flex-end' },
  accent: { ...card, backgroundColor: '#27141d', borderColor: '#712634' },
  body: { fontFamily: fonts.fontRegular, fontSize: 15, lineHeight: 22, color: colors.text },
  title: { fontFamily: fonts.fontSerifBold, fontSize: 36, lineHeight: 43, letterSpacing: -0.7 },
  sub: { fontFamily: fonts.fontSemiBold, fontSize: 20, lineHeight: 26 },
  stat: { fontFamily: fonts.fontMonoBold, fontSize: 27, lineHeight: 34, letterSpacing: -1 },
  label: {
    fontFamily: fonts.fontBold,
    fontSize: 11,
    color: '#ff8295',
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  muted: { fontSize: 14, color: colors.textSecondary },
  notice: { color: '#ffacb9' },
  button: {
    borderRadius: 14,
    minHeight: 46,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceHighest,
    justifyContent: 'center',
    maxWidth: '100%',
  },
  action: {
    fontFamily: fonts.fontSemiBold,
    fontSize: 14,
    color: colors.white,
    textAlign: 'center',
  },
  active: { backgroundColor: '#401521', borderColor: '#ff6079' },
  primary: { backgroundColor: colors.primary, borderColor: '#ee2746' },
  field: { gap: 7, flexGrow: 1, minWidth: 98, flexShrink: 1 },
  caption: { fontFamily: fonts.fontSemiBold, fontSize: 13, color: colors.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    minHeight: 48,
    padding: 12,
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.background,
  },
  number: { fontFamily: fonts.fontMonoBold, fontSize: 23 },
});
