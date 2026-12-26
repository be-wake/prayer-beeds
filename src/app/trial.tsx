import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Icon } from '../components/icon';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button, Card, Choice } from '../components/ui';
import { config } from '../config';
import { TRIAL_DAYS } from '../lib/access';
import { plural } from '../lib/labels';
import { useApp } from '../state/app-state';
import { useResetTo } from '../state/use-reset-to';
import { useTheme } from '../theme/theme';

const INCLUDED = ['Word-by-word meanings in the reader', 'Study every verse with its story', 'Recall games to learn it by heart'];
const PLANS = [
  { id: 'yearly', name: 'Yearly' },
  { id: 'monthly', name: 'Monthly' },
  { id: 'lifetime', name: 'One time, yours for good' },
] as const;

export default function Trial() {
  const { access, update } = useApp();
  const { colors } = useTheme();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const router = useRouter();
  const resetTo = useResetTo();
  const toast = useToast();
  const [plan, setPlan] = useState<(typeof PLANS)[number]['id']>('yearly');
  const leave = () => {
    if (from !== 'setup') return router.canGoBack() ? router.back() : router.replace('/home');
    update({ onboarded: true });
    resetTo('/home');
  };
  const start = () => {
    update({ trialStart: new Date().toISOString() });
    toast(`Your ${TRIAL_DAYS} free days begin today`);
    leave();
  };
  if (!config.payments) return <Redirect href="/home" />;
  return (
    <Screen wide header={<Header title={access.trialUsed ? 'Plans' : 'Free trial'} />}
      footer={access.trialUsed
        ? <Button label="Choose plan" onPress={() => toast('Payments open when the app is on the store', 'note')} />
        : <><Button label={`Start ${TRIAL_DAYS} days free`} onPress={start} /><Button kind="text" label="Keep reading for free" onPress={leave} /></>}>
      <T kind="h1" style={{ marginTop: 20 }}>Understand every word</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 18 }}>
        {access.trialUsed
          ? access.trialDaysLeft > 0 ? `${plural(access.trialDaysLeft, 'day')} left in your trial.` : 'Your trial has ended. Reading the full Chalisa stays free.'
          : `Everything is open for ${TRIAL_DAYS} days. Reading the full Chalisa is always free.`}
      </T>
      <Card style={{ gap: 12 }}>
        {INCLUDED.map((line) => (
          <View key={line} style={{ flexDirection: 'row', gap: 10 }}><Icon name="tick" size={20} color={colors.tealText} /><T style={{ flex: 1 }}>{line}</T></View>
        ))}
      </Card>
      <View role="radiogroup" aria-label="Plan" style={{ gap: 10, marginTop: 18 }}>
        {PLANS.map(({ id, name }) => (
          <Choice key={id} label={name} selected={id === plan} onPress={() => setPlan(id)}
            style={{ minHeight: 60, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <T kind="strong">{name}</T>
            <T kind="small">{config.prices[id] ?? 'Price to be set'}</T>
          </Choice>
        ))}
      </View>
      {!access.trialUsed && <T kind="small" center style={{ marginTop: 14 }}>No payment is taken now, and nothing renews by itself.</T>}
    </Screen>
  );
}
