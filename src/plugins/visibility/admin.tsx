import * as React from 'react';
import { apiFetch, parseApiResponse } from 'emdash/plugin-utils';
import { BOTS, robotsTxt, type Group } from '../../kit/bots';
import { PRESENCE, type Business, type Visibility } from '../../kit/signals';
import { Card, Check, Field, Page, call, message } from '../ui';

type Put = <K extends keyof Visibility>(key: K, value: Visibility[K]) => void;

function useSettings() {
  const [settings, setSettings] = React.useState<Visibility>();
  const [dirty, setDirty] = React.useState<(keyof Visibility)[]>([]);
  const [note, setNote] = React.useState('');
  const [lastSubmit, setLast] = React.useState<{ at: string; sent: number; status: number } | null>(null);
  React.useEffect(() => {
    call<{ settings: Visibility; lastSubmit: any }>('visibility', 'get')
      .then((r) => { setSettings(r.settings); setLast(r.lastSubmit); })
      .catch((e) => setNote(message(e)));
  }, []);
  const set: Put = (key, value) => {
    setSettings((s) => s && { ...s, [key]: value });
    setDirty((d) => (d.includes(key) ? d : [...d, key]));
    setNote('');
  };
  const save = async () => {
    const changes = Object.fromEntries(dirty.map((k) => [k, settings![k]]));
    const result = await call<{ settings: Visibility }>('visibility', 'save', { settings: changes });
    setSettings(result.settings);
    setDirty([]);
  };
  return { settings, set, save, dirty: dirty.length > 0, note, setNote, lastSubmit };
}

/* ───────── Search engines ───────── */

// Google and Bing codes are EmDash's own settings, so they are read and written there.
function useCoreSeo() {
  const [seo, setSeo] = React.useState<{ googleVerification?: string; bingVerification?: string }>();
  const [changed, setChanged] = React.useState(false);
  React.useEffect(() => {
    apiFetch('/_emdash/api/settings').then((r) => parseApiResponse<any>(r)).then((d) => setSeo(d.seo ?? {})).catch(() => setSeo({}));
  }, []);
  return {
    seo, changed,
    set: (key: 'googleVerification' | 'bingVerification', value: string) => { setSeo((s) => ({ ...s, [key]: value })); setChanged(true); },
    save: async () => {
      if (!changed) return;
      // Read again so other SEO settings are not overwritten.
      const current = await parseApiResponse<any>(await apiFetch('/_emdash/api/settings'));
      await parseApiResponse(await apiFetch('/_emdash/api/settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seo: { ...current.seo, googleVerification: seo?.googleVerification?.trim() ?? '', bingVerification: seo?.bingVerification?.trim() ?? '' } }),
      }));
      setChanged(false);
    },
  };
}

/** Accepts the whole meta tag as the console shows it, or just the code. */
const code = (value: string) => /content=["']([^"']+)["']/.exec(value)?.[1] ?? value.trim();

function Search() {
  const { settings: s, set, save, dirty, note, setNote, lastSubmit } = useSettings();
  const core = useCoreSeo();
  if (!s || !core.seo) return <Page title="Search engines" intro={note || 'Loading.'}>{null}</Page>;
  const origin = window.location.origin;
  const link = (href: string, text: string) => <a href={href} target="_blank" rel="noreferrer">{text}</a>;

  return (
    <Page title="Search engines" intro="Prove you own the site, hand over the sitemap, and tell engines when something changes.">
      <Card title="Ownership codes" note="Paste the code, or the whole meta tag, from each console. Save, then press Verify there.">
        <div className="grid">
          <label>Google
            <input value={core.seo.googleVerification ?? ''} onChange={(e) => core.set('googleVerification', code(e.target.value))} />
            <small>{link('https://search.google.com/search-console', 'Search Console')} (URL prefix property, HTML tag)</small>
          </label>
          <label>Bing
            <input value={core.seo.bingVerification ?? ''} onChange={(e) => core.set('bingVerification', code(e.target.value))} />
            <small>{link('https://www.bing.com/webmasters', 'Webmaster Tools')} (can also import from Google)</small>
          </label>
          <Field label="Yandex" value={s.yandex} onChange={(v) => set('yandex', code(v))} />
          <Field label="Pinterest" value={s.pinterest} onChange={(v) => set('pinterest', code(v))} />
          <Field label="Meta (Facebook, Instagram)" value={s.facebook} onChange={(v) => set('facebook', code(v))} />
        </div>
      </Card>

      <Card title="Sitemap" note="Submit this address in every console. It updates itself.">
        <div className="row">
          <code>{origin}/sitemap.xml</code>
          <button onClick={() => navigator.clipboard?.writeText(`${origin}/sitemap.xml`).then(() => setNote('Copied.'), () => {})}>Copy</button>
          {link('/sitemap.xml', 'Open')}
          {link('https://search.brave.com/submit-url', 'Submit to Brave')}
        </div>
      </Card>

      <Card title="IndexNow" note="Tells Bing and other IndexNow engines about a change within minutes. Google does not take part.">
        <Check label="Send pages automatically when published or unpublished" checked={s.indexNow} onChange={(v) => set('indexNow', v)} />
        <p>Key file: {link(`/${s.indexNowKey}.txt`, `/${s.indexNowKey}.txt`)}</p>
        <div className="row">
          <button disabled={dirty} onClick={async () => {
            try {
              const r = await call<{ sent: number; status?: number; reason?: string }>('visibility', 'submit');
              setNote(r.reason ?? `Sent ${r.sent} addresses (response ${r.status}).`);
            } catch (e) { setNote(message(e)); }
          }}>Submit all published pages now</button>
          {lastSubmit && <span>Last: {new Date(lastSubmit.at).toLocaleString()}, {lastSubmit.sent} address(es), response {lastSubmit.status}</span>}
        </div>
      </Card>

      <Card title="Visitor statistics" note="Cloudflare Web Analytics: free, no cookies, no consent banner needed for it.">
        <Field label="Web Analytics token" value={s.cloudflareToken} onChange={(v) => set('cloudflareToken', /"token":\s*"([^"]+)"/.exec(v)?.[1] ?? v.trim())}
          hint="Cloudflare dashboard, Web Analytics, add the site, paste the token or the whole snippet. Leave empty if Cloudflare already injects it." />
      </Card>

      <div className="bar">
        <button className="main" disabled={!dirty && !core.changed} onClick={async () => {
          try { if (dirty) await save(); await core.save(); setNote('Saved.'); } catch (e) { setNote(message(e)); }
        }}>Save</button>
        <span role="status">{note}</span>
      </div>
    </Page>
  );
}

/* ───────── AI visibility ───────── */

function Bots({ s, set }: { s: Visibility; set: Put }) {
  const toggle = (agents: string[], allow: boolean) =>
    set('blocked', allow ? s.blocked.filter((a) => !agents.includes(a)) : [...new globalThis.Set([...s.blocked, ...agents])]);
  const table = (group: Group, title: string, note: string) => {
    const bots = BOTS.filter((b) => b.group === group);
    return (
      <Card title={title} note={note}>
        <div className="row">
          <button onClick={() => toggle(bots.map((b) => b.agent), true)}>Allow all</button>
          <button onClick={() => toggle(bots.map((b) => b.agent), false)}>Block all</button>
        </div>
        <div className="grid">
          {bots.map((b) => (
            <Check key={b.agent} checked={!s.blocked.includes(b.agent)} onChange={(v) => toggle([b.agent], v)}
              label={<>{b.agent} <small>({b.owner}: {b.use})</small></>} />
          ))}
        </div>
        {group === 'answer' && bots.some((b) => s.blocked.includes(b.agent)) && <p className="warn">A blocked crawler here means that service can no longer show or cite this site.</p>}
      </Card>
    );
  };
  return (
    <>
      {table('answer', 'Answers and search (ticked = allowed)', 'These bring visitors and citations. Keep them allowed unless you have a reason.')}
      {table('training', 'Model training (ticked = allowed)', 'Your call per client. Blocking is a request that well-behaved crawlers follow.')}
      <Card title="Microsoft AI preferences" note="Separate from Bing search ranking. Microsoft honors these from 1 February 2027.">
        <div className="grid">
          <label>Training
            <select value={s.bingTraining} onChange={(e) => set('bingTraining', e.target.value as Visibility['bingTraining'])}>
              <option value="allow">Allow</option><option value="disallow">Disallow</option>
            </select>
          </label>
          <label>Use in AI answers (Bing, Copilot, Microsoft 365)
            <select value={s.bingGrounding} onChange={(e) => set('bingGrounding', e.target.value as Visibility['bingGrounding'])}>
              <option value="allow">Allow</option><option value="disallowextended">Microsoft products only</option><option value="disallow">Disallow</option>
            </select>
          </label>
        </div>
      </Card>
      <Card title="robots.txt">
        <Field label="Extra lines (advanced)" area value={s.extraRobots} onChange={(v) => set('extraRobots', v)} />
        <pre style={{ overflow: 'auto', maxHeight: 220 }}>{robotsTxt(s, window.location.origin)}</pre>
      </Card>
    </>
  );
}

const lines = (v: string) => v.split('\n');

function Profile({ s, set }: { s: Visibility; set: Put }) {
  const b = s.business;
  const put = <K extends keyof Business>(key: K, value: Business[K]) => set('business', { ...b, [key]: value });
  const text = (key: keyof Business, label: string, hint?: string) => <Field label={label} hint={hint} value={b[key] as string} onChange={(v) => put(key, v)} />;
  const many = (key: 'services' | 'sameAs' | 'hours', label: string, hint: string) =>
    <Field label={label} hint={hint} area value={b[key].join('\n')} onChange={(v) => put(key, lines(v))} />;
  return (
    <Card title="Business profile" note="The facts every engine should agree on. Published as structured data and in llms.txt. Nothing is published until the name is filled.">
      <div className="grid">
        <label>Type
          <select value={b.type} onChange={(e) => put('type', e.target.value as Business['type'])}>
            <option value="ProfessionalService">Professional service</option><option value="LocalBusiness">Local business</option><option value="Organization">Organization</option>
          </select>
        </label>
        {text('name', 'Business name')}{text('person', 'Founder or practitioner')}{text('role', 'Their title')}
        {text('email', 'Email')}{text('phone', 'Phone')}{text('street', 'Street')}{text('postalCode', 'Postal code')}{text('city', 'City')}{text('country', 'Country code')}
      </div>
      <Field label="What you do, in one or two plain sentences" area value={b.description} onChange={(v) => put('description', v)} />
      <div className="grid">
        {many('services', 'Services', 'One per line')}
        {many('sameAs', 'Profiles elsewhere', 'One https address per line: LinkedIn, Instagram, directory pages')}
        {many('hours', 'Opening hours', 'One per line, like Mo-Fr 09:00-17:00')}
      </div>
    </Card>
  );
}

function Crawls() {
  const [rows, setRows] = React.useState<{ bot: string; hits: number; pages: number; last: string }[]>();
  React.useEffect(() => { call<{ bots: any[] }>('visibility', 'hits').then((r) => setRows(r.bots)).catch(() => setRows([])); }, []);
  return (
    <Card title="Crawler visits, last 30 days" note="Counted by user agent, which can be faked. Zero visits from an answer engine after a few weeks is worth investigating, for example Cloudflare bot blocking.">
      {rows?.length ? (
        <table>
          <thead><tr><th>Crawler</th><th>Visits</th><th>Pages</th><th>Last seen</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.bot}><td>{r.bot}</td><td>{r.hits}</td><td>{r.pages}</td><td>{r.last}</td></tr>)}</tbody>
        </table>
      ) : <p>{rows ? 'No known crawler has visited yet.' : 'Loading.'}</p>}
    </Card>
  );
}

const ENGINES = ['ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Google AI', 'Copilot', 'Brave'];

function Tracking({ s, set }: { s: Visibility; set: Put }) {
  const [entry, setEntry] = React.useState({ engine: ENGINES[0], question: '', named: false, note: '' });
  const question = entry.question || s.questions.find(Boolean) || '';
  return (
    <>
      <Card title="Presence off the site" note="Engines trust what others confirm. Tick what is done.">
        {PRESENCE.map(([id, label]) => <Check key={id} label={label} checked={!!s.presence[id]} onChange={(v) => set('presence', { ...s.presence, [id]: v })} />)}
      </Card>
      <Card title="Buyer questions" note="Ask these in each engine once a month and record whether the business is named.">
        <Field label="Questions, one per line" area value={s.questions.join('\n')} onChange={(v) => set('questions', lines(v))} />
        <div className="grid">
          <label>Engine<select value={entry.engine} onChange={(e) => setEntry({ ...entry, engine: e.target.value })}>{ENGINES.map((e) => <option key={e}>{e}</option>)}</select></label>
          <label>Question<select value={question} onChange={(e) => setEntry({ ...entry, question: e.target.value })}>{s.questions.filter(Boolean).map((q) => <option key={q}>{q}</option>)}</select></label>
          <Field label="Note" value={entry.note} onChange={(v) => setEntry({ ...entry, note: v })} />
        </div>
        <div className="row">
          <Check label="Named in the answer" checked={entry.named} onChange={(named) => setEntry({ ...entry, named })} />
          <button disabled={!question} onClick={() => {
            set('log', [...s.log, { ...entry, question, date: new Date().toISOString().slice(0, 10) }]);
            setEntry({ ...entry, named: false, note: '' });
          }}>Add result</button>
        </div>
        {s.log.length > 0 && (
          <table>
            <thead><tr><th>Date</th><th>Engine</th><th>Question</th><th>Named</th><th>Note</th></tr></thead>
            <tbody>{[...s.log].reverse().slice(0, 40).map((l, i) => <tr key={i}><td>{l.date}</td><td>{l.engine}</td><td>{l.question}</td><td>{l.named ? 'Yes' : 'No'}</td><td>{l.note}</td></tr>)}</tbody>
          </table>
        )}
      </Card>
    </>
  );
}

const TABS = ['Business', 'Crawlers', 'Machine files', 'Tracking'] as const;

function AiVisibility() {
  const { settings: s, set, save, dirty, note, setNote } = useSettings();
  const [tab, setTab] = React.useState<(typeof TABS)[number]>('Business');
  if (!s) return <Page title="AI visibility" intro={note || 'Loading.'}>{null}</Page>;
  return (
    <Page title="AI visibility" intro="What answer engines may read, what they learn about the business, and whether it works.">
      <div className="row">{TABS.map((t) => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div>
      {tab === 'Business' && <Profile s={s} set={set} />}
      {tab === 'Crawlers' && <><Bots s={s} set={set} /><Crawls /></>}
      {tab === 'Machine files' && (
        <>
          <Card title="llms.txt" note="A plain summary of the site for AI tools. Cheap to offer; no major engine has promised to read it.">
            <Check label="Publish /llms.txt" checked={s.llms} onChange={(v) => set('llms', v)} />
            <Field label="Introduction (empty uses the business description)" area value={s.llmsIntro} onChange={(v) => set('llmsIntro', v)} />
            <a href="/llms.txt" target="_blank" rel="noreferrer">Open the saved version</a>
          </Card>
          <Card title="Markdown copies" note="Every page also as clean text: add .md to the address, or request text/markdown. Coding agents use this.">
            <Check label="Offer Markdown copies" checked={s.markdown} onChange={(v) => set('markdown', v)} />
          </Card>
          <Card title="Crawler log">
            <Check label="Count visits from known crawlers" checked={s.logBots} onChange={(v) => set('logBots', v)} />
          </Card>
        </>
      )}
      {tab === 'Tracking' && <Tracking s={s} set={set} />}
      <div className="bar">
        <button className="main" disabled={!dirty} onClick={() => save().then(() => setNote('Saved.'), (e) => setNote(message(e)))}>Save</button>
        <span role="status">{note}</span>
      </div>
    </Page>
  );
}

export const pages = { '/search': Search, '/ai': AiVisibility };
