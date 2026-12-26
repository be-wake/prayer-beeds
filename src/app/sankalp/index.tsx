import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Header, Screen } from '../../components/screen';
import { ListCard, Row } from '../../components/ui';
import { SANKALPS } from '../../content/sankalps';
import { isOffered } from '../../lib/sankalp';
import { useApp } from '../../state/app-state';

/** The vows on offer. */
export default function Sankalps() {
  const { now } = useApp();
  const router = useRouter();
  return (
    <Screen header={<Header title="Sankalp" detail="Choose a vow" />}>
      <View style={{ height: 18 }} />
      <ListCard>
        {SANKALPS.filter((k) => isOffered(k, now)).map((kind, i) => (
          <Row key={kind.id} first={i === 0} title={kind.name} detail={kind.line} onPress={() => router.push(`/sankalp/${kind.id}`)} />
        ))}
      </ListCard>
    </Screen>
  );
}
