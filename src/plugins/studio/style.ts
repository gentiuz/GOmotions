export const CSS = `
.gs-dot{width:40px;height:40px;border-radius:50%!important;box-shadow:inset 0 0 0 1px var(--line);transition:transform .25s}
.gs-dot:hover{transform:scale(1.08)}
.gs-colours code{font:11px ui-monospace,monospace;color:var(--quiet)}
.gs-picker{grid-column:1/-1;display:grid;gap:10px;padding:12px 0 4px}
.gs-sv{position:relative;height:150px;border-radius:12px;cursor:crosshair;touch-action:none;box-shadow:inset 0 0 0 1px var(--line)}
.gs-sv i{position:absolute;width:18px;height:18px;margin:-9px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.4),0 2px 6px rgb(0 0 0/.35);pointer-events:none}
.gs-hue{-webkit-appearance:none;appearance:none;height:14px;border-radius:99px;background:linear-gradient(90deg,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00);outline-offset:3px}
.gs-hue::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;border-radius:50%;background:#fff;border:3px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.4),0 2px 6px rgb(0 0 0/.3)}
.gs-hue::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #fff;box-shadow:0 0 0 1px rgb(0 0 0/.4)}
.gs-row button{height:36px;padding:0 12px;border:1px solid var(--line);border-radius:10px;font-weight:600;white-space:nowrap}
.gs-hint{font-size:11px}
.gs-chips i{min-width:0}
.gs-tones{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.gs-tones li{display:grid;gap:4px;padding:10px;border-radius:12px}
.gs-tones i{font-style:normal;padding:3px 8px;border-radius:99px;font-size:11px;font-weight:600;justify-self:start}

.gs{--ink:#1d2430;--paper:#f6f2ee;--card:#fff;--line:rgb(20 22 17/.12);--quiet:#666857;--neon:#ffb3a3;
  display:flex;flex-direction:column;gap:16px;height:calc(100vh - 112px);min-height:640px;padding:20px;
  border-radius:22px;background:var(--paper);color:var(--ink);color-scheme:light;
  font:500 13px/1.5 "Montserrat Variable",system-ui,sans-serif}
.gs *{box-sizing:border-box}
.gs button,.gs select,.gs input{font:inherit;color:inherit}
.gs button{cursor:pointer;border:0;background:none}
.gs button:disabled{opacity:.4;cursor:default}
.gs :focus-visible{outline:2px solid var(--ink);outline-offset:2px}
.gs h1{margin:0;font:600 34px/1 "Cormorant Garamond Variable",Garamond,serif}
.gs p{margin:4px 0 0;color:var(--quiet)}
.gs ul{list-style:none;margin:0;padding:0}
.gs small{display:block;color:var(--quiet);font-size:11px;font-weight:500}
.gs-wait{padding:40px}
.gs-top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px}
.gs-actions{display:flex;gap:8px}
.gs-actions button{height:40px;padding:0 18px;border:1px solid var(--line);border-radius:99px;font-weight:600}
.gs-actions .gs-primary{background:var(--neon);border-color:var(--neon)}
.gs-body{flex:1;min-height:0;display:grid;grid-template-columns:360px minmax(0,1fr);gap:16px}
.gs aside{display:flex;flex-direction:column;gap:18px;overflow-y:auto;padding:16px;border-radius:18px;background:var(--card)}
.gs aside>*{flex:none}
.gs-tabs,.gs-seg{display:flex;flex-wrap:wrap;gap:3px;padding:3px;border-radius:14px;background:var(--paper)}
.gs-tabs button,.gs-seg button{flex:1;min-height:32px;padding:0 10px;border-radius:11px;font-weight:600;font-size:12px;white-space:nowrap}
.gs-tabs button[aria-pressed=true]{background:var(--ink);color:#fff}
.gs-seg button[aria-pressed=true]{background:var(--neon)}
.gs-label{display:block;margin-bottom:8px;font-size:10px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:var(--quiet)}
.gs-label:empty{display:none}
.gs-presets{display:grid;gap:10px}
.gs-presets button{padding:12px;border:1px solid var(--line);border-radius:16px;text-align:left;transition:transform .25s,border-color .25s}
.gs-presets button:hover{transform:translateY(-2px)}
.gs-presets button[aria-pressed=true]{border:2px solid var(--ink)}
.gs-presets b{display:block;margin-top:10px;font:600 22px/1.1 "Cormorant Garamond Variable",Garamond,serif}
.gs-chips{display:flex;height:44px;overflow:hidden;border-radius:10px}
.gs-chips i{flex:1}
.gs-colours li{display:grid;grid-template-columns:40px minmax(0,1fr) auto;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--line)}
.gs-colours b{display:block;font-weight:600}
.gs-colours input[type=color]{width:40px;height:40px;padding:0;border:1px solid var(--line);border-radius:50%;overflow:hidden;background:none;cursor:pointer}
.gs-colours input[type=color]::-webkit-color-swatch-wrapper{padding:0}
.gs-colours input[type=color]::-webkit-color-swatch{border:0;border-radius:50%}
.gs-colours input[type=color]::-moz-color-swatch{border:0;border-radius:50%}
.gs-hex{width:100%;height:32px;padding:0 8px;border:1px solid var(--line);border-radius:9px;background:none;font:12px ui-monospace,monospace!important;text-transform:uppercase;cursor:text}
.gs-hex:focus{border-color:var(--ink);background:var(--paper);outline:none;box-shadow:0 0 0 3px var(--neon)}
.gs ::selection{background:#1d2430;color:#ffb3a3}
.gs-copy{display:grid;place-items:center;width:32px;height:32px;border-radius:9px!important}
.gs-copy:hover{background:var(--paper)!important}
.gs-copy:active{background:var(--neon)!important}
.gs-copy svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5}
.gs-swatches{display:flex;flex-wrap:wrap;gap:6px}
.gs .gs-swatches button{width:30px;height:30px;border-radius:50%;box-shadow:inset 0 0 0 1px var(--line);transition:transform .2s}
.gs-swatches button:hover{transform:scale(1.15)}
.gs-missing{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:16px;background:var(--card);border:2px solid var(--neon)}
.gs .gs-missing p{margin:0;color:var(--ink);flex:1;min-width:240px}
.gs .gs-missing button{height:40px;padding:0 18px;border-radius:99px;background:var(--neon);font-weight:700}
.gs-checks{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gs-checks li{padding:10px;border-radius:12px;background:var(--paper)}
.gs-checks li[data-ok=false]{background:#ffe3dc}
.gs-checks span,.gs-checks b{display:block}
.gs-fonts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gs-fonts button{min-width:0;padding:12px 10px;border:1px solid var(--line);border-radius:14px;text-align:left;overflow:hidden}
.gs-fonts button[aria-pressed=true]{border:2px solid var(--ink);background:var(--paper)}
.gs-sample{display:block;font-size:17px;line-height:1.2;white-space:nowrap}
.gs-preview{display:flex;flex-direction:column;gap:10px;min-width:0;min-height:0}
.gs-toolbar{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px}
.gs-toolbar .gs-seg{background:var(--card)}
.gs .gs-toolbar select{appearance:none;-webkit-appearance:none;height:38px;min-width:150px;padding:0 38px 0 16px;border:1px solid var(--line);border-radius:99px;line-height:36px;font-weight:600;cursor:pointer;
  background:var(--card) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' fill='none' stroke='%231d2430' stroke-width='1.5'%3E%3Cpath d='m1 1 4 4 4-4'/%3E%3C/svg%3E") no-repeat right 15px center}
.gs-stage{flex:1;min-height:0;padding:8px;display:flex;justify-content:center;align-items:flex-start;overflow:hidden}
.gs-device{overflow:hidden;border-radius:16px;box-shadow:0 30px 60px -34px rgb(20 22 17/.55),0 0 0 1px var(--line)}
.gs-device[data-phone=true]{border-radius:30px;box-shadow:0 0 0 7px var(--ink),0 30px 60px -30px rgb(0 0 0/.6)}
.gs-device iframe{display:block;border:0;transform-origin:0 0}
@media (max-width:900px){
  .gs{height:auto}
  .gs-body{grid-template-columns:1fr}
  .gs-stage{height:620px;flex:none}
  .gs aside{max-height:60vh}
}
.gs-row{display:flex;gap:8px}
.gs .gs-row input,.gs textarea{flex:1;min-width:0;height:36px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:none}
.gs textarea{width:100%;height:70px;padding:8px 12px;margin-bottom:8px;font:11px ui-monospace,monospace}
.gs .gs-row button{height:36px;padding:0 16px;border:1px solid var(--line);border-radius:99px;font-weight:600}
.gs-colours li{grid-template-columns:40px minmax(0,1fr) 92px}
.gs .gs-hint{margin:0 0 8px}
.gs-tones{display:grid;gap:6px}
.gs-tones li{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px}
.gs-tones b{flex:1}
.gs-tones i{font-style:normal;font-size:11px;padding:3px 12px;border-radius:99px}
.gs-tones small{color:inherit}
.gs .gs-toolbar select{max-width:220px}
.gs-toolbar .gs-seg{flex-wrap:nowrap}
`;
