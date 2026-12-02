import assert from 'node:assert/strict';
import path from 'node:path';
import { resolveCodex, probeCodex, codexAuthSaved } from '../codex.mjs';
const env = { Path: 'C:\\Tools;"C:\\Program Files\\Codex"', APPDATA: 'C:\\Users\\Test\\AppData\\Roaming', LOCALAPPDATA: 'C:\\Users\\Test\\AppData\\Local', USERPROFILE: 'C:\\Users\\Test' };
for (const dir of ['C:\\Tools', 'C:\\Program Files\\Codex', path.win32.join(env.APPDATA, 'npm'), path.win32.join(env.LOCALAPPDATA, 'npm'), path.win32.join(env.USERPROFILE, '.local', 'bin'), path.win32.join(env.LOCALAPPDATA, 'Microsoft', 'WinGet', 'Links')]) {
  for (const name of ['codex.exe', 'codex-x86_64-pc-windows-msvc.exe', 'codex-aarch64-pc-windows-msvc.exe']) {
    const exe = path.win32.join(dir, name);
    assert.deepEqual(resolveCodex(env, { platform: 'win32', exists: p => p === exe }), { bin: exe, args: [] });
  }
  const js = path.win32.join(dir, 'node_modules', '@openai', 'codex', 'bin', 'codex.js');
  assert.deepEqual(resolveCodex(env, { platform: 'win32', exists: p => [js, path.win32.join(dir, 'codex.cmd')].includes(p), node: 'node.exe' }), { bin: 'node.exe', args: [js] });
}
assert.deepEqual(resolveCodex(env, { platform: 'win32', exists: () => false }), { bin: 'codex.exe', args: [] });
assert.deepEqual(resolveCodex({}, { platform: 'linux' }), { bin: 'codex', args: [] });
for (const USERPROFILE of ['/user', 'C:\\Users\\Test']) {
  let authFile;
  assert.equal(codexAuthSaved({ USERPROFILE }, file => { authFile = file; return JSON.stringify({ tokens: { access_token: 'fake', refresh_token: 'fake' } }); }), true);
  assert.equal(authFile, path.join(USERPROFILE, '.codex', 'auth.json'));
}
const CODEX_HOME = '/custom';
let customAuthFile;
assert.equal(codexAuthSaved({ CODEX_HOME }, file => { customAuthFile = file; return '{}'; }), false);
assert.equal(customAuthFile, path.join(CODEX_HOME, 'auth.json'));
assert.equal(codexAuthSaved({}, () => { throw Error('missing'); }), false);
const command = { bin: 'codex.exe', args: [] };
const runCommand = async (bin, args) => ({ stdout: args[0] === '--version' ? 'codex 1.2.3' : '', error: args[0] === 'login' ? { code: 1 } : null });
assert.equal((await probeCodex(command, { runCommand, savedLogin: () => true })).ok, true);
const appOnly = await probeCodex(command, { runCommand, savedLogin: () => false, appSignedIn: true });
assert.equal(appOnly.ok, false);
assert.match(appOnly.reason, /ChatGPT is connected/);
assert.equal((await probeCodex(command, { runCommand: async () => ({ error: { code: 'ENOENT' } }), savedLogin: () => true })).ok, false);
console.log('Codex Windows discovery and authentication: passed');

assert.equal((await probeCodex(command, { runCommand: async () => ({ stdout: '1.2.3', error: null }), savedLogin: () => { throw Error('status success must win'); } })).ok, true);
