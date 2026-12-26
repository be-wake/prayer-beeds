import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { LINES, VERSES, verseName } from '../content/chalisa';
import { useLineScroll } from '../state/use-line-scroll';
import { useTheme } from '../theme/theme';
import { T } from './text';
import { VerseLines } from './verse-lines';

/** The least height of the last line with the space under it. */
const LAST_LINE = 72;

/** The whole Chalisa as one scroll, with the current line lifted. Scroll it or tap a line to move there. */
export function ChalisaScroll({ index, animated, onMove, bottom }: {
  index: number; animated: boolean; onMove: (line: number) => void; bottom: number;
}) {
  const { colors } = useTheme();
  const [height, setHeight] = useState(0);
  const { scrollProps, onVerseLayout, onLineLayout } = useLineScroll({ index, animated, onRest: onMove });
  const { verseIndex, lineIndex } = LINES[index];
  return (
    <ScrollView {...scrollProps} aria-label="The whole Chalisa" onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ flex: 1, marginBottom: bottom }}
      // Room below for the last line to reach the top, and no further.
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: Math.max(0, height - LAST_LINE) }}>
      {VERSES.map((verse, v) => (
        <View key={verse.id} onLayout={(e) => onVerseLayout(v, e)} style={{ paddingBottom: 18 }}>
          <T kind="label" color={colors.caption} style={{ paddingHorizontal: 14, marginBottom: 4 }}>{verseName(verse)}</T>
          <VerseLines verse={verse} current={v === verseIndex ? lineIndex : undefined}
            onLineLayout={(line, e) => onLineLayout(v, line, e)}
            onSelect={(line) => onMove(LINES.findIndex((l) => l.verseIndex === v && l.lineIndex === line))} />
        </View>
      ))}
    </ScrollView>
  );
}
