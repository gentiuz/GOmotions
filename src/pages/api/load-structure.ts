// Brings a site that is already set up in line with seed/seed.json.
// Adds what is missing. It does not overwrite content anyone has made.
import type { APIRoute } from 'astro';
import { getEmDashEntry } from 'emdash';
import { applySeed } from 'emdash/seed';
import seed from '../../../seed/seed.json';
import { SITE } from '../../site/config';

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

export const POST: APIRoute = async ({ locals, request }) => {
  const { user, emdash } = locals as any;
  // The custom header cannot be sent from another website without permission.
  if (!user || user.role < 50 || request.headers.get('X-EmDash-Request') !== '1') return json({ error: 'Admins only.' }, 403);
  const data = seed as any;
  const options = { storage: emdash.storage };

  const schema = await applySeed(emdash.db, { version: data.version, blockTypes: data.blockTypes, collections: data.collections }, { ...options, onConflict: 'update' });

  const added = await applySeed(emdash.db, { ...data, blockTypes: undefined }, { ...options, includeContent: true, onConflict: 'skip' });

  // Two cases are safe to write over: the bare first-run home page, and a seeded page
  // whose words are untouched but whose photo failed to download last time.
  const words = (blocks: any[]) => JSON.stringify(blocks.map((b) => [b.headline ?? '', b.intro ?? '', typeof b.body === 'string' ? b.body : '']));
  const repair = [];
  for (const page of data.content.pages) {
    const { entry } = await getEmDashEntry('pages', page.slug);
    const stored = (entry?.data as any)?.content ?? [];
    const placeholder = page.slug === SITE.home && stored.length === 1 && stored[0].headline === 'GOmotions' && !stored[0].intro && !stored[0].image;
    const noPhoto = words(stored) === words(page.data.content) && page.data.content.some((b: any, i: number) => b.image && !stored[i].image);
    if (placeholder || noPhoto) repair.push(page);
  }
  const fixed = repair.length
    ? await applySeed(emdash.db, { version: data.version, collections: data.collections, content: { pages: repair } }, { ...options, includeContent: true, onConflict: 'update' })
    : null;

  // Count what is still without its photo, so a failed download is never silent.
  let missing = 0;
  for (const page of data.content.pages.filter((p: any) => p.data.content.some((b: any) => b.image))) {
    const { entry } = await getEmDashEntry('pages', page.slug);
    const stored = (entry?.data as any)?.content ?? [];
    missing += page.data.content.filter((b: any, i: number) => b.image && !stored[i]?.image).length;
  }

  return json({ pages: added.content.created, alreadyThere: added.content.skipped, sections: schema.blockTypes.created, images: added.media.created + (fixed?.media.created ?? 0), missing });
};
