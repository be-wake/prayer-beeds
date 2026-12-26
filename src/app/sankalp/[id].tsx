import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Locked } from '../../components/locked';
import { SankalpPath } from '../../components/sankalp/path';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { useToast } from '../../components/toast';
import { Button, Card, Chip, SectionHeader, Sheet } from '../../components/ui';
import { sankalpKind } from '../../content/sankalps';
import { dayKey } from '../../lib/dates';
import { plural } from '../../lib/labels';
import { continued, graceDays, isOffered, PER_DAY, standingLabel, startChoices, takeSankalp } from '../../lib/sankalp';
import { useApp } from '../../state/app-state';
import { useSankalp } from '../../state/use-sankalp';
import { useTheme } from '../../theme/theme';

/** One vow: what it asks, how it is going, and the ways to take, rest, go on with or leave it. */
export default function SankalpDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, now, access, update } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const held = useSankalp();
  const [perDay, setPerDay] = useState(1);
  const [start, setStart] = useState(0);
  const [asking, setAsking] = useState<'leave' | 'switch' | null>(null);
  const kind = sankalpKind(id);
  const mine = held?.kind.id === id ? held : null;
  if (!kind || (!mine && !isOffered(kind, now))) return <Redirect href="/home" />;

  const header = <Header title="Sankalp" hindi="संकल्प" />;
  if (!access.full && !mine) return <Screen header={header}><Locked what="Take a sankalp" /></Screen>;

  const starts = startChoices(kind, now);
  const grace = graceDays(kind.days);
  const today = dayKey(now);
  const take = (each: number, from: string) => {
    // A paath already offered today counts when the vow begins today.
    const already = from === today && data.completedDays.includes(today) ? 1 : 0;
    update({ sankalp: takeSankalp(kind, each, from, already) });
    toast('Sankalp taken. जय हनुमान');
  };
  const takeThis = () => { setAsking(null); take(perDay, starts[start].day); router.dismissTo('/home'); };
  const leave = () => { setAsking(null); update({ sankalp: null }); router.dismissTo('/home'); };
  const at = mine?.now;

  const footer = !mine ? <Button label="Take this sankalp" onPress={() => (held && held.now.status !== 'complete' ? setAsking('switch') : takeThis())} />
    : at!.status === 'complete' ? <><Button label="See your certificate" onPress={() => router.push('/sankalp/certificate')} /><Button kind="text" label="Choose another sankalp" onPress={leave} /></>
    : at!.status === 'resting' ? (
      <>
        {at!.canContinue && <Button label="Continue my sankalp" onPress={() => update({ sankalp: continued(mine.sankalp, new Date()) })} />}
        {/* A festival vow cannot begin again: its day has passed. */}
        {!kind.startsOn && <Button kind={at!.canContinue ? 'secondary' : 'primary'} label="Begin again" onPress={() => take(mine.sankalp.perDay, starts[0].day)} />}
      </>
    ) : undefined;

  return (
    <Screen header={header} footer={footer}>
      <T kind="hindi" center style={{ marginTop: 20 }}>{kind.hindi}</T>
      <T kind="h1" center>{kind.name}</T>
      <T kind="lead" center color={colors.muted} style={{ marginTop: 6 }}>{kind.about}</T>
      <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: 18 }}>
        {[[kind.days, 'paath days'], [mine?.sankalp.perDay ?? perDay, 'a day'], [grace, grace === 1 ? 'grace day' : 'grace days']].map(([n, label]) => (
          <View key={label} style={{ alignItems: 'center' }}><T kind="h2" color={colors.actionText}>{n}</T><T kind="small">{label}</T></View>
        ))}
      </View>

      {mine && at ? (
        <>
          <SectionHeader title="Your path" hindi="साधना" />
          <Card style={{ gap: 12 }}>
            <T kind="strong">{standingLabel(at, mine.sankalp.perDay)}</T>
            {at.status === 'resting' && <T color={colors.muted}>{at.canContinue
              ? 'A day was missed with no grace days left. Nothing is lost: go on with that day added to the end, or begin again.'
              : 'A sankalp can be continued only once. Every paath still counts in your lifetime total.'}</T>}
            {at.canEarnBack && !at.today.done && <T color={colors.muted}>A grace day kept your sankalp safe. Read one extra paath today to win it back.</T>}
            {at.status === 'open' && <T kind="small">{`${plural(at.graceLeft, 'grace day')} left`}</T>}
            <SankalpPath at={at} />
          </Card>
        </>
      ) : (
        <>
          <SectionHeader title="Paaths each day" hindi="प्रतिदिन" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {PER_DAY.map((n) => <Chip key={n} label={String(n)} name={`${plural(n, 'paath')} a day`} selected={n === perDay} onPress={() => setPerDay(n)} />)}
          </View>
          <SectionHeader title="When to begin" hindi="आरंभ" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {starts.map((s, i) => <Chip key={s.day} label={s.label} selected={i === start} onPress={() => setStart(i)} />)}
          </View>
        </>
      )}

      <SectionHeader title="Gentle rules" hindi="नियम" />
      <View style={{ gap: 8 }}>
        {[
          'Any paath counts: with art, text only or following along.',
          `If you miss a day, one of your ${plural(grace, 'grace day')} is used by itself and shows as a tulsi leaf.`,
          'One extra paath on the next paath day wins that grace day back.',
          'With no grace left, the sankalp rests instead of breaking. You can continue once, with the missed day added to the end.',
          'Your lotuses and lifetime count are never taken away.',
        ].map((rule) => <T key={rule} color={colors.body}>{`•  ${rule}`}</T>)}
      </View>
      {mine && at!.status !== 'complete' && <Button kind="text" label="Leave this sankalp" style={{ marginTop: 16 }} onPress={() => setAsking('leave')} />}

      <Sheet open={asking !== null} onClose={() => setAsking(null)} title={asking === 'switch' ? 'Take this one instead?' : 'Leave this sankalp?'}>
        <T>{`Your ${held?.kind.name ?? 'sankalp'} ends here, and its path is not kept. Your streak and lifetime count stay as they are.`}</T>
        <Button label={asking === 'switch' ? 'Switch sankalp' : 'Leave sankalp'} onPress={asking === 'switch' ? takeThis : leave} />
        <Button kind="secondary" label="Keep my sankalp" onPress={() => setAsking(null)} />
      </Sheet>
    </Screen>
  );
}
