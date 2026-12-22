import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '../../components/field';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Card, Row } from '../../components/ui';
import { CHARACTERS } from '../../content/glossary';
import { transliterate } from '../../lib/transliterate';
import { useApp } from '../../state/app-state';

/** Lower-case without diacritics, so "siya" finds Siyahiṁ. */
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const index = CHARACTERS.map((c) => ({
  character: c,
  names: c.calledAs.map((n) => transliterate(n.word, 'roman')),
  text: plain([c.name, c.native, c.role, ...c.calledAs.flatMap((n) => [n.word, transliterate(n.word, 'roman')])].join(' ')),
}));

export default function Glossary() {
  const { colors } = useApp();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const found = index.filter((e) => e.text.includes(plain(query.trim())));
  return (
    <Screen header={<Header title="Glossary" hindi="शब्दकोश" detail={`${CHARACTERS.length} names and stories`} />}>
      <View style={{ marginVertical: 16 }}>
        <Field hideLabel icon="search" label="Search characters" placeholder="Search characters, e.g. Siya" value={query} onChangeText={setQuery} autoCorrect={false} />
      </View>
      {found.length ? (
        <Card style={{ paddingVertical: 4 }}>
          {found.map(({ character: c, names }, i) => (
            <Row key={c.id} first={i === 0} title={c.name} detail={`Called ${[...new Set(names)].slice(0, 3).join(', ')}`} onPress={() => router.push(`/glossary/${c.id}`)} />
          ))}
        </Card>
      ) : <T center color={colors.muted} style={{ marginTop: 24 }}>No one by that name in the Chalisa.</T>}
    </Screen>
  );
}
