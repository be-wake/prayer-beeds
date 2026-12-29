import type { ReactNode } from 'react';
import { View } from 'react-native';
import { space } from '../../theme/tokens';
import { T } from '../text';

export function SectionHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sectionTop, marginBottom: space.sectionBottom }}>
      <T kind="section" style={{ flexShrink: 1 }}>{title}</T>
      {action}
    </View>
  );
}
