import { dayState, round2 } from '../dayState';

describe('dayState', () => {
  it('locks doors after tomorrow', () => {
    expect(dayState(10, 5, 0, 10)).toBe('locked');
  });

  it('keeps tomorrow locked until 8pm, then peeks', () => {
    expect(dayState(6, 5, 0, 6, false)).toBe('locked');
    expect(dayState(6, 5, 0, 6, true)).toBe('peek');
  });

  it('shows today in progress until target is hit', () => {
    expect(dayState(5, 5, 3.2, 5)).toBe('today');
  });

  it('completes today once target is hit', () => {
    expect(dayState(5, 5, 5, 5)).toBe('complete');
  });

  it('marks past days complete or missed', () => {
    expect(dayState(3, 5, 3.5, 3)).toBe('complete');
    expect(dayState(3, 5, 2.9, 3)).toBe('missed');
    expect(dayState(3, 5, 0, 3)).toBe('missed');
  });

  it('rounds to 0.01 before comparing', () => {
    expect(round2(4.996)).toBe(5);
    expect(dayState(5, 6, 4.996, 5)).toBe('complete');
    expect(dayState(5, 6, 4.99, 5)).toBe('missed');
  });

  it('before Dec 1: day 1 peeks from 8pm on Nov 30, everything else locked', () => {
    expect(dayState(1, 0, 0, 1)).toBe('locked');
    expect(dayState(1, 0, 0, 1, true)).toBe('peek');
    expect(dayState(2, 0, 0, 2)).toBe('locked');
    expect(dayState(1, -3, 0, 1)).toBe('locked');
  });

  it('after Dec 24: every day is complete or missed', () => {
    expect(dayState(24, 25, 24, 24)).toBe('complete');
    expect(dayState(24, 25, 10, 24)).toBe('missed');
  });
});
