// Theme Studio: the design screen. Admins only, so a client editor cannot change it.
import { fileURLToPath } from 'node:url';

const here = (file) => fileURLToPath(new URL(file, import.meta.url));

export const studioPlugin = () => ({
  id: 'studio',
  version: '1.0.0',
  entrypoint: here('./plugin.mjs'),
  adminEntry: here('./admin.tsx'),
  options: { adminEntry: here('./admin.tsx') },
  adminPages: [{ path: '/', label: 'Theme Studio', icon: 'palette' }, { path: '/structure', label: 'Site structure', icon: 'tree-structure' }],
});
