import { useRouter, type Href } from 'expo-router';
import { useCallback } from 'react';

/** Opens a screen with nothing behind it, so Back cannot return to the screens before it. */
export function useResetTo() {
  const router = useRouter();
  return useCallback((href: Href) => {
    if (router.canDismiss()) router.dismissAll();
    router.replace(href);
  }, [router]);
}
