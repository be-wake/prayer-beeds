import { useRouter } from 'expo-router';
import { memo } from 'react';
import { FlatList, View } from 'react-native';
import { Flower } from '../../components/flowers';
import { Icon } from '../../components/icon';
import { Locked } from '../../components/locked';
import { Header, Screen } from '../../components/screen';
import { T, VerseText } from '../../components/text';
import { Press, ProgressBar } from '../../components/ui';
import { VERSES, verseName, type Verse } from '../../content/chalisa';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';
import { art, radius } from '../../theme/tokens';

const VerseRow = memo(function VerseRow({ verse, done }: { verse: Verse; done: boolean }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <Press aria-label={`${verseName(verse)}${done ? ', understood' : ''}`} onPress={() => router.push(`/study/${verse.id}`)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, padding: 14, borderRadius: radius.card, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.gold }}>
      <Flower size={22} fill={done ? (verse.kind === 'doha' ? art.lotus : art.marigold) : colors.card} stroke={done ? undefined : colors.gold} open={done} />
      <View style={{ flex: 1 }}>
        <T kind="label" color={colors.tealText}>{verseName(verse)}</T>
        <VerseText>{verse.lines[0]}</VerseText>
      </View>
      <Icon name="chevron" size={18} color={colors.caption} />
    </Press>
  );
});

export default function Study() {
  const { data, access } = useApp();
  return (
    <Screen scroll={!access.full} header={<Header title="Study" hindi="अर्थ सहित" detail={`${data.understood.length} of ${VERSES.length} understood`} />}>
      {access.full ? (
        <FlatList data={VERSES} keyExtractor={(v) => v.id} extraData={data.understood} contentContainerStyle={{ padding: 20, gap: 10 }}
          ListHeaderComponent={<View style={{ paddingBottom: 6 }}><ProgressBar tone="learn" label="Verses understood" value={data.understood.length / VERSES.length} /></View>}
          renderItem={({ item }) => <VerseRow verse={item} done={data.understood.includes(item.id)} />} />
      ) : <Locked what="Study every verse" />}
    </Screen>
  );
}
