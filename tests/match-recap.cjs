const assert = require('node:assert/strict');
const {Game, position, conserved} = require('./positions.cjs');

const copy = value => JSON.parse(JSON.stringify(value));
const scores = state => Array.from(state.players, p => p.score);

// The first hand carries a riichi stick into an East 1 repeat.
const match = position('saki', {
  river:'2s', opponents:[{river:'4p',riichi:true},{river:'5p'},{river:'6p'}]
});
match.mode='east';
const player=match.players[0];
player.river.push({tile:player.hand.pop(),called:false,riichi:false,tsumogiri:true});
player.drawn=null;
match.deadUsed.push(...match.wall.splice(0));
match.phase='draw';
assert(Game.step(match));
conserved(match);
assert.equal(match.result.type,'draw');
assert(match.result.repeat);
const first=match.roundHistory[0];
assert.deepEqual(Array.from(first.delta),scores(match).map(n=>n-25000));
assert.equal(first.sticks,1);
assert.equal(first.delta[1],match.result.delta[1]-1000);

const resumed=copy(match);
assert(Game.next(resumed));
assert.equal(resumed.roundHistory.length,1);
assert.deepEqual(resumed.handStartScores,Array.from(first.scores));
assert.equal(resumed.honba,1);
// Use the next normal deal's start scores with a known winning hand.
const win=position('saki',{hand:'224466m 224466p 55s'});
for(const field of ['roundIndex','honba','sticks','roundHistory','handStartScores'])
  win[field]=resumed[field];
win.players.forEach((p,i)=>{p.score=resumed.players[i].score;});
assert(Game.act(win,{type:'tsumo'}));
conserved(win);
const second=win.roundHistory[1];
assert.equal(second.roundIndex,first.roundIndex);
assert.equal(second.honba,1);
assert(second.title.includes('自摸'));
assert(second.detail.includes('5索'));
assert.deepEqual(Array.from(second.delta),scores(win).map((score,i)=>score-first.scores[i]));
assert.equal(second.delta.reduce((a,b)=>a+b,0),1000);
assert.equal(second.sticks,0);
const final=copy(win);
assert(Game.next(final));
assert.equal(final.phase,'over');
assert.equal(Game.next(final),false);
assert.equal(final.roundHistory.length,2);
for(let i=0;i<4;i++){
  assert.equal(25000+final.roundHistory.reduce((n,hand)=>n+hand.delta[i],0),final.players[i].score);
}
assert.equal(Game.start().roundHistory.length,0);

// A legacy save at a settled hand still contains the accepted riichi deposits.
const legacy=copy(match);
delete legacy.roundHistory;
delete legacy.handStartScores;
legacy.roundIndex=2;
assert(Game.next(legacy));
assert(legacy.historyIncomplete);
assert.equal(legacy.roundHistory.length,1);
assert.equal(legacy.roundHistory[0].roundIndex,2);
assert.deepEqual(legacy.roundHistory[0].delta,Array.from(first.delta));
assert.deepEqual(legacy.handStartScores,Array.from(first.scores));

// Final drawn-hand transfers and the leftover deposit are included exactly once.
const end=position('saki',{river:'2s',opponents:[{river:'4p',riichi:true}]});
const me=end.players[0];
me.river.push({tile:me.hand.pop(),called:false,riichi:false,tsumogiri:true});
me.drawn=null;
end.deadUsed.push(...end.wall.splice(0));
end.phase='draw';
assert(Game.step(end));
assert.equal(end.result.type,'draw');
assert.equal(end.sticks,0);
assert.deepEqual(Array.from(end.roundHistory[0].delta),scores(end).map(n=>n-25000));
assert(end.roundHistory[0].detail.includes('供托'));
conserved(end);
console.log('Passed per-hand deltas, repeat rounds, carried deposits, end-of-match awards, reload and legacy recaps.');
