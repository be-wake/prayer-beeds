import { Redirect } from 'expo-router';
import { Share, View } from 'react-native';
import { Lotus } from '../../components/flowers';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { useToast } from '../../components/toast';
import { Button, Card } from '../../components/ui';
import { plural } from '../../lib/labels';
import { useApp } from '../../state/app-state';
import { useSankalp } from '../../state/use-sankalp';
import { useTheme } from '../../theme/theme';

export default function Certificate() {
  const { data } = useApp();
  const { colors } = useTheme();
  const toast = useToast();
  const held = useSankalp();
  if (held?.now.status !== 'complete') return <Redirect href="/home" />;
  const { kind, now: at } = held;
  const grace = at.marks.filter((m) => m === 'grace').length;
  const share = async () => {
    try { await Share.share({ message: `I completed my ${kind.name} of the Hanuman Chalisa. जय हनुमान` }); } catch { toast('Sharing is not available here', 'note'); }
  };
  return (
    <Screen header={<Header title="Certificate" hindi="प्रमाण" />} footer={<Button label="Share" onPress={share} />}>
      <View style={{ marginTop: 28 }}>
        <Card style={{ alignItems: 'center', gap: 8, paddingVertical: 34 }}>
          <Lotus size={96} />
          <T kind="hindi" style={{ fontSize: 26, lineHeight: 40 }}>संकल्प पूर्ण</T>
          {data.name ? <T kind="h2" center>{data.name}</T> : null}
          <T center color={colors.muted}>completed the</T>
          <T kind="h2" center color={colors.actionText}>{kind.name}</T>
          <T kind="small" center>{grace ? `With ${plural(grace, 'grace day')}. Every day honoured.` : 'Every day kept, with no grace days used.'}</T>
        </Card>
      </View>
    </Screen>
  );
}
