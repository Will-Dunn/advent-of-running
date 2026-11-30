import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Reminder } from './reminders';

export const ANDROID_CHANNEL = 'reminders';

export function configureNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureNotificationPermission(): Promise<boolean> {
  const ok = (p: Notifications.NotificationPermissionsStatus) =>
    p.granted ||
    p.ios?.status === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    p.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
      name: 'Daily reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (ok(current)) return true;
  const result = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return ok(result);
}

export async function scheduleReminders(reminders: Reminder[]): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: r.date,
        channelId: ANDROID_CHANNEL,
      },
    });
  }
  return reminders.length;
}

export async function scheduleTestNotification(body: string, seconds = 10): Promise<void> {
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Advent of Running (test)', body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + seconds * 1000),
      channelId: ANDROID_CHANNEL,
    },
  });
}
