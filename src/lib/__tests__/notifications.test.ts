jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  IosAuthorizationStatus: { NOT_DETERMINED: 0, DENIED: 1, AUTHORIZED: 2, PROVISIONAL: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));
import * as N from 'expo-notifications';
import { ensureNotificationPermission, scheduleReminders } from '../notifications';

const mocked = N as jest.Mocked<typeof N>;

beforeEach(() => jest.clearAllMocks());

describe('scheduleReminders', () => {
  it('clears old reminders before scheduling new ones', async () => {
    const order: string[] = [];
    mocked.cancelAllScheduledNotificationsAsync.mockImplementation(async () => {
      order.push('cancel');
    });
    mocked.scheduleNotificationAsync.mockImplementation(async () => {
      order.push('schedule');
      return 'id';
    });
    const date = new Date(2026, 10, 30, 20);
    await scheduleReminders([
      { date, title: 't', body: 'b1' },
      { date, title: 't', body: 'b2' },
    ]);
    expect(order).toEqual(['cancel', 'schedule', 'schedule']);
    expect(mocked.scheduleNotificationAsync).toHaveBeenCalledWith({
      content: { title: 't', body: 'b1' },
      trigger: { type: 'date', date, channelId: 'reminders' },
    });
  });
});

describe('ensureNotificationPermission', () => {
  it('does not prompt when already allowed', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ ios: { status: 2 } } as never);
    await expect(ensureNotificationPermission()).resolves.toBe(true);
    expect(mocked.requestPermissionsAsync).not.toHaveBeenCalled();
  });

  it('prompts and reports a denial', async () => {
    mocked.getPermissionsAsync.mockResolvedValue({ ios: { status: 0 } } as never);
    mocked.requestPermissionsAsync.mockResolvedValue({ ios: { status: 1 } } as never);
    await expect(ensureNotificationPermission()).resolves.toBe(false);
  });
});
