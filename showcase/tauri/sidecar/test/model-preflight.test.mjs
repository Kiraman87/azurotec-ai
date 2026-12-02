import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync(new URL('../sidekick.mjs', import.meta.url), 'utf8');
const block = source.slice(source.indexOf('async function readyAgent()'), source.indexOf('// About to be asked'));
let built = false, recorded;
const context = vm.createContext({ resumed: Promise.resolve(), voiceKeysLoaded: Promise.resolve(), refreshAuth: async () => {}, ensureModel: () => true,
  config: { provider: 'openai' }, session: {}, agent: null, agentStale: false, credsBaseUrl: null, credsAccountId: null,
  claudeCodeRoute: async () => null, credsFor: async () => { throw Error('token refresh failed'); }, makeAgent: () => { built = true; },
  PROVIDER_LABELS: { openai: 'OpenAI' }, problem: (area, err) => { recorded = err.message; return { text: recorded }; }, aloud: p => p.text,
});
vm.runInContext(block, context);
assert.equal(await context.readyAgent(), 'token refresh failed');
assert.equal(recorded, 'token refresh failed');
assert.equal(built, false, 'do not start a request with the wrong endpoint after a credential error');
console.log('Model credential preflight errors: passed');
