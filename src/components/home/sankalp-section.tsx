import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { SANKALPS } from '../../content/sankalps';
import { isOffered, standingLabel } from '../../lib/sankalp';
import { useApp } from '../../state/app-state';
import { useSankalp } from '../../state/use-sankalp';
import { useTheme } from '../../theme/theme';
import { T } from '../text';
import { Card, Press, ProgressBar } from '../ui';

/** The vow being kept, or the vows on offer. */
export function SankalpSection() {
  const { now } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const mine = useSankalp();
  if (mine) {
    const { kind, sankalp, now: at } = mine;
    return (
      <Card padded={false}>
        <Press aria-label={`Your sankalp, ${kind.name}`} onPress={() => router.push(`/sankalp/${kind.id}`)} style={{ padding: 16, gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
            <T kind="title" style={{ flex: 1 }}>{kind.name}</T>
            <T kind="strong" color={colors.actionText}>{`${at.kept} of ${kind.days}`}</T>
          </View>
          <ProgressBar label="Sankalp days kept" value={at.kept / kind.days} />
          <T kind="small">{standingLabel(at, sankalp.perDay)}</T>
        </Press>
      </Card>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingBottom: 8 }}>
      {SANKALPS.filter((k) => isOffered(k, now)).map((kind) => (
        <View key={kind.id} style={{ width: 168 }}>
          <Card padded={false}>
            <Press aria-label={kind.name} onPress={() => router.push(`/sankalp/${kind.id}`)} style={{ padding: 14, gap: 4, minHeight: 152 }}>
              <T kind="hindi">{kind.hindi}</T>
              <T kind="title">{kind.name}</T>
              <T kind="small">{kind.line}</T>
            </Press>
          </Card>
        </View>
      ))}
    </ScrollView>
  );
}
