const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = filename => fs.readFileSync(path.join(root, filename), 'utf8');
const online = read('index.html');
const offline = read('offline.html');

for (const pattern of [/<script\b[^>]*\bsrc="([^"]+)"/i, /<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"/i]) {
  const [, reference] = online.match(pattern);
  const base = new URL('https://example.test/houkago-riichi-club/');
  const url = new URL(reference, base);
  assert.ok(url.href.startsWith(base.href), 'Online resources must work under the Pages project path');
  assert.ok(fs.statSync(path.join(root, url.pathname.slice(base.pathname.length))).size > 0);
}
assert.match(online, /<a\b(?=[^>]*\bdownload\b)[^>]*href="(?:\.\/)?offline\.html"/);
assert.doesNotMatch(online, /data:image\/|function media64\(/);
assert.doesNotMatch(offline, /<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/i);

const roster = vm.runInNewContext(read('src/cast.js') + '; ROSTER.map(character => character.id)');
const names = [...roster, 'hero', 'clubroom', 'sakura', 'rain', 'lodge', 'snow', 'arena'];
const webScript = read('web/game.js');
const voices = ['voice', 'voice-ja'].flatMap(folder => roster.map(id => {
  const key = folder + '/' + id;
  const data = fs.readFileSync(path.join(root, 'assets', key + '.mp3')).toString('base64');
  assert.ok(data && !webScript.includes(data), key);
  return {key, data};
}));
assert.equal(new Set(voices.map(v => v.data)).size, 2 * roster.length);
const [, bootstrap] = offline.match(/<script>([\s\S]*?)<\/script>/);
for (const [event, mime, suffix] of [
  ['onload', 'image/avif', '.avif'],
  ['onerror', 'image/webp', '-mini.webp']
]) {
  const window = {};
  const style = {};
  let probe;
  let gameScript;
  vm.runInNewContext(bootstrap, {
    window, atob, btoa, TextDecoder,
    Image: class { constructor() { probe = this; } },
    document: {
      getElementById: () => style,
      createElement: () => ({}),
      body: { appendChild: script => { gameScript = script.textContent; } }
    }
  });
  probe[event]();
  assert.equal(window.gameImageType, mime);
  assert.ok(gameScript && new vm.Script(gameScript));
  for (const {key, data} of voices) {
    assert.ok(gameScript.includes(JSON.stringify(key) + ':' + JSON.stringify(data)), 'Missing offline voice for ' + key);
  }
  for (const name of names) {
    const image = fs.readFileSync(path.join(root, 'assets', name + suffix));
    assert.deepEqual(Buffer.from(window.gameArt[name], 'base64'), image, name);
  }
  for (const hand of ['discard-hand.webp', 'discard-release.webp', 'letters.webp']) {
    const base64 = fs.readFileSync(path.join(root, 'assets', hand)).toString('base64');
    assert.ok(style.textContent.includes('data:image/webp;base64,' + base64), hand);
  }
}
console.log('Verified the Pages entry and both image formats in the standalone offline game.');
