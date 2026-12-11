// Counts known crawlers and serves Markdown to those who ask for it.
import { env, waitUntil } from 'cloudflare:workers';
import { defineMiddleware } from 'astro:middleware';
import { matchBot } from './kit/bots';
import { recordHit } from './kit/hits';
import { getVisibility } from './kit/settings';
import { markdownFor } from './site/machine';

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, url } = context;
  const path = url.pathname;
  if ((request.method !== 'GET' && request.method !== 'HEAD') || path.startsWith('/_')) return next();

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
    if (target.length > 1) target = target.replace(/\/$/, '');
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
