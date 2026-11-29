import { useEffect } from 'react';
import { currentChallenge } from '../lib/dates';
import { ensureNotificationPermission, scheduleReminders } from '../lib/notifications';
import { buildReminders } from '../lib/reminders';
import type { Settings } from '../lib/settings';
import { targetsFor } from '../lib/targets';

export function useReminders(settings: Settings | null) {
  useEffect(() => {
    if (!settings) return;
    (async () => {
      if (!(await ensureNotificationPermission())) return;
      const challenge = currentChallenge();
      const targets = targetsFor(settings.order, settings.seed, settings.max);
      await scheduleReminders(buildReminders(challenge, targets, settings.unit, new Date()));
    })().catch(() => {});
  }, [settings?.unit, settings?.order, settings?.seed, settings?.max]);
}
