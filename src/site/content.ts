// Readers for the records. Every public fact comes from here, so it is edited in one place.
import { getEmDashCollection } from 'emdash';
import { BUSINESS } from './business';
import { pathFor } from './config';

/** The four groups of services and the page that introduces each. */
export const CATEGORIES = [
  { name: 'Coaching', path: '/coaching/' },
  { name: 'Familieopstellingen', path: '/diensten/familieopstellingen/' },
  { name: 'Relaties', path: '/relaties/' },
  { name: 'Opleidingen & Workshops', path: '/workshops/' },
];

// Read once and kept for a few seconds, so a page with many sections asks the database once per collection.
const memo = new Map<string, { at: number; list: Promise<any[]> }>();
export function all(collection: string): Promise<any[]> {
  const hit = memo.get(collection);
  if (hit && Date.now() - hit.at < 15_000) return hit.list;
  const list = (async () => {
    try {
      const { entries, error } = await getEmDashCollection(collection as 'pages', { status: 'published', limit: 200 });
      return error ? [] : entries;
    } catch {
      return [];
    }
  })();
  memo.set(collection, { at: Date.now(), list });
  return list;
}

const order = (a: any, b: any) => (a.data.volgorde ?? 99) - (b.data.volgorde ?? 99) || String(a.data.title).localeCompare(b.data.title, 'nl');
export const services = async (category?: string) =>
  (await all('diensten')).filter((e) => !category || e.data.categorie === category).sort(order);
export const serviceUrl = (e: any) => pathFor('diensten', e.id, e.data.path);

export const euro = (value: unknown, unit?: string) =>
  typeof value === 'number'
    ? `${new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(value)}${unit ? ` ${unit}` : ''}`
    : 'Op aanvraag';
export const day = (value: unknown) =>
  value ? new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' }).format(new Date(value as string)) : '';

// Linked by the service's slug, a plain field that can be set in the admin and over MCP alike.
const withService = async (list: any[]) => {
  const known = await all('diensten');
  return list.map((entry) => ({ ...entry, service: known.find((s) => s.id === entry.data.dienst_slug) }));
};

/** Only reviews with consent are ever shown. */
export async function reviews({ onlyHome = false, service = '' } = {}) {
  const list = (await all('reviews')).filter((e) => e.data.toestemming && (!onlyHome || e.data.op_home));
  if (!service) return list;
  return (await withService(list)).filter((e) => e.service?.id === service);
}

export async function editions(service = '') {
  const today = Date.now() - 86_400_000;
  const list = (await all('edities'))
    .filter((e) => new Date(e.data.einddatum || e.data.startdatum).getTime() >= today)
    .sort((a, b) => +new Date(a.data.startdatum) - +new Date(b.data.startdatum));
  const joined = await withService(list);
  return service ? joined.filter((e) => e.service?.id === service) : joined;
}

export async function business() {
  const d = (await all('bedrijfsgegevens'))[0]?.data;
  if (!d) return BUSINESS;
  return {
    ...BUSINESS,
    name: d.title || BUSINESS.name,
    person: d.persoon || BUSINESS.person,
    role: d.rol || BUSINESS.role,
    description: d.omschrijving || BUSINESS.description,
    phone: d.telefoon || BUSINESS.phone,
    email: d.email || BUSINESS.email,
    street: d.straat || BUSINESS.street,
    postalCode: d.postcode || BUSINESS.postalCode,
    city: d.plaats || BUSINESS.city,
    kvk: d.kvk || '', slogan: d.slogan || '', hours: d.openingstijden || '', header_knop: d.header_knop || 'kennismaken',
    social: [['Instagram', d.instagram], ['LinkedIn', d.linkedin], ['Facebook', d.facebook], ['YouTube', d.youtube]].filter(([, url]) => url) as [string, string][],
  };
}

const digits = (value: string) => value.replace(/\D/g, '');

/** One button, defined once under Acties. Blocks, header and footer all point at its slug. */
export interface Action { label: string; href: string; style: 'solid' | 'outline' | 'link'; external: boolean; kind: string; text: string }
export async function actions(): Promise<Record<string, Action>> {
  const [list, company] = await Promise.all([all('acties'), business()]);
  const out: Record<string, Action> = {};
  for (const { id, data: d } of list) {
    const kind = String(d.soort || 'Pagina of link');
    const text = String(d.bericht || '');
    const href =
      kind === 'WhatsApp' ? `https://wa.me/${digits(company.phone)}${text ? `?text=${encodeURIComponent(text)}` : ''}`
      : kind === 'E-mail' ? `mailto:${company.email}`
      : kind === 'Telefoon' ? `tel:+${digits(company.phone)}`
      : String(d.bestemming || '/contact/');
    out[id] = { label: d.knoptekst || d.title, href, style: d.stijl === 'Omlijnd' ? 'outline' : d.stijl === 'Geschreven' ? 'link' : 'solid', external: /^https?:/.test(href), kind, text };
  }
  return out;
}
export const action = async (slug?: string) => (slug ? (await actions())[slug] : undefined);
/** The message templates behind the WhatsApp pop-out: every action of the kind WhatsApp. */
export const templates = async () => Object.values(await actions()).filter((a) => a.kind === 'WhatsApp');
