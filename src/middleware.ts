// Counts known crawlers and serves Markdown to those who ask for it.
import { env, waitUntil } from 'cloudflare:workers';
import { defineMiddleware } from 'astro:middleware';
import { matchBot } from './kit/bots';
import { recordHit } from './kit/hits';
import { getVisibility } from './kit/settings';
import { MOVED, OLD_SITEMAPS } from './site/config';
import { markdownFor } from './site/machine';

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const path = url.pathname;
  if ((request.method !== 'GET' && request.method !== 'HEAD') || /^\/(_|@|api\/)/.test(path)) return next();
  if (path === '/404') return next();

  // Addresses from the previous site, and one spelling per page.
  if (OLD_SITEMAPS.test(path) || /^\/sitemap-[\w-]+\.xml$/.test(path)) return context.redirect('/sitemap.xml', 301);
  const slashed = path.endsWith('/') ? path : `${path}/`;
  const moved = MOVED.find(([from]) => from.test(slashed));
  if (moved) return context.redirect(moved[1], 301);
  if (path !== slashed && !path.split('/').pop()!.includes('.')) return context.redirect(slashed + url.search, 301);

  const wantsFile = path.endsWith('.md');
  const wantsType = /text\/markdown/i.test(request.headers.get('accept') ?? '');
  const bot = matchBot(request.headers.get('user-agent') ?? '');
  const settings = bot || wantsFile || wantsType ? await getVisibility() : null;

  if (bot && settings?.logBots && (env as any).DB) {
    waitUntil(recordHit((env as any).DB, bot, path).catch((error) => console.warn('bot log failed', error)));
  }

  if (settings?.markdown && (wantsFile || wantsType)) {
    let target = wantsFile ? path.slice(0, -3) : path;
    if (target === '/index') target = '/';
    if (!target.endsWith('/')) target += '/';
    const body = await markdownFor(target, url.origin);
    if (body) {
      return new Response(body, {
        headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept', 'X-Robots-Tag': 'noindex' },
      });
    }
  }

  const response = await next();
  if (response.headers.get('content-type')?.includes('text/html')) response.headers.append('Vary', 'Accept');
  return response;
});
