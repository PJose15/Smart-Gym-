import { useState } from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { useHeading } from '../../../signature/Language';
import { colors } from '../theme/colors';

const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0') + ':00');
type Props = {
  start: string;
  end: string;
  disabled: boolean;
  onSave: (field: 'start' | 'end', time: string) => Promise<boolean>;
};

export function QuietHoursPicker({ start, end, disabled, onSave }: Props) {
  const t = useHeading();
  const [field, edit] = useState<'start' | 'end' | null>(null);
  const values = { start, end };
  const labels = { start: t('From'), end: t('Until') };
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

  return (
    <View>
      <Text style={styles.note}>
        {t('Local time')} · {zone}
      </Text>
      <View style={styles.row}>
        {(['start', 'end'] as const).map((key) => (
          <Pressable
            key={key}
            style={[styles.cell, styles.field, field === key && styles.selected]}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityState={{ expanded: field === key, disabled }}
            accessibilityLabel={labels[key] + ' ' + values[key].slice(0, 5)}
            onPress={() => edit(field === key ? null : key)}
          >
            <Text style={styles.value}>
              {labels[key]} · {values[key].slice(0, 5)}
            </Text>
          </Pressable>
        ))}
      </View>
      {field && (
        <>
          <Text style={styles.note}>
            {labels[field]} · {t('Choose an hour')}
          </Text>
          <View style={styles.row}>
            {hours.map((hour) => {
              const selected = hour === values[field].slice(0, 5);
              const unavailable =
                disabled || hour === values[field === 'start' ? 'end' : 'start'].slice(0, 5);
              return (
                <Pressable
                  key={hour}
                  style={[styles.cell, selected && styles.selected, unavailable && styles.disabled]}
                  accessibilityRole="button"
                  accessibilityLabel={hour}
                  accessibilityState={{ selected, disabled: unavailable }}
                  disabled={unavailable}
                  onPress={async () => {
                    if (selected || (await onSave(field, hour + ':00'))) edit(null);
                  }}
                >
                  <Text style={styles.value}>{hour}</Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable
            disabled={disabled}
            accessibilityRole="button"
            style={styles.cell}
            onPress={() => edit(null)}
          >
            <Text style={styles.value}>{t('Cancel')}</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginVertical: 8 },
  cell: {
    minHeight: 46,
    minWidth: 58,
    paddingHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.textSecondary,
    borderRadius: 10,
  },
  field: { flexGrow: 1 },
  value: { fontSize: 15, color: colors.text, fontVariant: ['tabular-nums'] },
  selected: { borderColor: colors.primary, borderWidth: 2 },
  disabled: { opacity: 0.45 },
  note: { color: colors.textSecondary, fontSize: 14, marginVertical: 6 },
});
