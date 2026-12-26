import { Pressable, View } from 'react-native';
import { useTheme } from '../../theme/theme';

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Pressable role="switch" aria-checked={on} aria-label={label} hitSlop={8} onPress={() => onChange(!on)}
      style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: on ? colors.action : colors.deep, borderWidth: 1, borderColor: on ? colors.action : colors.gold, alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: on ? '#FFFFFF' : colors.caption }} />
    </Pressable>
  );
}
