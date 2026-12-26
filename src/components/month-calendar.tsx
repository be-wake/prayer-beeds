import { useState } from 'react';
import { View } from 'react-native';
import { monthOf } from '../lib/calendar';
import { plural } from '../lib/labels';
import { useTheme } from '../theme/theme';
import { art, radius } from '../theme/tokens';
import { Flower } from './flowers';
import { T } from './text';
import { Card, IconButton } from './ui';

/** A month at a time, with a flower on each day a paath was completed. */
export function MonthCalendar({ completed, now }: { completed: string[]; now: Date }) {
  const { colors } = useTheme();
  const [back, setBack] = useState(0);
  const month = monthOf(completed, now, back);
  const cell = { width: `${100 / 7}%`, height: 42, alignItems: 'center', justifyContent: 'center' } as const;
  return (
    <Card style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton icon="back" label="Earlier month" disabled={!month.hasEarlier} onPress={() => setBack(back + 1)} />
        <View style={{ alignItems: 'center' }}>
          <T kind="title">{month.title}</T>
          <T kind="small">{`${plural(month.done, 'day')} of paath`}</T>
        </View>
        <IconButton icon="chevron" label="Later month" disabled={!month.hasLater} onPress={() => setBack(back - 1)} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <View key={i} aria-hidden style={[cell, { height: 24 }]}><T kind="small" color={colors.caption}>{d}</T></View>)}
        {Array.from({ length: month.blanks }, (_, i) => <View key={`blank-${i}`} style={cell} />)}
        {month.days.map((d) => (
          <View key={d.key} role="img" aria-label={`${d.day} ${month.title}${d.today ? ', today' : ''}${d.done ? ', paath completed' : ''}`}
            style={[cell, d.today && { borderWidth: 1.5, borderColor: colors.sindoor, borderRadius: radius.chip }]}>
            {d.done ? <Flower size={26} fill={art.marigold} open /> : <T kind="small" color={d.future ? colors.caption : colors.ink} style={{ opacity: d.future ? 0.6 : 1 }}>{d.day}</T>}
          </View>
        ))}
      </View>
    </Card>
  );
}
