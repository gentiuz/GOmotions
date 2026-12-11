// Theme Studio. The preview changes instantly; the site changes only on Publish.
import * as React from 'react';
import { CHOICES, COLOURS, FONTS, PRESETS, TONES, cleanTheme, contrast, isHex, themeCss, toneSet, type ChoiceName, type ColourName, type Mode, type Theme } from '../../kit/theme';
import { CSS } from './style';
import { faces } from '../../kit/fonts';
import { apiFetch } from 'emdash/plugin-utils';
import { Card, call, message, Page } from '../ui';

type Saved = { name: string; theme: Theme };
import { BUSINESS } from '../../site/business';

type State = { published: Theme; draft: Theme; presets: Saved[]; history: { at: string; theme: Theme }[] };

const NAMES: Record<ColourName, [string, string]> = {
  main: ['Main color', 'Buttons, links, the Main background'],
  support_1: ['Support 1', 'Deep color, also drives dark mode'],
  support_2: ['Support 2', 'Second section color'],
  support_3: ['Support 3', 'Light warm color'],
  paper: ['Paper', 'The page itself'],
  ink: ['Ink', 'Text on light backgrounds'],
};
const LABELS: Record<ChoiceName, string> = {
  heading_font: 'Headings', body_font: 'Body', heading_weight: 'Heading weight', body_size: 'Body size',
  type_scale: 'Heading size', corners: 'Corners', buttons: 'Buttons', spacing: 'Space between sections',
  width: 'Page width', motion: 'Animation', default_mode: 'On arrival',
};
const TABS = ['Presets', 'Color', 'Type', 'Shape'] as const;
const WIDTHS = { Desktop: 1280, Tablet: 820, Phone: 390 } as const;
const same = (a: Theme, b: Theme) => JSON.stringify(a) === JSON.stringify(b);

function Seg({ label, value, options, onChange }: { label?: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  return (
    <div>
      {label && <span className="gs-label">{label}</span>}
      <div className="gs-seg">
        {options.map((o) => <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>{o}</button>)}
      </div>
    </div>
  );
}

function Fonts({ label, sample, value, onChange }: { label: string; sample: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <span className="gs-label">{label}</span>
      <div className="gs-fonts">
        {Object.keys(FONTS).map((name) => (
          <button key={name} type="button" aria-pressed={value === name} onClick={() => onChange(name)}>
            <span className="gs-sample" style={{ fontFamily: `"${name} Variable", ${FONTS[name]}` }}>{sample}</span>
            <small>{name}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

function Colour({ name, value, onChange }: { name: ColourName; value: string; onChange: (v: string) => void }) {
  // The box holds what you type; the theme only takes a complete color.
  const [draft, setDraft] = React.useState<string>();
  const [label, hint] = NAMES[name];
  const type = (text: string) => {
    setDraft(text);
    const hex = `#${text.trim().replace(/^#/, '')}`;
    if (isHex(hex)) onChange(hex.toUpperCase());
  };
  return (
    <li>
      <input type="color" aria-label={label} value={value} onChange={(e) => { setDraft(undefined); onChange(e.target.value.toUpperCase()); }} />
      <span><b>{label}</b><small>{hint}</small></span>
      <input className="gs-hex" aria-label={`${label}, hex value`} value={draft ?? value} spellCheck={false}
        onChange={(e) => type(e.target.value)} onBlur={() => setDraft(undefined)} />
    </li>
  );
}

function Studio() {
  const [state, setState] = React.useState<State>();
  const [theme, setTheme] = React.useState<Theme>();
  const [past, setPast] = React.useState<Theme[]>([]);
  const [tab, setTab] = React.useState<(typeof TABS)[number]>('Presets');
  const [mode, setMode] = React.useState<Mode>('light');
  const [device, setDevice] = React.useState<keyof typeof WIDTHS>('Desktop');
  const [path, setPath] = React.useState('/');
  const [paths, setPaths] = React.useState<[string, string][]>([['Home', '/']]);
  const [note, setNote] = React.useState('');
  const [json, setJson] = React.useState('');
  const [name, setName] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [box, setBox] = React.useState({ w: 800, h: 600 });
  const frame = React.useRef<HTMLIFrameElement>(null);
  const stage = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    call<State>('studio', 'state').then((s) => { setState(s); setTheme(s.draft); }).catch((e) => setNote(message(e)));
    // Every published page can be previewed.
    apiFetch('/_emdash/api/content/pages?limit=100&status=published')
      .then((r) => r.json())
      .then((body: any) => {
        const items = (body.data?.items ?? []) as any[];
        const list = items.map((i) => [String(i.data.title), i.data.path || (i.slug === 'home' ? '/' : `/${i.slug}/`)] as [string, string]);
        if (list.length) setPaths(list.sort((a, b) => (a[1] === '/' ? -1 : b[1] === '/' ? 1 : a[0].localeCompare(b[0]))));
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (!stage.current) return;
    const watch = new ResizeObserver(([entry]) => setBox({ w: entry.contentRect.width, h: entry.contentRect.height }));
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, [!!theme]);

  const dirty = !!theme && !!state && !same(theme, state.draft);
  React.useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);

  // Paint the unsaved theme into the preview.
  const paint = React.useCallback(() => {
    const doc = frame.current?.contentDocument;
    if (!doc?.head || !theme) return;
    let style = doc.getElementById('studio-preview');
    if (!style) {
      style = doc.createElement('style');
      style.id = 'studio-preview';
      doc.head.append(style);
    }
    style.textContent = faces() + themeCss(theme) + '#emdash-toolbar,astro-dev-toolbar{display:none!important}';
    doc.documentElement.classList.remove('light', 'dark');
    doc.documentElement.classList.add(mode);
  }, [theme, mode]);
  React.useEffect(paint, [paint]);

  if (!state || !theme) return <Page title="Theme Studio" intro={note || 'Opening the studio.'}>{null}</Page>;

  const change = (next: Partial<Theme>) => {
    setPast((p) => [...p, theme].slice(-50));
    setTheme(cleanTheme({ ...theme, ...next }, theme));
    setNote('');
  };
  const send = async (route: string, body: unknown, done: string) => {
    setBusy(true);
    try {
      setState(await call<State>('studio', route, body));
      setNote(done);
    } catch (e) {
      setNote(message(e));
    }
    setBusy(false);
  };

  const width = WIDTHS[device];
  const height = device === 'Desktop' ? Math.max(700, (box.h * width) / box.w) : device === 'Tablet' ? 1100 : 800;
  const scale = Math.max(0.2, Math.min(1, (box.w - 16) / width, (box.h - 16) / height));
  const presets = [...PRESETS, ...state.presets];

  return (
    <div className="gs">
      <style>{faces() + CSS}</style>
      <header className="gs-top">
        <div>
          <h1>Theme Studio</h1>
          <p role="status">{note || (!same(theme, state.published) ? 'The preview differs from the live site.' : 'This is what the live site looks like.')}</p>
        </div>
        <div className="gs-actions">
          <button type="button" disabled={!past.length} onClick={() => { setTheme(past[past.length - 1]); setPast(past.slice(0, -1)); }}>Undo</button>
          <button type="button" disabled={busy || same(theme, state.published)} onClick={() => change(state.published)}>Back to live</button>
          <button type="button" disabled={busy || !dirty} onClick={() => send('draft', { theme }, 'Draft saved.')}>Save draft</button>
          <button type="button" className="gs-primary" disabled={busy || same(theme, state.published)} onClick={() => send('publish', { theme }, 'Published. The site shows the new theme.')}>Publish</button>
        </div>
      </header>

      <div className="gs-body">
        <aside>
          <nav className="gs-tabs">
            {TABS.map((t) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</button>)}
          </nav>

          {tab === 'Presets' && (
            <>
              <div className="gs-presets">
                {presets.map((p, i) => (
                  <button key={`${p.name}${i}`} type="button" aria-pressed={same(theme, p.theme)} onClick={() => change(p.theme)}>
                    <span className="gs-chips">{COLOURS.map((c) => <i key={c} style={{ background: p.theme[c] }} />)}</span>
                    <b>{p.name}</b>
                  </button>
                ))}
              </div>
              <div className="gs-row">
                <input placeholder="Name this look" aria-label="Preset name" value={name} onChange={(e) => setName(e.target.value)} />
                <button type="button" disabled={!name.trim() || busy} onClick={() => { send('presets', { presets: [...state.presets, { name: name.trim(), theme }] }, 'Preset saved.'); setName(''); }}>Save</button>
              </div>
              {state.history.length > 0 && (
                <div>
                  <span className="gs-label">Earlier published</span>
                  <div className="gs-seg">{state.history.map((h) => <button key={h.at} type="button" onClick={() => change(h.theme)}>{new Date(h.at).toLocaleString()}</button>)}</div>
                </div>
              )}
              <div>
                <span className="gs-label">Move to another site</span>
                <textarea aria-label="Theme JSON" value={json} onChange={(e) => setJson(e.target.value)} />
                <div className="gs-row">
                  <button type="button" onClick={() => { setJson(JSON.stringify(theme)); navigator.clipboard?.writeText(JSON.stringify(theme)).then(() => setNote('Theme copied.'), () => {}); }}>Export</button>
                  <button type="button" disabled={!json.trim()} onClick={() => { try { change(cleanTheme(JSON.parse(json), theme)); setNote('Theme imported into the preview.'); } catch { setNote('That is not valid JSON.'); } }}>Import</button>
                </div>
              </div>
            </>
          )}

          {tab === 'Color' && (
            <>
              <ul className="gs-colours">{COLOURS.map((c) => <Colour key={c} name={c} value={theme[c]} onChange={(v) => change({ [c]: v })} />)}</ul>
              <div>
                <span className="gs-label">Section backgrounds, {mode} mode</span>
                <p className="gs-hint">Light and dark are built from the colors above. Text is adjusted until it is readable.</p>
                <ul className="gs-tones">
                  {TONES.map((tone) => {
                    const s = toneSet(theme, tone, mode);
                    return (
                      <li key={tone} style={{ background: s.bg, color: s.text }}>
                        <b>{tone}</b>
                        <i style={{ background: s.button, color: s.on_button }}>Button</i>
                        <small>{contrast(s.text, s.bg).toFixed(1)} : 1</small>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          )}

          {tab === 'Type' && (
            <>
              <Fonts label="Headings" sample="Wie ben je" value={theme.heading_font} onChange={(v) => change({ heading_font: v })} />
              <Fonts label="Body" sample="Rust en ruimte" value={theme.body_font} onChange={(v) => change({ body_font: v })} />
              {(['heading_weight', 'type_scale', 'body_size'] as const).map((k) => <Seg key={k} label={LABELS[k]} value={theme[k]} options={CHOICES[k]} onChange={(v) => change({ [k]: v })} />)}
            </>
          )}

          {tab === 'Shape' && (['corners', 'buttons', 'spacing', 'width', 'motion', 'default_mode'] as const).map((k) => (
            <Seg key={k} label={LABELS[k]} value={theme[k]} options={CHOICES[k]} onChange={(v) => change({ [k]: v })} />
          ))}
        </aside>

        <section className="gs-preview">
          <div className="gs-toolbar">
            <select aria-label="Page to preview" value={path} onChange={(e) => setPath(e.target.value)}>
              {paths.map(([label, p]) => <option key={p} value={p}>{label}</option>)}
            </select>
            <Seg value={device} options={Object.keys(WIDTHS)} onChange={(v) => setDevice(v as keyof typeof WIDTHS)} />
            <Seg value={mode === 'light' ? 'Light' : 'Dark'} options={['Light', 'Dark']} onChange={(v) => setMode(v.toLowerCase() as Mode)} />
          </div>
          <div className="gs-stage" ref={stage}>
            <div className="gs-device" data-phone={device === 'Phone'} style={{ width: width * scale, height: height * scale }}>
              <iframe ref={frame} title="Preview of the site" src={path} onLoad={paint} style={{ width, height, transform: `scale(${scale})` }} />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Structure() {
  const [note, setNote] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const load = async () => {
    setBusy(true);
    setNote('Working. Downloading the photos can take a minute.');
    try {
      const response = await apiFetch('/api/load-structure', { method: 'POST' });
      const r = await parseResult(response);
      // Fill the business profile once, so structured data and llms.txt have the facts.
      const { settings } = await call<{ settings: any }>('visibility', 'get');
      if (!settings.business.name) await call('visibility', 'save', { settings: { business: BUSINESS } });
      setNote(`Done. ${r.pages} pages added, ${r.alreadyThere} already there, ${r.images} photos stored.${r.missing ? ` ${r.missing} photos could not be fetched: press again.` : ''}`);
    } catch (e) {
      setNote(message(e));
    }
    setBusy(false);
  };
  return (
    <Page title="Site structure" intro="Adds the pages, menus and building blocks from the project. Nothing you have written is overwritten.">
      <Card title="Load pages and menus" note="Safe to press again after an update.">
        <div className="row">
          <button className="main" disabled={busy} onClick={load}>Load structure</button>
          <span role="status">{note}</span>
        </div>
      </Card>
    </Page>
  );
}

async function parseResult(response: Response) {
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `Failed (${response.status}).`);
  return body as { pages: number; alreadyThere: number; images: number; missing: number };
}

export const pages = { '/': Studio, '/structure': Structure };
