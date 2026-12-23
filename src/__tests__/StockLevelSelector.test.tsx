jest.mock('../db/AppSettingsStore', () => ({
  getAppSettings: jest.fn(),
  saveAppSettings: jest.fn(),
}));

import React from 'react';
import { StyleSheet } from 'react-native';
import { render, within } from '@testing-library/react-native';
import StockLevelSelector from '../components/storage/StockLevelSelector';
import { ThemeProvider } from '../context/ThemeContext';
import { getAppSettings } from '../db/AppSettingsStore';
import { DEFAULT_APP_SETTINGS } from '../types/appSettings';
import { ThemePresetId } from '../types/theme';
import { contrastRatio, PRESET_COLORS } from '../theme/palette';

it.each(Object.keys(PRESET_COLORS) as ThemePresetId[])('%s の在庫レベル0は選択状態を色で区別できる', presetId => {
  jest.mocked(getAppSettings).mockReturnValue({ ...DEFAULT_APP_SETTINGS, theme: { presetId, customColor: null } });
  const { getByTestId } = render(
    <ThemeProvider>
      <StockLevelSelector itemId="selected" level={0} onChange={jest.fn()} />
      <StockLevelSelector itemId="unselected" level={2} onChange={jest.fn()} />
    </ThemeProvider>,
  );
  const selected = getByTestId('stock-btn-selected-0');
  const unselected = getByTestId('stock-btn-unselected-0');
  const selectedBg = StyleSheet.flatten(selected.props.style).backgroundColor;
  const unselectedBg = StyleSheet.flatten(unselected.props.style).backgroundColor;
  const selectedText = StyleSheet.flatten(within(selected).getByText('全くない').props.style).color;
  const unselectedText = StyleSheet.flatten(within(unselected).getByText('全くない').props.style).color;

  expect(selectedBg).not.toBe(unselectedBg);
  expect(selectedText).not.toBe(unselectedText);
  const unselectedContrast = contrastRatio(unselectedText, unselectedBg);
  expect(unselectedContrast).toBeGreaterThanOrEqual(4.5);
  expect(contrastRatio(selectedText, selectedBg)).toBeGreaterThan(unselectedContrast);
});
