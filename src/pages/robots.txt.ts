// Replaces EmDash's own robots.txt so the AI visibility screen controls it.
import type { APIRoute } from 'astro';
import { getSiteSettings } from 'emdash';
import { BOTS, robotsTxt } from '../kit/bots';
import { getVisibility } from '../kit/settings';

export const GET: APIRoute = async ({ url }) => {
  const [settings, rules] = await Promise.all([getSiteSettings(), getVisibility()]);
  // EmDash's "disallow AI training" switch is still respected.
  if (settings.seo?.disallowAiTraining) {
    rules.blocked = [...new Set([...rules.blocked, ...BOTS.filter((b) => b.group === 'training').map((b) => b.agent)])];
  }
  return new Response(robotsTxt(rules, url.origin), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
  });
};
