import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Unit } from './health';
import { DEFAULT_MAX, DEFAULT_MIN, normalizeMax, normalizeMin, Order } from './targets';

export type Settings = {
  unit: Unit;
  order: Order;
  seed: number;
  max: number;
  min: number;
  includeWalks: boolean;
};

const KEY = 'settings:v1';

export const newSeed = () => Math.floor(Math.random() * 2 ** 32);

export const isLocked = (today: number) => today >= 1;

export function parseSettings(raw: string | null): Settings | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    const ok =
      (s.unit === 'km' || s.unit === 'mi') &&
      (s.order === 'progressive' || s.order === 'random') &&
      Number.isInteger(s.seed);
    const max = s.max === undefined ? DEFAULT_MAX : normalizeMax(s.max);
    if (!ok || max === null) return null;
    const min = normalizeMin(s.min === undefined ? DEFAULT_MIN : s.min, max);
    if (min === null) return null;
    return { unit: s.unit, order: s.order, seed: s.seed, max, min, includeWalks: s.includeWalks === true };
  } catch {
    return null;
  }
}

export async function loadSettings(): Promise<Settings | null> {
  return parseSettings(await AsyncStorage.getItem(KEY));
}

export async function saveSettings(s: Settings): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}
