jest.mock('../db/AppSettingsStore', () => ({
  getAppSettings: jest.fn(),
  saveAppSettings: jest.fn(),
}));

import React from 'react';
import { View } from 'react-native';
import { act, fireEvent, render, renderHook } from '@testing-library/react-native';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { AppSettingsProvider, useAppSettings } from '../context/AppSettingsContext';
import { DEFAULT_APP_SETTINGS } from '../types/appSettings';
import { getAppSettings, saveAppSettings } from '../db/AppSettingsStore';
import ThemeSettingsSection from '../components/ThemeSettingsSection';
import { buildThemeColors } from '../theme/palette';

const black = { presetId: 'black' as const, customColor: null };

beforeEach(() => {
  let saved = DEFAULT_APP_SETTINGS;
  jest.mocked(getAppSettings).mockImplementation(() => saved);
  jest.mocked(saveAppSettings).mockImplementation(settings => { saved = settings; });
  jest.clearAllMocks();
});

it('setThemeで色が更新され、保存される', () => {
  const { result } = renderHook(useTheme, { wrapper: ThemeProvider });
  const previous = result.current.colors;
  act(() => result.current.setTheme(black));
  expect(result.current.colors).not.toEqual(previous);
  expect(result.current.colors).toEqual(buildThemeColors(black));
  expect(saveAppSettings).toHaveBeenCalledWith({ ...DEFAULT_APP_SETTINGS, theme: black });
});

it('テーマと在庫モードを交互に更新しても両方が保存され、再マウントで読み込まれる', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AppSettingsProvider><ThemeProvider>{children}</ThemeProvider></AppSettingsProvider>
  );
  const useThemeAndSettings = () => ({ theme: useTheme(), app: useAppSettings() });
  const first = renderHook(useThemeAndSettings, { wrapper });
  act(() => first.result.current.app.setStatusMode('2step'));
  act(() => first.result.current.theme.setTheme(black));
  act(() => first.result.current.app.setStatusMode('3step'));
  expect(getAppSettings()).toEqual({ statusMode: '3step', theme: black });
  first.unmount();
  const second = renderHook(useThemeAndSettings, { wrapper });
  expect(second.result.current.theme.setting).toEqual(black);
});

it('プリセットの選択状態とカスタムピッカーを切り替えられる', () => {
  const { getByTestId, queryByTestId, getByLabelText } = render(<ThemeProvider><ThemeSettingsSection /></ThemeProvider>);
  expect(getByTestId('theme-preset-white')).toHaveProp('accessibilityState', { selected: true });
  for (const id of ['silver', 'black', 'beige', 'blue']) {
    fireEvent.press(getByTestId('theme-preset-' + id));
    expect(getByTestId('theme-preset-' + id)).toHaveProp('accessibilityState', { selected: true });
    expect(getByTestId('theme-preset-white')).toHaveProp('accessibilityState', { selected: false });
  }
  fireEvent.press(getByTestId('theme-preset-custom'));
  expect(getByTestId('theme-custom-picker')).toBeTruthy();
  expect(getByTestId('theme-preset-custom')).toHaveProp('accessibilityState', { selected: true });
  const before = getAppSettings().theme.customColor;
  jest.mocked(saveAppSettings).mockClear();
  fireEvent(getByLabelText('明度'), 'accessibilityAction', { nativeEvent: { actionName: 'decrement' } });
  expect(getAppSettings().theme.customColor).not.toBe(before);
  expect(saveAppSettings).toHaveBeenCalledTimes(1);
  fireEvent.press(getByTestId('theme-preset-black'));
  expect(queryByTestId('theme-custom-picker')).toBeNull();
});

it.each(['responderRelease', 'responderTerminate'])('ドラッグ中は即時反映し、%s で最新色だけ保存する', endEvent => {
  const renderProbe = jest.fn();
  function ThemeProbe() {
    const { colors } = useTheme();
    renderProbe();
    return <View testID="theme-probe" style={{ backgroundColor: colors.surface }} />;
  }
  const { getByTestId, getByLabelText, getByText } = render(
    <ThemeProvider><ThemeSettingsSection /><ThemeProbe /></ThemeProvider>,
  );
  fireEvent.press(getByTestId('theme-preset-custom'));
  const slider = () => getByLabelText('明度');
  fireEvent(slider(), 'layout', { nativeEvent: { layout: { width: 100 } } });
  jest.clearAllMocks();

  fireEvent(slider(), 'responderGrant', { nativeEvent: { locationX: 30 } });
  expect(getByText('#4D4D4D')).toBeTruthy();
  expect(getByTestId('theme-probe')).toHaveStyle({ backgroundColor: buildThemeColors({ presetId: 'custom', customColor: '#4d4d4d' }).surface });
  fireEvent(slider(), 'responderMove', { nativeEvent: { locationX: 40 } });
  expect(getByText('#666666')).toBeTruthy();
  expect(getByTestId('theme-probe')).toHaveStyle({ backgroundColor: buildThemeColors({ presetId: 'custom', customColor: '#666666' }).surface });
  const renderCount = renderProbe.mock.calls.length;
  fireEvent(slider(), 'responderMove', { nativeEvent: { locationX: 40 } });
  expect(renderProbe).toHaveBeenCalledTimes(renderCount);
  expect(getAppSettings).not.toHaveBeenCalled();
  expect(saveAppSettings).not.toHaveBeenCalled();

  fireEvent(slider(), endEvent);
  expect(saveAppSettings).toHaveBeenCalledTimes(1);
  expect(saveAppSettings).toHaveBeenCalledWith({ ...DEFAULT_APP_SETTINGS, theme: { presetId: 'custom', customColor: '#666666' } });
  // 終了イベントが重複しても再保存しない。
  fireEvent(slider(), 'responderTerminate');
  expect(saveAppSettings).toHaveBeenCalledTimes(1);
});

it('ドラッグで元の色に戻った場合は保存しない', () => {
  const { getByTestId, getByLabelText, getByText } = render(<ThemeProvider><ThemeSettingsSection /></ThemeProvider>);
  fireEvent.press(getByTestId('theme-preset-custom'));
  const slider = () => getByLabelText('明度');
  fireEvent(slider(), 'layout', { nativeEvent: { layout: { width: 100 } } });
  jest.clearAllMocks();
  fireEvent(slider(), 'responderGrant', { nativeEvent: { locationX: 30 } });
  fireEvent(slider(), 'responderMove', { nativeEvent: { locationX: 100 } });
  fireEvent(slider(), 'responderRelease');
  expect(getByText('#FFFFFF')).toBeTruthy();
  expect(saveAppSettings).not.toHaveBeenCalled();
});
