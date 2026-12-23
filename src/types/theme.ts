export type ThemePresetId = 'white' | 'silver' | 'black' | 'beige' | 'blue' | 'custom';

export interface ThemeColors {
  surface: string;
  background: string;
  accentSoft: string;
  accentSubtle: string;
  accentTint: string;
  accentPanel: string;
  accent: string;
  textPrimary: string;
  textMuted: string;
  placeholder: string;
  borderStrong: string;
  disabledSurface: string;
  danger: string;
  dangerText: string;
  dangerSoft: string;
  dangerSubtle: string;
  warning: string;
  warningSoft: string;
  shadow: string;
  neutralSurface: string;
  stockEmptyText: string;
  stockUnselectedSurface: string;
  stockUnselectedText: string;
  accentText: string;
  scrim: string;
  borderSubtle: string;
  borderLight: string;
  border: string;
  borderMedium: string;
  borderInput: string;
  borderControl: string;
  borderEmphasis: string;
  dangerBorder: string;
  mutedBorder: string;
  textOnAccent: string;
  textOnMuted: string;
  textOnDanger: string;
  textOnDisabled: string;
}

export interface ThemeSetting {
  presetId: ThemePresetId;
  customColor: string | null;
}
