import { StatusMode } from './food';
import { ThemeSetting } from './theme';
import { DEFAULT_THEME } from '../theme/palette';

export interface AppSettings {
  statusMode: StatusMode;
  theme: ThemeSetting;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  statusMode: '3step',
  theme: DEFAULT_THEME,
};
