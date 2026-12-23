import * as SQLite from 'expo-sqlite';
import { StatusMode } from '../types/food';
import { AppSettings, DEFAULT_APP_SETTINGS } from '../types/appSettings';
import { normalizeTheme } from '../theme/palette';

const db = SQLite.openDatabaseSync('fridgemanager.db');

function initDB(): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS app_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      status_mode TEXT NOT NULL DEFAULT '3step',
      theme_preset TEXT NOT NULL DEFAULT 'white',
      theme_custom_color TEXT
    );
  `);
  const columns = db.getAllSync<{ name: string }>('PRAGMA table_info(app_settings);');
  if (!columns.some(column => column.name === 'theme_preset')) {
    db.execSync("ALTER TABLE app_settings ADD COLUMN theme_preset TEXT NOT NULL DEFAULT 'white';");
  }
  if (!columns.some(column => column.name === 'theme_custom_color')) {
    db.execSync('ALTER TABLE app_settings ADD COLUMN theme_custom_color TEXT;');
  }
}

interface Row {
  status_mode: string;
  theme_preset: string;
  theme_custom_color: string | null;
}

export function getAppSettings(): AppSettings {
  initDB();
  const row = db.getFirstSync<Row>('SELECT status_mode, theme_preset, theme_custom_color FROM app_settings WHERE id = 1;');
  if (!row) return DEFAULT_APP_SETTINGS;

  return {
    statusMode: (row.status_mode as StatusMode) ?? DEFAULT_APP_SETTINGS.statusMode,
    theme: normalizeTheme({ presetId: row.theme_preset, customColor: row.theme_custom_color }),
  };
}

export function saveAppSettings(settings: AppSettings): void {
  initDB();
  db.runSync(
    `INSERT INTO app_settings (id, status_mode, theme_preset, theme_custom_color) VALUES (1, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET status_mode = excluded.status_mode,
       theme_preset = excluded.theme_preset, theme_custom_color = excluded.theme_custom_color;`,
    settings.statusMode,
    settings.theme.presetId,
    settings.theme.customColor,
  );
}
