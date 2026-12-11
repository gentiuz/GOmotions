// One sitemap with the real addresses. Replaces EmDash's, which only knows slugs.
import type { APIRoute } from 'astro';
import { getTaxonomyTerms } from 'emdash';
import { pathFor } from '../site/config';
import { published } from '../site/urls';
import { services, serviceUrl } from '../site/content';

const escape = (v: string) => v.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export const GET: APIRoute = async ({ url }) => {
  const rows: [path: string, changed?: Date][] = [];
  for (const collection of ['pages', 'posts'] as const)
    for (const entry of (await published(collection)) as any[])
      rows.push([pathFor(collection, entry.id, entry.data.path), entry.data.updatedAt]);
  for (const entry of await services()) rows.push([serviceUrl(entry), entry.data.updatedAt]);
  for (const [taxonomy, base] of [['category', 'categorie'], ['tag', 'tag']] as const)
    for (const term of await getTaxonomyTerms(taxonomy))
      if (term.count) rows.push([`/${base}/${term.slug}/`]);
  // A service replaces a page with the same address.
  const body = [...new Map(rows.map((row) => [row[0], row])).values()]
    .filter(([path]) => !path.startsWith('/bedankt-'))
    .map(([path, changed]) => `<url><loc>${escape(url.origin + path)}</loc>${changed ? `<lastmod>${changed.toISOString()}</lastmod>` : ''}</url>`)
    .join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
};
