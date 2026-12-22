'use strict';

// The Vercel demo once answered 500 to everything because STILE_SECRET was set
// and STILE_IP_SALT was not. It must start with either, both or neither missing.

const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const entry = path.join(__dirname, '..', '..', 'api', 'handler.js');
const GOOD = 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4';

function boot(vars) {
  const env = { PATH: process.env.PATH, VERCEL: '1', ...vars };
  return spawnSync(process.execPath, ['-e', `require(${JSON.stringify(entry)})`], { env, encoding: 'utf8' });
}

for (const [name, vars] of [
  ['nothing set', {}],
  ['only the secret', { STILE_SECRET: GOOD }],
  ['only the salt', { STILE_IP_SALT: GOOD }],
  ['both set', { STILE_SECRET: GOOD, STILE_IP_SALT: GOOD }],
]) {
  test(`demo entry starts on Vercel with ${name}`, () => {
    const r = boot(vars);
    assert.strictEqual(r.status, 0, r.stderr);
  });
}

test('demo entry still refuses an unsafe secret', () => {
  assert.notStrictEqual(boot({ STILE_SECRET: 'short' }).status, 0);
});
