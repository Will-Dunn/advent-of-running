import { formatDistance, formatTime } from '../format';

describe('format', () => {
  it('shows up to two decimals', () => {
    expect(formatDistance(5)).toBe('5');
    expect(formatDistance(1.25)).toBe('1.25');
    expect(formatDistance(3.14159)).toBe('3.14');
  });

  it('shows 12-hour times', () => {
    expect(formatTime(new Date(2026, 11, 1, 7, 5))).toBe('7:05 AM');
    expect(formatTime(new Date(2026, 11, 1, 0, 30))).toBe('12:30 AM');
    expect(formatTime(new Date(2026, 11, 1, 18, 0))).toBe('6:00 PM');
  });
});
