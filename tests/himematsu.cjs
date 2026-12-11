// Run from any directory with `node tests/himematsu.cjs`.
const assert = require('node:assert/strict');
const {Game, tiles, value, position, conserved} = require('./positions.cjs');
const gap = '1358m 248p 147s 1256z';
const pair = '123456m 234p 67s 55z 4z';
const fourDiscards = '89p 89s';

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
