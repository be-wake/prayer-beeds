import { useRouter } from 'expo-router';
import { LanguageList, ScriptPicker } from '../../components/pickers';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, SectionHeader } from '../../components/ui';
import { hasLanguageChoice } from '../../content/scripts';
import { remindersSupported } from '../../lib/notifications';
import { useFinishSetup } from '../../state/use-finish-setup';
import { useApp } from '../../state/app-state';

export default function ScriptSetup() {
  const { colors } = useApp();
  const router = useRouter();
  const finish = useFinishSetup();
  return (
    <Screen wide header={<Header title="Reading setup" detail={remindersSupported ? 'Step 1 of 2' : undefined} />} footer={<Button label="Continue" onPress={() => (remindersSupported ? router.push('/setup/remind') : finish())} />}>
      <T kind="h1" style={{ marginTop: 20 }}>Which script do you read?</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 18 }}>You can change this any time in Settings.</T>
      <ScriptPicker />
      {hasLanguageChoice && <><SectionHeader title="Explanations" hindi="अर्थ की भाषा" /><LanguageList /></>}
    </Screen>
  );
}
