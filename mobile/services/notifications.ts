import { Platform } from 'react-native';

/**
 * Notificações push desativadas temporariamente:
 * expo-notifications não é compatível com Expo Go (SDK 53).
 * Será reativado quando migrar para development build.
 */

export async function registerForPushNotifications() {
  if (Platform.OS === 'web') return;
}

export function setupNotificationListener() {
  if (Platform.OS === 'web') return () => {};
  return () => {};
}
