import { ThemeName } from './types';

export type Palette = {
  bg: string;
  surface: string;
  surface2: string;
  border: string;
  text: string;
  textDim: string;
  accent: string;
  danger: string;
  topbar: string;
  overlay: string;
};

const dark: Palette = {
  bg: '#0e1014',
  surface: '#1b1f27',
  surface2: '#242a34',
  border: '#2a2f3a',
  text: '#e8eaed',
  textDim: '#9aa3af',
  accent: '#6c8cff',
  danger: '#ff5c5c',
  topbar: '#15181f',
  overlay: 'rgba(0,0,0,0.55)',
};

const light: Palette = {
  bg: '#f4f5f7',
  surface: '#ffffff',
  surface2: '#eef0f3',
  border: '#e2e5ea',
  text: '#1a1d22',
  textDim: '#6b727d',
  accent: '#3a63ff',
  danger: '#d83b3b',
  topbar: '#ffffff',
  overlay: 'rgba(0,0,0,0.4)',
};

export function getPalette(theme: ThemeName): Palette {
  return theme === 'light' ? light : dark;
}
