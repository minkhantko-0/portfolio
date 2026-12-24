/**
 * The globe's ink, per theme. An SVG loaded as an image and a WebGL material
 * cannot read the page's custom properties, so the values are repeated here;
 * keep them in step with base.css and with .globe in spread.css. /globe.svg
 * is drawn in the light set and the texture swaps each value for its dark
 * twin, so every value in the light set must be different.
 */
export interface GlobePalette {
  sea: string;
  land: string;
  ink: string;
  inkSoft: string;
  accent: string;
  marker: string;
  home: string;
  paper: string;
}

export const palettes: Record<'light' | 'dark', GlobePalette> = {
  light: { sea: '#fbf9f2', land: '#ffffff', ink: '#18233d', inkSoft: '#4d5872', accent: '#2a55a8', marker: '#f6d354', home: '#e0a80d', paper: '#f3efe4' },
  dark: { sea: '#16232d', land: '#263844', ink: '#e6ebe8', inkSoft: '#a4b1b8', accent: '#58c9bb', marker: '#ffc84a', home: '#ffc84b', paper: '#0f161c' },
};

export type ThemeName = keyof typeof palettes;
export const currentTheme = (): ThemeName => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
