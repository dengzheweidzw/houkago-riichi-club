const assert = require('node:assert/strict');
const {Game, Rules, position, tiles, value, conserved} = require('./positions.cjs');

function decide(id, opts={}, difficulty='advanced', configure=()=>{}) {
  const s = position(id, {...opts, seat:1});
  // The fixture's default human seat already occupies Saki.
  if (id === 'saki') [s.players[0].character,s.players[1].character]=['nodoka','saki'];
  assert.equal(s.players[1].character,id);
  s.difficulty = difficulty;
  s.mode = 'east';
  configure(s);
  assert.ok(Game.step(s));
  conserved(s);
  return s;
}

for (const difficulty of ['casual','advanced','expert']) {
  // Both possible pair waits are exhausted. The CPU keeps tenpai without staking 1,000.
  const dead = decide('nodoka', {
    hand:'123456m 567p 789s 52z', indicator:'6z', opponents:[{river:'555222z'}]
  }, difficulty);
  assert.equal(Rules.shanten(dead.players[1].hand),0);
  assert.equal(dead.pending.declare,false);

  const split = decide('saki',{hand:'111123m 567p 789s 52z'},difficulty);
  assert.equal(split.pending.kan,undefined);
  assert.equal(split.players[1].skillUsed,false);
  assert.equal(Rules.shanten(split.players[1].hand),0);
  const good = decide('saki',{hand:'1111m 234p 45678s 55z'},difficulty);
  assert.equal(good.pending.kan,'ankan');
  assert.ok(good.players[1].armed);

  const mako = decide('mako',{opponents:[{river:''},{river:''},{river:'1m'}]},difficulty);
  assert.equal(mako.pending.tile,value('4z'));
  assert.deepEqual(Array.from(Rules.waits(mako.players[1].hand)),tiles('58s'));
  assert.ok(!mako.players[1].skillUsed);

  const hisa = decide('hisa',{hand:'123456m 789p 22347s',opponents:[{river:'77s'}]},difficulty);
  assert.ok(hisa.players[1].skillUsed);
  assert.equal(hisa.pending.tile,value('7s'));
  assert.deepEqual(Array.from(Rules.waits(hisa.players[1].hand)),tiles('25s'));
}

// Facing a riichi on the last hand, defend first place but push when chasing fourth.
function defend(scores,difficulty) {
  return decide('mako',{opponents:[{river:'1m',riichi:true}]},difficulty,s=>{
    s.roundIndex=3;
    s.players.forEach((p,i)=>p.score=scores[i]);
  });
}
const ahead=[16000,42000,30000,11000], behind=[42000,11000,30000,16000];
assert.equal(defend(ahead,'casual').pending.tile,value('4z'));
assert.equal(defend(ahead,'advanced').pending.tile,value('1m'));
assert.equal(defend(behind,'expert').pending.tile,value('4z'));

// With no powers, Kuro keeps a dora even when an equal-speed route discards it.
function cut(id) {
  return decide(id,{hand:'45m2589p1347s125z2p',indicator:'4z'},'advanced',s=>{
    s.skills=false;
    s.skillMode='standard';
  }).pending.tile;
}
assert.equal(cut('nodoka'),value('1z'));
assert.notEqual(cut('kuro'),value('1z'));

// A draw skill needs a live target after discarding, even beyond the fourth turn.
const pair={hand:'11m357p2468s12345z',river:'3p8m2p7s'};
assert.equal(decide('kaori',pair).players[1].armed,true);
assert.equal(decide('kaori',{...pair,opponents:[{river:'11m'}]}).players[1].skillUsed,false);
for(const [id,opts,keep] of [
  ['sumiyo',{hand:'1566m278p44559s2z2s',river:'4m2z6s2z',indicator:'4m'},'2z'],
  ['kinue',{hand:'1125m166p238s236z4p',river:'3p8m2p7s',indicator:'4p'},'4p']
]){
  const powered=decide(id,opts);
  assert.ok(powered.players[1].armed);
  assert.notEqual(powered.pending.tile,value(keep));
  assert.equal(decide(id,opts,'advanced',s=>{s.skills=false}).pending.tile,value(keep));
}

for (const [top,bury] of [['5m',true],['9m',false]]) {
  const jun=decide('jun',{top});
  assert.equal(jun.players[1].skillStatus,'applied');
  assert.equal(jun.players[1].junChoice,false);
  assert.equal(jun.wall.at(bury?0:-1),value(top));
  assert.equal(jun.phase,'react');
}

// The diagnostic runner opts into CPU seat zero. User-controlled games still wait.
const pending=position('jun',{top:'5m'});
assert.ok(Game.act(pending,{type:'skill'}));
const loaded=JSON.parse(JSON.stringify(pending));
assert.equal(Game.step(loaded),false);
assert.equal(loaded.players[0].junChoice,true);
assert.ok(Game.step(loaded,true));
assert.equal(loaded.wall[0],value('5m'));
assert.ok(Game.step(loaded,true));
assert.equal(loaded.phase,'react');
conserved(loaded);

function simulate() {
  const s=Game.start({characters:['jun','mako','hisa','saki'],mode:'single',
    difficulty:'expert',skillMode:'super',seed:'balanced-seats'});
  for (let n=0;s.phase!=='result';n++)assert.ok(n<600&&Game.step(s,true));
  conserved(s);
  return JSON.stringify([s.result,s.log]);
}
assert.equal(simulate(),simulate());
console.log('Passed CPU difficulty, dead waits, kan, advice, role preferences, Jun and seeded self-play.');
