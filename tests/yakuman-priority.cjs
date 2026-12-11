const assert = require('node:assert/strict');
const {Game, Rules, tiles, value, position, conserved} = require('./positions.cjs');

const plain = data => JSON.parse(JSON.stringify(data)); // Remove the engine's VM realm.
const riichi = {riichi:true, seat:1};
const bonus = {dora:tiles('9m'), ura:tiles('1m')};
const ambiguous = '11122233344455m';

function score(hand, win, context = {}, calls = []) {
  return plain(Rules.score(tiles(hand), calls, value(win), context));
}

function yakuman(...entries) {
  const han = entries.reduce((sum, [,value]) => sum + value, 0);
  const units = han / 13;
  return {han, fu:0, base:8000*units, limit:units === 1 ? '役满' : units+'倍役满', yaku:entries};
}

// Identical completed hands can differ in value depending on the actual winning tile.
const orphans = '119m19p19s1234567z';
for (const tsumo of [false, true]) {
  assert.deepEqual(score(orphans, '1m', {tsumo}), yakuman(['国士无双十三面',26]));
  assert.deepEqual(score(orphans, '7z', {tsumo}), yakuman(['国士无双',13]));
}
for (const suit of ['m','p','s']) {
  for (let extra = 1; extra <= 9; extra++) {
    const gates = '1112345678999' + extra + suit;
    assert.deepEqual(score(gates, extra+suit), yakuman(['纯正九莲宝灯',26]));
    const other = extra === 5 ? 6 : 5;
    assert.deepEqual(score(gates, other+suit), yakuman(['九莲宝灯',13]));
  }
}

const tanki = yakuman(['四暗刻单骑',26]);
const concealedTriplets = yakuman(['四暗刻',13]);
assert.deepEqual(score(ambiguous, '5m', riichi), tanki);
assert.deepEqual(score(ambiguous, '5m', {tsumo:true}), tanki);
assert.deepEqual(score(ambiguous, '5m', {...riichi, ...bonus}), tanki);
assert.deepEqual(score(ambiguous, '1m', {...riichi, ...bonus, tsumo:true}), concealedTriplets);
assert.deepEqual(score(ambiguous, '1m', {...riichi, ...bonus}), {
  han:17, fu:50, base:8000, limit:'累计役满',
  yaku:[['立直',1],['清一色',6],['对对和',2],['三暗刻',2],['宝牌',3],['里宝牌',3]]
});

for (const [firstWin, seat, name] of [['tenhou',0,'天和'], ['chiihou',1,'地和']]) {
  assert.deepEqual(score(ambiguous, '5m', {tsumo:true, seat, firstWin}),
    yakuman([name,13],['四暗刻单骑',26]));
}
const windPons = ['111z','222z'].map(group => ({type:'pon', tiles:tiles(group)}));
assert.deepEqual(score('33344z456m', '6m', {}, windPons), yakuman(['小四喜',13]));
assert.deepEqual(score('333444z66m', '6m', {}, windPons), yakuman(['大四喜',26]));
assert.deepEqual(score('33344455z', '5z', {}, windPons), yakuman(['字一色',13],['大四喜',26]));
assert.deepEqual(score('11122233344455z', '5z'),
  yakuman(['字一色',13],['大四喜',26],['四暗刻单骑',26]));

// Settle a ron with one honba and the winner's riichi deposit through the public engine.
for (const [dealer, payment] of [[0,96000], [1,64000]]) {
  const s = position('saki', {hand:ambiguous, river:'7s', indicator:'9m', top:'1m'});
  s.dealer = dealer;
  s.honba = 1;
  const me = s.players[0], from = 3, top = s.wall.length-1;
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
  assert.deepEqual(plain(s.result.scoring), tanki);
  assert.deepEqual(plain(s.result.delta), [payment+1300,0,0,-payment-300]);
  assert.deepEqual(plain(s.result.breakdown), {
    payments:[{from,to:0,hand:payment,honba:300}], deposit:1000, recipient:0
  });
  assert.deepEqual(plain(s.roundHistory[0].delta), [payment+300,0,0,-payment-300]);
  conserved(s);

  // A finished hand from the previous ruleset paid only one yakuman.
  const settled = plain(s);
  const oldHand = payment/2;
  settled.result.scoring = concealedTriplets;
  settled.result.breakdown.payments[0].hand = oldHand;
  settled.result.delta = [oldHand+1300,0,0,-oldHand-300];
  settled.players[0].score -= oldHand;
  settled.players[from].score += oldHand;
  settled.roundHistory[0].scores = settled.players.map(p => p.score);
  settled.roundHistory[0].delta = [oldHand+300,0,0,-oldHand-300];

  const restored = plain(settled);
  restored.result.scoring = {
    han:14, fu:40, base:8000, limit:'累计役满',
    yaku:[['立直',1],['清一色',6],['一杯口',1],['宝牌',3],['里宝牌',3]]
  };
  Game.restoreWinScoring(restored);
  assert.deepEqual(plain(restored), settled);
  Game.restoreWinScoring(restored);
  assert.deepEqual(plain(restored), settled);
}

// The same double rate splits by seat for tsumo. Each payer also pays two honba.
const selfDraw = position('saki', {hand:'19m19p19s1234567z1m', opponents:[{river:'3p',riichi:true}]});
selfDraw.dealer = 1;
selfDraw.honba = 2;
selfDraw.players[0].drawCount = 2;
assert.ok(Game.act(selfDraw, {type:'tsumo'}));
assert.deepEqual(plain(selfDraw.result.scoring), yakuman(['国士无双十三面',26]));
assert.deepEqual(plain(selfDraw.result.delta), [65600,-32200,-16200,-16200]);
conserved(selfDraw);
console.log('Passed double, ordinary, counted and stacked yakuman, ron/tsumo payments and old settlements.');
