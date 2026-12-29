import { useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Modal, Pressable, ScrollView, Share, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { config } from '../config';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { MAX_WIDTH } from '../theme/tokens';
import { Avatar } from './avatar';
import { T } from './text';
import { useToast } from './toast';
import { IconButton, Press, Row } from './ui';

export function MenuDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data } = useApp();
  const { colors, reducedMotion } = useTheme();
  const router = useRouter();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const window = useWindowDimensions();
  const width = Math.min(310, window.width * 0.82);
  const slide = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) setMounted(true);
    Animated.timing(slide, { toValue: open ? 1 : 0, duration: reducedMotion ? 0 : 260, useNativeDriver: true }).start(({ finished }) => finished && !open && setMounted(false));
  }, [open, reducedMotion, slide]);

  const go = (href: Href) => { onClose(); router.push(href); };
  const share = async () => {
    const message = `Read the Hanuman Chalisa with me, verse by verse.${config.storeUrl ? ` ${config.storeUrl}` : ''}`;
    try { await Share.share({ message }); } catch { toast('Sharing is not available here', 'note'); }
  };
  const { storeUrl } = config;

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      {/* On wide windows the app is a centred column; keep the menu inside it. */}
      <View style={{ flex: 1, width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center', overflow: 'hidden' }}>
        <Animated.View style={{ position: 'absolute', inset: 0, opacity: slide, backgroundColor: colors.scrim }}>
          <Pressable aria-label="Close menu" onPress={onClose} style={{ flex: 1 }} />
        </Animated.View>
        <Animated.View style={{ width, flex: 1, backgroundColor: colors.card, paddingTop: insets.top + 12, transform: [{ translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }) }] }}>
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 16 }}>
              <Press aria-label="Your profile" onPress={() => go('/profile')} style={{ gap: 8 }}>
                <Avatar id={data.avatar} />
                <T kind="title">{data.name || 'Your profile'}</T>
              </Press>
              <IconButton icon="close" kind="close" label="Close menu" onPress={onClose} />
            </View>
            <Row icon="person" title="Profile" onPress={() => go('/profile')} />
            <Row icon="share" title="Share the app" onPress={share} />
            {storeUrl && <Row icon="star" title="Rate us" onPress={() => Linking.openURL(storeUrl)} />}
            {config.supportEmail && <Row icon="message" title="Send feedback" onPress={() => go('/feedback')} />}
            <Row icon="settings" title="Settings" onPress={() => go('/settings')} />
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}
