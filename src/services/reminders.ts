import notifee, {
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import { translate, type Language } from '../app/strings';
import type { Snapshot } from '../domain/models';
import { planItemReminders } from '../domain/reminderPlan';
const reminderId = 'orbia-daily';
export async function requestReminderPermission() {
  return (
    (await notifee.requestPermission()).authorizationStatus >=
    AuthorizationStatus.AUTHORIZED
  );
}
let itemSync: Promise<unknown> = Promise.resolve();
export function syncItemReminders(
  data: Snapshot,
  language: Language,
): Promise<{ total: number; scheduled: number }> {
  const job = itemSync
    .catch(() => undefined)
    .then(async () => {
      const plan = planItemReminders(data);
      const desired = plan.slice(0, 49);
      const ids = new Set(desired.map(item => item.id));
      const existing = await notifee.getTriggerNotifications();
      for (const entry of existing) {
        const id = entry.notification.id;
        if (
          id &&
          (id.startsWith('orbia-task-') || id.startsWith('orbia-habit-')) &&
          !ids.has(id)
        ) {
          await notifee.cancelNotification(id);
        }
      }
      if (!desired.length) {
        return { total: plan.length, scheduled: 0 };
      }
      const settings = await notifee.getNotificationSettings();
      if (settings.authorizationStatus < AuthorizationStatus.AUTHORIZED) {
        return { total: plan.length, scheduled: 0 };
      }
      const channelId = await notifee.createChannel({
        id: 'item-reminders',
        name: translate(language, 'itemReminders'),
      });
      for (const item of desired) {
        const signature = JSON.stringify([
          item.timestamp,
          item.repeat,
          item.title,
          new Date().getTimezoneOffset(),
        ]);
        if (
          existing.some(
            entry =>
              entry.notification.id === item.id &&
              entry.notification.data?.orbiaSchedule === signature,
          )
        ) {
          continue;
        }
        await notifee.createTriggerNotification(
          {
            id: item.id,
            title: 'ORBIA',
            body: item.title,
            data: { orbiaSchedule: signature },
            android: {
              channelId,
              smallIcon: 'ic_notification',
              pressAction: { id: 'default' },
            },
          },
          {
            type: TriggerType.TIMESTAMP,
            timestamp: item.timestamp,
            ...(item.repeat ? { repeatFrequency: RepeatFrequency.WEEKLY } : {}),
          },
        );
      }
      return { total: plan.length, scheduled: desired.length };
    });
  itemSync = job;
  return job;
}
export async function enableReminders(
  language: Language,
  time: string,
): Promise<boolean> {
  const permission = await notifee.requestPermission();
  if (permission.authorizationStatus < AuthorizationStatus.AUTHORIZED) {
    return false;
  }
  await reconcileReminders(true, language, time);
  return true;
}
export async function reconcileReminders(
  enabled: boolean,
  language: Language,
  time: string,
) {
  await notifee.cancelNotification(reminderId);
  if (!enabled) {
    return;
  }
  const permission = await notifee.getNotificationSettings();
  if (permission.authorizationStatus < AuthorizationStatus.AUTHORIZED) {
    return;
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    throw new Error('invalidTime');
  }
  const channelId = await notifee.createChannel({
    id: 'daily-rhythm',
    name: translate(language, 'dailyReminder'),
  });
  const [hours, minutes] = time.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  if (date.getTime() <= Date.now()) {
    date.setDate(date.getDate() + 1);
  }
  // WorkManager-backed inexact scheduling: no exact alarm permission requested.
  await notifee.createTriggerNotification(
    {
      id: reminderId,
      title: 'ORBIA',
      body: translate(language, 'tagline'),
      android: {
        channelId,
        smallIcon: 'ic_notification',
        pressAction: { id: 'default' },
      },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: date.getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
}
