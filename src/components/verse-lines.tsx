import { View } from 'react-native';
import type { Verse } from '../content/chalisa';
import { useApp } from '../state/app-state';
import { Press } from './ui';
import { VerseText } from './text';

/** The verse with its current line lifted onto a card with a sindoor bar. */
export function VerseLines({ verse, current, onSelect }: { verse: Verse; current?: number; onSelect?: (line: number) => void }) {
  const { data, colors } = useApp();
  const roman = data.showRoman && data.script !== 'roman';
  const bar = data.script === 'urdu' ? { borderRightWidth: 3, borderRightColor: colors.sindoor } : { borderLeftWidth: 3, borderLeftColor: colors.sindoor };
  return (
    <View style={{ gap: 4 }}>
      {verse.lines.map((line, i) => {
        const on = i === current;
        const text = (
          <>
            <VerseText color={on ? colors.actionText : colors.ink}>{line}</VerseText>
            {roman && <VerseText script="roman" scale={14 / 15} color={on ? colors.romanCurrent : colors.caption}>{line}</VerseText>}
          </>
        );
        const style = { borderRadius: 10, paddingVertical: on ? 8 : 2, paddingHorizontal: 14, ...(on && { backgroundColor: colors.card, ...bar }) };
        return onSelect ? <Press key={line} aria-current={on} onPress={() => onSelect(i)} style={style}>{text}</Press> : <View key={line} style={style}>{text}</View>;
      })}
    </View>
  );
}
