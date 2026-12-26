import { View } from 'react-native';
import { verseArt } from '../../content/art';
import { VERSES, verseName } from '../../content/chalisa';
import type { Question, QuestionKind } from '../../lib/quiz';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { ArtFrame } from '../art-frame';
import { Icon } from '../icon';
import { RomanAid, T, VerseText } from '../text';
import { Card, Press } from '../ui';

const ASK: Record<QuestionKind, string> = {
  meaning: 'What does this verse mean?', word: 'What does this mean?',
  blank: 'Which word completes the line?', next: 'Which line comes next?', picture: 'Which line is this painting?',
};

/** A question with its options. Once it is settled, the right answer is marked. */
export function QuestionView({ question: q, picked, missed, onPick }: {
  question: Question; picked: string | null; missed: string[]; onPick: (option: string) => void;
}) {
  const { colors } = useTheme();
  const verse = VERSES[q.verseIndex];
  const right = picked === q.answer;
  const inEnglish = q.kind === 'meaning' || q.kind === 'word';
  const message = picked ? (right ? 'Yes, that is the one.' : 'Not this time. The right one is marked.') : missed.length ? 'Not that one. Try again.' : null;
  return (
    <>
      <T kind="h2" style={{ marginBottom: 14 }}>{ASK[q.kind]}</T>
      {q.kind === 'picture'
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
          const isMiss = (picked === option && !right) || missed.includes(option);
          return (
            <Press key={option} onPress={() => onPick(option)} disabled={!!picked || isMiss}
              style={{ minHeight: 56, paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.card, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: isAnswer ? colors.tealTint : colors.card, borderWidth: isAnswer ? 2 : 1, borderColor: isAnswer ? colors.tealText : colors.gold, opacity: isMiss ? 0.6 : 1 }}>
              <View style={{ flex: 1 }}>
                {inEnglish ? <T>{option}</T> : <VerseText>{option}</VerseText>}
                {!inEnglish && <RomanAid scale={13 / 15} color={colors.caption}>{option}</RomanAid>}
              </View>
              {isAnswer && <Icon name="tick" size={20} color={colors.tealText} />}
            </Press>
          );
        })}
      </View>
      {message && <T role="status" center color={colors.muted} style={{ marginTop: 16 }}>{message}</T>}
    </>
  );
}
