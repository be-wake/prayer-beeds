import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Lotus } from '../../components/flowers';
import { QuestionView } from '../../components/quiz/question-view';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, ProgressBar } from '../../components/ui';
import { paintedLines } from '../../content/art';
import { QUIZ_SETS } from '../../content/quiz-sets';
import { buildQuiz, buildSetQuiz, isQuizMode, quizSet, type QuizId } from '../../lib/quiz';
import { isLastQuestion, isOver, nextQuestion, pick, startRound } from '../../lib/quiz-round';
import { withQuizScore } from '../../state/app-data';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';

/** A verse quiz lets the reader try until right; a game settles on the first pick. */
function newRound(id: QuizId) {
  const set = quizSet(id);
  return set ? startRound(buildSetQuiz(set), true) : startRound(isQuizMode(id) ? buildQuiz(id, paintedLines()) : []);
}

export default function Quiz() {
  const { mode } = useLocalSearchParams<{ mode: QuizId }>();
  return <Play key={mode} id={mode} />;
}

function Play({ id }: { id: QuizId }) {
  const { access, update } = useApp();
  const router = useRouter();
  const [round, setRound] = useState(() => newRound(id));
  const { questions, at, picked, missed, score } = round;
  const title = quizSet(id)?.title ?? 'Learn by heart';
  const following = QUIZ_SETS[QUIZ_SETS.findIndex((s) => s.id === id) + 1];
  if (!access.full || !questions.length) return <Redirect href="/quiz" />;

  if (isOver(round)) {
    return (
      <Screen header={<Header title={title} />} footer={
        <>
          {quizSet(id) && following && <Button kind="learning" label={`Go on to ${following.title}`} onPress={() => router.replace(`/quiz/${following.id}`)} />}
          <Button kind={quizSet(id) && following ? 'secondary' : 'learning'} label="Play again" onPress={() => setRound(newRound(id))} />
          <Button kind="text" label="Back to the list" onPress={() => router.dismissTo('/quiz')} />
        </>
      }>
        <RoundResult score={score} of={questions.length} />
      </Screen>
    );
  }

  const last = isLastQuestion(round);
  const next = () => {
    if (last) update((d) => withQuizScore(d, id, score));
    setRound(nextQuestion);
  };
  return (
    <Screen header={<Header title={title} detail={`${at + 1} of ${questions.length}`} />} footer={picked ? <Button kind="learning" label={last ? 'See how it went' : 'Continue'} onPress={next} /> : undefined}>
      <View style={{ marginVertical: 18 }}><ProgressBar tone="learn" label="Questions" value={at / questions.length} /></View>
      <QuestionView question={questions[at]} picked={picked} missed={missed} onPick={(option) => setRound((r) => pick(r, option))} />
    </Screen>
  );
}

function RoundResult({ score, of }: { score: number; of: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', marginTop: 60, gap: 8 }}>
      <Lotus size={110} />
      <T kind="h1" center>{score} of {of}</T>
      <T kind="lead" center color={colors.muted}>{score >= 8 ? 'The lines are settling in your heart.' : 'Each round brings the lines a little closer.'}</T>
    </View>
  );
}
