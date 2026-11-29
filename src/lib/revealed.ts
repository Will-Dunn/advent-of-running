import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'revealed:v1';

export function parseRevealed(raw: string | null): string[] {
  try {
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v.filter(x => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export async function loadRevealed(): Promise<string[]> {
  return parseRevealed(await AsyncStorage.getItem(KEY));
}

export async function saveRevealed(keys: string[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(keys));
}
