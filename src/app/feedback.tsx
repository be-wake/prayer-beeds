import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Linking, View } from 'react-native';
import { Field } from '../components/field';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button, Chip } from '../components/ui';
import { config } from '../config';
import { canSend, FEEDBACK_TOPICS, FEEDBACK_WORDS, feedbackUrl, wordCount, type FeedbackTopic } from '../lib/feedback';
import { useTheme } from '../theme/theme';

export default function Feedback() {
  const { colors } = useTheme();
  const toast = useToast();
  const [text, setText] = useState('');
  const [topic, setTopic] = useState<FeedbackTopic | null>(null);
  const words = wordCount(text);
  const send = async (to: string) => {
    await Linking.openURL(feedbackUrl(to, text, topic)).catch(() => toast('No email app was found', 'note'));
  };
  const { supportEmail } = config;
  if (!supportEmail) return <Redirect href="/settings" />;
  return (
    <Screen header={<Header title="Feedback" hindi="सुझाव" />} footer={<Button label="Send by email" disabled={!canSend(text)} onPress={() => send(supportEmail)} />}>
      <T kind="h2" style={{ marginTop: 20 }}>How is your paath going?</T>
      <T color={colors.muted} style={{ marginTop: 4, marginBottom: 16 }}>Tell us what helps, and what gets in the way.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
        {FEEDBACK_TOPICS.map((t) => <Chip key={t} label={t} selected={t === topic} onPress={() => setTopic(t === topic ? null : t)} />)}
      </View>
      <Field label="Your message" value={text} onChangeText={setText} multiline style={{ minHeight: 160, textAlignVertical: 'top' }} />
      <T kind="small" color={words > FEEDBACK_WORDS ? colors.sindoor : colors.caption} style={{ marginTop: 6 }}>{`${words} of ${FEEDBACK_WORDS} words`}</T>
    </Screen>
  );
}
