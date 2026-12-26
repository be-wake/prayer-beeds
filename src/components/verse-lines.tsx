import { View, type LayoutChangeEvent } from 'react-native';
import { recitedLines, type Verse } from '../content/chalisa';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { Press } from './ui';
import { RomanAid, T, VerseText } from './text';

/** The verse with its current line lifted onto a card with a sindoor bar. */
export function VerseLines({ verse, current, onSelect, onLineLayout }: {
  verse: Verse; current?: number; onSelect?: (line: number) => void; onLineLayout?: (line: number, e: LayoutChangeEvent) => void;
}) {
  const { data } = useApp();
  const { colors } = useTheme();
  const bar = data.script === 'urdu' ? { borderRightWidth: 3, borderRightColor: colors.sindoor } : { borderLeftWidth: 3, borderLeftColor: colors.sindoor };
  return (
    <View style={{ gap: 4 }}>
      {recitedLines(verse).map((line, i) => {
        const on = i === current;
        const text = (
          <>
            <VerseText color={on ? colors.actionText : colors.ink}>{line}</VerseText>
            <RomanAid scale={14 / 15} color={on ? colors.romanCurrent : colors.caption}>{line}</RomanAid>
          </>
        );
        // The same size either way, so that nothing moves as the line changes.
        const style = { borderRadius: 10, paddingVertical: 6, paddingHorizontal: 14, ...(on && { backgroundColor: colors.card, ...bar }) };
        return (
          <View key={line} onLayout={onLineLayout && ((e) => onLineLayout(i, e))}>
            {i === verse.lines.length && <T kind="label" color={colors.tealText} style={{ paddingHorizontal: 14, marginTop: 10, marginBottom: 4 }}>Jaikara</T>}
            {onSelect ? <Press aria-current={on} onPress={() => onSelect(i)} style={style}>{text}</Press> : <View style={style}>{text}</View>}
          </View>
        );
      })}
    </View>
  );
}
