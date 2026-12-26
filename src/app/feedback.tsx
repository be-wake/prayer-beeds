import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';
import { Field } from '../components/field';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button } from '../components/ui';
import { config } from '../config';
import { useApp } from '../state/app-state';

export default function Feedback() {
  const { colors } = useApp();
  const toast = useToast();
  const [text, setText] = useState('');
  const send = async () => {
    const url = `mailto:${config.supportEmail}?subject=${encodeURIComponent('Hanuman Chalisa app')}&body=${encodeURIComponent(text)}`;
    await Linking.openURL(url).catch(() => toast('No email app was found', 'note'));
  };
  if (!config.supportEmail) return <Redirect href="/settings" />;
  return (
    <Screen header={<Header title="Feedback" hindi="सुझाव" />} footer={<Button label="Send by email" disabled={!text.trim()} onPress={send} />}>
      <T kind="h2" style={{ marginTop: 20 }}>How is your paath going?</T>
      <T color={colors.muted} style={{ marginTop: 4, marginBottom: 16 }}>Tell us what helps, and what gets in the way.</T>
      <Field label="Your message" value={text} onChangeText={setText} multiline style={{ minHeight: 160, textAlignVertical: 'top' }} />
    </Screen>
  );
}
