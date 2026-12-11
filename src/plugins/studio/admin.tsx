// Theme Studio. The preview changes instantly; the site changes only on Publish.
import * as React from 'react';
import { CHOICES, COLOURS, PAIRS, PRESETS, cleanTheme, contrast, isHex, readable, themeCss, type ChoiceName, type ColourName, type Mode, type Theme } from '../../kit/theme';
import { faces } from '../../kit/fonts';
import { apiFetch } from 'emdash/plugin-utils';
import { Card, call, message, Page } from '../ui';

type Saved = { name: string; theme: Theme };
import { BUSINESS } from '../../site/business';

type State = { published: Theme; draft: Theme; presets: Saved[]; history: { at: string; theme: Theme }[] };

const LABELS: Record<ColourName, string> = { bg: 'Background', surface: 'Panels', text: 'Text', muted: 'Quiet text', line: 'Lines', accent: 'Accent', on_accent: 'Text on accent' };
const CHOICE_LABELS: Record<ChoiceName, string> = {
  heading_font: 'Heading font', body_font: 'Body font', heading_weight: 'Heading weight', body_size: 'Body size (px)',
  type_scale: 'Heading scale', corners: 'Corners', spacing: 'Spacing', width: 'Page width', motion: 'Motion', default_mode: 'Default mode',
};
const WIDTHS = { Phone: 390, Tablet: 820, Desktop: 1280 } as const;
const same = (a: Theme, b: Theme) => JSON.stringify(a) === JSON.stringify(b);

function Studio() {
  const [state, setState] = React.useState<State>();
  const [theme, setTheme] = React.useState<Theme>();
  const [past, setPast] = React.useState<Theme[]>([]);
  const [mode, setMode] = React.useState<Mode>('light');
  const [device, setDevice] = React.useState<keyof typeof WIDTHS>('Desktop');
  const [path, setPath] = React.useState('/');
  const [note, setNote] = React.useState('');
  const [json, setJson] = React.useState('');
  const [boxWidth, setBoxWidth] = React.useState(900);
  const frame = React.useRef<HTMLIFrameElement>(null);
  const box = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    call<State>('studio', 'state').then((s) => { setState(s); setTheme(s.draft); }).catch((e) => setNote(message(e)));
  }, []);

  React.useEffect(() => {
    if (!box.current) return;
    const watch = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [!!theme]);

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
    style.textContent = faces() + themeCss(theme);
    doc.documentElement.classList.remove('light', 'dark');
    doc.documentElement.classList.add(mode);
  }, [theme, mode]);
  React.useEffect(paint, [paint]);

  if (!state || !theme) return <Page title="Theme Studio" intro={note || 'Loading.'}>{null}</Page>;

  const change = (next: Partial<Theme>) => {
    setPast((p) => [...p, theme].slice(-50));
    setTheme(cleanTheme({ ...theme, ...next }, theme));
    setNote('');
  };
  const send = async (route: string, body: unknown, done: string) => {
    try {
      setState(await call<State>('studio', route, body));
      setNote(done);
    } catch (e) {
      setNote(message(e));
    }
  };
  const failing = (['light', 'dark'] as const).flatMap((m) =>
    PAIRS.map(([label, fg, bg]) => ({ m, label, fg, bg, ratio: contrast(theme[`${m}_${fg}`], theme[`${m}_${bg}`]) }))
      .filter((c) => c.ratio < 4.5));
  const width = WIDTHS[device];
  const scale = Math.min(1, boxWidth / width);

  return (
    <Page title="Theme Studio" intro="Try anything. The site changes only when you press Publish.">
      <Card title="Preview">
        <div className="row">
          {(Object.keys(WIDTHS) as (keyof typeof WIDTHS)[]).map((d) => <button key={d} aria-pressed={d === device} onClick={() => setDevice(d)}>{d}</button>)}
          {(['light', 'dark'] as const).map((m) => <button key={m} aria-pressed={m === mode} onClick={() => setMode(m)}>{m === 'light' ? 'Light' : 'Dark'}</button>)}
          <input style={{ width: '14rem' }} aria-label="Page to preview" defaultValue={path}
            onKeyDown={(e) => { if (e.key === 'Enter' && e.currentTarget.value.startsWith('/') && !e.currentTarget.value.startsWith('//')) setPath(e.currentTarget.value); }} />
        </div>
        <div ref={box} style={{ height: 520, overflow: 'hidden' }}>
          <iframe ref={frame} title="Preview" src={path} onLoad={paint}
            style={{ width, height: 520 / scale, transform: `scale(${scale})`, transformOrigin: 'top left', border: 0 }} />
        </div>
      </Card>

      <Card title="Presets" note="A starting point. Everything below stays editable.">
        <div className="row">
          {PRESETS.map((p) => <button key={p.name} aria-pressed={same(p.theme, theme)} onClick={() => change(p.theme)}>{p.name}</button>)}
          {state.presets.map((p) => (
            <span key={p.name} className="row" style={{ gap: 2 }}>
              <button aria-pressed={same(p.theme, theme)} onClick={() => change(p.theme)}>{p.name}</button>
              <button aria-label={`Delete ${p.name}`} onClick={() => send('presets', { presets: state.presets.filter((x) => x.name !== p.name) }, 'Preset deleted.')}>×</button>
            </span>
          ))}
          <button onClick={() => {
            const name = window.prompt('Name for this preset')?.trim();
            if (name) send('presets', { presets: [...state.presets.filter((x) => x.name !== name), { name, theme }] }, 'Preset saved.');
          }}>Save current as preset</button>
        </div>
      </Card>

      <Card title={`Colors: ${mode} mode`} note="Switch light or dark above. Type or paste a hex value.">
        <div className="grid">
          {COLOURS.map((c) => {
            const key = `${mode}_${c}` as const;
            return (
              <label key={key}>
                {LABELS[c]}
                <span className="row" style={{ flexWrap: 'nowrap' }}>
                  <input type="color" value={theme[key].toLowerCase()} onChange={(e) => change({ [key]: e.target.value })} />
                  <input key={theme[key]} defaultValue={theme[key]} maxLength={7} onChange={(e) => {
                    const value = e.target.value.trim().replace(/^#?/, '#');
                    if (isHex(value)) change({ [key]: value });
                  }} />
                </span>
              </label>
            );
          })}
        </div>
        {failing.length ? (
          <div>
            {failing.map((f) => (
              <div className="row" key={f.m + f.label}>
                <span className="bad">{f.m === 'light' ? 'Light' : 'Dark'}: {f.label} is {f.ratio.toFixed(2)}:1 (needs 4.5:1)</span>
                <button onClick={() => change({ [`${f.m}_${f.fg}`]: readable(theme[`${f.m}_${f.fg}`], theme[`${f.m}_${f.bg}`]) })}>Fix</button>
              </div>
            ))}
          </div>
        ) : <p>All text pairs pass WCAG AA in both modes.</p>}
      </Card>

      <Card title="Type, shape and motion">
        <div className="grid">
          {(Object.keys(CHOICES) as ChoiceName[]).map((name) => (
            <label key={name}>
              {CHOICE_LABELS[name]}
              <select value={theme[name]} onChange={(e) => change({ [name]: e.target.value })}>
                {CHOICES[name].map((v) => <option key={v}>{v}</option>)}
              </select>
            </label>
          ))}
        </div>
      </Card>

      <Card title="Reuse and history" note="Copy the JSON to carry a theme to another client site, or paste one here.">
        <div className="row">
          <button onClick={() => { setJson(JSON.stringify(theme, null, 2)); navigator.clipboard?.writeText(JSON.stringify(theme)).then(() => setNote('Theme JSON copied.'), () => {}); }}>Export JSON</button>
          <button disabled={!json} onClick={() => { try { change(cleanTheme(JSON.parse(json), theme)); setNote('Theme imported into the preview.'); } catch { setNote('That is not valid JSON.'); } }}>Import JSON</button>
          <button onClick={() => navigator.clipboard?.writeText(themeCss(theme)).then(() => setNote('CSS copied.'), () => setJson(themeCss(theme)))}>Copy CSS variables</button>
        </div>
        <textarea aria-label="Theme JSON" value={json} onChange={(e) => setJson(e.target.value)} />
        {state.history.length > 0 && (
          <div className="row">
            <span>Earlier published versions:</span>
            {state.history.map((h) => <button key={h.at} onClick={() => change(h.theme)}>{new Date(h.at).toLocaleString()}</button>)}
          </div>
        )}
      </Card>

      <div className="bar">
        <button className="main" disabled={same(theme, state.published)} onClick={() => {
          if (!failing.length || window.confirm(`${failing.length} contrast checks fail. Publish anyway?`)) send('publish', { theme }, 'Published. The site shows the new theme.');
        }}>Publish</button>
        <button disabled={same(theme, state.draft)} onClick={() => send('draft', { theme }, 'Draft saved.')}>Save draft</button>
        <button disabled={!past.length} onClick={() => { setTheme(past[past.length - 1]); setPast(past.slice(0, -1)); }}>Undo</button>
        <button disabled={same(theme, state.published)} onClick={() => change(state.published)}>Back to published</button>
        <span role="status">{note}</span>
      </div>
    </Page>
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
