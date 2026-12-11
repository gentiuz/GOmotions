// Plain text versions of the site, for AI tools. Built from the same content as the pages.
import { getSiteSettings } from 'emdash';
import { document, portableText, sections } from '../kit/markdown';
import { getVisibility } from '../kit/settings';
import { pathFor } from './config';
import { find, published } from './urls';
import { euro, services, serviceUrl } from './content';

export const markdownPath = (path: string) => (path === '/' ? '/index.md' : `${path.replace(/\/$/, '')}.md`);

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
      const path = pathFor(collection, e.id, e.data.path);
      return `- [${e.data.title}](${origin}${v.markdown ? markdownPath(path) : path})${e.data.excerpt ? `: ${e.data.excerpt}` : ''}`;
    });
    out.push(`## ${heading}\n\n${links.join('\n')}`);
  }
  const offered = await services();
  if (offered.length)
    out.push(`## Services\n\n${offered.map((e) => `- [${e.data.title}](${origin}${serviceUrl(e)}): ${e.data.categorie}, ${euro(e.data.prijs, e.data.prijs_eenheid)}`).join('\n')}`);
  return out.join('\n\n') + '\n';
}

/** Markdown for a public address, or null when there is no such published page. */
export async function markdownFor(path: string, origin: string) {
  const found = await find(path);
  if (found?.type !== 'entry') return null;
  const data = found.entry.data;
  // Drafts and hidden pages are never handed out.
  if (data.status !== 'published' || data.seo?.noIndex) return null;
  if (found.collection === 'diensten') {
    const facts = [data.categorie, data.locatie, data.duur, euro(data.prijs, data.prijs_eenheid)].filter(Boolean).map((f) => `- ${f}`).join('\n');
    return document(data.title, `${origin}${path}`, [data.samenvatting, facts, data.voor_wie, portableText(data.inhoud)].filter(Boolean).join('\n\n'));
  }
  const body = found.collection === 'posts' ? [data.excerpt, portableText(data.content)].filter(Boolean).join('\n\n') : sections(data.content);
  return document(data.title, `${origin}${path}`, body);
}
