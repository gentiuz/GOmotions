// The theme: plain values in, CSS custom properties out. Shared by the site and the
// Theme Studio preview. Every value is checked before it can reach CSS.
const serif = 'Georgia, "Times New Roman", serif';
const sans = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONTS: Record<string, string> = {
  Montserrat: sans, Inter: sans, Manrope: sans, 'Cormorant Garamond': serif, Fraunces: serif,
};
export const COLOURS = ['bg', 'surface', 'text', 'muted', 'line', 'accent', 'on_accent'] as const;
export type ColourName = (typeof COLOURS)[number];
export type Mode = 'light' | 'dark';

export const CHOICES = {
  heading_font: Object.keys(FONTS),
  body_font: Object.keys(FONTS),
  heading_weight: ['300', '400', '500', '600', '700'],
  body_size: ['15', '16', '17', '18', '19'],
  type_scale: ['1.125', '1.2', '1.25', '1.333', '1.414'],
  corners: ['Sharp', 'Soft', 'Round'],
  spacing: ['Compact', 'Regular', 'Airy'],
  width: ['Narrow', 'Regular', 'Wide'],
  motion: ['Off', 'Calm', 'Lively'],
  default_mode: ['Follow device', 'Light', 'Dark'],
} as const;
export type ChoiceName = keyof typeof CHOICES;
export type Theme = Record<`${Mode}_${ColourName}`, string> & Record<ChoiceName, string>;

const palette = (mode: Mode, hexes: string) =>
  Object.fromEntries(hexes.split(' ').map((hex, i) => [`${mode}_${COLOURS[i]}`, `#${hex}`]));
export const make = (light: string, dark: string, choices: Partial<Record<ChoiceName, string>> = {}) =>
  ({
    ...palette('light', light), ...palette('dark', dark),
    heading_font: 'Cormorant Garamond', body_font: 'Montserrat', heading_weight: '600', body_size: '17',
    type_scale: '1.25', corners: 'Soft', spacing: 'Regular', width: 'Regular', motion: 'Calm',
    default_mode: 'Follow device', ...choices,
  }) as Theme;

// A deliberately neutral starting point. The client design is a later phase.
export const DEFAULT_THEME = make('FAFAF8 F0F0EC 18191A 55585A D8D8D2 26292B FAFAF8', '141516 1D1F21 EDEDE8 A6A8AA 34373A EDEDE8 141516');

export const PRESETS: { name: string; theme: Theme }[] = [
  { name: 'GOmotions', theme: make('F4F1F2 EEE3DB 244B70 45607F D9CCC3 B93A19 FFFFFF', '17324A 1E3E5D F4F1F2 C3CEDC 3A5A7B FF9B88 17324A', { type_scale: '1.333', body_size: '18', spacing: 'Airy' }) },
  { name: 'Neutral', theme: DEFAULT_THEME },
  { name: 'Moss and bone', theme: make('F4F1E8 E9E4D6 191B16 515445 D6D1BF 41502A F4F1E8', '121310 1B1D18 ECE8DA ABAB9B 343729 B4C27F 121310') },
  { name: 'Volcanic', theme: make('EEEBE5 E2DED5 171615 4F4C47 CFC9BD 2B2927 EEEBE5', '121211 1D1C1B E8E4DB A39F96 363431 CFE86A 121211', { heading_font: 'Fraunces' }) },
  { name: 'Deep water', theme: make('EDF0EA E0E5DD 10191B 47565A CBD3CC 11454C EDF0EA', '0C1113 141B1E E6EAE5 9BA8AA 283438 7FE3EF 0C1113', { heading_font: 'Manrope', body_font: 'Inter' }) },
];

export const isHex = (value: unknown): value is string => /^#[0-9a-f]{6}$/i.test(String(value));

/** Takes anything, returns a complete and safe theme. */
export function cleanTheme(input: unknown, base: Theme = DEFAULT_THEME): Theme {
  const data = (input ?? {}) as Record<string, unknown>;
  const theme = { ...base } as Record<string, string>;
  for (const mode of ['light', 'dark'] as const)
    for (const name of COLOURS) {
      const value = data[`${mode}_${name}`];
      if (isHex(value)) theme[`${mode}_${name}`] = value.toUpperCase();
    }
  for (const [name, allowed] of Object.entries(CHOICES)) {
    const value = String(data[name]);
    if ((allowed as readonly string[]).includes(value)) theme[name] = value;
  }
  return theme as Theme;
}

const family = (name: string) => `"${name} Variable", ${FONTS[name]}`;

export function themeCss(input: unknown): string {
  const t = cleanTheme(input);
  const colours = COLOURS.map((c) => `--${c.replace('_', '-')}:light-dark(${t[`light_${c}`]},${t[`dark_${c}`]})`);
  const tokens = [
    ...colours,
    `--font-head:${family(t.heading_font)}`,
    `--font-body:${family(t.body_font)}`,
    `--head-weight:${t.heading_weight}`,
    `--body-size:${t.body_size}px`,
    `--scale:${t.type_scale}`,
    `--radius:${{ Sharp: '0px', Soft: '12px', Round: '26px' }[t.corners]}`,
    `--space:${{ Compact: 0.8, Regular: 1, Airy: 1.25 }[t.spacing]}`,
    `--width:${{ Narrow: '64rem', Regular: '76rem', Wide: '90rem' }[t.width]}`,
    `--duration:${{ Off: '0s', Calm: '0.5s', Lively: '0.28s' }[t.motion]}`,
  ].join(';');
  const mode = { 'Follow device': 'light dark', Light: 'light', Dark: 'dark' }[t.default_mode];
  return `:root{color-scheme:${mode};${tokens}}:root.light{color-scheme:light}:root.dark{color-scheme:dark}`;
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

/** Foreground and background pairs that must stay readable (WCAG AA). */
export const PAIRS: [label: string, fg: ColourName, bg: ColourName][] = [
  ['Text on page', 'text', 'bg'], ['Text on panel', 'text', 'surface'], ['Quiet text on page', 'muted', 'bg'],
  ['Quiet text on panel', 'muted', 'surface'], ['Button text', 'on_accent', 'accent'], ['Accent on page', 'accent', 'bg'],
];

/** Moves a colour towards black or white until it reaches the ratio. */
export function readable(fg: string, bg: string, ratio = 4.5): string {
  const target = contrast('#000000', bg) > contrast('#FFFFFF', bg) ? 0 : 255;
  for (let step = 0; step <= 100; step++) {
    const hex = '#' + [1, 3, 5].map((i) => {
      const c = parseInt(fg.slice(i, i + 2), 16);
      return Math.round(c + (target - c) * (step / 100)).toString(16).padStart(2, '0');
    }).join('').toUpperCase();
    if (contrast(hex, bg) >= ratio) return hex;
  }
  return target ? '#FFFFFF' : '#000000';
}
