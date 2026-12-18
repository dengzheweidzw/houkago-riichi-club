// Check the whole stage timeline, including how it starts and releases a turn.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {ROSTER} = require('./positions.cjs');
const source = ['skill-lines', 'skill-magic', 'skill-nature', 'skill-scene']
  .map(name => fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8')).join('\n');
const app = {motionEnabled: true, preferences: {voiceLanguage: 'zh'}};
let dialog, timeout, frame, frameCount = 0, resumes = 0;
let lastSound, hold, stops = 0;
const noop = () => {};
const screen = {clientWidth: 390, clientHeight: 844};
const bad = [];
function check(values) {
  for (const x of values) if (typeof x === 'number' && !Number.isFinite(x)) bad.push(x);
}
const ctx = new Proxy({}, {
  get: (_, name) => (...args) => {
    check(args);
    if (name === 'clearRect') frameCount++;
    if (name.endsWith('Gradient')) return {addColorStop: noop};
  },
  set: (_, key, value) => { check([value]); return true; }
});
screen.getContext = () => ctx;
function element() {
  const events = {};
  return {
    dataset: {}, events, style: {setProperty: noop}, append: noop, setAttribute: noop,
    querySelector: selector => selector === 'canvas' ? screen : element(),
    addEventListener: (name, fn) => { events[name] = fn; },
    showModal() { this.open = true; },
    close() { this.open = false; },
    remove() { dialog = null; }
  };
}
const env = {
  ROSTER, app, devicePixelRatio: 2, characterPortrait: () => '',
  performance: {now: () => 100}, MutationObserver: class { observe() {} },
  window: {addEventListener: noop, removeEventListener: noop},
  document: {createElement: element, addEventListener: noop, body: {appendChild(el) { dialog = el; }}},
  requestAnimationFrame: fn => { frame = fn; return 1; },
  cancelAnimationFrame: () => { frame = null; },
  setTimeout: (fn, delay) => { timeout = {fn, delay}; return 2; },
  clearTimeout: () => { timeout = null; },
  SkillAudio: {play(c, opts) { lastSound = [c.id, opts.duration]; hold = opts.hold; }, stop() { stops++; }}
};
const {stage, lines} = vm.runInNewContext(source+';({stage:SkillScene,lines:SKILL_LINES})', env);
assert.equal(new Set(ROSTER.map(c => lines[c.id].line)).size, ROSTER.length);
assert.equal(new Set(ROSTER.map(c => lines[c.id].theme)).size, 12);
const onEnd = () => { resumes++; };
for (const [i, c] of ROSTER.entries()) {
  const speed = i % 2 ? 1 : 2;
  const preview = i % 5 === 0;
  const japanese = i % 2 === 0;
  app.preferences.voiceLanguage = japanese ? 'ja' : 'zh';
  const ms = preview ? 2680 : speed === 1 ? 2240 : 1700;
  const initial = frameCount;
  stage.play(c, {speed, preview, onEnd});
  assert.ok(stage.active && dialog.open && frame, c.id);
  assert.ok(dialog.innerHTML.includes(lines[c.id].line));
  assert.ok(lines[c.id].ja && /[ぁ-んァ-ヶ]/.test(lines[c.id].ja));
  assert.equal(dialog.innerHTML.includes(lines[c.id].ja), preview && japanese);
  assert.equal(timeout.delay, ms);
  assert.deepEqual(lastSound, [c.id, ms]);
  frame(100 + .42 * ms);
  frame(100 + .94 * ms);
  assert.equal(frameCount, initial + 3, c.id);
  assert.equal(bad.length, 0, 'Invalid canvas coordinates for ' + c.id);
  const end = timeout.fn;
  if (i % 2) dialog.events.click({stopPropagation: noop});
  else end();
  end();
  assert.equal(resumes, i + 1);
  assert.equal(stops, resumes);
  assert.ok(!stage.active && !dialog && !frame && !timeout);
  if (i === 24) Object.assign(screen, {clientWidth: 1280, clientHeight: 720});
}
app.motionEnabled = false;
stage.play(ROSTER[0], {preview: true, blocked: '结界', onEnd});
assert.ok(dialog.innerHTML.includes('被「结界」抵消') && !frame);
stage.cancel();
assert.equal(resumes, ROSTER.length);
assert.ok(!stage.active && !dialog && !timeout);
stage.play(ROSTER[0], {onEnd});
const holdPrevious = hold;
hold(1450);
assert.equal(timeout.delay, 2240, 'Short lines do not shorten the visual effect');
hold(2570);
assert.equal(timeout.delay, 2570);
assert.equal(Number(dialog.dataset.duration), 2570);
const endLong = timeout.fn;
dialog.events.click({stopPropagation: noop});
assert.equal(resumes, ROSTER.length + 1);
stage.play(ROSTER[1], {speed: 2, onEnd});
holdPrevious(2800);
endLong();
assert.equal(timeout.delay, 1700, 'Neither an old callback nor a delayed timer changes the next turn');
timeout.fn();
assert.equal(resumes, ROSTER.length + 2);
assert.ok(!stage.active && !dialog && !timeout);
console.log('Passed 50 skill timelines, finite frames, duplicate skip, still preview and cancellation.');
