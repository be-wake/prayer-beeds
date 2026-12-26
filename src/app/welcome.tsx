import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { Field } from '../components/field';
import { Button } from '../components/ui';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

/**
 * There is no account service, so the profile stays on this device. If accounts are added,
 * connect Apple and Google sign-in here.
 */
export default function Welcome() {
  const { data, update } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const [name, setName] = useState(data.name);
  const [tried, setTried] = useState(false);
  const badName = !name.trim();

  const submit = () => {
    setTried(true);
    if (badName) return;
    update({ name: name.trim() });
    router.push('/setup/script');
  };
  return (
    <Screen wide header={<Header title="Welcome" hindi="स्वागत" />} footer={<><Button label="Continue" onPress={submit} /><Button kind="text" label="Continue without a profile" onPress={() => router.push('/setup/script')} /></>}>
      <T kind="h1" style={{ marginTop: 24 }}>Create your profile</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 22 }}>So your daily paath has a name to greet.</T>
      <View style={{ gap: 14 }}>
        <Field label="Your name" value={name} onChangeText={setName} autoComplete="name" error={tried && badName ? 'Please enter your name' : undefined} />
        <T kind="small">{`Your profile is kept ${Platform.OS === 'web' ? 'in this browser' : 'on this phone'}.`}</T>
        <Button kind="text" size="medium" label="How your information is kept" onPress={() => router.push('/privacy')} />
      </View>
    </Screen>
  );
}
