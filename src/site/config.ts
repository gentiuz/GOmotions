// Everything that differs per client lives in src/site. src/kit is shared.
import { PRESETS } from '../kit/theme';

export const SITE = {
  lang: 'nl',
  home: 'home',
  /** The collections that have public pages. */
  routes: { pages: '/{slug}/', posts: '/{slug}/', diensten: '/diensten/{slug}/' } as Record<string, string>,
  menus: { header: 'hoofdmenu', footer: 'voettekst' },
  /** The client's design until someone publishes another one in the Theme Studio. */
  theme: PRESETS.find((preset) => preset.name === 'GOmotions')!.theme,
};

/** Public address of an entry. Addresses end in a slash, as on the previous site. */
export function pathFor(collection: string, slug: string, path?: unknown): string {
  const own = typeof path === 'string' ? path.trim().replace(/^\/+|\/+$/g, '') : '';
  if ((collection === 'pages' || collection === 'diensten') && own) return `/${own}/`;
  if (collection === 'pages' && slug === SITE.home) return '/';
  return (SITE.routes[collection] ?? `/${collection}/{slug}/`).replace('{slug}', slug);
}

/** Old WordPress addresses without a page of their own. All answer with a 301. */
export const MOVED: [from: RegExp, to: string][] = [
  [/^\/(shop2|shop\/(cart|checkout|my-account)|product-category\/[^/]+)\/$/, '/shop/'],
  [/^\/portfolio_category\/[^/]+\/$/, '/werken-met-mij/'],
  [/^\/testimonial_category\/[^/]+\/$/, '/aanbevelingen/'],
];
export const OLD_SITEMAPS = /^\/(sitemap_index|[a-z_]+-sitemap\d*)\.xml$/;
