import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Field } from '../../components/field';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { ListCard, Row } from '../../components/ui';
import { CHARACTERS } from '../../content/glossary';
import { searchCharacters } from '../../lib/search';
import { useTheme } from '../../theme/theme';

export default function Glossary() {
  const { colors } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const found = searchCharacters(query);
  return (
    <Screen header={<Header title="Glossary" hindi="शब्दकोश" detail={`${CHARACTERS.length} names and stories`} />}>
      <View style={{ marginVertical: 16 }}>
        <Field hideLabel icon="search" label="Search characters" placeholder="Search characters, e.g. Siya" value={query} onChangeText={setQuery} autoCorrect={false} />
      </View>
      {found.length ? (
        <ListCard>
          {found.map(({ character: c, names }, i) => (
            <Row key={c.id} first={i === 0} title={c.name} detail={`Called ${[...new Set(names)].slice(0, 3).join(', ')}`} onPress={() => router.push(`/glossary/${c.id}`)} />
          ))}
        </ListCard>
      ) : <T center color={colors.muted} style={{ marginTop: 24 }}>No one by that name in the Chalisa.</T>}
    </Screen>
  );
}
