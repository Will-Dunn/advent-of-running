import { Platform } from 'react-native';

export const colors = {
  night: '#0e1d3f',
  nightRaised: '#163029',
  nightBlue: '#1c3a6b',
  snow: '#e9f0fb',
  snowShade: '#c7d3e8',
  gold: '#f6c453',
  red: '#c0392b',
  pine: '#1f6b4a',
  pineDark: '#1a5c40',
  pineDeep: '#174f37',
  bark: '#7a4a2b',
  barkDark: '#5c3820',
  slate: '#4a5470',
  slateText: '#b7c1da',
  moon: '#fbeec1',
  starlight: '#fff6d8',
  textSoft: '#dbe5ff',
  white: '#ffffff',
};

export const festiveFont = Platform.select({ ios: 'Snell Roundhand', default: 'serif' });
