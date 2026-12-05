import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { test } from 'node:test';
import { assetPath, handler } from '../src/server.mjs';

test('only site routes and flat build-asset paths resolve', () => {
  assert.equal(assetPath('/'), 'index.html');
  assert.equal(assetPath('/assets/logo-z_92.png'), 'assets/logo-z_92.png');
  for (const path of ['/web/main.tsx', '/.env', '/assets/nested/file.css', '/assets/missing.json']) {
    assert.equal(assetPath(path), null);
  }
});

test('static site returns accessible HTML, health, HEAD and method status', async t => {
  const server = createServer(handler('.'));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.match(home.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  const html = await home.text();
  assert.match(html, /<html lang="en">/);
  assert.match(html, /Skip to content/);
  assert.equal((html.match(/class="project" id=/g) ?? []).length, 5);
  const head = await fetch(base, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
  assert.deepEqual(await (await fetch(base + '/health')).json(), { status: 'ok' });
  assert.equal((await fetch(base + '/assets/unknown.png')).status, 404);
  assert.equal((await fetch(base + '/web/main.tsx')).status, 404);
  assert.equal((await fetch(base, { method: 'POST' })).status, 405);
});
