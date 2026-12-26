import { useRouter } from 'expo-router';
import { standingLabel } from '../../lib/sankalp';
import { useSankalp } from '../../state/use-sankalp';
import { Row } from '../ui';

/** The vow being kept, or the way to the vows on offer. */
export function SankalpRow() {
  const router = useRouter();
  const mine = useSankalp();
  return mine
    ? <Row first icon="heart" title={mine.kind.name} detail={`${mine.now.kept} of ${mine.kind.days} days. ${standingLabel(mine.now, mine.sankalp.perDay)}`} onPress={() => router.push(`/sankalp/${mine.kind.id}`)} />
    : <Row first icon="heart" title="Take a sankalp" detail="A vow to read for a number of days" onPress={() => router.push('/sankalp')} />;
}
