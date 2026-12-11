import { definePlugin } from 'emdash';
import { cleanTheme } from '../../kit/theme.ts';
import { SITE } from '../../site/config.ts';

const read = async (ctx) => {
  const published = cleanTheme(await ctx.settings.get('published'), SITE.theme);
  const draft = await ctx.settings.get('draft');
  return {
    published,
    draft: draft ? cleanTheme(draft) : published,
    presets: (await ctx.settings.get('presets')) ?? [],
    history: (await ctx.settings.get('history')) ?? [],
  };
};
// 'settings:manage' is admin only. Editors get a 403 on every route here.
const route = (handler) => ({ permission: 'settings:manage', handler });

export function createPlugin({ adminEntry } = {}) {
  return definePlugin({
    id: 'studio',
    version: '1.0.0',
    admin: { entry: adminEntry, pages: [{ path: '/', label: 'Theme Studio', icon: 'palette' }, { path: '/structure', label: 'Site structure', icon: 'tree-structure' }] },
    routes: {
      state: route(read),
      draft: route(async (ctx) => {
        await ctx.settings.set('draft', cleanTheme(ctx.input?.theme));
        return read(ctx);
      }),
      publish: route(async (ctx) => {
        const next = cleanTheme(ctx.input?.theme);
        const previous = cleanTheme(await ctx.settings.get('published'), SITE.theme);
        const history = (await ctx.settings.get('history')) ?? [];
        await ctx.settings.set('history', [{ at: new Date().toISOString(), theme: previous }, ...history].slice(0, 10));
        await ctx.settings.set('published', next);
        await ctx.settings.set('draft', next);
        return read(ctx);
      }),
      presets: route(async (ctx) => {
        const list = Array.isArray(ctx.input?.presets) ? ctx.input.presets.slice(0, 30) : [];
        await ctx.settings.set('presets', list.map((p) => ({ name: String(p.name).slice(0, 60), theme: cleanTheme(p.theme) })));
        return read(ctx);
      }),
    },
  });
}

export default createPlugin;
