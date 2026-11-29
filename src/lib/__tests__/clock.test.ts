import { NO_OVERRIDE, resolveClock } from '../clock';

const nov25 = new Date(2026, 10, 25, 12);

describe('resolveClock', () => {
  it('uses real December by default', () => {
    expect(resolveClock(NO_OVERRIDE, nov25)).toEqual({
      challenge: { year: 2026, month: 11 },
      today: -5,
      evening: false,
    });
  });

  it('can treat November as the challenge month', () => {
    expect(resolveClock({ month: 10, today: null, evening: null }, nov25)).toEqual({
      challenge: { year: 2026, month: 10 },
      today: 25,
      evening: false,
    });
  });

  it('can pin today to a specific day', () => {
    expect(resolveClock({ month: 10, today: 12, evening: null }, nov25).today).toBe(12);
  });

  it('is evening from 8pm', () => {
    expect(resolveClock(NO_OVERRIDE, new Date(2026, 10, 25, 19, 59)).evening).toBe(false);
    expect(resolveClock(NO_OVERRIDE, new Date(2026, 10, 25, 20, 0)).evening).toBe(true);
    expect(resolveClock({ ...NO_OVERRIDE, evening: true }, nov25).evening).toBe(true);
  });
});
