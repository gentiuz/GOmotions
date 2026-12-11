import type { APIRoute } from 'astro';
import { llmsTxt } from '../site/machine';

export const GET: APIRoute = async ({ url }) => {
  const body = await llmsTxt(url.origin);
  return body === null
    ? new Response('Not found', { status: 404 })
    : new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
};
