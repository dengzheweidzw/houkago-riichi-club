const assert=require('node:assert/strict');
const {Game, Rules, ROSTER, PlayerStyles, position, value, conserved}=require('./positions.cjs');

assert.deepEqual(Object.keys(PlayerStyles).sort(), Array.from(ROSTER,c=>c.id).sort());
const styles=Object.values(PlayerStyles);
assert.equal(new Set(styles.map(p=>p.label)).size, ROSTER.length);
for(const style of styles){
  assert.equal(style.label.length,4);
  assert.ok(style.description.length>0 && style.description.length<=45);
  for(const key of ['riichi','call','guard','value'])assert.ok(Number.isFinite(style[key]));
}

function setup(id,opts,level='advanced'){
  const s=position(id,{seat:1,...opts});
  // The default fixture also seats Saki at seat zero.
  if(id==='saki') [s.players[0].character,s.players[1].character]=['nodoka','saki'];
  assert.equal(s.players[1].character,id);
  for(const p of s.players)if(p.riichi)p.river.at(-1).riichi=true;
  return Object.assign(s,{mode:'east',difficulty:level,skills:false,skillMode:'standard'});
}

function decide(s){
  // For an ordinary discard, only the wall length and the CPU's own hand
  // should be visible. Make any read of hidden tiles a hard failure.
  const {wall,ura,ind,rinshan,rng}=s, hands=s.players.map(p=>p.hand);
  const hidden=a=>new Proxy(a,{get(target,key){
    assert.equal(key,'length','Read of a hidden tile');
    return target.length;
  }});
  Object.assign(s,{wall:hidden(wall),ura:hidden(ura),ind:hidden(ind),rinshan:hidden(rinshan)});
  s.players.forEach((p,i)=>{if(i!==1)p.hand=hidden(p.hand)});
  assert.ok(Game.step(s,true));
  Object.assign(s,{wall,ura,ind,rinshan});
  s.players.forEach((p,i)=>{if(i!==1)p.hand=hands[i]});
  assert.equal(s.rng,rng);
  assert.equal(s.phase,'react');
  assert.equal(s.pending.seat,1);
  conserved(s);
  return s.pending;
}

// A tanyao hand waiting on the two unseen copies of 5p against a riichi.
// Everyone can discard the safe east. The decision to chase differs by style.
const narrow={hand:'234456m 67844s 46p 1z',indicator:'3s',river:'8m 6z 1s',
  opponents:[{river:'5p 9m 1z',riichi:true},{river:'4z 5p 3z'},{river:'1p 9p 9s 8s'}]};
const pushes={};
for(const level of ['casual','advanced','expert']){
  const chase=new Set();
  for(const {id} of ROSTER){
    const s=setup(id,narrow,level);
    const action=decide(s);
    assert.equal(action.tile,value('1z'));
    assert.deepEqual(Array.from(Rules.waits(s.players[1].hand)),[value('5p')]);
    if(action.declare)chase.add(id);
  }
  assert.ok(chase.has('toyone')&&chase.has('hisa')&&!chase.has('momoko')&&!chase.has('mihoko'));
  pushes[level]=chase.size;
}
assert.ok(pushes.casual>pushes.advanced && pushes.advanced>pushes.expert);

// Without tanyao, dora alone cannot support a quiet ron. Even the players
// who prefer dama need riichi, unless the wait is dead or permanently furiten.
const noYaku={...narrow,hand:'123456m 67844s 46p 1z'};
for(const id of ['momoko','mihoko','toyone','awai']){
  assert.ok(decide(setup(id,noYaku,'expert')).declare);
  assert.ok(!decide(setup(id,{...noYaku,river:'8m 6z 5p'})).declare);
  assert.ok(!decide(setup(id,{...noYaku,opponents:[{river:'5555p 1z',riichi:true}]})).declare);
  const last=setup(id,narrow);
  last.roundIndex=3;
  assert.ok(!decide(last).declare); // Dama already wins the match.
}

// A 3s discard from the left would put this hand in open tenpai.
function chi(id,hand='234456m 67p 24s 66p 9s 3s'){
  const s=setup(id,{hand}), p=s.players[1], tile=p.hand.pop();
  p.drawn=null;
  s.players[0].river.push({tile});
  Object.assign(s,{phase:'react',turn:0,pending:{tile,seat:0}});
  assert.ok(Game.step(s,true));
  conserved(s);
  return p.calls[0]?.type;
}
for(const id of ['ako','seiko','teru'])assert.equal(chi(id),'chi');
for(const id of ['aislinn','toyone'])assert.equal(chi(id),undefined);
assert.equal(chi('ako','234456m 12p 24s 66p 8s 3s'),undefined); // No open yaku.

const pressure={hand:'34568m 1499p 57s 15z 4s',indicator:'4p',opponents:[{river:'3m',riichi:true}]};
const defend=setup('mihoko',pressure),attack=setup('koromo',pressure);
assert.equal(decide(defend).tile,value('3m')); // Genbutsu, sacrificing one shanten.
assert.equal(decide(attack).tile,value('1z'));
assert.equal(Rules.shanten(defend.players[1].hand),Rules.shanten(attack.players[1].hand)+1);
console.log('Passed role styles, riichi vs dama, open yaku, defense and hidden information. Chasers:',pushes);
