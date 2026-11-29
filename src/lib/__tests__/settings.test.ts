jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
import { isLocked, parseSettings } from '../settings';

describe('settings', () => {
  it('is editable before Dec 1 and locked from day 1', () => {
    expect(isLocked(-5)).toBe(false);
    expect(isLocked(0)).toBe(false);
    expect(isLocked(1)).toBe(true);
    expect(isLocked(30)).toBe(true);
  });

  it('parses valid saved settings', () => {
    expect(parseSettings('{"unit":"mi","order":"progressive","seed":42}')).toEqual({
      unit: 'mi',
      order: 'progressive',
      seed: 42,
    });
  });

  it('treats missing or bad data as "not set up"', () => {
    expect(parseSettings(null)).toBeNull();
    expect(parseSettings('nope')).toBeNull();
    expect(parseSettings('{"unit":"furlongs","order":"progressive","seed":1}')).toBeNull();
  });
});
