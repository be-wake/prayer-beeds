import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { config } from '../config';
import { useApp } from './app-state';
import { useResetTo } from './use-reset-to';

/** The end of setup: the trial offer when payments are on, otherwise straight home. */
export function useFinishSetup() {
  const { update } = useApp();
  const router = useRouter();
  const resetTo = useResetTo();
  return useCallback(() => {
    if (config.payments) return router.push('/trial?from=setup');
    update({ onboarded: true });
    resetTo('/home');
  }, [router, resetTo, update]);
}
