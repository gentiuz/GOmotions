// Turns a public address into content. Used by the pages, the Markdown copies and the sitemap.
import { getEmDashCollection, getEmDashEntry, getTerm } from 'emdash';
import { pathFor, SITE } from './config';
import { services, serviceUrl } from './content';

export const published = async (collection: 'pages' | 'posts') => {
  const { entries } = await getEmDashCollection(collection, { status: 'published', limit: 500 });
  return entries.filter((e: any) => !e.data.seo?.noIndex);
};

export type Found =
  | { type: 'entry'; collection: 'pages' | 'posts' | 'diensten'; entry: any; cacheHint: any }
  | { type: 'term'; taxonomy: 'category' | 'tag'; term: { slug: string; label: string } }
  | { type: 'moved'; to: string }
  | null;

async function one(collection: 'pages' | 'posts', slug: string): Promise<Found> {
  const { entry, error, cacheHint } = await getEmDashEntry(collection, slug);
  if (error) throw error;
  return entry ? { type: 'entry', collection, entry, cacheHint } : null;
}

/** `path` starts and ends with a slash. */
export async function find(path: string): Promise<Found> {
  if (path === '/') return one('pages', SITE.home);
  // A service record takes its address over from a page of the same address.
  const service = (await services()).find((e) => serviceUrl(e) === path);
  if (service) return { type: 'entry', collection: 'diensten', entry: service, cacheHint: {} };
  const parts = path.slice(1, -1).split('/').map(decodeURIComponent);

  if (parts.length === 1) {
    const page = await one('pages', parts[0]);
    if (page?.type === 'entry') {
      const own = pathFor('pages', page.entry.id, page.entry.data.path);
      return own === path ? page : { type: 'moved', to: own };
    }
    return one('posts', parts[0]);
  }
  if (parts.length === 2 && (parts[0] === 'categorie' || parts[0] === 'tag')) {
    const taxonomy = parts[0] === 'tag' ? 'tag' : 'category';
    const term = await getTerm(taxonomy, parts[1]);
    return term ? { type: 'term', taxonomy, term } : null;
  }
  // A page under another page, such as /legal/privacy-policy/.
  const { entries } = await getEmDashCollection('pages', { limit: 500 });
  const match = entries.find((e: any) => pathFor('pages', e.id, e.data.path) === path);
  return match ? one('pages', match.id) : null;
}
