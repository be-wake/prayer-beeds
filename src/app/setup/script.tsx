import { useRouter } from 'expo-router';
import { LanguageList, ScriptPicker } from '../../components/pickers';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, SectionHeader } from '../../components/ui';
import { useApp } from '../../state/app-state';

export default function ScriptSetup() {
  const { colors } = useApp();
  const router = useRouter();
  return (
    <Screen wide header={<Header title="Reading setup" detail="Steps 1 and 2 of 3" />} footer={<Button label="Continue" onPress={() => router.push('/setup/remind')} />}>
      <T kind="h1" style={{ marginTop: 20 }}>Which script do you read?</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 18 }}>You can change this any time in Settings.</T>
      <ScriptPicker />
      <SectionHeader title="Explanations" hindi="अर्थ की भाषा" />
      <LanguageList />
    </Screen>
  );
}
