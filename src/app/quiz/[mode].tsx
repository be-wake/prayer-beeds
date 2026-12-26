import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ArtFrame } from '../../components/art-frame';
import { Lotus } from '../../components/flowers';
import { Icon } from '../../components/icon';
import { Header, Screen } from '../../components/screen';
import { T, VerseText } from '../../components/text';
import { Button, Card, Press, ProgressBar } from '../../components/ui';
import { paintedLines, verseArt } from '../../content/art';
import { VERSES, verseName } from '../../content/chalisa';
import { buildQuiz, type QuizMode } from '../../lib/quiz';
import { useApp } from '../../state/app-state';
import { radius } from '../../theme/tokens';

const ASK: Record<QuizMode, string> = {
  blank: 'Which word completes the line?', next: 'Which line comes next?', picture: 'Which line is this painting?',
};

export default function Quiz() {
  const { mode } = useLocalSearchParams<{ mode: QuizMode }>();
  const { data, access, colors, update } = useApp();
  const router = useRouter();
  const [questions, setQuestions] = useState(() => (Object.keys(ASK).includes(mode) ? buildQuiz(mode, paintedLines()) : []));
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  if (!access.full || !questions.length) return <Redirect href="/quiz" />;

  const again = () => { setQuestions(buildQuiz(mode, paintedLines())); setAt(0); setPicked(null); setScore(0); };
  if (at === questions.length) {
    return (
      <Screen header={<Header title="Learn by heart" />} footer={<><Button kind="learning" label="Play again" onPress={again} /><Button kind="text" label="Back to games" onPress={() => router.dismissTo('/quiz')} /></>}>
        <View style={{ alignItems: 'center', marginTop: 60, gap: 8 }}>
          <Lotus size={110} />
          <T kind="h1" center>{score} of {questions.length}</T>
          <T kind="lead" center color={colors.muted}>{score >= 8 ? 'The lines are settling in your heart.' : 'Each round brings the lines a little closer.'}</T>
        </View>
      </Screen>
    );
  }

  const q = questions[at];
  const verse = VERSES[q.verseIndex];
  const right = picked === q.answer;
  const choose = (option: string) => {
    if (picked) return;
    setPicked(option);
    if (option === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (at === questions.length - 1) update({ quizBest: { ...data.quizBest, [mode]: Math.max(data.quizBest[mode] ?? 0, score) } });
    setPicked(null);
    setAt(at + 1);
  };
  return (
    <Screen header={<Header title="Learn by heart" detail={`${at + 1} of ${questions.length}`} />} footer={picked ? <Button kind="learning" label={at === questions.length - 1 ? 'See how it went' : 'Continue'} onPress={next} /> : undefined}>
      <View style={{ marginVertical: 18 }}><ProgressBar tone="learn" label="Questions" value={at / questions.length} /></View>
      <T kind="h2" style={{ marginBottom: 14 }}>{ASK[mode]}</T>
      {mode === 'picture'
        ? <View style={{ alignItems: 'center' }}><ArtFrame source={verseArt[`${verse.id}-${q.lineIndex + 1}`]} label="Painting of a verse" size={260} /></View>
        : (
          <Card style={{ gap: 4 }}>
            <T kind="label" color={colors.tealText}>{verseName(verse)}</T>
            <VerseText scale={1.2}>{q.prompt}</VerseText>
            {data.showRoman && data.script !== 'roman' && <VerseText script="roman" color={colors.caption}>{q.prompt}</VerseText>}
          </Card>
        )}
      <View style={{ gap: 10, marginTop: 18 }}>
        {q.options.map((option) => {
          const isAnswer = picked !== null && option === q.answer;
          const isMiss = picked === option && !right;
          return (
            <Press key={option} onPress={() => choose(option)} disabled={!!picked}
              style={{ minHeight: 56, paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.card, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isAnswer ? colors.tealTint : colors.card, borderWidth: isAnswer ? 2 : 1, borderColor: isAnswer ? colors.tealText : colors.gold, opacity: isMiss ? 0.6 : 1 }}>
              <View style={{ flex: 1 }}>
                <VerseText>{option}</VerseText>
                {data.showRoman && data.script !== 'roman' && <VerseText script="roman" scale={13 / 15} color={colors.caption}>{option}</VerseText>}
              </View>
              {isAnswer && <Icon name="tick" size={20} color={colors.tealText} />}
            </Press>
          );
        })}
      </View>
      {picked && <T role="status" center color={colors.muted} style={{ marginTop: 16 }}>{right ? 'Yes, that is the one.' : 'Not this time. The right one is marked.'}</T>}
    </Screen>
  );
}
