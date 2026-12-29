// Usage: node scripts/balance.cjs [matches] [seed] [casual|advanced|expert] [standard|classic|super]
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {Game, ROSTER, PlayerStyles} = require('../tests/positions.cjs');

const [count='100', seed='club', difficulty='advanced', skillMode='classic'] = process.argv.slice(2);
const matches = Number(count);
assert.ok(Number.isSafeInteger(matches) && matches > 0, 'Supply a positive match count.');
assert.ok(['casual','advanced','expert'].includes(difficulty), 'Unknown difficulty.');
assert.ok(['standard','classic','super'].includes(skillMode), 'Unknown skill mode.');

const totals = new Map(ROSTER.map(({id,name}) => [id, {
  name, style:PlayerStyles[id].label, hands:0, matches:0, rank:0, riichi:0, open:0, casts:0, applied:0, blocked:0, passives:0, wins:0, dealIns:0, points:0
}]));

function seedFor(label) {
  return createHash('sha256').update(seed + '/' + label).digest('hex');
}
function record(state) {
  const r = state.result;
  for (const [seat, p] of state.players.entries()) {
    const row = totals.get(p.character);
    row.hands++;
    row.riichi += Number(p.riichi);
    row.open += Number(p.calls.some(call => call.type !== 'ankan'));
    row.casts += Number(p.skillUsed);
    row.applied += Number(p.skillStatus === 'applied');
    row.blocked += Number(p.skillStatus === 'blocked');
    row.passives += p.passiveHits;
    row.wins += Number((r.winners || [r.winner]).includes(seat));
    row.dealIns += Number(r.type === 'ron' && r.from === seat);
    row.points += p.score - state.handStartScores[seat];
  }
}

let order;
for (let match = 0; match < matches; match++) {
  // Four games share a shuffle. Rotate all four opponents through each starting seat.
  const group = Math.floor(match / 4);
  // For 50 players, 25 quartets already seat everyone twice. Shuffle again
  // then, rather than repeating the exact same quartets for 100 more games.
  if (match % (2 * ROSTER.length) === 0) {
    order = ROSTER.map(c => c.id).sort((a,b) =>
      seedFor(group + '/' + a).localeCompare(seedFor(group + '/' + b)));
  }
  const characters = [0,1,2,3].map(seat => order[(4 * group + (seat + match) % 4) % order.length]);
  const state = Game.start({characters, mode:'east', skillMode, difficulty, seed:seedFor(group)});
  while (state.phase !== 'over') {
    let steps = 0;
    while (state.phase !== 'result') {
      assert.ok(++steps < 600 && Game.step(state, true), 'Stalled match ' + match + ' at ' + state.phase);
    }
    record(state);
    assert.ok(Game.next(state));
  }
  Game.rankOrder(state).forEach((seat,i) => {
    const row = totals.get(state.players[seat].character);
    row.matches++;
    row.rank += i+1;
  });
  assert.equal(state.players.reduce((n, p) => n + p.score, 0), 100000);
}

const pct = (n, total) => (100*n/total).toFixed(1)+'%';
console.log('东风战', {matches, seed, difficulty, skillMode});
console.table([...totals.values()].filter(row => row.hands).map(row => ({
  雀士:row.name, 打法:row.style, 小局:row.hands, 立直率:pct(row.riichi,row.hands), 副露率:pct(row.open,row.hands),
  放铳率:pct(row.dealIns,row.hands), 平均顺位:(row.rank/row.matches).toFixed(2), 发动:row.casts, 生效:row.applied, 被抵消:row.blocked,
  被动触发:row.passives, 和牌:row.wins, 放铳:row.dealIns, 局均净得点:Math.round(row.points / row.hands)
})));
