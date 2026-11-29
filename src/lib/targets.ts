import { CHALLENGE_DAYS } from './dates';

export type Order = 'progressive' | 'random';

export const DEFAULT_MAX = 24;
export const MIN_MAX = 1;

export const stepFor = (max: number) => (max >= 5 ? 1 : 0.25);

export function normalizeMax(input: number): number | null {
  if (!Number.isFinite(input) || input < MIN_MAX) return null;
  const step = stepFor(input);
  return Math.max(MIN_MAX, Math.floor(input / step) * step);
}

export function distances(max: number): number[] {
  const step = stepFor(max);
  return Array.from({ length: CHALLENGE_DAYS }, (_, i) => {
    const raw = 1 + ((max - 1) * i) / (CHALLENGE_DAYS - 1);
    return Math.min(max, Math.round(raw / step) * step);
  });
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], seed: number): T[] {
  const out = [...items];
  const rand = mulberry32(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function targetsFor(order: Order, seed: number, max: number = DEFAULT_MAX): number[] {
  const list = distances(max);
  return order === 'random' ? shuffle(list, seed) : list;
}
