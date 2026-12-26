import type { PropsWithChildren } from 'react';
import { Modal, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/theme';
import { MAX_WIDTH, radius, space } from '../../theme/tokens';
import { T } from '../text';
import { IconButton } from './icon-button';

/** Bottom sheet, 16 px top corners. */
export function Sheet({ open, onClose, title, hindi, children }: PropsWithChildren<{ open: boolean; onClose: () => void; title: string; hindi?: string }>) {
  const { colors, reducedMotion } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
        <Pressable aria-label="Close" onPress={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: colors.scrim }} />
        <View style={{ width: '100%', maxWidth: MAX_WIDTH, maxHeight: '85%', backgroundColor: colors.card, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingTop: 14, paddingBottom: insets.bottom + 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.side, paddingBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T kind="section">{title}</T>
              {hindi && <T kind="hindi">{hindi}</T>}
            </View>
            <IconButton icon="close" label="Close" kind="close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: space.side, gap: 14 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}
