import { View } from 'react-native';
import { verseById } from '../content/chalisa';
import { READY_LANGUAGES, SCRIPTS, type ScriptId } from '../content/scripts';
import { TEXT_SIZES, type TextSize } from '../content/text-sizes';
import { clockLabel, setHalf, stepHour, stepMinute, type Time } from '../lib/dates';
import { rhythmLabel, type Reminder } from '../lib/reminders';
import { showsRoman } from '../state/app-data';
import { useTheme } from '../theme/theme';
import { radius } from '../theme/tokens';
import { Icon } from './icon';
import { T, VerseText } from './text';
import { Card, Chip, Choice, IconButton, ListCard, Press, Row, Tag, Toggle } from './ui';

const SAMPLE = verseById('c1')!;

export function ScriptPicker({ script, showRoman, onChange }: {
  script: ScriptId; showRoman: boolean; onChange: (change: { script: ScriptId } | { showRoman: boolean }) => void;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 12 }}>
      <Card>
        <T kind="label" color={colors.tealText} style={{ marginBottom: 6 }}>Preview</T>
        {SAMPLE.lines.map((line) => (
          <View key={line}>
            <VerseText script={script} color={colors.actionText}>{line}</VerseText>
            {showsRoman({ script, showRoman }) && <VerseText script="roman" color={colors.muted}>{line}</VerseText>}
          </View>
        ))}
        <T color={colors.muted} style={{ marginTop: 8 }}>{SAMPLE.meaning}</T>
      </Card>
      <View role="radiogroup" aria-label="Reading script" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {SCRIPTS.map((s) => {
          const selected = s.id === script;
          return (
            <Choice key={s.id} label={s.name} selected={selected} onPress={() => onChange({ script: s.id })}
              style={{ flexGrow: 1, flexBasis: '47%', minHeight: 64, padding: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View style={{ flexShrink: 1 }}>
                <T kind="strong">{s.name}</T>
                <T kind="small" lang={s.lang}>{s.native}</T>
              </View>
              {selected && <Icon name="tick" size={18} color={colors.actionText} />}
            </Choice>
          );
        })}
      </View>
      {script !== 'roman' && (
        <ListCard>
          <Row first title="Show Roman below" detail="Helps with pronunciation" trailing={<Toggle label="Show Roman below" on={showRoman} onChange={(on) => onChange({ showRoman: on })} />} />
        </ListCard>
      )}
    </View>
  );
}

/** Three sizes, each shown with a letter of that size. */
export function TextSizePicker({ value, onChange }: { value: TextSize; onChange: (size: TextSize) => void }) {
  const { colors } = useTheme();
  return (
    <View role="radiogroup" aria-label="Text size" style={{ flexDirection: 'row', gap: 10 }}>
      {TEXT_SIZES.map(({ id, label, scale }) => (
        <Choice key={id} label={label} selected={id === value} onPress={() => onChange(id)}
          style={{ flex: 1, minHeight: 84, paddingVertical: 10, alignItems: 'center', justifyContent: 'flex-end', gap: 4 }}>
          <T kind="hindi" color={colors.actionText} style={{ fontSize: 24 * scale, lineHeight: 34 * scale }}>अ</T>
          <T kind="strong" center>{label}</T>
        </Choice>
      ))}
    </View>
  );
}

export function LanguageList() {
  return (
    <ListCard>
      {READY_LANGUAGES.map((l, i) => (
        <Row key={l.id} first={i === 0} title={l.name} detail={l.native === l.name ? undefined : l.native} trailing={l.id === 'en' ? <Tag label="Selected" /> : undefined} />
      ))}
    </ListCard>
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

/** `name` tells two pickers on one screen apart, for example "Second". */
export function TimePicker({ hour, minute, name, onChange }: Time & { name?: string; onChange: (time: Time) => void }) {
  const say = (label: string) => (name ? `${name} ${label.toLowerCase()}` : label);
  const time = { hour, minute };
  const am = hour < 12;
  return (
    <View aria-label={`${say('Time')}, ${clockLabel(hour, minute)}`} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <Stepper label={say('Hour')} value={String(hour % 12 || 12)} onChange={(step) => onChange(stepHour(time, step))} />
      <T kind="display">:</T>
      <Stepper label={say('Minute')} value={String(minute).padStart(2, '0')} onChange={(step) => onChange(stepMinute(time, step))} />
      <View style={{ gap: 8, marginLeft: 12 }}>
        <Chip label="AM" name={name && `${name} AM`} selected={am} onPress={() => onChange(setHalf(time, 'AM'))} />
        <Chip label="PM" name={name && `${name} PM`} selected={!am} onPress={() => onChange(setHalf(time, 'PM'))} />
      </View>
    </View>
  );
}

export function DayPicker({ days, onChange }: { days: boolean[]; onChange: (days: boolean[]) => void }) {
  const { colors } = useTheme();
  const names = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {[1, 2, 3, 4, 5, 6, 0].map((d) => (
        <View key={d} style={{ flex: 1 }}>
          <Press role="checkbox" aria-checked={days[d]} aria-label={names[d]} hitSlop={3}
            onPress={() => onChange(days.map((on, i) => (i === d ? !on : on)))}
            style={{ minHeight: 40, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, backgroundColor: days[d] ? colors.action : colors.card, borderColor: days[d] ? colors.action : colors.gold }}>
            <T kind="strong" color={days[d] ? '#FFFFFF' : undefined}>{names[d][0]}</T>
          </Press>
        </View>
      ))}
    </View>
  );
}

/** How often, at what time and on which days, with the result in one sentence. */
export function RhythmPicker({ reminder, onChange }: { reminder: Reminder; onChange: (change: Partial<Reminder>) => void }) {
  const { colors } = useTheme();
  const { hour, minute, second } = reminder;
  return (
    <Card style={{ gap: 14 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip label="Once a day" selected={!second} onPress={() => onChange({ second: null })} />
        <Chip label="Twice a day" selected={!!second} onPress={() => second || onChange({ second: { hour: (hour + 12) % 24, minute } })} />
      </View>
      <TimePicker hour={hour} minute={minute} name={second ? 'First' : undefined} onChange={onChange} />
      {second && <TimePicker {...second} name="Second" onChange={(time) => onChange({ second: time })} />}
      <DayPicker days={reminder.days} onChange={(days) => onChange({ days })} />
      <T kind="small" center color={colors.muted}>{rhythmLabel(reminder)} Tuesdays and Saturdays are traditionally devoted to Hanuman.</T>
    </Card>
  );
}
