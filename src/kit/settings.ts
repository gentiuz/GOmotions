// Server-side readers for what the two plugins store.
import { getPluginSetting } from 'emdash';
import { cleanTheme } from './theme';
import { cleanVisibility } from './signals';

export const getTheme = async () => cleanTheme(await getPluginSetting('studio', 'published'));
export const getVisibility = async () => cleanVisibility(await getPluginSetting('visibility', 'settings'));
