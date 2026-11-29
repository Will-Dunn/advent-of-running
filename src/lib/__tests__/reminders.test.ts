import { buildReminders } from '../reminders';

const dec = { year: 2026, month: 11 };
const targets = Array.from({ length: 24 }, (_, i) => i + 1);

describe('buildReminders', () => {
  it('schedules 24 reminders at 8pm the night before, starting Nov 30', () => {
    const r = buildReminders(dec, targets, 'km', new Date(2026, 10, 29, 10));
    expect(r).toHaveLength(24);
    expect(r[0].date).toEqual(new Date(2026, 10, 30, 20));
    expect(r[23].date).toEqual(new Date(2026, 11, 23, 20));
  });

  it('says tomorrow’s day and distance', () => {
    const r = buildReminders(dec, targets, 'mi', new Date(2026, 10, 29));
    expect(r[11].body).toBe('Tomorrow: Day 12 — 12 mi');
  });

  it('formats quarter-mile targets', () => {
    const r = buildReminders(dec, [1.25, ...targets.slice(1)], 'mi', new Date(2026, 10, 29));
    expect(r[0].body).toBe('Tomorrow: Day 1 — 1.25 mi');
  });

  it('skips reminders already in the past', () => {
    const r = buildReminders(dec, targets, 'km', new Date(2026, 11, 5, 21));
    expect(r[0].body).toBe('Tomorrow: Day 7 — 7 km');
    expect(r).toHaveLength(18);
  });

  it('includes tonight if it is before 8pm', () => {
    const r = buildReminders(dec, targets, 'km', new Date(2026, 11, 5, 19, 59));
    expect(r[0].body).toBe('Tomorrow: Day 6 — 6 km');
  });
});
