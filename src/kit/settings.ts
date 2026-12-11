// Server-side readers for what the two plugins store.
import { getPluginSetting } from 'emdash';
import { cleanTheme } from './theme';
import { SITE } from '../site/config';
import { business, services } from '../site/content';
import { cleanVisibility } from './signals';

export const getTheme = async () => cleanTheme(await getPluginSetting('studio', 'published'), SITE.theme);
export const getVisibility = async () => {
  const [v, company, offered] = await Promise.all([getPluginSetting('visibility', 'settings').then(cleanVisibility), business(), services()]);
  // The records are the source; the plugin keeps only what they do not hold.
  const { name, person, role, description, phone, email, street, postalCode, city } = company;
  const names = offered.map((s) => String(s.data.title));
  return { ...v, business: { ...v.business, name, person, role, description, phone, email, street, postalCode, city, services: names.length ? names : v.business.services } };
};
