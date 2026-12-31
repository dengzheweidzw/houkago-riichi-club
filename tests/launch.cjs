const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html'), lobby = read('web/game.js'), table = read('web/table.js');
const inline = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g), match => match[1]);
const hints = inline.find(code => code.includes('image/avif'));
function preloads(prefs, saved, hour = 12, club) {
  const links = [];
  vm.runInNewContext(hints, {
    localStorage: {getItem(key) {
      if (prefs === null) throw new Error('Private mode');
      return JSON.stringify(key.includes('preferences') ? prefs : key.includes('club.') ? club : saved);
    }},
    document: {createElement: () => ({}), head: {append: node => links.push(node)}},
    Date: class { getHours() { return hour; } }
  });
  for (const [i,link] of links.entries()) {
    assert.equal(link.rel, 'preload');
    assert.equal(link.type, 'image/avif');
    if (i < 2) assert.equal(link.fetchPriority, 'high');
    assert.match(link.href, /^assets\/[a-z0-9_-]+\.avif$/);
    assert.ok(read(link.href).length);
  }
  return links.map(node => node.href.slice(7, -5));
}
const defaults = ['sakura','saki','nodoka','yuuki','koromo'];
assert.deepEqual(preloads({}), defaults);
assert.deepEqual(preloads(null), defaults);
assert.deepEqual(preloads({}, null,12,{pin:'kuro'}), ['sakura','kuro',...defaults.slice(1)]);
assert.deepEqual(preloads({}, null,12,{pin:'koromo'}), ['sakura','koromo',...defaults.slice(1,4)]);
assert.deepEqual(preloads({}, null,12,{pin:'../outside'}), defaults);
assert.deepEqual(preloads({room:'constructor',lineup:['../outside','javascript:alert(1)']}), defaults);
assert.deepEqual(preloads({room:'lodge',lineup:['kuro','kuro','saki']}), ['lodge','kuro','saki','nodoka','yuuki']);
assert.deepEqual(preloads({room:'arena',roomMode:'random'}, {players:[{character:'hisa'}]}),
  ['arena','hisa','saki','nodoka','yuuki']);
assert.deepEqual(preloads({roomMode:'clock',mode:'team',teams:[['yuuki'],['jun'],['kuro'],['toki']]},null,21),
  ['rain','yuuki','jun','kuro','toki']);
assert.ok(new vm.Script(lobby + '\n' + table));
assert.doesNotMatch(lobby, /const Table =|const WinShow=|const Tactical =/);
assert.doesNotMatch(html, /web\/table\.(?:js|css)/);
for (const file of ['web/game.js','web/game.css','web/table.js','web/table.css']) {
  const source = file.startsWith('web/table') ? lobby : html;
  const hash = createHash('sha256').update(read(file)).digest('hex').slice(0,16);
  assert.ok(source.includes(file + '?v=' + hash), file);
}

// A failed table load may be retried without executing a second copy of the
// script. A cancelled request must never start a match in the background.
const nodes = [];
let modal;
const head = {append: n => nodes.push(n), insertBefore: n => nodes.push(n)};
const document = {
  head, body:{append: n => { modal = n; }},
  getElementById: id => id === 'waitTable' ? modal : null,
  createElement(tag) {
    if (tag !== 'dialog') return {tag,remove() {}};
    const cancel = {}, retry = {}, note = {};
    return {cancel,retry,note,setAttribute() {},querySelector: () => note, querySelectorAll: () => [cancel,retry],
      showModal(){ this.open=true; }, close(){ this.open=false;this.onclose(); }, remove(){ modal=null; }};
  }
};
const pack = vm.runInNewContext(read('src/table-pack.js') + ';TablePack', {
  document, requestAnimationFrame() {}, Table:{}, SkillScene:{}
});
const tick = () => new Promise(resolve => setImmediate(resolve));
(async () => {
  let runs = 0;
  pack.open(() => runs++);
  const task = pack.load();
  assert.equal(nodes.length, 2);
  nodes[0].onerror();
  nodes[1].onload();
  await assert.rejects(task);
  await tick();
  assert.equal(modal.retry.hidden, false);
  modal.retry.onclick();
  assert.equal(nodes.length, 3);
  assert.match(nodes[2].href, /retry=/);
  modal.cancel.onclick();
  nodes[2].onload();
  await tick();
  assert.equal(runs, 0);
  pack.open(() => runs++);
  assert.equal(runs, 1);
  assert.equal(nodes.length, 3);
  console.log('Passed saved lobby hints, split bundle integrity, concurrent loads, retries and cancellation.');
})().catch(err => {console.error(err);process.exitCode=1;});
