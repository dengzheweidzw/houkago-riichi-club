const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'src', 'skill-audio.js'), 'utf8');
const prefs = {sfx: true, voice: true}; // No voiceLanguage in legacy preferences.
const requested = [], played = [], pending = new Map(), events = {};
const ctx = {
  currentTime: 0,
  decodeAudioData: (url, resolve) => resolve({url, duration: 1.65}),
  createGain: () => ({gain: {setTargetAtTime() {}}, connect() {}, disconnect() {}}),
  createBufferSource: () => ({
    connect() {}, disconnect() {}, playbackRate: {},
    start() { played.push(this); },
    stop() { this.stopped = true; }
  })
};
const document = {addEventListener: (key, fn) => { events[key] = fn; }};
const env = {
  app: {preferences: prefs, audioContext: () => prefs.sfx ? ctx : null},
  document, SkillSound: {stop() {}, play() {}}, performance: {now: () => 0},
  fetch(url) {
    requested.push(url);
    return new Promise(resolve => pending.set(url, (ok = true) =>
      resolve({ok, arrayBuffer: () => Promise.resolve(url)})));
  }
};
const audio = vm.runInNewContext(source + ';SkillAudio', env);
const tick = () => new Promise(resolve => setImmediate(resolve));
const zh = 'assets/voice/saki.mp3', ja = 'assets/voice-ja/saki.mp3';
const saki = {id: 'saki'};

(async () => {
  audio.prepare(['saki']);
  audio.play(saki);
  assert.deepEqual(requested, [zh]);
  prefs.voiceLanguage = 'ja';
  audio.stop();
  audio.play(saki, {duration: 1700});
  pending.get(ja)();
  await tick();
  assert.equal(played[0].buffer.url, ja);
  assert.ok(played[0].playbackRate.value > 1);
  pending.get(zh)();
  await tick();
  assert.equal(played.length, 1, 'A late Chinese response must not overlap the Japanese line');
  prefs.voiceLanguage = 'zh';
  audio.play(saki);
  await tick();
  assert.ok(played[0].stopped);
  assert.equal(played[1].buffer.url, zh);
  assert.deepEqual(requested, [zh, ja], 'Both languages have independent decoded caches');
  audio.stop();

  const states = [];
  const update = status => states.push(status);
  const audition = audio.audition('nodoka', update);
  await audio.audition('nodoka', update); // Stop while downloading.
  pending.get('assets/voice/nodoka.mp3')();
  await audition;
  assert.deepEqual(states, ['loading', 'idle']);
  assert.equal(played.length, 2);
  await audio.audition('nodoka', update);
  assert.equal(states.at(-1), 'playing');
  played[1].onended();
  assert.equal(states.at(-1), 'playing', 'A previous clip ended during the audition');
  document.hidden = true;
  events.visibilitychange();
  assert.equal(states.at(-1), 'idle');
  assert.ok(played.at(-1).stopped);
  document.hidden = false;

  const failed = audio.audition('kuro', update);
  pending.get('assets/voice/kuro.mp3')(false);
  await failed;
  assert.equal(states.at(-1), 'error');
  const retry = audio.audition('kuro', update);
  pending.get('assets/voice/kuro.mp3')();
  await retry;
  assert.equal(states.at(-1), 'playing');
  played.at(-1).onended();
  assert.equal(states.at(-1), 'idle');

  for (const key of ['sfx', 'voice']) {
    prefs[key] = false;
    const n = requested.length;
    audio.prepare(['koromo']);
    audio.play({id: 'koromo'});
    assert.equal(requested.length, n);
    prefs[key] = true;
  }
  console.log('Passed language-specific audio, delayed responses, mute, audition, re-entry and retry.');
})().catch(error => { console.error(error); process.exitCode = 1; });
