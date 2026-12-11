const assert = require('node:assert/strict');
const {Game, Rules, tiles, value, position, conserved} = require('./positions.cjs');

const hand = tiles('11122233344455m');
const riichi = {riichi:true, seat:1};
const bonus = {dora:tiles('9m'), ura:tiles('1m')};

function score(win, context) {
  // Strip the scoring engine's VM realm so assert can compare its result as data.
  return JSON.parse(JSON.stringify(Rules.score(hand, [], value(win), context)));
}

const suuankou = {han:13, fu:0, base:8000, limit:'役满', yaku:[['四暗刻',13]]};
assert.deepEqual(score('5m', riichi), suuankou);
// The alternate sequence interpretation reaches 13 han with 4m/1m indicators
// and 14 han with 9m/1m. Both pay the same as the natural yakuman.
assert.deepEqual(score('5m', {...riichi, dora:tiles('4m'), ura:tiles('1m')}), suuankou);
assert.deepEqual(score('5m', {...riichi, ...bonus}), suuankou);

// Ron on 1m completes a triplet instead of the pair, leaving three concealed
// triplets. The higher-han ordinary interpretation should still win its tie.
assert.deepEqual(score('1m', {...riichi, ...bonus}), {
  han:17, fu:50, base:8000, limit:'累计役满',
  yaku:[['立直',1],['清一色',6],['对对和',2],['三暗刻',2],['宝牌',3],['里宝牌',3]]
});

// A first uninterrupted non-dealer self-draw stacks chiihou and suuankou.
assert.deepEqual(score('5m', {tsumo:true, seat:1, firstWin:'chiihou'}), {
  han:26, fu:0, base:16000, limit:'2倍役满', yaku:[['地和',13],['四暗刻',13]]
});
// Play the reported ron through the public engine so its result and payments
// match the scorer, including the winner reclaiming their own riichi stick.
for (const [dealer, payment] of [[0,48000], [1,32000]]) {
  const s = position('saki', {hand:'11122233344455m', river:'7s', indicator:'9m', top:'1m'});
  s.dealer = dealer;
  const me = s.players[0], from = 3;
  const top = s.wall.length - 1;
  [s.ura[0], s.wall[top]] = [s.wall[top], s.ura[0]];
  me.riichi = true;
  me.river[0].riichi = true;
  me.score -= 1000;
  s.sticks = 1;
  const tile = me.hand.pop();
  me.drawn = null;
  s.players[from].river.push({tile, called:false, riichi:false, tsumogiri:false});
  Object.assign(s, {turn:from, phase:'react', pending:{seat:from,tile}});

  assert.ok(Game.act(s, {type:'ron',tile}));
  assert.deepEqual(JSON.parse(JSON.stringify(s.result.scoring)), suuankou);
  assert.deepEqual(Array.from(s.result.delta), [payment+1000,0,0,-payment]);
  conserved(s);

  const restored = JSON.parse(JSON.stringify(s));
  restored.result.scoring = {
    han:14, fu:40, base:8000, limit:'累计役满',
    yaku:[['立直',1],['清一色',6],['一杯口',1],['宝牌',3],['里宝牌',3]]
  };
  Game.restoreWinScoring(restored);
  Game.restoreWinScoring(restored);
  assert.deepEqual(JSON.parse(JSON.stringify(restored)), JSON.parse(JSON.stringify(s)));
}
console.log('Passed natural, counted, and stacked yakuman scoring across ambiguous hand shapes.');
