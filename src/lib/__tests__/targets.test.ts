import { distances, normalizeMax, shuffle, stepFor, targetsFor } from '../targets';

const sorted = (a: number[]) => [...a].sort((x, y) => x - y);
const unique = (a: number[]) => [...new Set(a)].sort((x, y) => x - y);

describe('distances', () => {
  it('defaults to 1–24, one per day', () => {
    expect(targetsFor('progressive', 1)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
  });

  it('10k max gives whole numbers 1–10 with repeats, getting longer', () => {
    const d = distances(10);
    expect(d).toHaveLength(24);
    expect(unique(d)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(d).toEqual(sorted(d));
  });

  it('5k max gives 1–5', () => {
    expect(unique(distances(5))).toEqual([1, 2, 3, 4, 5]);
  });

  it('3 mile max uses 0.25 steps from 1 to 3', () => {
    expect(unique(distances(3))).toEqual([1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3]);
  });

  it('uses 0.25 steps below 5 and whole steps from 5', () => {
    expect(stepFor(4.75)).toBe(0.25);
    expect(stepFor(5)).toBe(1);
  });
});

describe('normalizeMax', () => {
  it('rounds down to the step and rejects values below 1', () => {
    expect(normalizeMax(10.7)).toBe(10);
    expect(normalizeMax(3.1)).toBe(3);
    expect(normalizeMax(0.5)).toBeNull();
    expect(normalizeMax(100)).toBe(100);
    expect(normalizeMax(160.9)).toBe(160);
    expect(normalizeMax(NaN)).toBeNull();
  });
});

describe('random order', () => {
  it('is the same for the same seed', () => {
    expect(targetsFor('random', 42, 10)).toEqual(targetsFor('random', 42, 10));
  });

  it('uses exactly the same distances as progressive', () => {
    expect(sorted(targetsFor('random', 7, 10))).toEqual(distances(10));
    expect(sorted(targetsFor('random', 7))).toEqual(distances(24));
  });

  it('differs between seeds', () => {
    expect(shuffle(distances(24), 1)).not.toEqual(shuffle(distances(24), 2));
  });
});
