import * as Notifications from 'expo-notifications';
import type { Reminder } from './reminders';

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
  const ok = (s?: Notifications.IosAuthorizationStatus) =>
    s === Notifications.IosAuthorizationStatus.AUTHORIZED ||
    s === Notifications.IosAuthorizationStatus.PROVISIONAL;

  const current = await Notifications.getPermissionsAsync();
  if (ok(current.ios?.status)) return true;
  const result = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });
  return ok(result.ios?.status);
}

export async function scheduleReminders(reminders: Reminder[]): Promise<number> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const r of reminders) {
    await Notifications.scheduleNotificationAsync({
      content: { title: r.title, body: r.body },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date },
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
    },
  });
}
