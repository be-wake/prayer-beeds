import { memo, useState } from 'react';
import { ScrollView, View, type LayoutChangeEvent } from 'react-native';
import { LINES, VERSES, verseName, type Verse } from '../content/chalisa';
import { useLineScroll } from '../state/use-line-scroll';
import { useTheme } from '../theme/theme';
import { T } from './text';
import { VerseLines } from './verse-lines';

/** The least height of the last line with the space under it. */
const LAST_LINE = 72;

/** Only the verses whose line changes are drawn again, which keeps the art gliding smoothly. */
const VerseBlock = memo(function VerseBlock({ verse, at, current, onMove, onVerseLayout, onLineLayout }: {
  verse: Verse; at: number; current?: number; onMove: (line: number) => void;
  onVerseLayout: (verse: number, e: LayoutChangeEvent) => void; onLineLayout: (verse: number, line: number, e: LayoutChangeEvent) => void;
}) {
  const { colors } = useTheme();
  return (
    <View onLayout={(e) => onVerseLayout(at, e)} style={{ paddingBottom: 18 }}>
      <T kind="label" color={colors.caption} style={{ paddingHorizontal: 14, marginBottom: 4 }}>{verseName(verse)}</T>
      <VerseLines verse={verse} current={current}
        onLineLayout={(line, e) => onLineLayout(at, line, e)}
        onSelect={(line) => onMove(LINES.findIndex((l) => l.verseIndex === at && l.lineIndex === line))} />
    </View>
  );
});

/** The whole Chalisa as one scroll, with the current line lifted. Scroll it or tap a line to move there. */
export function ChalisaScroll({ index, animated, onMove }: { index: number; animated: boolean; onMove: (line: number) => void }) {
  const [height, setHeight] = useState(0);
  const { scrollProps, onVerseLayout, onLineLayout } = useLineScroll({ index, animated, onRest: onMove });
  const { verseIndex, lineIndex } = LINES[index];
  return (
    <ScrollView {...scrollProps} aria-label="The whole Chalisa" onLayout={(e) => setHeight(e.nativeEvent.layout.height)}
      style={{ flex: 1 }}
      // Room below for the last line to reach the top, and no further.
      contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: Math.max(0, height - LAST_LINE) }}>
      {VERSES.map((verse, v) => (
        <VerseBlock key={verse.id} verse={verse} at={v} current={v === verseIndex ? lineIndex : undefined}
          onMove={onMove} onVerseLayout={onVerseLayout} onLineLayout={onLineLayout} />
      ))}
    </ScrollView>
  );
}
