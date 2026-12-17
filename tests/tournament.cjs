const assert = require('node:assert/strict');
const {Game, ROSTER, position, value} = require('./positions.cjs');
const copy = data => JSON.parse(JSON.stringify(data));
const points = s => s.players.map(p => p.score);
const names = Array.from(new Set(ROSTER.map(c => c.school)));
const teams = names.slice(-4).map(name => Array.from(ROSTER.filter(c => c.school === name), c => c.id).reverse());
const opts = {mode:'team', teams, skillMode:'super', seed:'放课后 42', difficulty:'advanced', randomStart:true};
const a = Game.start(opts);
const b = Game.start(Game.optionsFor(a));
assert.notEqual(a.matchId, b.matchId);
assert.deepEqual(copy(a.wall), copy(b.wall));
assert.deepEqual(copy(a.players), copy(b.players));
assert.equal(a.dealer, b.dealer);
assert.notDeepEqual(copy(a.wall), copy(Game.start({...opts, seed:'42a'}).wall));
assert.throws(() => Game.start({...opts, teams:[teams[0], ...teams.slice(0,3)]}));
assert.throws(() => Game.start({...opts, teams:[...teams.slice(0,3), teams[3].slice(1)]}));
assert.throws(() => Game.start({...opts, teams:teams.map(team => [team[0], ...team.slice(0,4)])}));
assert.equal(Game.start({skills:false}).skillMode,'standard');
assert.equal(Game.start().skillMode,'classic');
assert.equal(Game.start({skillMode:'standard'}).skills,false);

const stages = ['先锋战','次锋战','中坚战','副将战','大将战'];
let resumed = copy(b);
for(let hand = 0; hand < 5; hand++){
  assert.equal(Game.stageName(a),stages[hand]);
  assert.equal(a.dealer,(a.initialDealer+hand)%4);
  assert.equal(a.honba,0);
  assert.equal(a.reviewFrames.length,0);
  for(let i=0; i<4; i++){
    assert.equal(a.players[i].character,teams[i][hand]);
    assert.equal(Game.school(a,i),names.slice(-4)[i]);
    assert.equal(a.players[i].skillUsed,false);
  }
  let steps=0;
  while(a.phase!=='result'){
    assert.ok(Game.step(a,true));
    assert.ok(Game.step(resumed,true));
    if(++steps%7===0)resumed=copy(resumed);
    assert.ok(steps<500);
  }
  assert.deepEqual(copy(a.result),copy(resumed.result));
  assert.equal(a.result.repeat,false);
  assert.equal(a.result.final,hand===4);
  assert.equal(a.roundHistory.length,hand+1);
  assert.equal(points(a).reduce((sum,n)=>sum+n,0)+a.sticks*1000,400000);
  assert.deepEqual(copy(a.roundHistory.at(-1).characters),teams.map(t=>t[hand]));
  assert.ok(Game.next(a));
  assert.ok(Game.next(resumed));
}
assert.equal(a.phase,'over');
assert.equal(a.sticks,0);
for(let i=0;i<4;i++)assert.equal(a.players[i].score,100000+a.roundHistory.reduce((n,r)=>n+r.delta[i],0));

// Preserve a public snapshot before the riichi discard and keep it immutable across reloads.
const s = position('nodoka');
assert.ok(Game.act(s,{type:'riichi',tile:value('4z')}));
const frame = s.reviewFrames[0];
assert.equal(frame.kind,'riichi');
assert.equal(frame.hand.length,14);
assert.equal(frame.hand[frame.index],value('4z'));
assert.equal(frame.rivers[0].length,0);
assert.equal(frame.riichi[0],false);
assert.ok(!('wall' in frame || 'players' in frame));
const before=copy(frame);
s.players[1].river.push({tile:1});
assert.deepEqual(copy(frame),before);
console.log('Passed five school stages, roster validation, seeded replay, JSON resume and public riichi snapshot.');
