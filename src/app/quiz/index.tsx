import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Icon, type IconName } from '../../components/icon';
import { Locked } from '../../components/locked';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { Button, Card, Tag } from '../../components/ui';
import { paintedLines } from '../../content/art';
import { QUIZ_LENGTH, type QuizMode } from '../../lib/quiz';
import { useApp } from '../../state/app-state';
import { useTheme } from '../../theme/theme';

const MODES: { id: QuizMode; title: string; detail: string; icon: IconName }[] = [
  { id: 'blank', title: 'Fill in the blank', detail: 'One word is missing. Which one fits?', icon: 'message' },
  { id: 'next', title: 'What comes next', detail: 'Read a line, then choose the one after it.', icon: 'forward' },
  { id: 'picture', title: 'Match the painting', detail: 'See a painting and find its line.', icon: 'heart' },
];

export default function QuizHub() {
  const { data, access } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const painted = paintedLines().length;
  return (
    <Screen header={<Header title="Learn by heart" />}>
      {!access.full ? <Locked what="Recall games" /> : (
        <View style={{ gap: 14, marginTop: 18 }}>
          {MODES.filter((m) => m.id !== 'picture' || painted >= QUIZ_LENGTH).map((m) => {
            const best = data.quizBest[m.id];
            return (
              <Card key={m.id} style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Icon name={m.icon} color={colors.tealText} />
                  {best !== undefined && <Tag label={`Best ${best} of ${QUIZ_LENGTH}`} />}
                </View>
                <T kind="section">{m.title}</T>
                <T color={colors.muted}>{m.detail}</T>
                <Button kind="learning" size="medium" label="Begin" onPress={() => router.push(`/quiz/${m.id}`)} />
              </Card>
            );
          })}
        </View>
      )}
    </Screen>
  );
}
