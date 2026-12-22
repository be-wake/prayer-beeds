import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Field } from '../components/field';
import { Button, Press } from '../components/ui';
import { useApp } from '../state/app-state';
import { radius } from '../theme/tokens';

/**
 * Sign-up. There is no account service yet, so the profile stays on this device and no
 * password is asked for. Connect Apple / Google here when a provider is chosen.
 */
export default function Welcome() {
  const { data, colors, update } = useApp();
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState(data.name);
  const [email, setEmail] = useState(data.email);
  const [tried, setTried] = useState(false);
  const badName = !name.trim();
  const badEmail = !!email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim());

  const submit = () => {
    setTried(true);
    if (badName || badEmail) return;
    update({ name: name.trim(), email: email.trim() });
    router.push('/setup/script');
  };
  return (
    <Screen wide header={<Header title="Welcome" hindi="स्वागत" />} footer={<><Button label="Continue" onPress={submit} /><Button kind="text" label="Continue without a profile" onPress={() => router.push('/setup/script')} /></>}>
      <T kind="h1" style={{ marginTop: 24 }}>Create your profile</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 22 }}>So your daily paath has a name to greet.</T>
      <View style={{ gap: 14 }}>
        <Field label="Your name" value={name} onChangeText={setName} autoComplete="name" error={tried && badName ? 'Please enter your name' : undefined} />
        <Field label="Email (optional)" value={email} onChangeText={setEmail} autoComplete="email" keyboardType="email-address" autoCapitalize="none" error={tried && badEmail ? 'Please check this email address' : undefined} />
        <T kind="small">Your profile is kept on this phone.</T>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 22 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: colors.gold }} /><T kind="small">or</T><View style={{ flex: 1, height: 1, backgroundColor: colors.gold }} />
      </View>
      <View style={{ gap: 12 }}>
        {/* The only black button, by Apple's sign-in rules. */}
        <Press onPress={() => toast('Apple sign-in opens at launch', 'note')} style={{ height: 54, borderRadius: radius.button, backgroundColor: '#000000', alignItems: 'center', justifyContent: 'center' }}>
          <T kind="button" color="#FFFFFF">Continue with Apple</T>
        </Press>
        <Button kind="secondary" label="Continue with Google" onPress={() => toast('Google sign-in opens at launch', 'note')} />
      </View>
    </Screen>
  );
}
