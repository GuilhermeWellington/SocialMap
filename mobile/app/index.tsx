import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { storage } from '../services/storage';
import { useAuthStore } from '../store/authStore';
import { colors } from '../constants/theme';

const ONBOARDING_KEY = 'socialmap_onboarding_seen';

export default function Index() {
  useEffect(() => {
    let cancelled = false;
    (async () => {
      await new Promise(r => setTimeout(r, 50));
      const seen = await storage.getItem(ONBOARDING_KEY);
      if (cancelled) return;

      if (!seen) {
        router.replace('/onboarding');
        return;
      }

      const { isAuthenticated } = useAuthStore.getState();
      router.replace(isAuthenticated ? '/(tabs)' : '/(auth)/splash');
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}
