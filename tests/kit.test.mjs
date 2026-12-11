import assert from 'node:assert/strict';
import { test } from 'node:test';
import { robotsTxt, matchBot } from '../src/kit/bots.ts';
import { portableText } from '../src/kit/markdown.ts';
import { businessGraph } from '../src/kit/schema.ts';
import { cleanVisibility, DEFAULTS } from '../src/kit/signals.ts';
import { cleanTheme, contrast, PRESETS, readable, themeCss, TONES, toneSet } from '../src/kit/theme.ts';

test('every tone of every preset and of hostile colors passes WCAG AA', () => {
  const hostile = ['#FFFFFF', '#000000', '#808080', '#FF5839', '#FFFF00', '#0000FF'];
  const themes = [...PRESETS.map((p) => p.theme), ...hostile.map((c) => cleanTheme({ main: c, support_1: c, support_2: c, support_3: c })),
    ...hostile.map((c) => cleanTheme({ paper: c, ink: c }))];
  for (const theme of themes)
    for (const mode of ['light', 'dark'])
      for (const tone of TONES) {
        const s = toneSet(theme, tone, mode);
        for (const [fg, bg] of [[s.text, s.bg], [s.text, s.surface], [s.muted, s.bg], [s.muted, s.surface], [s.link, s.bg], [s.on_button, s.button]])
          assert.ok(contrast(fg, bg) >= 4.5, `${theme.main} ${mode} ${tone}: ${fg} on ${bg}`);
      }
});

test('nothing unchecked reaches the CSS', () => {
  const css = themeCss({ main: 'red;}body{display:none', body_font: '</style>', corners: 'x' });
  assert.ok(!css.includes('display:none') && !css.includes('</style>'));
  assert.equal(cleanTheme({ main: '#abcdef' }).main, '#ABCDEF');
});

test('readable() reaches the ratio', () => {
  assert.ok(contrast(readable('#999999', '#FFFFFF'), '#FFFFFF') >= 4.5);
});

test('robots.txt follows the rules', () => {
  const txt = robotsTxt({ ...DEFAULTS, blocked: ['GPTBot'], bingTraining: 'disallow' }, 'https://x.nl');
  assert.match(txt, /User-agent: GPTBot\nDisallow: \//);
  assert.match(txt, /User-agent: __usage_ai-training\nDisallow: \//);
  assert.match(txt, /Sitemap: https:\/\/x\.nl\/sitemap\.xml/);
  assert.doesNotMatch(robotsTxt(DEFAULTS, 'https://x.nl'), /Disallow: \/\n/);
});

test('settings are cleaned', () => {
  const s = cleanVisibility({ yandex: 'a"><script>', business: { sameAs: ['javascript:alert(1)', 'https://ok.nl'] } });
  assert.equal(s.yandex, 'ascript');
  assert.deepEqual(s.business.sameAs, ['https://ok.nl']);
  assert.equal(businessGraph(s.business, 'https://x.nl'), null);
});

test('crawlers and markdown', () => {
  assert.equal(matchBot('Mozilla/5.0 (compatible; Claude-SearchBot/1.0)'), 'Claude-SearchBot');
  assert.equal(portableText([{ _type: 'block', style: 'h2', children: [{ text: 'Hi', marks: ['strong'] }] }]), '## **Hi**');
});

test('every seeded address is unique and every menu link resolves', async () => {
  const seed = JSON.parse((await import('node:fs')).readFileSync(new URL('../seed/seed.json', import.meta.url)));
  const paths = seed.content.pages.map((p) => p.data.path ?? (p.slug === 'home' ? '/' : `/${p.slug}/`));
  assert.equal(new Set(paths).size, paths.length);
  const links = (items) => items.flatMap((i) => [i.url, ...links(i.children ?? [])]);
  for (const menu of seed.menus) for (const url of links(menu.items)) if (url !== '/blog/') assert.ok(paths.includes(url), url);
});
