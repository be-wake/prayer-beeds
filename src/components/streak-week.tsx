import type { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { plural } from '../lib/labels';
import { bestStreak, currentStreak, week } from '../lib/streak';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { Bud, Lotus } from './flowers';
import { T } from './text';
import { Card } from './ui';

/** Lotus for a day read, bud for not yet. A missed day is never marked in red. Anything inside goes below the week, on the same card. */
export function StreakWeek({ children }: PropsWithChildren) {
  const { data, now } = useApp();
  const { colors } = useTheme();
  const streak = currentStreak(data.completedDays, now);
  return (
    <Card style={{ paddingVertical: 14, paddingHorizontal: 16, gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <T kind="title">{streak === 0 ? 'Begin today' : plural(streak, 'day')}</T>
        <T kind="small" color={colors.caption} style={{ fontSize: 12 }}>Best {bestStreak(data.completedDays)}</T>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {week(data.completedDays, now).map((d) => (
          <View key={d.key} role="img" aria-label={`${d.today ? 'Today' : d.key}, ${d.done ? 'read' : 'not yet'}`} style={{ alignItems: 'center', gap: 2, width: 38 }}>
            <View style={{ height: 34, justifyContent: 'center' }}>{d.done ? <Lotus /> : <Bud today={d.today} />}</View>
            <T kind={d.today ? 'strong' : 'small'} maxFontSizeMultiplier={1.5} color={d.today ? colors.sindoor : colors.caption} style={{ fontSize: 11, lineHeight: 14 }}>{d.today ? 'Today' : d.label}</T>
          </View>
        ))}
      </View>
      {children}
    </Card>
  );
}
