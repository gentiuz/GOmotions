// Readers for the records. Every public fact comes from here, so it is edited in one place.
import { getEmDashCollection, getEmDashReferences } from 'emdash';
import { BUSINESS } from './business';
import { pathFor } from './config';

/** The four groups of services and the page that introduces each. */
export const CATEGORIES = [
  { name: 'Coaching', path: '/coaching/' },
  { name: 'Familieopstellingen', path: '/diensten/familieopstellingen/' },
  { name: 'Relaties', path: '/relaties/' },
  { name: 'Opleidingen & Workshops', path: '/workshops/' },
];

export async function all(collection: string): Promise<any[]> {
  try {
    const { entries, error } = await getEmDashCollection(collection as 'pages', { status: 'published', limit: 200 });
    return error ? [] : entries;
  } catch {
    return [];
  }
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

async function serviceOf(collection: string, entry: any) {
  try {
    return (await getEmDashReferences(collection, entry.data.id, 'dienst')).entries[0] as any;
  } catch {
    return undefined;
  }
}
const withService = (collection: string, list: any[]) =>
  Promise.all(list.map(async (entry) => ({ ...entry, service: await serviceOf(collection, entry) })));

/** Only reviews with consent are ever shown. */
export async function reviews({ onlyHome = false, service = '' } = {}) {
  const list = (await all('reviews')).filter((e) => e.data.toestemming && (!onlyHome || e.data.op_home));
  if (!service) return list;
  return (await withService('reviews', list)).filter((e) => e.service?.id === service);
}

export async function editions(service = '') {
  const today = Date.now() - 86_400_000;
  const list = (await all('edities'))
    .filter((e) => new Date(e.data.einddatum || e.data.startdatum).getTime() >= today)
    .sort((a, b) => +new Date(a.data.startdatum) - +new Date(b.data.startdatum));
  const joined = await withService('edities', list);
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
  };
}
