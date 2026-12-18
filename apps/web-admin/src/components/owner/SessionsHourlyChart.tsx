'use client';

import { CSSProperties, useState } from 'react';
import { useHourlySessionData } from '@/hooks/useHourlySessionData';

const chartStyle: CSSProperties = {
  display: 'flex',
  alignItems: 'flex-end',
  gap: 3,
  height: 48,
};

const wrapperStyle: CSSProperties = {
  flex: 1,
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'flex-end',
};

const hourLabelStyle: CSSProperties = {
  fontSize: 8,
  color: 'var(--color-text-disabled)',
  marginTop: 4,
};

export function SessionsHourlyChart() {
  const { summary, loading, error } = useHourlySessionData();
  const [period, choose] = useState<'today' | 'week'>('today');
  const currentHour = summary?.hour;
  const result = summary?.[period];

  if (loading) {
    return (
      <div style={{ color: 'var(--color-text-muted)', fontSize: 13, height: 48 }}>Loading...</div>
    );
  }

  if (!result) return <p role="status">Activity unavailable. Retrying in 30 seconds.</p>;
  const data = result.hours;
  const values = Object.values(data);
  const maxCount = values.length > 0 ? Math.max(...values, 1) : 1;

  return (
    <div>
      <div className="signature-shortcuts">
        <button aria-pressed={period === 'today'} onClick={() => choose('today')}>
          Today
        </button>
        <button aria-pressed={period === 'week'} onClick={() => choose('week')}>
          Last 7 days
        </button>
      </div>
      {error && <p role="status">Showing last available totals.</p>}
      <p>
        {result.total} starts · {result.before} in the same period last week
      </p>
      <p>
        {result.total
          ? 'Peak hour ' + result.peak + ':00 · ' + data[result.peak] + ' starts'
          : 'No session starts'}{' '}
        · {summary?.tz}
      </p>
      <div style={chartStyle} role="img" aria-label={'Hourly session starts · ' + period}>
        {Array.from({ length: 24 }, (_, hour) => {
          const count = data[hour] ?? 0;
          const isCurrentHour = hour === currentHour;
          const heightPct = maxCount > 0 ? (count / maxCount) * 100 : 0;

          const barStyle: CSSProperties = {
            width: '100%',
            background: isCurrentHour
              ? 'var(--color-blue)'
              : count > 0
                ? 'var(--color-bg-elevated)'
                : 'var(--color-bg-raised)',
            borderRadius: '2px 2px 0 0',
            minHeight: 2,
            height: `${Math.max(heightPct, 4)}%`,
            transition: 'height 0.6s ease-out',
          };

          return (
            <div key={hour} style={wrapperStyle}>
              <div
                className={isCurrentHour ? 'hour-bar current' : ''}
                style={barStyle}
                title={`${hour}:00 — ${count} sessions`}
              />
            </div>
          );
        })}
      </div>
      {/* Hour labels — show every 3rd hour */}
      <div style={{ display: 'flex', gap: 3 }}>
        {Array.from({ length: 24 }, (_, hour) => (
          <div key={hour} style={{ ...wrapperStyle, height: 'auto' }}>
            {hour % 3 === 0 && (
              <span style={hourLabelStyle}>
                {hour === 0
                  ? '12a'
                  : hour < 12
                    ? `${hour}a`
                    : hour === 12
                      ? '12p'
                      : `${hour - 12}p`}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
