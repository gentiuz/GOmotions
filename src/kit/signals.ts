// Settings behind the two Visibility screens. Stored as plugin settings, written only by admins.
import type { BotRules } from './bots';

export interface Business {
  type: 'ProfessionalService' | 'LocalBusiness' | 'Organization';
  name: string; description: string; email: string; phone: string;
  street: string; postalCode: string; city: string; country: string;
  person: string; role: string;
  services: string[]; sameAs: string[]; hours: string[];
}
export interface Visibility extends BotRules {
  yandex: string; pinterest: string; facebook: string;
  cloudflareToken: string;
  indexNow: boolean; indexNowKey: string;
  llms: boolean; llmsIntro: string; markdown: boolean; logBots: boolean;
  business: Business;
  /** Manual presence checklist: item id to done. */
  presence: Record<string, boolean>;
  questions: string[];
  log: { date: string; engine: string; question: string; named: boolean; note: string }[];
}

export const DEFAULTS: Visibility = {
  blocked: [], bingTraining: 'allow', bingGrounding: 'allow', extraRobots: '',
  yandex: '', pinterest: '', facebook: '', cloudflareToken: '',
  indexNow: true, indexNowKey: '', llms: true, llmsIntro: '', markdown: true, logBots: true,
  business: {
    type: 'ProfessionalService', name: '', description: '', email: '', phone: '',
    street: '', postalCode: '', city: '', country: 'NL', person: '', role: '', services: [], sameAs: [], hours: [],
  },
  presence: {}, questions: [], log: [],
};

const text = (value: unknown, max = 2000) => String(value ?? '').trim().slice(0, max);
const token = (value: unknown) => text(value, 200).replace(/[^A-Za-z0-9_\-=.]/g, '');
const list = (value: unknown, max = 50) =>
  (Array.isArray(value) ? value : []).map((v) => text(v, 500)).filter(Boolean).slice(0, max);
const one = <T extends string>(value: unknown, allowed: readonly T[], fallback: T) =>
  allowed.includes(value as T) ? (value as T) : fallback;

/** Takes anything, returns complete and safe settings. */
export function cleanVisibility(input: unknown): Visibility {
  const d = (input ?? {}) as Partial<Visibility>;
  const b = (d.business ?? {}) as Partial<Business>;
  const bool = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback);
  return {
    blocked: list(d.blocked),
    bingTraining: one(d.bingTraining, ['allow', 'disallow'], 'allow'),
    bingGrounding: one(d.bingGrounding, ['allow', 'disallowextended', 'disallow'], 'allow'),
    extraRobots: text(d.extraRobots),
    yandex: token(d.yandex), pinterest: token(d.pinterest), facebook: token(d.facebook),
    cloudflareToken: token(d.cloudflareToken),
    indexNow: bool(d.indexNow, true), indexNowKey: token(d.indexNowKey),
    llms: bool(d.llms, true), llmsIntro: text(d.llmsIntro), markdown: bool(d.markdown, true), logBots: bool(d.logBots, true),
    business: {
      type: one(b.type, ['ProfessionalService', 'LocalBusiness', 'Organization'], 'ProfessionalService'),
      name: text(b.name, 200), description: text(b.description), email: text(b.email, 200), phone: text(b.phone, 60),
      street: text(b.street, 200), postalCode: text(b.postalCode, 30), city: text(b.city, 100), country: text(b.country, 60),
      person: text(b.person, 200), role: text(b.role, 200),
      services: list(b.services), sameAs: list(b.sameAs).filter((u) => u.startsWith('https://')), hours: list(b.hours, 14),
    },
    presence: Object.fromEntries(Object.entries(d.presence ?? {}).slice(0, 40).map(([k, v]) => [text(k, 40), !!v])),
    questions: list(d.questions, 30),
    log: (Array.isArray(d.log) ? d.log : []).slice(-500).map((e) => ({
      date: text(e.date, 10), engine: text(e.engine, 30), question: text(e.question, 500), named: !!e.named, note: text(e.note, 500),
    })),
  };
}

export const PRESENCE: [id: string, label: string][] = [
  ['search_console', 'Google Search Console: sitemap submitted'],
  ['bing_wmt', 'Bing Webmaster Tools: sitemap submitted'],
  ['brave', 'Brave Search: URL submitted at search.brave.com/submit-url'],
  ['gbp', 'Google Business Profile claimed and complete'],
  ['bing_places', 'Bing Places claimed'],
  ['apple', 'Apple Business Connect claimed'],
  ['directories', 'Leading directories for the trade and country'],
  ['linkedin', 'LinkedIn profile or page current'],
  ['reviews', 'A steady way of asking for reviews'],
  ['nap', 'Same name, address and phone everywhere'],
];
