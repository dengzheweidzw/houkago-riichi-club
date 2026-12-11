const assert = require('node:assert/strict');
const {Game, position, conserved} = require('./positions.cjs');

function winningHand(dealer) {
  const state = position('saki', {
    hand:'224466m 224466p 55s', indicator:'1m', opponents:[{river:'1z',riichi:true}]
  });
  state.dealer=dealer;
  state.honba=1;
  return state;
}

function checkPayments(state, delta, rows) {
  conserved(state);
  const result=state.result, actual=Game.paymentBreakdown(state,result);
  assert.deepEqual(Array.from(result.delta),delta);
  assert.deepEqual(Array.from(actual.payments,p=>[p.from,p.to,p.hand,p.honba]),rows);
  assert.equal(actual.deposit,1000);
  assert.equal(actual.recipient,0);
  const saved=JSON.parse(JSON.stringify(state));
  const expected=saved.result.breakdown;
  delete saved.result.breakdown;
  assert.deepEqual(JSON.parse(JSON.stringify(Game.paymentBreakdown(saved,saved.result))),expected);
  saved.result.delta[0]+=100; saved.result.delta[3]-=100;
  assert.equal(Game.paymentBreakdown(saved,saved.result),null);
}

// The award includes a deposit already on the table.
const ron=winningHand(1), hand=ron.players[0];
const tile=hand.hand.pop(); hand.drawn=null;
ron.players[3].river.push({tile,called:false,riichi:false,tsumogiri:false});
Object.assign(ron,{turn:3,phase:'react',pending:{seat:3,tile,declare:false,veiled:false}});
assert(Game.act(ron,{type:'ron',tile}));
checkPayments(ron,[9300,0,0,-8300],[[3,0,8000,300]]);

const child=winningHand(1);
assert(Game.act(child,{type:'tsumo'}));
checkPayments(child,[13300,-6100,-3100,-3100],
  [[1,0,6000,100],[2,0,3000,100],[3,0,3000,100]]);

const dealer=winningHand(0);
assert(Game.act(dealer,{type:'tsumo'}));
checkPayments(dealer,[19300,-6100,-6100,-6100],
  [[1,0,6000,100],[2,0,6000,100],[3,0,6000,100]]);

const multiple=position('saki',{opponents:[{river:'2p',riichi:true},{river:'9m'},{river:'5p'}]});
const me=multiple.players[0];
me.river.push({tile:me.hand.pop(),called:false,riichi:false,tsumogiri:true});
me.drawn=null; multiple.honba=1;
multiple.deadUsed.push(...multiple.wall.splice(0));
multiple.phase='draw';
assert(Game.step(multiple));
assert.equal(multiple.result.type,'nagashi');
checkPayments(multiple,[9200,-6200,4200,-6200],[
  [1,0,4000,100],[2,0,4000,100],[3,0,4000,100],
  [0,2,4000,100],[1,2,2000,100],[3,2,2000,100]
]);
console.log('Passed ron, dealer and non-dealer tsumo, multiple nagashi, deposits and legacy settlement recovery.');
