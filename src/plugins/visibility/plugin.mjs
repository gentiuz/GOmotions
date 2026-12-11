import { definePlugin } from 'emdash';
import { env } from 'cloudflare:workers';
import { cleanVisibility } from '../../kit/signals.ts';
import { businessGraph, breadcrumbs } from '../../kit/schema.ts';
import { readHits } from '../../kit/hits.ts';
import { pathFor, SITE } from '../../site/config.ts';
import { PAGES } from './index.mjs';

const load = async (ctx) => cleanVisibility(await ctx.settings.get('settings'));
const newKey = () => crypto.randomUUID().replaceAll('-', '');

async function indexNow(ctx, urls) {
  const settings = await load(ctx);
  const origin = new URL(ctx.url('/'));
  if (!settings.indexNow || !settings.indexNowKey) return { sent: 0, reason: 'IndexNow is off.' };
  if (['localhost', '127.0.0.1'].includes(origin.hostname)) return { sent: 0, reason: 'Not sent from a local address.' };
  const response = await ctx.http.fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host: origin.host, key: settings.indexNowKey,
      keyLocation: `${origin.origin}/${settings.indexNowKey}.txt`, urlList: urls.slice(0, 10000),
    }),
  });
  const result = { at: new Date().toISOString(), sent: urls.length, status: response.status };
  await ctx.kv.set('indexnow:last', result);
  return result;
}

const changed = async (event, ctx) => {
  const slug = event.content?.slug;
  if (!slug || !SITE.routes[event.collection]) return;
  try {
    await indexNow(ctx, [ctx.url(pathFor(event.collection, String(slug), event.content.path ?? event.content.data?.path))]);
  } catch (error) {
    ctx.log.warn('IndexNow failed', { error: String(error) });
  }
};

// 'settings:manage' is admin only.
const route = (handler) => ({ permission: 'settings:manage', handler });

export function createPlugin({ adminEntry } = {}) {
  return definePlugin({
    id: 'visibility',
    version: '1.0.0',
    capabilities: ['content:read', 'network:request', 'hooks.page-fragments:register'],
    allowedHosts: ['api.indexnow.org'],
    admin: { entry: adminEntry, pages: PAGES },
    hooks: {
      'content:afterPublish': changed,
      'content:afterUnpublish': changed,
      'page:metadata': async (event, ctx) => {
        const s = await load(ctx);
        const { page } = event;
        const origin = new URL(page.url).origin;
        const out = [];
        const meta = (name, content, key) => content && out.push({ kind: 'meta', name, content, key });
        meta('yandex-verification', s.yandex);
        meta('p:domain_verify', s.pinterest);
        meta('facebook-domain-verification', s.facebook);
        if (s.bingTraining !== 'allow') meta('Bingbot', `ai-training:${s.bingTraining}`, 'bing-training');
        if (s.bingGrounding !== 'allow') meta('Bingbot', `ai-grounding:${s.bingGrounding}`, 'bing-grounding');
        const graph = businessGraph(s.business, origin);
        if (graph) out.push({ kind: 'jsonld', id: 'business', graph });
        if (page.path && page.path !== '/') {
          out.push({ kind: 'jsonld', id: 'breadcrumbs', graph: breadcrumbs([
            { name: 'Home', url: `${origin}/` },
            { name: page.pageTitle || page.title || page.path, url: page.canonical || page.url },
          ]) });
        }
        return out;
      },
      // Cookieless Cloudflare Web Analytics, only once a token is filled in.
      'page:fragments': async (_event, ctx) => {
        const { cloudflareToken } = await load(ctx);
        if (!cloudflareToken) return null;
        return {
          kind: 'external-script', placement: 'body:end', defer: true,
          src: 'https://static.cloudflareinsights.com/beacon.min.js',
          attributes: { 'data-cf-beacon': JSON.stringify({ token: cloudflareToken }) },
        };
      },
    },
    routes: {
      get: route(async (ctx) => {
        const settings = await load(ctx);
        if (!settings.indexNowKey) {
          settings.indexNowKey = newKey();
          await ctx.settings.set('settings', settings);
        }
        return { settings, lastSubmit: await ctx.kv.get('indexnow:last') };
      }),
      save: route(async (ctx) => {
        // Merge, so one screen cannot wipe what the other one saved.
        const settings = cleanVisibility({ ...(await load(ctx)), ...ctx.input?.settings });
        await ctx.settings.set('settings', settings);
        return { settings };
      }),
      submit: route(async (ctx) => {
        const urls = [];
        for (const collection of Object.keys(SITE.routes)) {
          let cursor;
          do {
            const page = await ctx.content.list(collection, { limit: 100, cursor, where: { status: 'published' } });
            for (const item of page.items) if (item.slug && !item.seo?.noIndex) urls.push(ctx.url(pathFor(collection, item.slug, item.data?.path)));
            cursor = page.cursor;
          } while (cursor);
        }
        if (!urls.length) return { sent: 0, reason: 'Nothing is published yet.' };
        return indexNow(ctx, urls);
      }),
      hits: route(async () => ({ bots: await readHits(env.DB) })),
    },
  });
}

export default createPlugin;
