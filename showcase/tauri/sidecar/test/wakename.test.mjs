// The wake word's name: what can be saved, and why not. Run: npm test
import assert from 'node:assert/strict';
import { cleanWakeName, wakeName } from '../wakename.mjs';

assert.deepEqual(cleanWakeName('Friday'), { ok: true, name: 'Friday' });
assert.deepEqual(cleanWakeName('  friday '), { ok: true, name: 'Friday' });
assert.deepEqual(cleanWakeName('Hey Friday'), { ok: true, name: 'Friday' }, 'the greeting is dropped');
assert.deepEqual(cleanWakeName('hi, NOVA'), { ok: true, name: 'Nova' });
assert.equal(cleanWakeName('Zoë').ok, false, 'under 4 letters');
assert.deepEqual(cleanWakeName('Chloë'), { ok: true, name: 'Chloë' }, 'letters beyond English');
assert.deepEqual(cleanWakeName(''), { ok: true, name: '' }, 'empty: back to Azurotec');
assert.deepEqual(cleanWakeName('Azurotec'), { ok: true, name: '' }, 'the default name');
assert.deepEqual(cleanWakeName('hey azurotec'), { ok: true, name: '' });
for (const bad of ['Bob', 'Mr Friday', 'R2D2', 'Fri-day', 'okay', 'Alexa', 'x'.repeat(21)]) {
  const r = cleanWakeName(bad);
  assert.equal(r.ok, false, `${bad} is refused`);
  assert.ok(r.why.length > 5, 'with a reason');
}
assert.equal(wakeName({}), 'Azurotec');
assert.equal(wakeName({ wakeName: 'Friday' }), 'Friday');
console.log('wake name tests: passed');
assert.equal(cleanWakeName('Jarvis').ok, false, 'legacy brand cannot be selected');
assert.equal(cleanWakeName('hey jarvis').ok, false, 'legacy greeting cannot be selected');
assert.equal(wakeName({ wakeName: 'Jarvis' }), 'Azurotec', 'legacy saved wake name never reaches the UI');
