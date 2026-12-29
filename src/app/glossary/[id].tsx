import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Arch } from '../../components/art-frame';
import { Header, Screen } from '../../components/screen';
import { ReadingText, T, VerseText } from '../../components/text';
import { Card, IconButton } from '../../components/ui';
import { portraitArt } from '../../content/art';
import { verseById, verseName } from '../../content/chalisa';
import { CHARACTERS } from '../../content/glossary';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';

export default function CharacterProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const index = CHARACTERS.findIndex((c) => c.id === id);
  if (index < 0) return <Redirect href="/glossary" />;
  const c = CHARACTERS[index];
  const go = (to: number) => router.replace(`/glossary/${CHARACTERS[to].id}`);
  return (
    <Screen key={c.id} header={<Header title="Glossary" hindi="शब्दकोश" detail={`${index + 1} of ${CHARACTERS.length}`} />}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
        <IconButton icon="back" kind="outline" label="Previous character" disabled={index === 0} onPress={() => go(index - 1)} />
        <Arch source={portraitArt[c.id]} label={c.name} width={200} height={230} />
        <IconButton icon="forward" kind="learn" label="Next character" disabled={index === CHARACTERS.length - 1} onPress={() => go(index + 1)} />
      </View>
      <T kind="hindi" center style={{ marginTop: 16 }}>{c.native}</T>
      <T kind="h2" center>{c.name}</T>
      <T kind="small" center>{c.role}</T>
      <ReadingText color={colors.body} style={{ marginVertical: 18 }}>{c.about}</ReadingText>
      <Card style={{ gap: 12 }}>
        <T kind="label" color={colors.tealText}>Called in the Chalisa</T>
        {c.calledAs.map((n, i) => {
          const verse = verseById(n.verseId)!;
          const line = verse.lines.find((l) => l.includes(n.word))!;
          return (
            <View key={i} style={{ gap: 2, paddingTop: i ? 12 : 0, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 }}>
                <VerseText color={colors.actionText} scale={1.15}>{n.word}</VerseText>
                {data.script !== 'roman' && <VerseText script="roman" color={colors.romanCurrent}>{n.word}</VerseText>}
              </View>
              <VerseText color={colors.body}>{line}</VerseText>
              <T kind="small">{verseName(verse)}</T>
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
