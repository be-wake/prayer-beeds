import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { LanguageList, ScriptPicker, TextSizePicker } from '../../components/pickers';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, SectionHeader } from '../../components/ui';
import { hasLanguageChoice } from '../../content/scripts';
import { remindersSupported } from '../../lib/notifications';
import { useFinishSetup } from '../../state/use-finish-setup';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';

export default function ScriptSetup() {
  const { data, update } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const finish = useFinishSetup();
  return (
    <Screen wide header={<Header title="Reading setup" detail={remindersSupported ? 'Step 1 of 2' : undefined} />} footer={<Button label="Continue" onPress={() => (remindersSupported ? router.push('/setup/remind') : finish())} />}>
      <T kind="h1" style={{ marginTop: 20 }}>How would you like to read?</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 18 }}>Choose a text size and a script, and see Chaupai 1 in it. You can change this any time in Settings.</T>
      <View style={{ marginBottom: 12 }}><TextSizePicker value={data.textSize} onChange={(textSize) => update({ textSize })} /></View>
      <ScriptPicker script={data.script} showRoman={data.showRoman} onChange={update} />
      {hasLanguageChoice && <><SectionHeader title="Explanations" hindi="अर्थ की भाषा" /><LanguageList /></>}
    </Screen>
  );
}
