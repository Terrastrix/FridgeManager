import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { ThemeColors, ThemeSetting } from '../types/theme';
import { buildThemeColors, DEFAULT_THEME, normalizeTheme } from '../theme/palette';
import { getAppSettings, saveAppSettings } from '../db/AppSettingsStore';

interface ThemeContextValue {
  colors: ThemeColors;
  setting: ThemeSetting;
  previewTheme: (setting: ThemeSetting) => void;
  setTheme: (setting: ThemeSetting) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  colors: buildThemeColors(DEFAULT_THEME),
  setting: DEFAULT_THEME,
  previewTheme: () => {},
  setTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [setting, setSetting] = useState<ThemeSetting>(() => getAppSettings().theme);
  const colors = useMemo(() => buildThemeColors(setting), [setting]);
  const previewTheme = useCallback((next: ThemeSetting) => {
    const theme = normalizeTheme(next);
    setSetting(current => current.presetId === theme.presetId && current.customColor === theme.customColor ? current : theme);
  }, []);
  const setTheme = useCallback((next: ThemeSetting) => {
    const theme = normalizeTheme(next);
    saveAppSettings({ ...getAppSettings(), theme });
    previewTheme(theme);
  }, [previewTheme]);
  return (
    <ThemeContext.Provider value={{ colors, setting, previewTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

export function useThemedStyles<T>(createStyles: (colors: ThemeColors) => T): T {
  const { colors } = useTheme();
  return useMemo(() => createStyles(colors), [createStyles, colors]);
}
