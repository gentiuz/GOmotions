// The theme: a few base colors in, a complete light and dark design out. Shared by the
// site and the Theme Studio preview. Every value is checked before it can reach CSS.
const serif = 'Georgia, "Times New Roman", serif';
const sans = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONTS: Record<string, string> = {
  Montserrat: sans, Inter: sans, Manrope: sans, 'Cormorant Garamond': serif, Fraunces: serif,
};

export const COLOURS = ['main', 'support_1', 'support_2', 'support_3', 'paper', 'ink'] as const;
export type ColourName = (typeof COLOURS)[number];
/** The backgrounds a section can pick. Named by role, so they stay true when colors change. */
export const TONES = ['Paper', 'Soft', 'Main', 'Support 1', 'Support 2', 'Support 3'] as const;
export type Tone = (typeof TONES)[number];
export type Mode = 'light' | 'dark';

export const CHOICES = {
  heading_font: Object.keys(FONTS),
  body_font: Object.keys(FONTS),
  heading_weight: ['400', '500', '600', '700'],
  body_size: ['16', '17', '18', '19'],
  type_scale: ['1.2', '1.25', '1.333', '1.414'],
  corners: ['Sharp', 'Soft', 'Round'],
  buttons: ['Pill', 'Soft', 'Square'],
  spacing: ['Compact', 'Regular', 'Airy'],
  width: ['Narrow', 'Regular', 'Wide'],
  motion: ['Off', 'Calm', 'Lively'],
  default_mode: ['Follow device', 'Light', 'Dark'],
} as const;
export type ChoiceName = keyof typeof CHOICES;
export type Theme = Record<ColourName, string> & Record<ChoiceName, string>;

export const make = (colours: string, choices: Partial<Record<ChoiceName, string>> = {}) =>
  ({
    ...Object.fromEntries(colours.split(' ').map((hex, i) => [COLOURS[i], `#${hex}`])),
    heading_font: 'Cormorant Garamond', body_font: 'Montserrat', heading_weight: '600', body_size: '17',
    type_scale: '1.333', corners: 'Soft', buttons: 'Pill', spacing: 'Regular', width: 'Regular',
    motion: 'Calm', default_mode: 'Follow device', ...choices,
  }) as Theme;

export const PRESETS: { name: string; theme: Theme }[] = [
  { name: 'Skelet', theme: make('5E5149 3B302A 857A71 DAD4CD EFECE8 2F2521') },
  { name: 'GOmotions', theme: make('FF5839 1F3A5F 2F6F6A E9D8C6 FAF6F1 1D2430') },
  { name: 'GOmotions warm', theme: make('FF5839 4A2E2A 8A5A2B EBD9C3 FBF5EE 2A1F1C', { heading_font: 'Fraunces' }) },
  { name: 'GOmotions deep', theme: make('FF5839 14243D 255A66 D8DDE3 F6F6F4 121A26', { corners: 'Round' }) },
];
export const DEFAULT_THEME = PRESETS[0].theme;

export const isHex = (value: unknown): value is string => /^#[0-9a-f]{6}$/i.test(String(value));

/** Takes anything, returns a complete and safe theme. */
export function cleanTheme(input: unknown, base: Theme = DEFAULT_THEME): Theme {
  const data = (input ?? {}) as Record<string, unknown>;
  const theme = { ...base } as Record<string, string>;
  for (const name of COLOURS) {
    const value = data[name];
    if (isHex(value)) theme[name] = value.toUpperCase();
  }
  for (const [name, allowed] of Object.entries(CHOICES)) {
    const value = String(data[name]);
    if ((allowed as readonly string[]).includes(value)) theme[name] = value;
  }
  return theme as Theme;
}

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a: string, b: string, amount: number) => {
  const to = rgb(b);
  return `#${rgb(a).map((v, i) => Math.round(v + (to[i] - v) * amount).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
};
const luminance = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** The color itself if it reads on every background, otherwise the nearest shade that does. */
export function readable(colour: string, ...on: string[]) {
  const passes = (c: string) => on.every((bg) => contrast(c, bg) >= 4.5);
  for (let step = 0; step <= 20; step++) {
    for (const end of ['#000000', '#FFFFFF']) {
      const next = mix(colour, end, step / 20);
      if (passes(next)) return next;
    }
  }
  return contrast('#000000', on[0]) > contrast('#FFFFFF', on[0]) ? '#000000' : '#FFFFFF';
}

export interface Set { bg: string; surface: string; text: string; muted: string; line: string; link: string; button: string; on_button: string }

/** Everything one section needs, for one tone in one mode. All text passes WCAG AA. */
export function toneSet(t: Theme, tone: Tone, mode: Mode): Set {
  const dark = mode === 'dark';
  const night = mix(t.support_1, '#000000', 0.62);
  const bg = {
    Paper: dark ? night : t.paper,
    Soft: dark ? mix(night, t.support_1, 0.35) : mix(t.paper, t.support_3, 0.55),
    Main: dark ? mix(t.main, '#000000', 0.08) : t.main,
    'Support 1': dark ? mix(t.support_1, '#000000', 0.3) : t.support_1,
    'Support 2': dark ? mix(t.support_2, '#000000', 0.4) : t.support_2,
    'Support 3': dark ? mix(t.support_3, '#000000', 0.76) : t.support_3,
  }[tone];
  const prefer = contrast(t.paper, bg) >= contrast(t.ink, bg) ? t.paper : t.ink;
  const first = readable(prefer, bg);
  // Cards lift away from the text color, so they can only gain contrast.
  const surface = mix(bg, luminance(first) > 0.4 ? '#000000' : '#FFFFFF', 0.12);
  const text = readable(first, bg, surface);
  const quiet = tone === 'Main' ? text : mix(text, bg, 0.2);
  const link = tone === 'Main' ? text : readable(t.main, bg, surface);
  const button = tone === 'Main' ? text : t.main;
  const on = contrast(t.ink, button) >= contrast(t.paper, button) ? t.ink : t.paper;
  return { bg, surface, text, muted: readable(quiet, bg, surface), line: mix(bg, text, 0.18), link, button, on_button: readable(on, button) };
}

const toneClass = (tone: Tone) => `.tone-${tone.toLowerCase().replace(' ', '-')}`;
export const sectionClass = (tone: unknown) =>
  toneClass((TONES as readonly string[]).includes(String(tone)) ? (tone as Tone) : 'Paper').slice(1);

const family = (name: string) => `"${name} Variable", ${FONTS[name]}`;

export function themeCss(input: unknown): string {
  const t = cleanTheme(input);
  const vars = (tone: Tone) => {
    const light = toneSet(t, tone, 'light');
    const dark = toneSet(t, tone, 'dark');
    return (Object.keys(light) as (keyof Set)[]).map((k) => `--${k.replace('_', '-')}:light-dark(${light[k]},${dark[k]})`).join(';');
  };
  const tokens = [
    `--font-head:${family(t.heading_font)}`,
    `--font-body:${family(t.body_font)}`,
    `--head-weight:${t.heading_weight}`,
    `--body-size:${t.body_size}px`,
    `--scale:${t.type_scale}`,
    `--radius:${{ Sharp: '0px', Soft: '14px', Round: '28px' }[t.corners]}`,
    `--button-radius:${{ Pill: '999px', Soft: '10px', Square: '0px' }[t.buttons]}`,
    `--space:${{ Compact: 0.75, Regular: 1, Airy: 1.3 }[t.spacing]}`,
    `--width:${{ Narrow: '64rem', Regular: '74rem', Wide: '88rem' }[t.width]}`,
    `--duration:${{ Off: '0s', Calm: '0.5s', Lively: '0.25s' }[t.motion]}`,
    `--rise:${{ Off: '0', Calm: '1.5rem', Lively: '3rem' }[t.motion]}`,
  ].join(';');
  const mode = { 'Follow device': 'light dark', Light: 'light', Dark: 'dark' }[t.default_mode];
  return [
    `:root{color-scheme:${mode};${tokens}}`,
    `:root.light{color-scheme:light}:root.dark{color-scheme:dark}`,
    `:root,${toneClass('Paper')}{${vars('Paper')}}`,
    ...TONES.slice(1).map((tone) => `${toneClass(tone)}{${vars(tone)}}`),
  ].join('');
}
