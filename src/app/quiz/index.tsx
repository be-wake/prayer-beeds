import { useRouter } from 'expo-router';
import { Locked } from '../../components/locked';
import { Header, Screen } from '../../components/screen';
import { ListCard, Row, SectionHeader, Tag } from '../../components/ui';
import { paintedLines } from '../../content/art';
import { QUIZ_SETS } from '../../content/quiz-sets';
import { plural } from '../../lib/labels';
import { malaOpensIn } from '../../lib/mala';
import { QUIZ_LENGTH, type QuizId, type QuizMode } from '../../lib/quiz';
import { useApp } from '../../state/app-state';

const GAMES: { id: QuizMode; title: string; detail: string }[] = [
  { id: 'blank', title: 'Fill in the blank', detail: 'One word is missing. Which one fits?' },
  { id: 'next', title: 'What comes next', detail: 'Read a line, then choose the one after it' },
  { id: 'picture', title: 'Match the painting', detail: 'See a painting and find its line' },
];

/** The mala, the ten verse quizzes and the quick games. */
export default function LearnByHeart() {
  const { data, access } = useApp();
  const router = useRouter();
  if (!access.full) return <Screen header={<Header title="Learn by heart" />}><Locked what="Recall games" /></Screen>;

  const painted = paintedLines().length;
  const toGo = malaOpensIn(data.paathCount);
  const quizRow = ({ id, title, detail }: { id: QuizId; title: string; detail: string }, i: number) => {
    const best = data.quizBest[id];
    return <Row key={id} first={i === 0} title={title} detail={detail} onPress={() => router.push(`/quiz/${id}`)}
      trailing={best === undefined ? undefined : <Tag label={`Best ${best} of ${QUIZ_LENGTH}`} />} />;
  };
  return (
    <Screen header={<Header title="Learn by heart" />}>
      <SectionHeader title="From memory" />
      <ListCard>
        <Row first icon={toGo ? 'lock' : 'heart'} title="Mala paath" disabled={toGo > 0} onPress={toGo ? undefined : () => router.push('/mala')}
          detail={toGo ? `Opens after ${plural(toGo, 'more paath')}` : 'Recite from the first words of each verse'} />
      </ListCard>
      <SectionHeader title="Verse by verse" />
      <ListCard>{QUIZ_SETS.map(quizRow)}</ListCard>
      <SectionHeader title="Quick games" />
      <ListCard>{GAMES.filter((g) => g.id !== 'picture' || painted >= QUIZ_LENGTH).map(quizRow)}</ListCard>
    </Screen>
  );
}
