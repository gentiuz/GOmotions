// Content as Markdown for agents that ask for it. Built from the same fields as the page.
type Node = Record<string, any>;

export function portableText(blocks: unknown): string {
  if (!Array.isArray(blocks)) return '';
  const out: string[] = [];
  for (const block of blocks as Node[]) {
    if (block?._type === 'image') { if (block.alt) out.push(`![${block.alt}](${block.asset?.url ?? ''})`); continue; }
    if (block?._type !== 'block') continue;
    const links = new Map<string, string>((block.markDefs ?? []).map((d: Node) => [d._key, d.href]));
    let line = (block.children ?? []).map((span: Node) => {
      let value = String(span.text ?? '');
      for (const mark of span.marks ?? []) {
        if (mark === 'strong') value = `**${value}**`;
        else if (mark === 'em') value = `*${value}*`;
        else if (links.get(mark)) value = `[${value}](${links.get(mark)})`;
      }
      return value;
    }).join('');
    const heading = /^h([1-6])$/.exec(block.style ?? '');
    if (block.listItem) line = `${block.listItem === 'number' ? '1.' : '-'} ${line}`;
    else if (heading) line = `${'#'.repeat(Number(heading[1]))} ${line}`;
    else if (block.style === 'blockquote') line = `> ${line}`;
    out.push(line);
  }
  return out.join('\n\n');
}

export function sections(blocks: unknown): string {
  if (!Array.isArray(blocks)) return '';
  return (blocks as Node[]).map((b) => {
    const parts: string[] = [];
    if (b.headline) parts.push(`## ${b.headline}`);
    if (b.intro) parts.push(b.intro);
    if (Array.isArray(b.body)) parts.push(portableText(b.body));
    else if (b.body) parts.push(b.body);
    for (const list of [b.items, b.cards, b.steps, b.quotes]) {
      if (!Array.isArray(list)) continue;
      parts.push(list.map((i: Node) => (i.quote ? `> ${i.quote}\n\n${i.name}` : [`### ${i.question ?? i.title}`, i.answer ?? i.text, i.url].filter(Boolean).join('\n\n'))).join('\n\n'));
    }
    const contact = [b.phone, b.email, b.address].filter(Boolean).join('\n');
    if (contact) parts.push(contact);
    if (b.button_label && b.button_url) parts.push(`[${b.button_label}](${b.button_url})`);
    return parts.filter(Boolean).join('\n\n');
  }).filter(Boolean).join('\n\n');
}

export const document = (title: string, url: string, body: string) => `# ${title}\n\n${body}\n\nSource: ${url}\n`.replace(/\n{3,}/g, '\n\n');
