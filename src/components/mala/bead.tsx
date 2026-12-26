import { memo } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { VERSES, verseName } from '../../content/chalisa';
import { cue } from '../../lib/mala';
import { useTheme } from '../../theme/theme';
import { art, radius } from '../../theme/tokens';
import { Flower } from '../flowers';
import { RomanAid, T, VerseText } from '../text';
import { Press } from '../ui';

const HOLD_MS = 300;

/** One verse of the mala: its flower and first words. Press to mark the place, hold to see the verse. */
export const Bead = memo(function Bead({ index, recited, current, onPress, onHold, onRelease, onLayout }: {
  index: number; recited: boolean; current: boolean;
  onPress: (index: number) => void; onHold: (index: number) => void; onRelease: () => void; onLayout: (index: number, y: number) => void;
}) {
  const { colors } = useTheme();
  const verse = VERSES[index];
  const doha = verse.kind === 'doha';
  const words = cue(verse);
  return (
    <View onLayout={(e: LayoutChangeEvent) => onLayout(index, e.nativeEvent.layout.y)}>
      <Press role="checkbox" aria-checked={recited} aria-label={verseName(verse)} accessibilityHint="Hold to see the verse"
        delayLongPress={HOLD_MS} onPress={() => onPress(index)} onLongPress={() => onHold(index)} onPressOut={onRelease}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 8, paddingHorizontal: 16, borderRadius: radius.card, borderWidth: 1.5, borderColor: current ? colors.sindoor : 'transparent', backgroundColor: current ? colors.card : 'transparent' }}>
        <Flower size={30} fill={recited ? (doha ? art.lotus : art.marigold) : colors.card} stroke={recited ? undefined : colors.gold} open={recited} />
        <View style={{ flex: 1 }}>
          <T kind="small" color={colors.caption}>{verseName(verse)}</T>
          <VerseText scale={1.1}>{`${words} …`}</VerseText>
          <RomanAid color={colors.caption}>{`${words} …`}</RomanAid>
        </View>
      </Press>
    </View>
  );
});
