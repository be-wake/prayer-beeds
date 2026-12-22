import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { ArtFrame } from '../../components/art-frame';
import { Locked } from '../../components/locked';
import { Header, Screen } from '../../components/screen';
import { T, VerseText } from '../../components/text';
import { Button, Card, Row, SectionHeader } from '../../components/ui';
import { VerseLines } from '../../components/verse-lines';
import { verseArt } from '../../content/art';
import { VERSES, verseName } from '../../content/chalisa';
import { CHARACTERS } from '../../content/glossary';
import { useApp } from '../../state/app-state';

export default function StudyVerse() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, colors, access, update } = useApp();
  const router = useRouter();
  const index = VERSES.findIndex((v) => v.id === id);
  if (index < 0) return <Redirect href="/study" />;
  const verse = VERSES[index];
  const next = VERSES[index + 1];
  const known = data.understood.includes(verse.id);
  const people = CHARACTERS.filter((c) => c.calledAs.some((n) => n.verseId === verse.id));
  const move = () => (next ? router.replace(`/study/${next.id}`) : router.dismissTo('/study'));
  const header = <Header title={verseName(verse)} detail={`${index + 1} of ${VERSES.length}`} />;

  if (!access.full) return <Screen header={header}><Locked what="Study every verse" /></Screen>;
  return (
    <Screen key={verse.id} header={header} footer={known
      ? <Button kind="learning" label={next ? 'Next verse' : 'Back to all verses'} onPress={move} />
      : <Button kind="learning" label="Understood" onPress={() => { update((d) => ({ understood: [...new Set([...d.understood, verse.id])] })); move(); }} />}>
      <View style={{ alignItems: 'center', marginVertical: 16 }}><ArtFrame source={verseArt[`${verse.id}-1`]} label={verseName(verse)} size={210} caption={verseName(verse)} /></View>
      <VerseLines verse={verse} />
      <SectionHeader title="Meaning" hindi="अर्थ" />
      <T kind="lead" color={colors.body}>{verse.meaning}</T>
      <SectionHeader title="Word by word" hindi="शब्दार्थ" />
      <Card style={{ paddingVertical: 4 }}>
        {verse.words.map((w, i) => (
          <View key={w.word} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, borderTopWidth: i ? 1 : 0, borderTopColor: colors.divider }}>
            <View style={{ flex: 1 }}>
              <VerseText color={colors.actionText}>{w.word}</VerseText>
              {data.script !== 'roman' && data.showRoman && <VerseText script="roman" scale={13 / 15} color={colors.caption}>{w.word}</VerseText>}
            </View>
            <T style={{ flex: 1 }}>{w.meaning}</T>
          </View>
        ))}
      </Card>
      {verse.note && (<><SectionHeader title="The story" hindi="कथा" /><T color={colors.body}>{verse.note}</T></>)}
      {people.length > 0 && (
        <>
          <SectionHeader title="Who is named here" hindi="पात्र" />
          <Card style={{ paddingVertical: 4 }}>
            {people.map((c, i) => <Row key={c.id} first={i === 0} title={c.name} detail={c.role} onPress={() => router.push(`/glossary/${c.id}`)} />)}
          </Card>
        </>
      )}
    </Screen>
  );
}
