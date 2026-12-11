// Crawlers worth deciding about. `use` is what blocking one costs you.
export type Group = 'answer' | 'training';
export interface Bot { agent: string; owner: string; group: Group; use: string }

export const BOTS: Bot[] = [
  { agent: 'OAI-SearchBot', owner: 'OpenAI', group: 'answer', use: 'ChatGPT search results' },
  { agent: 'ChatGPT-User', owner: 'OpenAI', group: 'answer', use: 'Pages a ChatGPT user asks for' },
  { agent: 'Claude-SearchBot', owner: 'Anthropic', group: 'answer', use: 'Claude search results' },
  { agent: 'Claude-User', owner: 'Anthropic', group: 'answer', use: 'Pages a Claude user asks for' },
  { agent: 'PerplexityBot', owner: 'Perplexity', group: 'answer', use: 'Perplexity results' },
  { agent: 'Perplexity-User', owner: 'Perplexity', group: 'answer', use: 'Pages a Perplexity user asks for' },
  { agent: 'Googlebot', owner: 'Google', group: 'answer', use: 'Google Search; Brave follows it too' },
  { agent: 'Bingbot', owner: 'Microsoft', group: 'answer', use: 'Bing and Copilot' },
  { agent: 'Applebot', owner: 'Apple', group: 'answer', use: 'Siri and Spotlight' },
  { agent: 'GPTBot', owner: 'OpenAI', group: 'training', use: 'OpenAI model training' },
  { agent: 'ClaudeBot', owner: 'Anthropic', group: 'training', use: 'Anthropic model training' },
  { agent: 'Google-Extended', owner: 'Google', group: 'training', use: 'Gemini training and grounding' },
  { agent: 'Applebot-Extended', owner: 'Apple', group: 'training', use: 'Apple model training' },
  { agent: 'meta-externalagent', owner: 'Meta', group: 'training', use: 'Meta AI' },
  { agent: 'Amazonbot', owner: 'Amazon', group: 'training', use: 'Amazon assistants' },
  { agent: 'CCBot', owner: 'Common Crawl', group: 'training', use: 'Open dataset many models learn from' },
  { agent: 'Bytespider', owner: 'ByteDance', group: 'training', use: 'ByteDance models' },
];

export interface BotRules {
  blocked: string[];
  /** Microsoft's separate switches, honored from 1 February 2027. */
  bingTraining: 'allow' | 'disallow';
  bingGrounding: 'allow' | 'disallowextended' | 'disallow';
  extraRobots: string;
}

export function robotsTxt(rules: BotRules, origin: string): string {
  const blocked = BOTS.filter((bot) => rules.blocked.includes(bot.agent));
  const training = BOTS.filter((bot) => bot.group === 'training').every((bot) => rules.blocked.includes(bot.agent));
  const lines = [
    'User-agent: *',
    `Content-Signal: search=yes, ai-input=yes, ai-train=${training ? 'no' : 'yes'}`,
    'Allow: /',
    // Images live under /_emdash/, so they are opened again.
    'Allow: /_emdash/api/media/file/',
    'Disallow: /_emdash/',
    ...blocked.flatMap((bot) => ['', `User-agent: ${bot.agent}`, 'Disallow: /']),
    ...(rules.bingTraining === 'disallow' ? ['', 'User-agent: __usage_ai-training', 'Disallow: /'] : []),
  ];
  if (rules.extraRobots.trim()) lines.push('', rules.extraRobots.trim());
  lines.push('', `Sitemap: ${origin}/sitemap.xml`);
  return lines.join('\n') + '\n';
}

export const matchBot = (userAgent: string) => {
  const ua = userAgent.toLowerCase();
  return BOTS.find((bot) => ua.includes(bot.agent.toLowerCase()))?.agent;
};
