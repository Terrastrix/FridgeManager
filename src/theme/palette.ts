import { ThemeColors, ThemePresetId, ThemeSetting } from '../types/theme';

export const PRESET_COLORS: Record<Exclude<ThemePresetId, 'custom'>, string> = {
  white: '#ffffff',
  silver: '#d9dde0',
  black: '#24272b',
  beige: '#e8dcc9',
  blue: '#9bbbd5',
};

export const DEFAULT_THEME: ThemeSetting = { presetId: 'white', customColor: null };

export function normalizeTheme(setting: { presetId: unknown; customColor: unknown }): ThemeSetting {
  if (setting.presetId === 'custom') {
    return typeof setting.customColor === 'string' && /^#[0-9a-f]{6}$/i.test(setting.customColor)
      ? { presetId: 'custom', customColor: setting.customColor }
      : DEFAULT_THEME;
  }
  if (typeof setting.presetId === 'string' && Object.prototype.hasOwnProperty.call(PRESET_COLORS, setting.presetId)) {
    return { presetId: setting.presetId as Exclude<ThemePresetId, 'custom'>, customColor: null };
  }
  return DEFAULT_THEME;
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = rgb(hex).map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const values = [relativeLuminance(a), relativeLuminance(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

export function isDarkColor(hex: string): boolean {
  return relativeLuminance(hex) < Math.sqrt(0.0525) - 0.05;
}

function mix(a: string, b: string, amount: number): string {
  const other = rgb(b);
  return '#' + rgb(a).map((v, i) => Math.round(v + (other[i] - v) * amount).toString(16).padStart(2, '0')).join('');
}

function alpha(hex: string, opacity: number): string {
  return `rgba(${rgb(hex).join(', ')}, ${opacity})`;
}

function readable(color: string, backgrounds: string[], dark: boolean, minimumContrast = 4.5): string {
  const target = dark ? '#ffffff' : '#000000';
  for (let i = 0; i <= 100; i++) {
    const candidate = mix(color, target, i / 100);
    if (backgrounds.every(bg => contrastRatio(candidate, bg) >= minimumContrast)) return candidate;
  }
  return target;
}

export function buildThemeColors(setting: ThemeSetting): ThemeColors {
  const normalized = normalizeTheme(setting);
  const base = normalized.presetId === 'custom'
    ? normalized.customColor!
    : PRESET_COLORS[normalized.presetId];
  const white = base.toLowerCase() === '#ffffff';
  const dark = isDarkColor(base);
  // 文字を載せる面の明度をそろえ、文字とのコントラストを確保する。
  const surface = dark ? mix(base, '#000000', 0.32) : mix(base, '#ffffff', 0.24);
  const background = white ? '#f6fbf9' : mix(surface, dark ? '#000000' : '#ffffff', 0.12);
  const seed = dark ? '#70e0cb' : '#0d8f7a';
  const accentSoft = white ? '#f0f9f5' : mix(surface, seed, 0.06);
  const accentSubtle = white ? '#eef6f3' : mix(surface, seed, 0.10);
  const accentTint = white ? '#c5ebe2' : mix(surface, seed, 0.18);
  const accentPanel = white ? '#e6f2ee' : mix(surface, seed, 0.14);
  const neutralSurface = white ? '#f0f0f0' : mix(surface, dark ? '#000000' : '#ffffff', 0.18);
  const stockUnselectedSurface = white ? '#f5f5f5' : mix(surface, dark ? '#ffffff' : '#000000', 0.06);
  const stockUnselectedText = readable(dark ? '#9faaa7' : '#999999', [stockUnselectedSurface], dark);
  const stockEmptyText = readable(mix(stockUnselectedText, dark ? '#ffffff' : '#000000', 0.25), [neutralSurface], dark, 6);
  const disabledSurface = white ? '#b0d6cf' : mix(surface, seed, 0.25);
  const dangerSoft = dark ? mix(surface, '#c73e3e', 0.16) : '#fde8e8';
  const dangerSubtle = dark ? mix(surface, '#c73e3e', 0.09) : '#fdf3f3';
  const warningSoft = dark ? mix(surface, '#b86a00', 0.14) : '#fff3e0';
  const surfaces = [surface, background, accentSoft, accentSubtle, accentTint, accentPanel, neutralSurface];
  const textPrimary = readable(dark ? '#f7fbfa' : '#1a2e2a', surfaces, dark);
  const textMuted = readable(dark ? '#c0d5d0' : '#5c7a72', surfaces, dark);
  const placeholder = normalized.presetId === 'white'
    ? '#aaaaaa'
    : readable(dark ? '#93a9a4' : '#aaaaaa', [surface, background], dark, 3);
  const accent = readable(seed, [surface, background], dark);
  const accentText = readable(seed, surfaces, dark);
  const danger = dark ? '#ff9999' : '#c73e3e';
  const dangerText = readable(danger, [surface, background, accentSoft, dangerSoft, dangerSubtle, warningSoft], dark);
  const warning = readable(dark ? '#ffc078' : '#b86a00', [...surfaces, warningSoft], dark);
  const onColor = (color: string) => isDarkColor(color) ? '#ffffff' : '#000000';
  return {
    surface, background, accentSoft, accentSubtle, accentTint, accentPanel, neutralSurface,
    accent, accentText, textPrimary, textMuted, placeholder, textOnAccent: onColor(accent),
    stockEmptyText, stockUnselectedSurface, stockUnselectedText,
    danger, dangerText, dangerSoft, dangerSubtle, warning, warningSoft,
    textOnDanger: onColor(danger), textOnMuted: onColor(textMuted), textOnDisabled: onColor(disabledSurface),
    disabledSurface, shadow: dark ? '#000000' : '#0d2f28', scrim: 'rgba(0,0,0,0.4)',
    borderStrong: white ? '#b8ddd4' : alpha(accent, 0.35),
    borderSubtle: alpha(accent, 0.1), borderLight: alpha(accent, 0.12),
    border: alpha(accent, 0.15), borderMedium: alpha(accent, 0.25),
    borderInput: alpha(accent, 0.3), borderControl: alpha(accent, 0.35),
    borderEmphasis: alpha(accent, 0.45), dangerBorder: alpha(danger, 0.45),
    mutedBorder: alpha(textMuted, 0.25),
  };
}
