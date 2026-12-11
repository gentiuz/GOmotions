// The business profile as JSON-LD. Only filled fields are published.
import type { Business } from './signals';

const filled = <T extends Record<string, unknown>>(object: T) =>
  Object.fromEntries(Object.entries(object).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));

export function businessGraph(b: Business, origin: string) {
  if (!b.name) return null;
  const org = `${origin}/#organization`;
  const person = b.person ? `${origin}/#person` : undefined;
  const address = filled({ streetAddress: b.street, postalCode: b.postalCode, addressLocality: b.city });
  const graph: Record<string, unknown>[] = [
    filled({
      '@type': b.type, '@id': org, name: b.name, url: `${origin}/`, description: b.description,
      email: b.email, telephone: b.phone,
      address: Object.keys(address).length ? { '@type': 'PostalAddress', ...address, addressCountry: b.country } : undefined,
      openingHours: b.type === 'Organization' ? undefined : b.hours,
      sameAs: b.sameAs,
      founder: person ? { '@id': person } : undefined,
      hasOfferCatalog: b.services.length
        ? { '@type': 'OfferCatalog', name: 'Services', itemListElement: b.services.map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name } })) }
        : undefined,
    }),
  ];
  if (person) graph.push(filled({ '@type': 'Person', '@id': person, name: b.person, jobTitle: b.role, worksFor: { '@id': org } }));
  return { '@context': 'https://schema.org', '@graph': graph };
}

export const breadcrumbs = (items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
});
