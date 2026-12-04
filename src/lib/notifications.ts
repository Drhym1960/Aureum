import { Platform } from 'react-native';

import { isDemoMode } from '@/lib/config';
import { api } from '@/services/backend';

export async function registerPushToken(uid: string) {
  if (isDemoMode || Platform.OS === 'web') return;
  try {
    const Notifications = await import('expo-notifications');
    const Device = await import('expo-device');
    if (!Device.isDevice) return;
    const current = await Notifications.getPermissionsAsync();
    let status = current.status;
    if (status !== 'granted') {
      const asked = await Notifications.requestPermissionsAsync();
      status = asked.status;
    }
    if (status !== 'granted') return;
    const token = await Notifications.getExpoPushTokenAsync();
    await api.updateProfile(uid, { pushToken: token.data, notificationsEnabled: true });
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Orders',
        importance: Notifications.AndroidImportance.MAX,
      });
    }
  } catch {
    // Push is optional on Expo Go / simulators.
  }
}
