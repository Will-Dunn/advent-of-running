import { CHALLENGE_DAYS } from './dates';

export type Order = 'progressive' | 'random';

export const DEFAULT_MAX = 24;
export const DEFAULT_MIN = 1;
export const MIN_MAX = 1;

export const stepFor = (max: number) => (max >= 5 ? 1 : 0.25);

export function normalizeMax(input: number): number | null {
  if (!Number.isFinite(input) || input < MIN_MAX) return null;
  const step = stepFor(input);
  return Math.max(MIN_MAX, Math.floor(input / step) * step);
}

export function normalizeMin(input: number, max: number): number | null {
  if (!Number.isFinite(input) || input <= 0) return null;
  const step = stepFor(max);
  const min = Math.round(input / step) * step;
  return min >= step && min < max ? min : null;
}

export function distances(max: number, min: number = DEFAULT_MIN): number[] {
  const step = stepFor(max);
  return Array.from({ length: CHALLENGE_DAYS }, (_, i) => {
    const raw = min + ((max - min) * i) / (CHALLENGE_DAYS - 1);
    return Math.min(max, Math.max(min, Math.round(raw / step) * step));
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

export type TargetOptions = { order: Order; seed: number; max: number; min: number };

export function targetsFor({ order, seed, max, min }: TargetOptions): number[] {
  const list = distances(max, min);
  return order === 'random' ? shuffle(list, seed) : list;
}
