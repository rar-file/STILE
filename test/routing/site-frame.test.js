'use strict';

// Every page is its own HTML file, so this keeps them from drifting apart: same
// header, same shared styles, and no link that leads nowhere.

const test = require('node:test');
const assert = require('node:assert/strict');
const { startHandler, request } = require('./helper');

const OURS = ['/', '/playground', '/examples', '/spec', '/wall', '/adopters', '/signup', '/login', '/dashboard'];
const MADE_UP = ['news', 'docs', 'shop', 'jobs', 'weather'].map(s => '/examples/' + s);
const pick = (html, tag) => (html.match(new RegExp(`<${tag} class="${tag === 'nav' ? 'nav' : 'end'}".*?</${tag}>`, 's')) || [''])[0];

test('every page has the same header, and marks where you are', async () => {
  const { server, port } = await startHandler();
  try {
    const home = pick((await request(port, '/')).body, 'nav');
    assert.match(home, /href="\/playground"[\s\S]*href="\/examples"[\s\S]*href="\/spec"/);
    for (const p of [...OURS, ...MADE_UP]) {
      const { body } = await request(port, p);
      const nav = pick(body, 'nav');
      assert.equal(nav.replace(' aria-current="page"', ''), home, `${p} has a different header`);
      assert.match(body, /href="\/site\.css/, `${p} doesn't load site.css`);
      const here = p.startsWith('/examples') ? '/examples' : p;
      if (home.includes(`href="${here}"`) && here !== '/') assert.ok(nav.includes(`href="${here}" aria-current="page"`), `${p} isn't marked in the header`);
    }
  } finally { server.close(); }
});

test('our own pages share one footer', async () => {
  const { server, port } = await startHandler();
  try {
    const home = pick((await request(port, '/')).body, 'footer');
    assert.ok(home);
    for (const p of OURS) assert.equal(pick((await request(port, p)).body, 'footer'), home, `${p} has a different footer`);
  } finally { server.close(); }
});

test('no page links to something that is not there', async () => {
  const { server, port } = await startHandler();
  try {
    const seen = new Set();
    for (const p of [...OURS, ...MADE_UP]) {
      const { body } = await request(port, p);
      for (const [, url] of body.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
        const path = url.split(/[?#]/)[0];
        if (path.startsWith('/__stile') || seen.has(path)) continue;
        seen.add(path);
        assert.equal((await request(port, path)).status, 200, `${p} links to ${path}`);
      }
    }
  } finally { server.close(); }
});
