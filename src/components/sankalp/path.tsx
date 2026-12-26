import { View } from 'react-native';
import type { Standing } from '../../lib/sankalp';
import { useTheme } from '../../theme/theme';
import { Bud, Lotus, TulsiLeaf } from '../flowers';
import { T } from '../text';

/** Every day of the vow: lotus kept, tulsi leaf for grace, a faded bud missed, a bud ahead. */
export function SankalpPath({ at }: { at: Pick<Standing, 'marks' | 'total' | 'kept'> & Partial<Pick<Standing, 'graceLeft'>> }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 10 }}>
      <View role="img" aria-label={`${at.kept} of ${at.total} days kept`} style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 6 }}>
        {Array.from({ length: at.total }, (_, i) => {
          const mark = at.marks[i];
          return (
            <View key={i} style={{ width: '10%', alignItems: 'center', opacity: mark === 'missed' ? 0.35 : 1 }}>
              {mark === 'lotus' ? <Lotus size={26} /> : mark === 'grace' ? <TulsiLeaf size={26} /> : <Bud size={26} today={i === at.marks.length} />}
            </View>
          );
        })}
      </View>
      <T kind="small" color={colors.caption}>Lotus: a day offered. Tulsi leaf: a grace day. Bud: still to come.</T>
    </View>
  );
}
