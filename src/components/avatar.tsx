import { View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useApp } from '../state/app-state';
import { art } from '../theme/tokens';
import { Flower, Lotus } from './flowers';

export const AVATARS = [
  { id: 'lotus', name: 'Sacred lotus' },
  { id: 'feather', name: 'Peacock feather' },
  { id: 'mandala', name: 'Mandala' },
  { id: 'diya', name: 'Diya' },
  { id: 'bow', name: 'Ram’s bow' },
  { id: 'marigold', name: 'Marigold' },
] as const;
export type AvatarId = (typeof AVATARS)[number]['id'];

function Motif({ id, size }: { id: AvatarId; size: number }) {
  if (id === 'lotus') return <Lotus size={size} />;
  if (id === 'marigold') return <Flower size={size} fill={art.marigold} open />;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {id === 'feather' && (
        <>
          <Path d="M12 2C17 5 18 11 12 16C6 11 7 5 12 2Z" fill={art.tulsi} />
          <Path d="M12 4.5C15 6.5 15.4 10 12 13C8.6 10 9 6.5 12 4.5Z" fill={art.marigold} />
          <Circle cx={12} cy={9} r={2} fill="#0B4F4C" />
          <Path d="M12 13V22" stroke={art.tulsi} strokeWidth={1.4} strokeLinecap="round" />
        </>
      )}
      {id === 'mandala' && (
        <>
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <G key={a} rotation={a} origin="12, 12"><Path d="M12 2C14 5 14 8 12 10C10 8 10 5 12 2Z" fill={a % 90 ? art.marigold : art.flowerCentre} /></G>
          ))}
          <Circle cx={12} cy={12} r={2.6} fill={art.lotus} />
        </>
      )}
      {id === 'diya' && (
        <>
          <Path d="M12 3C14.6 6.4 15 9.4 12 12C9 9.4 9.4 6.4 12 3Z" fill={art.marigold} />
          <Path d="M3 13H21C20 18 16.5 20.5 12 20.5C7.5 20.5 4 18 3 13Z" fill={art.flowerCentre} />
          <Path d="M5 15.5H19" stroke={art.gold} strokeWidth={1.2} />
        </>
      )}
      {id === 'bow' && (
        <>
          <Path d="M7 2.5C17 5 17 19 7 21.5" fill="none" stroke={art.flowerCentre} strokeWidth={2} strokeLinecap="round" />
          <Path d="M7 2.5V21.5" stroke={art.gold} strokeWidth={1.1} />
          <Path d="M4 12H20M17 9.4L20.5 12L17 14.6" fill="none" stroke={art.tulsi} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </Svg>
  );
}

export function Avatar({ id, size = 64 }: { id: AvatarId; size?: number }) {
  const { colors } = useApp();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: colors.card, borderWidth: 1.5, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
      <Motif id={id} size={size * 0.6} />
    </View>
  );
}
