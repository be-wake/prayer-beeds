import { View } from 'react-native';
import { plural } from '../lib/labels';
import { currentStreak, week } from '../lib/streak';
import { useApp } from '../state/app-state';
import { Bud, Lotus } from './flowers';
import { T } from './text';
import { Card, Press } from './ui';

/** The streak in one slim line: a lotus for a day read, a bud for not yet. A missed day is never marked in red. */
export function StreakWeek({ onPress }: { onPress?: () => void }) {
  const { data, now } = useApp();
  const streak = currentStreak(data.completedDays, now);
  const title = streak === 0 ? 'Begin today' : plural(streak, 'day');
  const total = `${plural(data.paathCount, 'paath')} so far`;
  const style = { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingVertical: 8, paddingHorizontal: 14 } as const;
  const content = (
    <>
      <View style={{ flex: 1 }}>
        <T kind="strong">{title}</T>
        <T kind="small">{total}</T>
      </View>
      <View style={{ flexDirection: 'row', gap: 2 }}>
        {week(data.completedDays, now).map((d) => (
          <View key={d.key} role="img" aria-label={`${d.today ? 'Today' : d.key}, ${d.done ? 'read' : 'not yet'}`}>
            {d.done ? <Lotus size={24} /> : <Bud size={24} today={d.today} />}
          </View>
        ))}
      </View>
    </>
  );
  return (
    <Card padded={false}>
      {onPress ? <Press aria-label={`Your streak. ${title}, ${total}`} onPress={onPress} style={style}>{content}</Press> : <View style={style}>{content}</View>}
    </Card>
  );
}
