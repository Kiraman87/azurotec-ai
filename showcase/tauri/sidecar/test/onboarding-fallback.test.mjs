import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fallbackTurn, QUESTIONS, openNote, answerTurn, wantsSkip, endsChat, splitTurn, plain } from '../intro.mjs';
import '../../../companion/i18n.js';
const { t, questionCount, usageLabel } = globalThis.AzurotecI18n;
assert.equal(questionCount(2, 4), 'Question 2 sur 4');
assert.equal(questionCount(2, 4, 'en'), 'Question 2 of 4');
assert.equal(usageLabel(1, '100'), 'Aujourd’hui : 1 requête · 100 jetons');
assert.equal(usageLabel(2, '100', 'en'), 'Today: 2 requests · 100 tokens');
for (const key of ['Hi there!', 'Getting to know you', 'Or hold', 'and talk', 'Maybe later', 'Saved to memory', 'Searched the web', 'Looked at your screen']) assert.notEqual(t(key), key);

// Exercise the real orchestration with a fake clock and provider, without starting the app.
const source = readFileSync(new URL('../sidekick.mjs', import.meta.url), 'utf8');
const block = source.slice(source.indexOf('let introKnown ='), source.indexOf('// ---------- setup guide ----------'));
function harness({ configured = true, failed = false, stalled = false } = {}) {
  const events = []; let timer; let finish;
  const pending = new Promise(resolve => { finish = resolve; });
  const context = vm.createContext({
    fallbackTurn, QUESTIONS, openNote, answerTurn, wantsSkip, endsChat, splitTurn, plain,
    problem: (area, err) => events.push({ kind: 'problem', detail: err.message }), PROVIDER_LABELS: {},
    running: Promise.resolve(), saveSession() {}, memoryPass: async () => [],
    intro: null, config: { locale: 'fr' }, session: { messages: [] }, busy: false,
    userName: 'Test', lookName: () => 'Azurotec', listFacts: () => [],
    ob: e => events.push(e), refreshAuth: async () => {}, ensureModel: () => configured,
    enqueue: async () => { if (stalled) await pending; },
    lastFailed: failed, lastReply: 'Bonjour ! Sur quoi travaillez-vous ?',
    setTimeout: fn => { timer = fn; return 1; }, clearTimeout: () => { timer = null; },
    controller: { abort() {} }, freshSession: () => Promise.resolve([]), menu() {}, saveConfig() {}, goalFrom() {},
  });
  vm.runInContext(block, context);
  return { context, events, expire: () => timer(), finish };
}
for (const opts of [{ configured: false }, { failed: true }]) {
  const h = harness(opts);
  await h.context.startIntro();
  assert.equal(h.events.at(-1).kind, 'chat_turn');
  assert.match(h.events.at(-1).question, /travaillez/);
  for (let n = 1; n <= 4; n++) await h.context.introAnswer('Une réponse');
  assert.equal(h.events.at(-1).kind, 'chat_done');
}
{
  const h = harness({ stalled: true });
  const run = h.context.startIntro();
  await Promise.resolve();
  h.expire();
  assert.match(h.events.find(e => e.kind === 'problem').detail, /4 seconds/);
  assert.equal(h.events.at(-1).kind, 'chat_turn');
  await h.context.introAnswer('Des projets');
  assert.equal(h.events.at(-1).n, 1);
  const count = h.events.length;
  h.finish(); await run;
  assert.equal(h.events.length, count, 'a late reply cannot replace the fallback');
  await h.context.introAnswer('skip');
  assert.equal(h.events.at(-1).skipped, true);
}
{
  const h = harness();
  await h.context.startIntro();
  assert.equal(h.events.at(-1).help, undefined, 'healthy model keeps the personalized chat');
}
console.log('onboarding fallback and i18n tests: passed');
