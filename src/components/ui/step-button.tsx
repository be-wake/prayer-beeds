import { IconButton } from './icon-button';

/** One of a pair that steps back and forward. Both look the same but for the way they point. */
export function StepButton({ to, label, tone = 'go', disabled, onPress }: {
  to: 'previous' | 'next'; label: string; tone?: 'go' | 'learn'; disabled?: boolean; onPress: () => void;
}) {
  return <IconButton icon={to === 'previous' ? 'back' : 'chevron'} kind={tone} size={52} label={label} disabled={disabled} onPress={onPress} />;
}
