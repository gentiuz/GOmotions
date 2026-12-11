import assert from 'node:assert/strict';
import { test } from 'node:test';
import { robotsTxt, matchBot } from '../src/kit/bots.ts';
import { portableText } from '../src/kit/markdown.ts';
import { businessGraph } from '../src/kit/schema.ts';
import { cleanVisibility, DEFAULTS } from '../src/kit/signals.ts';
import { cleanTheme, contrast, PAIRS, PRESETS, readable, themeCss } from '../src/kit/theme.ts';

test('every preset passes WCAG AA in both modes', () => {
  for (const { name, theme } of PRESETS)
    for (const mode of ['light', 'dark'])
      for (const [label, fg, bg] of PAIRS)
        assert.ok(contrast(theme[`${mode}_${fg}`], theme[`${mode}_${bg}`]) >= 4.5, `${name} ${mode}: ${label}`);
});

test('nothing unchecked reaches the CSS', () => {
  const css = themeCss({ light_bg: 'red;}body{display:none', body_font: '</style>', corners: 'x' });
  assert.ok(!css.includes('display:none') && !css.includes('</style>'));
  assert.equal(cleanTheme({ light_bg: '#abcdef' }).light_bg, '#ABCDEF');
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
  for (const menu of seed.menus) for (const item of menu.items) assert.ok(paths.includes(item.url), item.url);
});
