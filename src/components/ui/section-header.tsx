import type { ReactNode } from 'react';
import { View } from 'react-native';
import { space } from '../../theme/tokens';
import { T } from '../text';

export function SectionHeader({ title, hindi, action }: { title: string; hindi: string; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sectionTop, marginBottom: space.sectionBottom }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexShrink: 1, flexWrap: 'wrap' }}>
        <T kind="section">{title}</T>
        <T kind="hindi">{hindi}</T>
      </View>
      {action}
    </View>
  );
}
