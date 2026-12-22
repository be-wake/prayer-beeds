import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius, shadow } from '../theme/tokens';
import { Icon } from './icon';
import { T } from './text';

const ToastContext = createContext<(message: string, kind?: 'done' | 'note') => void>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: PropsWithChildren) {
  const [message, setMessage] = useState<{ text: string; done: boolean } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const insets = useSafeAreaInsets();
  const show = useCallback((text: string, kind: 'done' | 'note' = 'done') => {
    clearTimeout(timer.current);
    setMessage({ text, done: kind === 'done' });
    timer.current = setTimeout(() => setMessage(null), 2500);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <ToastContext.Provider value={show}>
      {children}
      {message && (
        <View role="alert" style={[{ pointerEvents: 'none', position: 'absolute', left: 20, right: 20, bottom: insets.bottom + 24, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 16, borderRadius: radius.card, backgroundColor: '#1C1A17' }, shadow.raised]}>
          {message.done && <Icon name="tick" size={18} color="#5FD3C7" />}
          <T color="#F4EDE4" style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>{message.text}</T>
        </View>
      )}
    </ToastContext.Provider>
  );
}
