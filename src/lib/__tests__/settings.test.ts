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
    expect(parseSettings('{"unit":"mi","order":"random","seed":42,"max":3,"min":1.5}')).toEqual({
      unit: 'mi',
      order: 'random',
      seed: 42,
      max: 3,
      min: 1.5,
      includeWalks: false,
    });
  });

  it('reads the walks setting', () => {
    expect(parseSettings('{"unit":"km","order":"progressive","seed":1,"includeWalks":true}')?.includeWalks).toBe(true);
  });

  it('defaults max to 24 for settings saved before max existed', () => {
    expect(parseSettings('{"unit":"km","order":"progressive","seed":1}')).toMatchObject({ max: 24, min: 1, includeWalks: false });
  });

  it('rejects a minimum that is not below the maximum', () => {
    expect(parseSettings('{"unit":"km","order":"progressive","seed":1,"max":5,"min":5}')).toBeNull();
  });

  it('treats missing or bad data as "not set up"', () => {
    expect(parseSettings(null)).toBeNull();
    expect(parseSettings('nope')).toBeNull();
    expect(parseSettings('{"unit":"furlongs","order":"progressive","seed":1}')).toBeNull();
  });
});
