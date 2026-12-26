import Svg, { Path } from 'react-native-svg';

/** 24 px grid, 1.8 stroke, round caps. Paths follow the design system's icon set. */
const paths = {
  back: 'M15 5l-7 7 7 7',
  forward: 'M5 12h14M13 6l6 6-6 6',
  chevron: 'M9 5l7 7-7 7',
  close: 'M6 6l12 12M18 6L6 18',
  search: 'M4.5 11a6.5 6.5 0 1013 0 6.5 6.5 0 10-13 0M16 16l4 4',
  book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 5v16M8 7h7M8 11h7',
  sound: 'M11 5L6 9H3v6h3l5 4V5zM16 9a4 4 0 010 6M19 6a8 8 0 010 12',
  mute: 'M11 5L6 9H3v6h3l5 4V5zM16 9.5l5 5M21 9.5l-5 5',
  heart: 'M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z',
  clock: 'M4 12a8 8 0 1016 0 8 8 0 10-16 0M12 8v4l3 2',
  menu: 'M4 7h16M4 12h16M4 17h10',
  bell: 'M6 8a6 6 0 1112 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',
  tick: 'M5 12l5 5 9-10',
  mic: 'M9 6a3 3 0 016 0v5a3 3 0 01-6 0zM5 11a7 7 0 0014 0M12 18v3',
  person: 'M8 8a4 4 0 108 0 4 4 0 10-8 0M4 21c1-4 5-6 8-6s7 2 8 6',
  people: 'M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5M16 4.5a3.5 3.5 0 010 6.5M18 14.8c1.9.7 3.2 2.5 3.5 5.2',
  quiz: 'M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9a2.5 2.5 0 015 .5c0 1.5-2.5 2-2.5 3.5M12 17h.01',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 106 0 3 3 0 10-6 0M5 17a3 3 0 106 0 3 3 0 10-6 0',
  text: 'M5 6h14M5 10h14M5 14h14M5 18h8',
  share: 'M12 15V3M7 8l5-5 5 5M5 13v7h14v-7',
  star: 'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z',
  message: 'M4 5h16v11H9l-5 4z',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
} as const;
export type IconName = keyof typeof paths | 'play' | 'pause';

export function Icon({ name, size = 24, color }: { name: IconName; size?: number; color: string }) {
  const filled = name === 'play' ? 'M8 5v14l11-7z' : name === 'pause' ? 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z' : null;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {filled ? <Path d={filled} fill={color} /> : (
        <Path d={paths[name as keyof typeof paths]} fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </Svg>
  );
}

