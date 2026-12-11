// Small shared pieces for the admin screens.
import * as React from 'react';
import { apiFetch, parseApiResponse } from 'emdash/plugin-utils';

export async function call<T>(plugin: string, route: string, body: unknown = {}): Promise<T> {
  const response = await apiFetch(`/_emdash/api/plugins/${plugin}/${route}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  return parseApiResponse<T>(response);
}

export const message = (error: unknown) => (error instanceof Error ? error.message : 'Something went wrong.');

export const CSS = `
.kit{max-width:60rem;font-size:14px;line-height:1.5;display:grid;gap:16px;padding-bottom:6rem}
.kit h1{font-size:22px;font-weight:650;margin:0}.kit h2{font-size:15px;font-weight:650;margin:0}
.kit p{margin:0;opacity:.75}.kit a{text-decoration:underline}
.kit .card{border:1px solid color-mix(in srgb,currentColor 16%,transparent);border-radius:10px;padding:16px;display:grid;gap:12px;min-width:0}
.kit label{display:grid;gap:4px;font-weight:550}.kit label small{font-weight:400;opacity:.7}
.kit input:not([type=checkbox]):not([type=color]),.kit select,.kit textarea{font:inherit;font-weight:400;width:100%;padding:7px 9px;border-radius:7px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);background:transparent;color:inherit}
.kit select option{color:#111;background:#fff}.kit textarea{min-height:5.5rem}
.kit .check{display:flex;gap:8px;align-items:flex-start;font-weight:400}.kit .check input{margin-top:4px}
.kit .grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))}
.kit .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.kit button{font:inherit;padding:7px 13px;border-radius:7px;border:1px solid color-mix(in srgb,currentColor 25%,transparent);cursor:pointer}
.kit button:disabled{opacity:.4;cursor:default}
.kit button.main,.kit button[aria-pressed=true]{background:color-mix(in srgb,currentColor 12%,transparent);font-weight:650}
.kit table{border-collapse:collapse;width:100%}.kit th,.kit td{text-align:left;padding:6px 8px;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent);vertical-align:top}
.kit .bar{position:sticky;bottom:0;z-index:2;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 0;background:var(--color-kumo-base,Canvas);border-top:1px solid color-mix(in srgb,currentColor 16%,transparent)}
.kit .warn{color:#b45309}.kit .bad{color:#dc2626}
`;

export function Page({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="kit">
      <style>{CSS}</style>
      <header><h1>{title}</h1><p>{intro}</p></header>
      {children}
    </div>
  );
}

export const Card = ({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) => (
  <section className="card">
    <h2>{title}</h2>
    {note && <p>{note}</p>}
    {children}
  </section>
);

export function Field({ label, hint, value, onChange, area, placeholder }: {
  label: string; hint?: string; value: string; onChange: (v: string) => void; area?: boolean; placeholder?: string;
}) {
  const props = { value, placeholder, onChange: (e: { target: { value: string } }) => onChange(e.target.value) };
  return (
    <label>
      {label}
      {area ? <textarea {...props} /> : <input {...props} />}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export const Check = ({ label, checked, onChange }: { label: React.ReactNode; checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>{label}</span>
  </label>
);
