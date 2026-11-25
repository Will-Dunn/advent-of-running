import { currentChallenge, dateForDay, daysUntilStart, todayNumber } from '../dates';

const dec = { year: 2026, month: 11 };

describe('dates', () => {
  it('challenge is December of the current year', () => {
    expect(currentChallenge(new Date(2026, 10, 25))).toEqual(dec);
  });

  it('numbers days relative to Dec 1', () => {
    expect(todayNumber(dec, new Date(2026, 11, 1, 0, 5))).toBe(1);
    expect(todayNumber(dec, new Date(2026, 11, 24, 23, 59))).toBe(24);
    expect(todayNumber(dec, new Date(2026, 10, 30, 12))).toBe(0);
    expect(todayNumber(dec, new Date(2026, 11, 25, 8))).toBe(25);
  });

  it('counts down to the start', () => {
    expect(daysUntilStart(dec, new Date(2026, 10, 25))).toBe(6);
    expect(daysUntilStart(dec, new Date(2026, 11, 3))).toBe(0);
  });

  it('handles a month with a DST change (Nov)', () => {
    const nov = { year: 2026, month: 10 };
    expect(todayNumber(nov, new Date(2026, 10, 2, 9))).toBe(2);
    expect(dateForDay(nov, 3).getDate()).toBe(3);
  });
});
