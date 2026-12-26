import { View } from 'react-native';
import { verseArt } from '../../content/art';
import { VERSES, verseName } from '../../content/chalisa';
import type { Question, QuizMode } from '../../lib/quiz';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { ArtFrame } from '../art-frame';
import { Icon } from '../icon';
import { RomanAid, T, VerseText } from '../text';
import { Card, Press } from '../ui';

const ASK: Record<QuizMode, string> = {
  blank: 'Which word completes the line?', next: 'Which line comes next?', picture: 'Which line is this painting?',
};

/** A question with its options. Once one is picked, the right answer is marked. */
export function QuestionView({ mode, question: q, picked, onPick }: {
  mode: QuizMode; question: Question; picked: string | null; onPick: (option: string) => void;
}) {
  const { colors } = useTheme();
  const verse = VERSES[q.verseIndex];
  const right = picked === q.answer;
  return (
    <>
      <T kind="h2" style={{ marginBottom: 14 }}>{ASK[mode]}</T>
      {mode === 'picture'
        ? <View style={{ alignItems: 'center' }}><ArtFrame source={verseArt[`${verse.id}-${q.lineIndex + 1}`]} label="Painting of a verse" size={260} /></View>
        : (
          <Card style={{ gap: 4 }}>
            <T kind="label" color={colors.tealText}>{verseName(verse)}</T>
            <VerseText scale={1.2}>{q.prompt}</VerseText>
            <RomanAid color={colors.caption}>{q.prompt}</RomanAid>
          </Card>
        )}
      <View style={{ gap: 10, marginTop: 18 }}>
        {q.options.map((option) => {
          const isAnswer = picked !== null && option === q.answer;
          const isMiss = picked === option && !right;
          return (
            <Press key={option} onPress={() => onPick(option)} disabled={!!picked}
              style={{ minHeight: 56, paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.card, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isAnswer ? colors.tealTint : colors.card, borderWidth: isAnswer ? 2 : 1, borderColor: isAnswer ? colors.tealText : colors.gold, opacity: isMiss ? 0.6 : 1 }}>
              <View style={{ flex: 1 }}>
                <VerseText>{option}</VerseText>
                <RomanAid scale={13 / 15} color={colors.caption}>{option}</RomanAid>
              </View>
              {isAnswer && <Icon name="tick" size={20} color={colors.tealText} />}
            </Press>
          );
        })}
      </View>
      {picked && <T role="status" center color={colors.muted} style={{ marginTop: 16 }}>{right ? 'Yes, that is the one.' : 'Not this time. The right one is marked.'}</T>}
    </>
  );
}
