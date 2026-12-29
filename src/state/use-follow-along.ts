import { useEffect, useState } from 'react';
import { FOLLOW_SECONDS, lineAt, secondOf } from '../lib/follow';

/** Moves through the lines by itself while playing, at a steady chanting pace. `start` is the line to begin from. */
export function useFollowAlong(start = 0) {
  const [second, setSecond] = useState(() => secondOf(start));
  const [playing, setPlaying] = useState(false);
  const ended = second >= FOLLOW_SECONDS;

  useEffect(() => {
    if (!playing || ended) return;
    const timer = setInterval(() => setSecond((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [playing, ended]);

  return { second, index: lineAt(second), playing, ended, setPlaying, goTo: (line: number) => setSecond(secondOf(line)) };
}
