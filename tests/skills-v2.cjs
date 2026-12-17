const assert = require('node:assert/strict');
const { Game, Rules, ROSTER, position, value, conserved } = require('./positions.cjs');

const copy = s => JSON.parse(JSON.stringify(s));
const has = (s,type) => Game.actions(s).some(a=>a.type===type);
function skill(s){
  assert.ok(Game.act(s,{type:'skill'}),Game.skillReason(s,0));
  assert.ok(s.players[0].skillUsed);
  assert.ok(!has(s,'skill'));
}
function cut(s,tile='4z'){
  assert.ok(Game.act(s,{type:'discard',tile:value(tile)}));
  conserved(s);
}
// Isolate a player's next draw by skipping the three opposing turns.
function nextDraw(s){
  Object.assign(s,{phase:'draw',turn:0,pending:null});
  assert.ok(Game.step(s));
  conserved(s);
  return s.players[0];
}

assert.equal(ROSTER.length,50);
assert.ok(ROSTER.every(c=>c.passive?.length));
assert.equal(new Set(ROSTER.map(c=>c.passive)).size,ROSTER.length);
const base = {seed:'compare skill modes',character:'nodoka'};
const modes = ['standard','classic','super'].map(skillMode=>Game.start({...base,skillMode}));
for (const [i,s] of modes.entries()){
  const p = nextDraw(s);
  assert.deepEqual(p.hand,modes[0].players[0].hand);
  assert.equal(has(s,'skill'),i>0);
  assert.equal(!!p.passiveIntel,i===2);
  if(i>0){
    skill(s);
    assert.equal(p.skillStatus,'applied');
    const rest = p.hand.slice();
    rest.splice(rest.indexOf(p.hint.tile),1);
    assert.equal(p.hint.shanten,Rules.shanten(rest));
    assert.equal(typeof p.hint.ukeire,'number');
    assert.ok(Game.act(s,{type:'discard',tile:p.hint.tile}));
    assert.equal(!!p.passiveIntel,i===2);
  }
}

// A filter must never exchange a natural tsumo for a non-winning preferred tile.
for(const [id,top] of [['kuro','5s 5z'],['yuu','8s 9m'],['kasumi','5s 9m']]){
  const s = position(id,{top,indicator:'7z'});
  skill(s);
  assert.equal(s.players[0].skillStatus,'pending');
  cut(s);
  const p=nextDraw(s);
  assert.equal(p.drawn,value(top));
  assert.ok(has(s,'tsumo'));
  assert.equal(p.skillStatus,'missed');
  assert.equal(p.drawEffect,'ordinary');
  assert.ok(!p.armed);
  assert.equal(p.hint,null);
  assert.equal(p.intel,null);
}
// Even an incomplete hand keeps a natural tenpai draw ahead of an off-suit dora.
{
  const s = position('kuro',{hand:'12345m 23455p 67s 14z',top:'6m 5z',indicator:'7z'});
  skill(s);
  cut(s);
  const p=nextDraw(s);
  assert.equal(p.drawn,value('6m'));
  assert.equal(Rules.shanten(p.hand),0);
}

// Narrow filters offer owner-only guidance when the draw stays unchanged.
// They do not reroll, announce a hidden tile, or mark the power as a hit.
for(const [id,fixture,tile,detail] of [
  ['kuro',{indicator:'7z',top:'6z7z6z7z6z7z'},'4z',/明宝牌未见张数 白×4/],
  ['sumiyo',{top:'7z6z7z6z'},'1m',/字牌配对余张 中×3/],
  ['kaori',{hand:'11m 357p 2468s 12345z',top:'7z6z7z'},'5z',/幺九对子可补刻 1万×2/]
]){
  const s=position(id,fixture);
  skill(s);
  cut(s,tile);
  const original=s.wall.slice(0,-1);
  const p=nextDraw(s);
  assert.deepEqual(s.wall,original);
  assert.equal(p.skillStatus,'missed');
  assert.match(p.intel,detail);
  assert.doesNotMatch(s.log.join(' '),detail);
  assert.ok(p.hand.includes(p.hint.tile));
  const after=p.hand.slice();
  after.splice(after.indexOf(p.hint.tile),1);
  assert.equal(p.hint.shanten,Rules.shanten(after));
  assert.ok(Game.act(s,{type:'discard',tile:p.hint.tile}));
  assert.equal(p.intel,null);
  conserved(s);
}

// An active draw takes priority over the same turn's passive. A ward can
// interrupt it at activation time or in the gap until the next draw.
for(const block of ['none','cast','draw']){
  const s=position('kuro',{top:'6z 5z',indicator:'7z'});
  s.skillMode='super';
  const [p,defender]=s.players;
  p.drawCount=2;
  const ward=()=>Object.assign(defender,{character:'sae',skillUsed:true,ward:true,wardTarget:0,skillStatus:'pending'});
  if(block==='cast')ward();
  skill(s);
  if(block==='cast'){
    assert.equal(p.skillStatus,'blocked');
    assert.ok(!p.armed);
    assert.equal(defender.skillStatus,'applied');
    continue;
  }
  cut(s);
  if(block==='draw')ward();
  nextDraw(s);
  assert.equal(p.skillStatus,block==='draw'?'blocked':'applied');
  assert.equal(p.drawn,value(block==='draw'?'6z':'5z'));
  assert.equal(p.passiveHits,0);
  if(block==='draw'){
    assert.ok(!defender.ward);
    assert.equal(defender.skillStatus,'applied');
  }
}

for(const [mode,turn,expected] of [[undefined,3,false],['classic',3,false],['super',2,false],['super',3,true]]){
  const s=position('kuro',{top:'6z 5z',indicator:'7z'});
  s.skillMode=mode;
  if(!mode)delete s.players[0].passiveHits; // legacy save
  s.players[0].drawCount=turn-1;
  cut(s);
  const p=nextDraw(copy(s));
  assert.equal(p.drawn,value(expected?'5z':'6z'));
  assert.equal(p.passiveDraw,expected);
  assert.equal(p.passiveHits||0,Number(expected));
  assert.ok(!p.skillUsed);
}

// Low-frequency traits need their exact trigger and a useful second candidate.
for (const [id,fixture,tile,turn,expected] of [
  ['hisa',{hand:'123456m 789p 22347s',opponents:[{river:'77s'}],top:'1z 7s'},'2s',3,'7s'],
  ['saki',{hand:'111m 234p 789s 12345z',top:'7z 1m'},'5z',4,'1m'],
  ['kaori',{hand:'11m 357p 2468s 12345z',top:'7z 1m'},'5z',4,'1m'],
  ['teru',{top:'7z 5s'},'4z',1,'5s']
]){
  const s=position(id,fixture),p=s.players[0];
  s.skillMode='super';
  p.drawCount=turn-1;
  if(id==='teru'){
    p.winStreak=1;
    s.wall.unshift(p.hand.pop());
    p.drawn=null;
  }else cut(s,tile);
  nextDraw(s);
  assert.equal(p.drawn,value(expected),id);
  assert.equal(p.passiveHits,1,id);
  assert.ok(!p.skillUsed);
}

// Kana can be tied for fourth, but a four-way tie is not a deficit.
for(const [scores,allowed] of [
  [[25000,25000,25000,25000],false], [[24000,24000,24000,28000],true],
  [[25000,26000,23000,26000],false], [[22000,26000,26000,26000],true]
]){
  const s=position('kana');
  s.players.forEach((p,i)=>p.score=scores[i]);
  assert.equal(has(s,'skill'),allowed);
  assert.equal(Game.act(s,{type:'skill'}),allowed);
  conserved(s);
}

// Hisa describes both waits. Only selecting the actual narrow wait arms her.
for(const narrow of [true,false]){
  const s=position('hisa',{hand:'123456m 789p 22347s',opponents:[{river:'77s'}],top:'1z 7s 3z'});
  skill(s);
  const p=s.players[0];
  assert.equal(p.narrowTile,value('2s'));
  assert.equal(p.hint.tile,value('7s'));
  assert.match(p.intel,/未见 1 张.*未见 6 张/);
  cut(s,narrow?'2s':'7s');
  assert.equal(p.armed,narrow);
  const resumed=copy(s),after=nextDraw(resumed);
  assert.equal(after.drawn,value(narrow?'7s':'1z'));
  assert.equal(has(resumed,'tsumo'),narrow);
  assert.ok(!after.armed);
}

// Jun cannot discard while the preview is open. Only the owner sees the tile.
for(const choice of ['keepTop','sendBottom']){
  const s=position('jun',{top:'6s 7s'});
  const original=s.wall.slice();
  skill(s);
  assert.match(s.players[0].intel,/6索/);
  assert.equal(s.players[0].skillStatus,'pending');
  assert.deepEqual(Array.from(Game.actions(s),a=>a.type),['keepTop','sendBottom']);
  assert.ok(!Game.act(s,{type:'discard',tile:value('4z')}));
  assert.deepEqual(s.wall,original);
  const resumed=copy(s);
  assert.ok(!Game.step(resumed));
  assert.ok(Game.act(resumed,{type:choice}));
  assert.ok(!Game.act(resumed,{type:choice}));
  assert.equal(resumed.players[0].skillStatus,'applied');
  assert.doesNotMatch(resumed.log.join(' '),/6索/);
  if(choice==='sendBottom')original.unshift(original.pop());
  assert.deepEqual(resumed.wall,original);
  assert.ok(has(resumed,'discard'));
  conserved(resumed);
}

// The sixth draw hides one discard. It leaves Momoko's active skill available.
{
  const s=position('momoko',{top:'6z 7z'});
  s.skillMode='super';
  s.players[0].drawCount=5;
  cut(s);
  const p=nextDraw(s);
  assert.ok(p.passiveVeil);
  assert.ok(!has(s,'skill'));
  cut(s,'6z');
  assert.ok(s.pending.veiled);
  nextDraw(s);
  assert.ok(!p.passiveVeil);
  assert.ok(has(s,'skill'));
  cut(s,'7z');
  assert.ok(!s.pending.veiled);
}

console.log('Passed skill modes, private previews, natural draws, counters, passives and special waits.');
