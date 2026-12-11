// Everything that differs per client lives in src/site. src/kit is shared.
export const SITE = {
  lang: 'nl',
  /** Public address pattern per collection. Must match `urlPattern` in the seed. */
  routes: { pages: '/{slug}', posts: '/blog/{slug}' } as Record<string, string>,
  home: 'home',
  menus: { header: 'primary', footer: 'footer' },
};

export const pathFor = (collection: string, slug: string) =>
  collection === 'pages' && slug === SITE.home ? '/' : (SITE.routes[collection] ?? `/${collection}/{slug}`).replace('{slug}', slug);
