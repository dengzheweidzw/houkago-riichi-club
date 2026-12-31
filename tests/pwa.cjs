const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const scope = 'https://example.test/houkago-riichi-club/';
const local = name => path.join(__dirname, '..', name);
const url = name => new URL(name, scope).href;
const manifest = JSON.parse(fs.readFileSync(local('manifest.webmanifest')));
assert.equal(url(manifest.scope), scope);
assert.equal(url(manifest.start_url), scope);
assert.equal(manifest.display, 'standalone');
for (const icon of manifest.icons) {
  const data = fs.readFileSync(local(icon.src));
  assert.equal(icon.sizes, data.readUInt32BE(16) + 'x' + data.readUInt32BE(20));
}
assert.match(fs.readFileSync(local('index.html'), 'utf8'), /rel="manifest"/);
assert.doesNotMatch(fs.readFileSync(local('offline.html'), 'utf8'), /rel="manifest"|id="openInstall"/);

// Validate the generated worker against the actual bundle and artwork bytes.
// Model a single missing asset, then disconnect after retrying the download.
const events = {};
const requested = [];
const unavailable = new Set([url('assets/kuro-mini.webp')]);
let online = true;
async function fetch(source, options) {
  const request = new Request(source, options);
  const address = request.url;
  assert.ok(address.startsWith(scope));
  requested.push(address);
  if (!online || unavailable.has(address)) throw Error('Disconnected');
  const bytes = fs.readFileSync(local(address.slice(scope.length).split('?')[0]));
  assert.equal(request.integrity, 'sha256-' + createHash('sha256').update(bytes).digest('base64'));
  return new Response(bytes);
}
const stored = new Map();
const key = request => request.url || request;
const cache = {
  keys: async () => [...stored.keys()].map(item => new Request(item)),
  put: async (request, response) => stored.set(key(request), response),
  match: async request => stored.get(key(request))?.clone(),
  addAll: async requests => {
    for (const request of requests) await cache.put(request, await fetch(request));
  }
};
const self = {
  registration:{scope},
  addEventListener: (type, fn) => { events[type] = fn; },
  skipWaiting() {}
};
vm.runInNewContext(fs.readFileSync(local('sw.js'), 'utf8'), {
  self, URL, Request, Response, fetch, caches:{open:async () => cache}
});
async function preload() {
  const messages = [];
  let task;
  events.message({
    data:'art-download', ports:[{postMessage: value => messages.push(value)}],
    waitUntil: promise => { task = promise; }
  });
  await task;
  return messages.at(-1);
}
async function read(request) {
  let response;
  events.fetch({request, respondWith: promise => { response = promise; }});
  return Buffer.from(await (await response).arrayBuffer());
}
async function installWorker() {
  let install;
  events.install({waitUntil: promise => { install = promise; }});
  await install;
}
async function run() {
  await installWorker();
  assert.ok(!requested.some(name => /\.avif$|\.webp$|\.mp3$|offline\.html$/.test(name)));
  assert.ok(requested.some(name => name.includes('web/table.js?v=')));
  requested.length = 0;
  for (const path of ['', 'index.html?v=old', '?seed=test']) {
    const html = await read({url:url(path), method:'GET', mode:'navigate'});
    assert.deepEqual(html, fs.readFileSync(local('index.html')));
  }
  assert.equal(requested.length, 0, 'A verified lobby should never wait for the origin');
  let warmed;
  const art = url('assets/saki.avif');
  events.message({data:{visible:[art, art, url('assets/voice/saki.mp3'), url('assets/invalid.avif'), 'https://example.org/assets/saki.avif']},
    waitUntil: promise => {warmed = promise;}});
  await warmed;
  await read(new Request(art));
  assert.deepEqual(requested, [art], 'Cache only requested local images once');
  requested.length = 0;
  const visible = ['clubroom', 'saki', 'yuuki', 'koromo', 'teru', 'mihoko'].map(id=>url('assets/'+id+'.avif'));
  events.message({data:{visible},waitUntil: promise=>{warmed=promise;}});
  await warmed;
  assert.ok(requested.includes(visible[5]), 'Warm the pinned host even when absent from the four seats');
  requested.length = 0;
  await read(new Request(visible[5]));
  assert.deepEqual(requested, []);
  const duplicate = url('assets/nodoka.avif');
  const views = await Promise.all([read(new Request(duplicate)), read(new Request(duplicate))]);
  assert.deepEqual(views[0], views[1]);
  assert.deepEqual(requested, [duplicate]);
  const partial = await preload();
  assert.equal(partial.done, partial.total - 1);
  unavailable.clear();
  requested.length = 0;
  const complete = await preload();
  assert.ok(complete.finished && complete.done === complete.total);
  assert.deepEqual(requested, [url('assets/kuro-mini.webp')]);

  // Once the player opted in, reject a partial update and retry the missing image.
  const lost = [...stored.keys()].find(item => item.startsWith(url('assets/kuro.avif?art=')));
  assert.ok(stored.delete(lost));
  unavailable.add(url('assets/kuro.avif'));
  await assert.rejects(installWorker(), /Offline artwork update incomplete/);
  unavailable.clear();
  await installWorker();
  assert.ok(stored.has(lost));
  online = false;
  const resumed = await read({url:url('?v=legacy'), method:'GET', mode:'navigate'});
  assert.deepEqual(resumed, fs.readFileSync(local('index.html')));
  for (const name of fs.readdirSync(local('assets')).filter(name => /\.(avif|webp)$/.test(name))) {
    const image = await read(new Request(url('assets/' + name)));
    assert.deepEqual(image, fs.readFileSync(local('assets/' + name)));
  }
  for (const dir of ['assets/voice', 'assets/voice-ja']) {
    for (const name of fs.readdirSync(local(dir))) {
      const audio = await read(new Request(url(dir + '/' + name)));
      assert.deepEqual(audio, fs.readFileSync(local(dir + '/' + name)));
    }
  }
  console.log('Passed install integrity, on-demand art, interrupted cache retry and offline art and voices.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
