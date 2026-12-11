// Run from any directory with `node tests/himematsu.cjs`.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['cast', 'rules', 'tactical', 'game'].map(name =>
  fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8')).join('\n');
const { Game } = vm.runInNewContext(source + ';({Game})');
const tiles = text => [...text.matchAll(/([1-9]+)([mpsz])/g)].flatMap(([,digits,suit]) =>
  [...digits].map(digit => 'mpsz'.indexOf(suit) * 9 + Number(digit) - 1));
const value = text => tiles(text)[0];
const ready = '123456m 23455p 67s 4z';
const gap = '1358m 248p 147s 1256z';
const pair = '123456m 234p 67s 55z 4z';
const fourDiscards = '89p 89s';

function conserved(s) {
  const counts = Array(34).fill(0);
  const pool = [...s.wall, ...s.rinshan, ...s.ind, ...s.ura, ...s.deadUsed];
  for (const p of s.players) pool.push(...p.hand, ...p.calls.flatMap(m => m.tiles),
    ...p.river.filter(d => !d.called).map(d => d.tile));
  for (const t of pool) counts[t]++;
  assert.deepEqual(counts, Array(34).fill(4));
  assert.equal(s.players.reduce((score,p) => score + p.score, s.sticks * 1000), 100000);
}

function position(id, {seat=0, hand=ready, river='', opponents=[], top='', meld='', drawn=true, indicator='2z'}={}) {
  const characters = ['saki','nodoka','yuuki','koromo'];
  characters[seat] = id;
  const s = Game.start({characters}), p = s.players[seat];
  s.phase = 'discard'; s.turn = seat;
  const stock = Array.from({length:136}, (_,i) => i%34);
  const take = tile => {
    const i = stock.indexOf(tile);
    assert.notEqual(i, -1, 'Fixture requests a fifth copy of tile ' + tile);
    stock.splice(i,1);
    return tile;
  };
  const riverEntry = tile => ({tile:take(tile), called:false, riichi:false, tsumogiri:false});
  p.hand = tiles(hand).map(take); p.drawn = drawn ? p.hand.at(-1) : null;
  p.river = tiles(river).map(riverEntry);
  if (meld) {
    const group = tiles(meld).map(take), from=(seat+3)%4;
    p.calls = [{type:group[0]===group[1]?'pon':'chi',tiles:group,from,called:group[0]}];
    s.players[from].river.push({tile:group[0],called:true});
    s.interrupted = true;
  }
  assert.equal(p.hand.length, 14 - 3*p.calls.length);
  for (const [i,spec] of opponents.entries()) {
    const other = s.players[(seat+i+1)%4];
    other.river.push(...tiles(spec.river).map(riverEntry));
    if (spec.riichi) {other.riichi=true; other.score-=1000; s.sticks++;}
  }
  const topTiles = tiles(top).map(take).reverse();
  const exposed = take(value(indicator)); s.dora = [exposed];
  for (const [i,other] of s.players.entries()) if(i!==seat)other.hand=stock.splice(0,13);
  s.rinshan=stock.splice(0,4);s.ind=[exposed,...stock.splice(0,4)];s.ura=stock.splice(0,5);
  s.wall=stock.concat(topTiles);
  conserved(s);
  return s;
}

function activate(s) {
  assert.equal(Game.skillReason(s,0), '');
  assert(Game.act(s,{type:'skill'}));
  assert(!Game.act(s,{type:'skill'}));
  assert(s.players[0].skillUsed); conserved(s);
  return s.players[0];
}
function nextDraw(s, discard) {
  assert(Game.act(s,{type:'discard',tile:value(discard)}));
  // Advance only the skill holder's draw. Whole matches exercise intervening calls and turns.
  Object.assign(s,{phase:'draw',turn:0,pending:null});
  assert(Game.step(s)); conserved(s); assert(!s.players[0].armed);
  return s.players[0];
}
const requirements = {
  hiroe:{}, kinue:{hand:gap}, kyouko:{opponents:[{river:'1m',riichi:true}]},
  suzu:{river:fourDiscards}, yuuko:{hand:pair}
};
for (const [id,opts] of Object.entries(requirements)) {
  const disabled=position(id,opts); disabled.skills=false; assert(!Game.act(disabled,{type:'skill'}));
  const locked=position(id,opts); locked.players[0].riichi=true; assert(!Game.act(locked,{type:'skill'}));
  const ward=position(id,opts); ward.players[1].ward=true;
  const p=activate(ward); assert(!p.armed&&!p.hint&&!ward.players[1].ward); assert(ward.log.some(l=>l.includes('抵消')));
  const ai=position(id,{...opts,seat:1}); assert(Game.step(ai)); assert(ai.players[1].skillUsed,id+' AI');
  assert.equal(ai.players[1].river.length,tiles(opts.river||'').length+1); conserved(ai);
}

const hiroe = activate(position('hiroe'));
assert.equal(hiroe.hint.tile,value('4z'));
assert.match(hiroe.intel,/5索/);assert.match(hiroe.intel,/8索/);
const missed = position('hiroe');missed.players[0].furiten=true;assert(!Game.act(missed,{type:'skill'}));
assert(!Game.act(position('hiroe',{river:'5s'}),{type:'skill'}));
assert(!Game.act(position('hiroe',{hand:'456m 234p 67s 55z 4z',meld:'123m'}),{type:'skill'}));
assert(activate(position('hiroe',{hand:'456m 234p 67s 55p 4z',meld:'555z'})).hint);

const kyouko = activate(position('kyouko',{opponents:[{river:'1m',riichi:true},{river:'1m',riichi:true}]}));
assert.equal(kyouko.hint.tile,value('1m'));
assert(!Game.act(position('kyouko'),{type:'skill'}));
const noSafe = activate(position('kyouko',{opponents:[{river:'7z',riichi:true}]}));
assert.equal(noSafe.hint.tile,value('4z'));

const yuuko = activate(position('yuuko',{hand:'456m 345p 67s 55z 4z',meld:'123m',drawn:false}));
assert.notEqual(yuuko.hint.tile,value('5z'));assert.match(yuuko.intel,/白×2/);
assert(!Game.act(position('yuuko',{hand:pair,opponents:[{river:'55z'}]}),{type:'skill'}));
assert(!Game.act(position('yuuko',{hand:'123456m 234p 67s 44z 5z'}),{type:'skill'}));

for (const id of ['hiroe','kyouko','yuuko']) {
  const s=position(id,requirements[id]), otherTimeline=JSON.parse(JSON.stringify(s));
  const [a,b]=otherTimeline.players.slice(1);
  [a.hand,b.hand]=[b.hand,a.hand];
  otherTimeline.wall.reverse();
  const first=activate(s), second=activate(otherTimeline);
  assert.equal(first.intel,second.intel);
  assert.equal(first.hint.tile,second.hint.tile);
  assert(!s.log.some(line=>line.includes(first.intel)),id+' private advice stays out of the public log');
}

assert(!Game.act(position('kinue',{hand:'111444777m 11223z'}),{type:'skill'}));
assert(!Game.act(position('suzu',{river:'89p 8s'}),{type:'skill'}));
for(const [id,opts,discard,windows] of [
  ['kinue',{hand:gap},'6z',[['7z 9s 2m 7m','2m','applied'],['7z 9s 7m 4z 2m','7z','ordinary']]],
  ['suzu',{river:fourDiscards},'4z',[['7z 9s 5s 7m','5s','applied'],['7z 9s 7m 3z 5s','7z','ordinary']]]
]) {
  for (const [top,want,effect] of windows) {
    const s=position(id,{...opts,top});activate(s);
    const resumed=JSON.parse(JSON.stringify(s));
    assert(resumed.players[0].armed);
    const p=nextDraw(resumed,discard);
    assert.equal(p.drawn,value(want));assert.equal(p.drawEffect,effect);
  }
  const blocked=position(id,{...opts,top:windows[0][0]});activate(blocked);blocked.players[2].ward=true;
  const p=nextDraw(blocked,discard);
  assert.equal(p.drawn,value('7z'));assert.equal(p.drawEffect,'blocked');assert(!blocked.players[2].ward);
}
console.log('Passed five Himematsu skills for human and CPU seats, draw windows, wards, save/resume, score and tile conservation.');
