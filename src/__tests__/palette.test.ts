import { buildThemeColors, contrastRatio, isDarkColor, PRESET_COLORS, DEFAULT_THEME } from '../theme/palette';
import { ThemePresetId } from '../types/theme';
import { hexToHsl, hslToHex } from '../theme/colorPicker';

describe('テーマパレット', () => {
  it.each(Object.keys(PRESET_COLORS) as ThemePresetId[])('%s の配色と文字コントラスト', presetId => {
    const colors = buildThemeColors({ presetId, customColor: null });
    for (const color of Object.values(colors)) {
      expect(color).toMatch(/^(#[0-9a-f]{6}|rgba\(.+\))$/i);
    }
    for (const background of [colors.surface, colors.background, colors.accentSoft, colors.accentSubtle, colors.accentTint, colors.accentPanel, colors.neutralSurface]) {
      for (const foreground of [colors.textPrimary, colors.textMuted, colors.accentText]) {
        expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrastRatio(colors.textOnAccent, colors.accent)).toBeGreaterThanOrEqual(4.5);
    for (const bg of [colors.surface, colors.background, colors.accentSoft, colors.dangerSoft, colors.dangerSubtle, colors.warningSoft]) {
      expect(contrastRatio(colors.dangerText, bg)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(colors.textOnDanger, colors.danger)).toBeGreaterThanOrEqual(4.5);
    for (const bg of [colors.surface, colors.background]) {
      expect(contrastRatio(colors.placeholder, bg)).toBeLessThan(contrastRatio(colors.textPrimary, bg));
      if (presetId !== 'white') expect(contrastRatio(colors.placeholder, bg)).toBeGreaterThanOrEqual(3);
    }
  });

  it('白テーマのプレースホルダーは従来の色を保持する', () => {
    expect(buildThemeColors(DEFAULT_THEME).placeholder).toBe('#aaaaaa');
  });

  it('白テーマの警告色は従来の色を保持する', () => {
    const colors = buildThemeColors(DEFAULT_THEME);
    expect(colors.danger).toBe('#c73e3e');
    expect(colors.dangerSoft).toBe('#fde8e8');
  });

  it('明度境界を判定する', () => {
    expect(isDarkColor('#757575')).toBe(true);
    expect(isDarkColor('#767676')).toBe(false);
    expect(isDarkColor('#000000')).toBe(true);
    expect(isDarkColor('#ffffff')).toBe(false);
  });

  it.each([null, '', '#abc', '#xyzxyz', '123456'])('不正なカスタム色 %s を白にする', customColor => {
    expect(buildThemeColors({ presetId: 'custom', customColor })).toEqual(buildThemeColors(DEFAULT_THEME));
  });

  it.each(['#000000', '#ffffff', '#757575', '#767676', '#ff0000', '#00ff00', '#0000ff', '#008000', '#123456', '#ffaa00'])('カスタム色 %s の本文を読める', customColor => {
    const colors = buildThemeColors({ presetId: 'custom', customColor });
    for (const bg of [colors.surface, colors.background, colors.accentSoft, colors.accentSubtle, colors.accentTint, colors.accentPanel, colors.neutralSurface]) {
      expect(contrastRatio(colors.textPrimary, bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(colors.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('色相・彩度・明度の広い範囲で本文コントラストを確保する', () => {
    const channels = [0, 51, 102, 153, 204, 255];
    for (const r of channels) {
      for (const g of channels) {
        for (const b of channels) {
          const customColor = '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
          const colors = buildThemeColors({ presetId: 'custom', customColor });
          for (const bg of [colors.surface, colors.background, colors.accentSoft, colors.accentSubtle, colors.accentTint, colors.accentPanel, colors.neutralSurface]) {
            expect(contrastRatio(colors.textPrimary, bg)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(colors.textMuted, bg)).toBeGreaterThanOrEqual(4.5);
            expect(contrastRatio(colors.accentText, bg)).toBeGreaterThanOrEqual(4.5);
          }
          expect(contrastRatio(colors.textOnAccent, colors.accent)).toBeGreaterThanOrEqual(4.5);
          for (const bg of [colors.surface, colors.background]) {
            expect(contrastRatio(colors.placeholder, bg)).toBeGreaterThanOrEqual(3);
            expect(contrastRatio(colors.placeholder, bg)).toBeLessThan(contrastRatio(colors.textPrimary, bg));
          }
          expect(colors.stockUnselectedSurface).not.toBe(colors.neutralSurface);
          expect(colors.stockUnselectedText).not.toBe(colors.stockEmptyText);
          const unselectedContrast = contrastRatio(colors.stockUnselectedText, colors.stockUnselectedSurface);
          expect(unselectedContrast).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(colors.stockEmptyText, colors.neutralSurface)).toBeGreaterThan(unselectedContrast);
        }
      }
    }
  });

  it.each(['#000000', '#ffffff', '#ff0000', '#abcdef', '#123456'])('HSLの往復 %s', hex => {
    expect(hslToHex(hexToHsl(hex))).toBe(hex);
  });
});
