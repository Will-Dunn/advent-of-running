jest.mock('@kingstinct/react-native-healthkit', () => ({}));
jest.mock('../../hooks/useRunTotals', () => ({
  useRunTotals: () => ({
    runs: [],
    totals: { '2026-12-01': 1.2, '2026-12-02': 2.5 },
    noRunsEver: false,
    loading: false,
    error: null,
    refresh: jest.fn(),
  }),
}));
jest.mock('../../hooks/useRevealed', () => ({
  useRevealed: () => ({ revealed: new Set<string>(), reveal: jest.fn() }),
}));
jest.mock('../../dev/ClockContext', () => ({
  useClock: () => ({
    challenge: { year: 2026, month: 11 },
    today: 3,
    evening: true,
    override: { month: null, today: null, evening: null },
    setOverride: jest.fn(),
  }),
}));
jest.mock('../../dev/DevPanel', () => ({ DevPanel: () => null }));

import { render, screen } from '@testing-library/react-native';
import { CalendarScreen } from '../CalendarScreen';

const settings = { unit: 'km' as const, order: 'progressive' as const, seed: 1, max: 24, min: 1, includeWalks: false };

describe('CalendarScreen', () => {
  it('shows progress, both closed doors and the locked days', async () => {
    await render(<CalendarScreen settings={settings} onOpenSettings={jest.fn()} />);
    expect(screen.getByText('Day 3 of 24 · 2 days done')).toBeTruthy();
    expect(screen.getByLabelText('Open day 3')).toBeTruthy();
    expect(screen.getByLabelText('Open day 4')).toBeTruthy();
    expect(screen.getByText('24')).toBeTruthy();
    expect(screen.getByText('3.7 km run so far')).toBeTruthy();
    expect(screen.getByLabelText('Christmas tree with 2 of 24 baubles lit')).toBeTruthy();
  });
});
