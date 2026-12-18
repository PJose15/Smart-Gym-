import { useReducedMotion } from '../../hooks/useReducedMotion';
import { useHeading } from '../../../../signature/Language';
import { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Animated,
  LayoutChangeEvent,
} from 'react-native';
import { Text } from '../Text';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';
import { typography } from '../../theme/typography';

export type ProfileTabKey = 'overview' | 'achievements' | 'dna' | 'bodymap';

const TABS: { key: ProfileTabKey; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'achievements', label: 'Achievements' },
  { key: 'dna', label: 'DNA' },
  { key: 'bodymap', label: 'Body Map' },
];

interface ProfileTabsProps {
  activeTab: ProfileTabKey;
  onTabChange: (tab: ProfileTabKey) => void;
}

export function ProfileTabs({ activeTab, onTabChange }: ProfileTabsProps) {
  const heading = useHeading();
  const reduced = useReducedMotion();
  const tabWidths = useRef<Record<string, { x: number; width: number }>>({});
  const indicatorX = useRef(new Animated.Value(0)).current;
  const indicatorW = useRef(new Animated.Value(60)).current;

  const handleTabLayout = (key: string, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    tabWidths.current[key] = { x, width };
    if (key === activeTab) {
      indicatorX.setValue(x);
      indicatorW.setValue(width);
    }
  };

  useEffect(() => {
    const layout = tabWidths.current[activeTab];
    if (layout) {
      if (reduced) {
        indicatorX.setValue(layout.x);
        indicatorW.setValue(layout.width);
        return;
      }
      const transition = Animated.parallel([
        Animated.spring(indicatorX, {
          toValue: layout.x,
          tension: 300,
          friction: 30,
          useNativeDriver: false,
        }),
        Animated.spring(indicatorW, {
          toValue: layout.width,
          tension: 300,
          friction: 30,
          useNativeDriver: false,
        }),
      ]);
      transition.start();
      return () => transition.stop();
    }
  }, [activeTab, indicatorX, indicatorW, reduced]);

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={styles.tab}
            onPress={() => onTabChange(tab.key)}
            onLayout={(e) => handleTabLayout(tab.key, e)}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === tab.key }}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.tabTextActive,
              ]}
            >
              {heading(tab.label)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Animated.View
        style={[
          styles.indicator,
          {
            left: indicatorX,
            width: indicatorW,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.sm,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tabRow: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
  },
  tabText: {
    fontSize: 11,
    fontFamily: typography.fontSemiBold,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  tabTextActive: {
    color: colors.primaryLight,
  },
  indicator: {
    position: 'absolute',
    bottom: -1,
    height: 2,
    backgroundColor: colors.primary,
    borderRadius: 1,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
  },
});
