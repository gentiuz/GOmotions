// Search engine connections and AI visibility. Admins only.
import { fileURLToPath } from 'node:url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));
export const PAGES = [
  { path: '/search', label: 'Search engines', icon: 'magnifying-glass' },
  { path: '/ai', label: 'AI visibility', icon: 'robot' },
];

export const visibilityPlugin = () => ({
  id: 'visibility',
  version: '1.0.0',
  entrypoint: here('./plugin.mjs'),
  adminEntry: here('./admin.tsx'),
  options: { adminEntry: here('./admin.tsx') },
  adminPages: PAGES,
});
