jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: jest.fn(), setItem: jest.fn() }));
import { parseRevealed } from '../revealed';

describe('parseRevealed', () => {
  it('reads saved keys', () => {
    expect(parseRevealed('["2026-12-05"]')).toEqual(['2026-12-05']);
  });
  it('ignores missing or bad data', () => {
    expect(parseRevealed(null)).toEqual([]);
    expect(parseRevealed('oops')).toEqual([]);
    expect(parseRevealed('{"a":1}')).toEqual([]);
  });
});
