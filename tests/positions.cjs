const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = ['cast', 'styles-ai', 'rules', 'tactical', 'game'].map(name =>
  fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8')).join('\n');
const { Game, Rules, ROSTER, PlayerStyles } = vm.runInNewContext(source + ';({Game, Rules, ROSTER, PlayerStyles})');
const tiles = text => [...text.matchAll(/([1-9]+)([mpsz])/g)].flatMap(([,digits,suit]) =>
  [...digits].map(digit => 'mpsz'.indexOf(suit) * 9 + Number(digit) - 1));
const value = text => tiles(text)[0];
const ready = '123456m 23455p 67s 4z';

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

module.exports = {Game, Rules, ROSTER, PlayerStyles, tiles, value, position, conserved};
