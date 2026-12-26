import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { SCALES } from '../content/tanpura';
import { useApp } from './app-state';
import { useStayAwake } from './use-stay-awake';

/** The background drone for a screen. It stops when the screen loses focus. */
export function useTanpura() {
  const { data, update } = useApp();
  const [on, setOn] = useState(false);
  const player = useAudioPlayer(SCALES.find((s) => s.id === data.scale)!.source);

  useStayAwake(on);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
  }, []);
  useEffect(() => {
    player.loop = true;
    player.volume = 0.7;
    if (on) player.play();
    else player.pause();
  }, [player, on]);
  useFocusEffect(useCallback(() => () => setOn(false), []));

  return {
    on,
    toggle: () => setOn((v) => !v),
    scale: data.scale,
    setScale: (scale: typeof data.scale) => update({ scale }),
  };
}
export type Tanpura = ReturnType<typeof useTanpura>;
