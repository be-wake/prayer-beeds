import { View } from 'react-native';
import { LINES } from '../content/chalisa';
import { EXPLANATION_LANGUAGES, SCRIPTS } from '../content/scripts';
import { clockLabel } from '../lib/dates';
import { useApp } from '../state/app-state';
import { radius } from '../theme/tokens';
import { Icon } from './icon';
import { T, VerseText } from './text';
import { Card, Chip, IconButton, Press, Row, Tag, Toggle } from './ui';

export function ScriptPicker() {
  const { data, colors, update } = useApp();
  return (
    <View style={{ gap: 12 }}>
      <Card>
        <T kind="label" color={colors.tealText} style={{ marginBottom: 6 }}>Preview</T>
        <VerseText color={colors.actionText}>{LINES[8].text}</VerseText>
        {data.showRoman && data.script !== 'roman' && <VerseText script="roman" color={colors.muted}>{LINES[8].text}</VerseText>}
      </Card>
      <View role="radiogroup" aria-label="Reading script" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {SCRIPTS.map((s) => {
          const selected = s.id === data.script;
          return (
            <Press key={s.id} role="radio" aria-checked={selected} aria-label={s.name} onPress={() => update({ script: s.id })}
              style={{ flexGrow: 1, flexBasis: '47%', minHeight: 64, padding: 12, borderRadius: radius.card, backgroundColor: selected ? colors.actionTint : colors.card, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.actionText : colors.gold, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexShrink: 1 }}>
                <T kind="strong">{s.name}</T>
                <T kind="small" lang={s.lang}>{s.native}</T>
              </View>
              {selected && <Icon name="tick" size={18} color={colors.actionText} />}
            </Press>
          );
        })}
      </View>
      {data.script !== 'roman' && (
        <Card style={{ paddingVertical: 4 }}>
          <Row first title="Show Roman below" detail="Helps with pronunciation" trailing={<Toggle label="Show Roman below" on={data.showRoman} onChange={(showRoman) => update({ showRoman })} />} />
        </Card>
      )}
    </View>
  );
}

export function LanguageList() {
  return (
    <Card style={{ paddingVertical: 4 }}>
      {EXPLANATION_LANGUAGES.map((l, i) => (
        <Row key={l.id} first={i === 0} disabled={!l.ready} title={l.name} detail={l.native === l.name ? undefined : l.native} trailing={<Tag tone={l.ready ? 'learn' : 'action'} label={l.ready ? 'Selected' : 'Coming soon'} />} />
      ))}
    </Card>
  );
}

function Stepper({ value, label, onChange }: { value: string; label: string; onChange: (step: 1 | -1) => void }) {
  return (
    <View style={{ alignItems: 'center' }}>
      <IconButton icon="up" label={`${label} up`} onPress={() => onChange(1)} />
      <T kind="display" style={{ minWidth: 60, textAlign: 'center' }}>{value}</T>
      <IconButton icon="down" label={`${label} down`} onPress={() => onChange(-1)} />
    </View>
  );
}

export function TimePicker({ hour, minute, onChange }: { hour: number; minute: number; onChange: (time: { hour: number; minute: number }) => void }) {
  const am = hour < 12;
  return (
    <View aria-label={`Time, ${clockLabel(hour, minute)}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Stepper label="Hour" value={String(hour % 12 || 12)} onChange={(s) => onChange({ hour: ((hour % 12) + s + 12) % 12 + (am ? 0 : 12), minute })} />
      <T kind="display">:</T>
      <Stepper label="Minute" value={String(minute).padStart(2, '0')} onChange={(s) => onChange({ hour, minute: (minute + s * 5 + 60) % 60 })} />
      <View style={{ gap: 8, marginLeft: 12 }}>
        <Chip label="AM" selected={am} onPress={() => onChange({ hour: hour % 12, minute })} />
        <Chip label="PM" selected={!am} onPress={() => onChange({ hour: (hour % 12) + 12, minute })} />
      </View>
    </View>
  );
}

export function DayPicker() {
  const { data, colors, update } = useApp();
  const { reminder } = data;
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
        <View key={d} style={{ flex: 1 }}>
          <Press role="checkbox" aria-checked={reminder.days[d]} aria-label={names[d]} hitSlop={3}
            onPress={() => update({ reminder: { ...reminder, days: reminder.days.map((on, i) => (i === d ? !on : on)) } })}
            style={{ height: 40, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: reminder.days[d] ? colors.action : colors.card, borderColor: reminder.days[d] ? colors.action : colors.gold }}>
            <T kind="strong" color={reminder.days[d] ? '#FFFFFF' : undefined}>{names[d][0]}</T>
          </Press>
        </View>
      ))}
    </View>
  );
}
