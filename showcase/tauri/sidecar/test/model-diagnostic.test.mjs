import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { parseHTML } from 'linkedom';

const ROOT = new URL('../../../panel/', import.meta.url);
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));
const HOME = '/Users/sam';

const html = fs.readFileSync(new URL('index.html', ROOT), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
const w = parseHTML(html);
const noop = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : noop), apply: () => noop, construct: () => noop });
const sent = [];
const capture = (...a) => { const s = a.map(String).join(' '); const m = s.match(/^\[preview\] would send (.*)$/); if (m) sent.push(JSON.parse(m[1])); };
const page = {
  matchMedia: () => ({ matches: true, addEventListener() {} }), innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, Azurotec: noop,
  requestAnimationFrame: () => 0, cancelAnimationFrame() {}, performance, Date, Math, JSON, Promise, Map, Set, setTimeout, clearTimeout, setInterval, clearInterval, URLSearchParams,
  location: { search: '?tab=model' }, navigator: { platform: 'MacIntel', userAgent: 'Macintosh' },
  console: { log: capture, info() {}, warn() {}, error() {}, debug() {} },
  fetch: () => Promise.resolve({ json: () => ({ updates: [] }) }), CSS: { escape: (s) => String(s).replace(/["\\]/g, '\\$&') },
  getComputedStyle: () => ({ rowGap: '0', getPropertyValue: () => '' }),
  document: w.document,
};
for (const k of ['Event', 'CustomEvent', 'KeyboardEvent', 'MouseEvent', 'Node', 'HTMLElement']) if (k in w.window) page[k] = w.window[k];
page.window = page; page.self = page;
page.addEventListener = () => {}; page.removeEventListener = () => {};
w.window.HTMLCanvasElement.prototype.getContext = () => noop;
w.window.HTMLElement.prototype.focus = function () {};
w.window.HTMLElement.prototype.getClientRects = () => [];
w.window.HTMLElement.prototype.getBoundingClientRect = () => ({ top: 0, left: 0, width: 10, height: 10, right: 10, bottom: 10 });
w.window.HTMLElement.prototype.animate = () => ({ finished: Promise.resolve(), cancel() {} });
const context = vm.createContext(page);
vm.runInContext(fs.readFileSync(new URL('../companion/i18n.js', ROOT), 'utf8'), context);
vm.runInContext(fs.readFileSync(new URL('panel.js', ROOT), 'utf8'), context);
// The preview's sample state goes out on a timer: give it this computer's home folder first, as the sidecar does.
const real = page.__panel;
page.__panel = (m) => real(m.kind === 'state' ? { ...m, state: { ...m.state,
  model: { provider: 'openai', id: 'gpt-test' },
  providers: [{ id: 'openai', label: 'OpenAI', on: true, signedIn: true, models: [] }],
  problem: { provider: 'openai', code: 'E28', text: 'Network error', detail: 'fetch failed: ECONNRESET' },
} } : m);
await tick(20);

const diagnostic = w.document.querySelector('[data-k="model-diagnostic"]');
assert.ok(diagnostic);
assert.match(diagnostic.textContent, /État de connexion.*ChatGPT/);
assert.match(diagnostic.textContent, /Identifiants enregistrés ; requête non vérifiée/);
assert.match(diagnostic.textContent, /Dernière erreur.*openai.*E28/);
assert.match(diagnostic.textContent, /fetch failed: ECONNRESET/);
w.document.querySelector('[data-k="model-copy-problem"]').dispatchEvent(new page.Event('click'));
assert.ok(sent.some(m => m.type === 'copy_problem'));
console.log('Model page status and last error: passed');
process.exit(0);
