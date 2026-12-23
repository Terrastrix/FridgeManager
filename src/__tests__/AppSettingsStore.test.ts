jest.mock('expo-sqlite', () => {
  const db = {
    execSync: jest.fn(),
    getFirstSync: jest.fn(),
    getAllSync: jest.fn(),
    runSync: jest.fn(),
  };
  return { openDatabaseSync: jest.fn(() => db), __mockDb: db };
});

import * as SQLite from 'expo-sqlite';
import { getAppSettings, saveAppSettings } from '../db/AppSettingsStore';
import { DEFAULT_APP_SETTINGS } from '../types/appSettings';

const mockDb = (
  SQLite as unknown as {
    __mockDb: { execSync: jest.Mock; getFirstSync: jest.Mock; getAllSync: jest.Mock; runSync: jest.Mock };
  }
).__mockDb;

describe('AppSettingsStore', () => {
  beforeEach(() => {
    mockDb.execSync.mockClear();
    mockDb.getFirstSync.mockReset();
    mockDb.getAllSync.mockReset().mockReturnValue([{ name: 'theme_preset' }, { name: 'theme_custom_color' }]);
    mockDb.runSync.mockClear();
  });

  describe('getAppSettings', () => {
    it('テーブルが空の場合はデフォルト（3段階）を返す', () => {
      mockDb.getFirstSync.mockReturnValue(null);
      expect(getAppSettings()).toEqual(DEFAULT_APP_SETTINGS);
    });

    it('保存済みのステータスモードを読み込む', () => {
      mockDb.getFirstSync.mockReturnValue({ status_mode: '2step' });
      expect(getAppSettings()).toEqual({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
    });
  });

  describe('saveAppSettings', () => {
    it('status_modeをUPSERTする', () => {
      saveAppSettings({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
      expect(mockDb.runSync).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO app_settings'),
        '2step',
        'white',
        null,
      );
    });
  });

  it('保存→取得の往復', () => {
    saveAppSettings({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
    const [, statusModeArg] = mockDb.runSync.mock.calls[0];
    mockDb.getFirstSync.mockReturnValue({ status_mode: statusModeArg });
    expect(getAppSettings()).toEqual({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
  });
  it('カスタムテーマを保存して読み出せる', () => {
    const settings = { ...DEFAULT_APP_SETTINGS, theme: { presetId: 'custom' as const, customColor: '#123456' } };
    saveAppSettings(settings);
    const [, status, preset, color] = mockDb.runSync.mock.calls[0];
    mockDb.getFirstSync.mockReturnValue({ status_mode: status, theme_preset: preset, theme_custom_color: color });
    expect(getAppSettings()).toEqual(settings);
  });

  it('旧DBに不足している列だけ追加し、既存のステータスモードを保持する', () => {
    const columns = [{ name: 'id' }, { name: 'status_mode' }];
    mockDb.getAllSync.mockReturnValue(columns);
    mockDb.execSync.mockImplementation((sql: string) => {
      if (sql.includes('ADD COLUMN theme_preset')) columns.push({ name: 'theme_preset' });
      if (sql.includes('ADD COLUMN theme_custom_color')) columns.push({ name: 'theme_custom_color' });
    });
    mockDb.getFirstSync.mockReturnValue({ status_mode: '2step', theme_preset: 'white', theme_custom_color: null });
    expect(getAppSettings()).toEqual({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
    expect(getAppSettings()).toEqual({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
    expect(mockDb.execSync.mock.calls.filter(([sql]) => sql.includes('ADD COLUMN'))).toHaveLength(2);
    mockDb.execSync.mockReset();
  });

  it.each([
    ['unknown', null],
    ['custom', '#abc'],
    ['custom', null],
  ])('不正な保存値 %s を白テーマにする', (preset, color) => {
    mockDb.getFirstSync.mockReturnValue({ status_mode: '2step', theme_preset: preset, theme_custom_color: color });
    expect(getAppSettings()).toEqual({ ...DEFAULT_APP_SETTINGS, statusMode: '2step' });
  });
});
