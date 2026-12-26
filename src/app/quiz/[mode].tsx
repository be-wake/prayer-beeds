import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Lotus } from '../../components/flowers';
import { QuestionView } from '../../components/quiz/question-view';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, ProgressBar } from '../../components/ui';
import { paintedLines } from '../../content/art';
import { buildQuiz, isQuizMode, type QuizMode } from '../../lib/quiz';
import { isLastQuestion, isOver, nextQuestion, pick, startRound } from '../../lib/quiz-round';
import { withQuizScore } from '../../state/app-data';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';

export default function Quiz() {
  const { mode } = useLocalSearchParams<{ mode: QuizMode }>();
  const { access, update } = useApp();
  const router = useRouter();
  const [round, setRound] = useState(() => startRound(isQuizMode(mode) ? buildQuiz(mode, paintedLines()) : []));
  const { questions, at, picked, score } = round;
  if (!access.full || !questions.length) return <Redirect href="/quiz" />;

  if (isOver(round)) {
    return (
      <Screen header={<Header title="Learn by heart" />} footer={<><Button kind="learning" label="Play again" onPress={() => setRound(startRound(buildQuiz(mode, paintedLines())))} /><Button kind="text" label="Back to games" onPress={() => router.dismissTo('/quiz')} /></>}>
        <RoundResult score={score} of={questions.length} />
      </Screen>
    );
  }

  const last = isLastQuestion(round);
  const next = () => {
    if (last) update((d) => withQuizScore(d, mode, score));
    setRound(nextQuestion);
  };
  return (
    <Screen header={<Header title="Learn by heart" detail={`${at + 1} of ${questions.length}`} />} footer={picked ? <Button kind="learning" label={last ? 'See how it went' : 'Continue'} onPress={next} /> : undefined}>
      <View style={{ marginVertical: 18 }}><ProgressBar tone="learn" label="Questions" value={at / questions.length} /></View>
      <QuestionView mode={mode} question={questions[at]} picked={picked} onPick={(option) => setRound((r) => pick(r, option))} />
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
