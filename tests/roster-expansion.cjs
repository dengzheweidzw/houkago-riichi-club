// Run with node tests/roster-expansion.cjs.
const assert = require('node:assert/strict');
const {Game, ROSTER, position, value, conserved} = require('./positions.cjs');

const schools = {
  '宫守女子高校': ['shiromi', 'aislinn', 'kurumi', 'sae', 'toyone'],
  '龙门渕高校': ['hajime', 'tomoki'],
  '白糸台高校': ['takami', 'seiko'],
  '千里山女子高校': ['izumi', 'hiroko'],
  '风越女子高校': ['miharu', 'sumiyo', 'seika'],
  '鹤贺学园': ['satomi', 'kaori', 'mutsuki']
};
const ids = Object.values(schools).flat();
const draws = new Set(['aislinn','toyone','takami','seiko','izumi','sumiyo','seika','kaori','mutsuki']);
const informed = new Set(['shiromi','kurumi','tomoki','hiroko','miharu']);
const clone = value => JSON.parse(JSON.stringify(value));
const conditions = {
  kurumi: {opponents:[{river:'9s'}]},
  toyone: {opponents:[{river:'9s', riichi:true}]},
  takami: {river:'8p 8s 3p'},
  seiko: {hand:'456m 234p 67s 55z 4z', meld:'123m'},
  hiroko: {opponents:[{river:'9s 9p 1m'}]},
  miharu: {opponents:[{river:'1m'}]}
};
function eligible(id, seat=0, changes={}) {
  const s = position(id, {...conditions[id], ...changes, seat});
  if (id === 'seika' || id === 'miharu') {
    s.players[seat].score-=1000;
    s.players[(seat+1)%4].score+=1000;
  }
  return s;
}
function cast(s) {
  assert.equal(Game.skillReason(s,0), '', s.players[0].character);
  assert(Game.act(s,{type:'skill'}));
  assert(!Game.act(s,{type:'skill'}),'cannot cast twice');
  conserved(s);
  return s.players[0];
}
function unavailable(s) {
  const before = JSON.stringify(s);
  assert(Game.skillReason(s,0));
  assert(!Game.act(s,{type:'skill'}));
  assert.equal(JSON.stringify(s), before);
}

for(const [school, roster] of Object.entries(schools)) {
  assert.equal(ROSTER.filter(c => c.school === school).length, 5, school);
  for(const id of roster) assert.equal(ROSTER.find(c=>c.id===id)?.school, school, id);
}
assert.equal(new Set(ROSTER.map(c=>c.id)).size, ROSTER.length);
assert.equal(new Set(ROSTER.map(c=>c.skill)).size, ROSTER.length);
for(const id of ids) {
  const s=eligible(id);
  const p=cast(s);
  assert(p.skillUsed, id);
  assert(s.log.some(line=>line.includes(ROSTER.find(c=>c.id===id).skill)), id+' public activation');
  if (draws.has(id)) assert(p.armed, id);
  if (informed.has(id)) {
    assert(p.intel && p.hand.includes(p.hint?.tile),id+' actionable advice');
    assert(!s.log.some(line=>line.includes(p.intel)), id+' keep advice private');
  }

  for (const apply of [s=>{s.skills=false},s=>{s.players[0].riichi=true},s=>{s.turn=1}]) {
    const locked=eligible(id);apply(locked);unavailable(locked);
  }
  const shield=eligible(id);
  shield.players[1].ward=true;
  const shielded=cast(shield);
  assert(!shielded.hint && !shielded.armed && !shield.players[1].ward);
  assert(shield.log.some(l=>l.includes('抵消')), id);
  const resumed=clone(s);
  assert(!Game.act(resumed,{type:'skill'}));
  assert.deepEqual(clone(resumed.players[0]),clone(p));

  const ai=eligible(id,1), previous=ai.players[1].river.length;
  assert(Game.step(ai));assert(ai.players[1].skillUsed, id+' CPU cast');
  assert.equal(ai.players[1].river.length,previous+1);conserved(ai);
}
for (const [id,opts] of [
  ['aislinn',{hand:'456m 234p 67s 55z 4z',meld:'123m'}],
  ['kurumi',{}], ['toyone',{}], ['takami',{river:'12s'}],
  ['seiko',{}], ['izumi',{river:'234s'}], ['hiroko',{opponents:[{river:'12s'}]}],
  ['miharu',{}], ['sumiyo',{hand:'123456m 23455p 679s'}], ['seika',{}],
  ['kaori',{hand:'456m 234p 67s 55z 4z',meld:'123m'}],
  ['mutsuki',{hand:'111444777m 11223z'}]
]) unavailable(position(id,opts));
for (const id of ['hajime','satomi']) {
  const s=eligible(id);s.wall.length=id==='satomi'?2:1;unavailable(s);
}

for (const [id, rearrange] of [
  ['hajime', w=>[w.at(-1),...w.slice(1,-1),w[0]]],
  ['satomi', w=>[...w.slice(0,-3),w.at(-1),...w.slice(-3,-1)]]
]) {
  const s=eligible(id,0,{top:'1z 2z 3z'});
  const wall=Array.from(s.wall), dead=clone([s.ind,s.ura,s.rinshan]);
  cast(s);
  assert.deepEqual(Array.from(s.wall),rearrange(wall),id+' wall order');
  assert.deepEqual(clone([s.ind,s.ura,s.rinshan]),dead);
}

function resolveDraw(s,cut) {
  assert(Game.act(s,{type:'discard',tile:value(cut)}));
  const roundTrip=clone(s);
  Object.assign(roundTrip,{phase:'draw',turn:0,pending:null});
  assert(Game.step(roundTrip));conserved(roundTrip);
  assert(!roundTrip.players[0].armed);
  return roundTrip.players[0];
}
const drawCases = [
  // Target inside the skill window. The non-target top tile tests fallback below.
  ['aislinn',{},'4z','7z 2m','2m'],
  ['toyone',{},'4z','7z 5s','5s'],
  ['takami',{},'4z','7z 8p','8p'],
  ['seiko',{},'4z','7z 5s','5s'],
  ['izumi',{},'4z','7z 5s','5s'],
  ['sumiyo',{},'1m','7z 4z','4z'],
  ['seika',{hand:'123456m 234p 789s 5z 4z'},'4z','7z 5z','5z'],
  ['kaori',{hand:'11m 357p 2468s 12345z'},'5z','7z 1m','1m'],
  ['mutsuki',{},'4z','7z 5s','5s']
];
for (const [id,options,cut,top,expected] of drawCases) {
  const s=eligible(id,0,{...options,top}); cast(s);
  const outcome=resolveDraw(s,cut);
  assert.equal(outcome.drawn,value(expected),id+' selected candidate');
  assert.equal(outcome.drawEffect,'applied');
  const ward=eligible(id,0,{...options,top});cast(ward);ward.players[2].ward=true;
  const natural=resolveDraw(ward,cut);
  assert.equal(natural.drawEffect,'blocked');
  assert.equal(natural.drawn,value('7z'));
}
// Each filtered draw falls back to the original top if the first match is
// outside the advertised window. All listed filler tiles are ineligible.
const windows = {aislinn:4,toyone:4,takami:6,izumi:4,sumiyo:4,seika:5,kaori:3,mutsuki:4};
for (const [id, options, cut, , expected] of drawCases) {
  const size=windows[id];
  if (!size) continue; // Seiko ranks all candidates.
  const top=['7z','6z','7z','6z','7z','6z'].slice(0,size).concat(expected).join(' ');
  const s=eligible(id,0,{...options,top});cast(s);
  const result=resolveDraw(s,cut);
  assert.equal(result.drawn,value('7z'),id);
  assert.equal(result.drawEffect,'ordinary',id);
}

const publicIntel = {
  shiromi: /另一路.*切/,
  kurumi: /下家无法吃.*北/,
  tomoki: /5索×4.*8索×4/,
  hiroko: /手切 1 张、摸切 1 张、来源未知 1 张/,
  miharu: /保留1万/
};
for (const [id, detail] of Object.entries(publicIntel)) {
  const s=eligible(id);
  if (id==='hiroko') {
    s.players[1].river[0].tsumogiri=true;
    delete s.players[1].river[1].tsumogiri; // Older save with no provenance.
  }
  const alternate=clone(s), [a,b]=alternate.players.slice(1);
  [a.hand,b.hand]=[b.hand,a.hand];alternate.wall.reverse();
  const p=cast(s),q=cast(alternate);
  assert.match(p.intel,detail);
  assert.equal(p.intel,q.intel,id+' only uses public info');
  assert.equal(p.hint.tile,q.hint.tile);
}
const postCall={hand:'456m 234p 67s 55z 4z',meld:'123m',drawn:false};
for(const id of ['seiko','kurumi']) {
  const s=eligible(id,0,postCall);
  s.players[0].forbid=[value('4m')];
  const p=cast(s);
  if(p.hint) assert(!p.forbid.includes(p.hint.tile));
}

const seal=eligible('sae');
seal.players[2].armed=seal.players[2].skillUsed=true;
assert.equal(cast(seal).wardTarget,2, 'an active draw outranks a nearer unused opponent');
const saved=clone(seal);
saved.players[1].character='aislinn';
saved.players[1].armed=saved.players[1].skillUsed=true;
Object.assign(saved,{turn:1,phase:'draw',pending:null});
assert(Game.step(saved));
assert.notEqual(saved.players[1].drawEffect,'blocked');
assert.equal(saved.players[0].wardTarget,2);
Object.assign(saved,{turn:2,phase:'draw',pending:null});
assert(Game.step(saved));assert.equal(saved.players[2].drawEffect,'blocked');
assert(!saved.players[0].ward);assert.equal(saved.players[0].wardTarget,null);conserved(saved);

const unrelated=eligible('hajime');
unrelated.players[1].character='sae';unrelated.players[1].ward=true;unrelated.players[1].wardTarget=2;
const oldBottom=unrelated.wall[0];cast(unrelated);assert.equal(unrelated.wall.at(-1),oldBottom);
assert(unrelated.players[1].ward, 'unrelated skill activations leave a targeted seal in place');
const designated=eligible('hajime',0,{top:'7z'});
designated.players[1].character='sae';designated.players[1].ward=true;designated.players[1].wardTarget=0;
const original=Array.from(designated.wall);cast(designated);
assert.deepEqual(Array.from(designated.wall),original);assert(!designated.players[1].ward);

console.log('Passed 17 new characters across six schools, CPU and player casts, activation conditions, draw windows, public advice, targeted seals, save/resume and tile/score conservation.');
