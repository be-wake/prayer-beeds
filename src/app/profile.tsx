import { useState } from 'react';
import { View } from 'react-native';
import { AVATARS, Avatar } from '../components/avatar';
import { Field } from '../components/field';
import { Header, Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button, Press, SectionHeader } from '../components/ui';
import { useApp } from '../state/app-state';
import { radius } from '../theme/tokens';

export default function Profile() {
  const { data, colors, update } = useApp();
  const toast = useToast();
  const [name, setName] = useState(data.name);
  return (
    <Screen header={<Header title="Profile" hindi="परिचय" />}>
      <View style={{ alignItems: 'center', gap: 6, marginVertical: 20 }}>
        <Avatar id={data.avatar} size={108} />
        <T kind="h2" center>{data.name || 'Your profile'}</T>
        <T kind="small">{data.paathCount === 1 ? '1 paath offered' : `${data.paathCount} paaths offered`}</T>
      </View>
      <StreakWeek />
      <SectionHeader title="Your symbol" hindi="प्रतीक" />
      <View role="radiogroup" aria-label="Avatar" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {AVATARS.map((a) => {
          const selected = a.id === data.avatar;
          return (
            <Press key={a.id} role="radio" aria-checked={selected} aria-label={a.name} onPress={() => update({ avatar: a.id })}
              style={{ flexGrow: 1, flexBasis: '30%', alignItems: 'center', gap: 6, paddingVertical: 12, borderRadius: radius.card, backgroundColor: selected ? colors.actionTint : colors.card, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.actionText : colors.gold }}>
              <Avatar id={a.id} size={52} />
              <T kind="small" center>{a.name}</T>
            </Press>
          );
        })}
      </View>
      <SectionHeader title="Your name" hindi="नाम" />
      <Field hideLabel label="Your name" value={name} onChangeText={setName} autoComplete="name" />
      <Button size="medium" label="Save name" disabled={name.trim() === data.name} style={{ marginTop: 12 }} onPress={() => { update({ name: name.trim() }); toast('Name saved'); }} />
    </Screen>
  );
}
