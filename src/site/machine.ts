// Plain text versions of the site, for AI tools. Built from the same content as the pages.
import { getEmDashCollection, getEmDashEntry, getSiteSettings } from 'emdash';
import { document, portableText, sections } from '../kit/markdown';
import { getVisibility } from '../kit/settings';
import { pathFor, SITE } from './config';

const published = async (collection: 'pages' | 'posts') => {
  const { entries } = await getEmDashCollection(collection, { status: 'published', limit: 200 });
  return entries.filter((e: any) => !e.data.seo?.noIndex);
};

export async function llmsTxt(origin: string) {
  const [v, settings] = await Promise.all([getVisibility(), getSiteSettings()]);
  if (!v.llms) return null;
  const b = v.business;
  const out = [`# ${b.name || settings.title || 'Website'}`];
  const intro = v.llmsIntro || b.description || settings.tagline;
  if (intro) out.push(`> ${intro}`);
  const facts = [
    b.person && `Run by: ${b.person}${b.role ? `, ${b.role}` : ''}`,
    b.services.length && `Services: ${b.services.join(', ')}`,
    b.city && `Location: ${[b.street, b.postalCode, b.city].filter(Boolean).join(', ')}`,
    b.email && `Email: ${b.email}`,
    b.phone && `Phone: ${b.phone}`,
  ].filter(Boolean);
  if (facts.length) out.push(facts.map((f) => `- ${f}`).join('\n'));
  for (const [collection, heading] of [['pages', 'Pages'], ['posts', 'Posts']] as const) {
    const entries = await published(collection);
    if (!entries.length) continue;
    const links = entries.map((e: any) => {
      const path = pathFor(collection, e.id);
      const target = v.markdown ? `${path === '/' ? '/index' : path}.md` : path;
      return `- [${e.data.title}](${origin}${target})${e.data.excerpt ? `: ${e.data.excerpt}` : ''}`;
    });
    out.push(`## ${heading}\n\n${links.join('\n')}`);
  }
  return out.join('\n\n') + '\n';
}

/** Markdown for a public path, or null when there is no such published page. */
export async function markdownFor(path: string, origin: string) {
  const post = /^\/blog\/([^/]+)$/.exec(path);
  const page = path === '/' ? SITE.home : /^\/([^/]+)$/.exec(path)?.[1];
  const [collection, slug] = post ? (['posts', post[1]] as const) : (['pages', page] as const);
  if (!slug) return null;
  const { entry } = await getEmDashEntry(collection, decodeURIComponent(slug));
  const data = entry?.data as any;
  // Drafts and hidden pages are never handed out.
  if (!data || data.status !== 'published' || data.seo?.noIndex) return null;
  const body = collection === 'posts' ? [data.excerpt, portableText(data.content)].filter(Boolean).join('\n\n') : sections(data.content);
  return document(data.title, `${origin}${path}`, body);
}
