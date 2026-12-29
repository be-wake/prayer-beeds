import { useState } from 'react';
import { View } from 'react-native';
import { SCALES, scaleLabel } from '../content/tanpura';
import type { Tanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';
import { radius } from '../theme/tokens';
import { T } from './text';
import { Chip, IconButton, Press, Row, Sheet, Toggle } from './ui';

/** Header pair: the drone's on/off button and its current scale, which opens the settings. */
export function TanpuraControls({ tanpura }: { tanpura: Tanpura }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Press aria-label={`Tanpura scale ${scaleLabel(tanpura.scale)}, change`} onPress={() => setOpen(true)} hitSlop={8}
        style={{ minWidth: 36, minHeight: 28, paddingHorizontal: 8, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', backgroundColor: tanpura.on ? colors.tealTint : colors.card, borderWidth: 1, borderColor: colors.gold }}>
        <T kind="strong" color={colors.tealText} style={{ fontSize: 13, lineHeight: 18 }}>{scaleLabel(tanpura.scale)}</T>
      </Press>
      <IconButton icon={tanpura.on ? 'sound' : 'mute'} active={tanpura.on} label={tanpura.on ? 'Stop tanpura' : 'Play tanpura'} onPress={tanpura.toggle} />
      <Sheet open={open} onClose={() => setOpen(false)} title="Tanpura" hindi="तानपुरा">
        <Row first title="Play in the background" trailing={<Toggle label="Play tanpura" on={tanpura.on} onChange={tanpura.toggle} />} />
        <T kind="strong">Scale</T>
        <ScaleGrid value={tanpura.scale} onChange={tanpura.setScale} />
      </Sheet>
    </>
  );
}

export function ScaleGrid({ value, onChange }: { value: Tanpura['scale']; onChange: Tanpura['setScale'] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {SCALES.map((s) => <Chip key={s.id} label={s.label} selected={s.id === value} onPress={() => onChange(s.id)} style={{ minWidth: 58 }} />)}
    </View>
  );
}
