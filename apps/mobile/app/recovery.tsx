import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet } from 'react-native';
import { Stack } from 'expo-router';
import type { ReadinessResult } from '@nexera/types';
import { fetchFeedContext } from '../src/lib/feedService';
import { apiFetch } from '../src/lib/api';
import { colors } from '../src/theme/colors';
import { typography } from '../src/theme/typography';

export default function Recovery() {
  const [data, show] = useState<ReadinessResult>();
  const [attempt, retry] = useState(0);
  const [error, report] = useState('');
  useEffect(() => {
    let active = true;
    report('');
    void (async () => {
      const member = await fetchFeedContext();
      if (!member || member === 'signed-out') throw Error();
      const response = await apiFetch('/api/member/' + member.memberId + '/readiness');
      if (!response?.ok) throw Error();
      const { readiness } = await response.json();
      if (!readiness) throw Error();
      if (active) show(readiness);
    })().catch(() => {
      if (active) report('Could not load readiness. Check your connection and try again.');
    });
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, gap: 18 }}
    >
      <Stack.Screen options={{ title: 'Recovery' }} />
      {data ? (
        <View style={s.card}>
          <Text style={s.label}>Today · {data.zone}</Text>
          <Text style={s.score}>{data.score} / 100</Text>
          <Text accessibilityRole="header" style={s.title}>
            {data.headline}
          </Text>
          <Text style={s.copy}>{data.subline}</Text>
        </View>
      ) : (
        <Text accessibilityLiveRegion="polite" style={s.copy}>
          {error || 'Loading your readiness…'}
        </Text>
      )}
      {!!error && (
        <Pressable accessibilityRole="button" style={s.action} onPress={() => retry((a) => a + 1)}>
          <Text style={s.copy}>Retry</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}
const s = StyleSheet.create({
  card: { padding: 24, borderRadius: 22, backgroundColor: colors.surfaceElevated, gap: 14 },
  label: {
    fontFamily: typography.fontBold,
    textTransform: 'uppercase',
    color: '#ff8295',
    fontSize: 12,
    letterSpacing: 1.5,
  },
  score: { fontFamily: typography.fontMonoBold, color: colors.text, fontSize: 36 },
  title: { fontFamily: typography.fontSerif, fontSize: 27, color: colors.text },
  copy: { fontFamily: typography.fontRegular, color: colors.text, fontSize: 16, lineHeight: 24 },
  action: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 14,
  },
});
