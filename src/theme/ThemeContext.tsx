import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { useAppState } from '../state/AppState';
import { FONT_SCALES } from '../logic/types';
import { dark, light, Palette } from './colors';

interface Theme {
  c: Palette;
  /** Aplica o tamanho de letra escolhido no app. */
  fs: (size: number) => number;
  scale: number;
}

const ThemeCtx = createContext<Theme>({ c: light, fs: (s) => s, scale: 1 });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const { data } = useAppState();
  const { themeMode, fontLevel } = data.settings;
  const value = useMemo(() => {
    const isDark = themeMode === 'dark' || (themeMode === 'system' && system === 'dark');
    const scale = FONT_SCALES[fontLevel] ?? 1;
    return { c: isDark ? dark : light, scale, fs: (s: number) => Math.round(s * scale) };
  }, [themeMode, fontLevel, system]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
