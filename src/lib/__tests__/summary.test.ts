import { summarize } from '../summary';

describe('summarize', () => {
  it('counts completed days and totals all distance run', () => {
    expect(summarize([1, 2, 3], [1.5, 1.9, 3])).toEqual({ completed: 2, days: 3, distance: 6.4 });
  });

  it('treats missing days as zero', () => {
    expect(summarize([1, 2], [])).toEqual({ completed: 0, days: 2, distance: 0 });
  });

  it('uses the same rounding as the doors', () => {
    expect(summarize([5], [4.996]).completed).toBe(1);
  });
});
