const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {Game,Rules,position,conserved}=require('./positions.cjs');

const source=['cast','rooms','career','mastery','records','nationals','cup-save'].map(name=>
  fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8')).join('\n');
const key='saki.after.school.records.v2';
const storage=new Map();
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const read=()=>JSON.parse(storage.get(key));
const clone=o=>JSON.parse(JSON.stringify(o));
const reload=()=>vm.runInNewContext(source+';({Records,Career,Mastery,CupSave,Nationals})',{
  Game,Rules,localStorage,app:{validSave:s=>s.version===1&&s.players.length===4}
});
const {Records,Career,Mastery}=reload();

const normal='123456m 23455p 678s';
function selfDraw(hand,drawCount,skill=false,seat=0){
  const s=position('hajime',{hand,seat,indicator:'6z'});
  s.players[seat].drawCount=drawCount;
  s.dealer=3;
  if(skill)assert.ok(Game.act(s,{type:'skill'}));
  assert.ok(seat?Game.step(s,true):Game.act(s,{type:'tsumo'}));
  assert.equal(s.result.winner,seat);
  conserved(s);
  return s;
}
function countedRon(){
  // The 1m discard completes an open triplet for scoring. Bonus tiles bring
  // this to 17 han without turning it into a natural four-concealed-triplets win.
  const s=position('hajime',{hand:'11222333444551m',river:'7s',indicator:'9m',top:'1m'});
  Object.assign(s,{mode:'east',roundIndex:3,dealer:3,honba:1,sticks:1,handStartScores:[17000,31000,26000,26000]});
  s.players.forEach((p,i)=>p.score=s.handStartScores[i]);
  const me=s.players[0],from=3,top=s.wall.length-1;
  [s.ura[0],s.wall[top]]=[s.wall[top],s.ura[0]];
  me.riichi=true;
  me.river[0].riichi=true;
  me.score-=1000;
  const tile=me.hand.pop();
  me.drawn=null;
  s.players[from].river.push({tile,called:false,riichi:false,tsumogiri:false});
  Object.assign(s,{turn:from,phase:'react',pending:{seat:from,tile}});
  assert.ok(Game.act(s,{type:'ron',tile}));
  assert.equal(s.result.scoring.limit,'累计役满');
  assert.equal(s.result.final,true);
  assert.equal(Game.rankOrder(s)[0],0);
  conserved(s);
  return s;
}
function record(s){
  const before=storage.has(key)?read().hands:0;
  Records.capture(s);
  const data=read();
  assert.equal(data.hands,before+1);
  assert.ok(Career.valid(data.career));
  assert.equal(data.recent[0].id,data.career[Career.slot(s)]);
  return Records.growth(s);
}

const noResult=Game.start();
Records.capture(noResult);
assert.equal(Records.growth(noResult),null);
assert.ok(!storage.has(key));
const first=selfDraw('119m19p19s1234567z',7,true);
const firstGrowth=record(first);
assert.equal(firstGrowth.xp,30);
assert.equal(firstGrowth.level,1);
assert.ok(firstGrowth.up);
assert.ok(firstGrowth.medals.includes('初次和牌'));
assert.ok(firstGrowth.medals.includes('役满达成'));
assert.ok(firstGrowth.records.includes('役满入馆'));
assert.equal(read().career.hall[0].limit,'役满');
assert.equal(read().career.hall[0].points,32000);
assert.equal(read().career.fastest,7);
const raw=storage.get(key);
Records.capture(first);
assert.ok(Game.next(first));
Records.capture(first);
const resumed=reload().Records;
resumed.capture(clone(first));
assert.equal(storage.get(key),raw);
assert.equal(resumed.growth(first)?.xp,undefined);

const ron=countedRon();
const second=record(ron);
assert.equal(second.xp,25);
assert.ok(second.up);
assert.equal(second.level,2);
assert.ok(second.records.includes('末局逆转'));
assert.ok(!second.medals.includes('初次和牌'));
assert.ok(second.medals.includes('积少成多'));
assert.equal(read().career.comeback,14000);
assert.equal(read().career.gain,32300); // own deposit is returned, not won
assert.equal(read().career.hall[0].points,32000);
assert.equal(read().career.hall[0].han,17);
assert.equal(read().career.hall[0].hand.length,13);
assert.equal(read().career.hall[0].type,'ron');
assert.equal(read().career.hall[0].tile,0);
assert.equal(read().topYakuman,1);
assert.equal(read().career.counted,1);
assert.equal(read().career.yakuman,1);
assert.equal(read().career.ordinary,read().recent[0].id);

const stacked=selfDraw('11122233344455z',2);
const third=record(stacked);
assert.ok(third.medals.includes('复合或双倍'));
assert.ok(third.records.includes('最快自摸'));
assert.ok(third.records.includes('单局净得'));
const three=read();
assert.equal(three.topYakuman,5);
assert.equal(three.career.hall.length,3);
assert.equal(three.career.yakuman,2);
assert.equal(three.career.hall[0].hand.length,13);
assert.equal(three.career.hall[0].yaku.length,3);
assert.equal(three.career.hall[0].han,65);
assert.equal(three.career.gain,160000);
assert.equal(three.career.fastest,2);
assert.equal(three.career.quick,1);
assert.equal(three.career.quickInfo.role,'hajime');
assert.equal(three.career.fastestInfo.role,'hajime');
assert.equal(three.career.comeback,14000);
assert.equal(three.career.bestRun,3);
assert.equal(three.career.tsumo,2);
assert.equal(three.career.ron,1);

const fourth=record(selfDraw(normal,5,false,1));
assert.equal(fourth.xp,10);
assert.equal(read().career.run,0);
assert.equal(read().career.bestRun,3);
assert.equal(read().career.tsumo,2);
assert.equal(read().career.hall.length,3);
record(selfDraw(normal,10));
assert.equal(read().career.run,1);
assert.equal(read().career.fastest,2);
assert.equal(read().career.hall.length,3);
record(countedRon());
const old=read();
assert.equal(old.career.hall.length,4);
assert.equal(old.career.counted,2);
assert.equal(old.career.ron,2);
assert.equal(old.career.tsumo,3);

// Legacy books contain first wins only. Several first entries can be for one
// hand, while the counted-yakuman total is independently known.
delete old.career;
const recovered=Career.ensure(clone(old));
assert.ok(Career.valid(recovered));
assert.equal(recovered.legacyHands,6);
assert.equal(recovered.yakuman,2);
assert.equal(recovered.counted,2);
assert.equal(recovered.hall.length,3);
assert.equal(recovered.hall.filter(w=>Career.units(w)===5).length,1);
assert.ok(recovered.hall.every(w=>w.stage==='旧版图鉴'&&w.han===0));
assert.equal(recovered.tsumo,0);
assert.equal(recovered.ron,0);
assert.equal(recovered.gain,0);
storage.set(key,JSON.stringify(old));
const restored=reload().Records;
const another=selfDraw('119m19p19s1234567z',6);
restored.capture(another);
assert.equal(restored.growth(another).xp,25);
assert.ok(!restored.growth(another).medals.includes('初次和牌'));
assert.equal(read().career.hall.length,4);
assert.equal(read().career.tsumo,1);
assert.equal(read().career.legacyHands,6);
assert.equal(read().career.yakuman,3);
assert.equal(Mastery.level(read().roles.hajime).xp,Mastery.level(old.roles.hajime).xp+25);

for(const mutate of [
  c=>c.gain=-1,c=>c.fastestInfo=null,c=>c.quickInfo=null,c=>c.run=c.bestRun+1,c=>c.counted=0,
  c=>c.hall[0].role='unknown',c=>c.hall[1].tile=34,c=>c.hall[0].hand.pop(),
  c=>c.hall[2].limit='满贯',c=>c.hall[0].at=-1
]){
  const altered=read().career;
  mutate(altered);
  assert.equal(Career.valid(altered),false,mutate.toString());
}

// Keep a real tournament hand suspended through more ordinary hands than
// the replay window, then resume its result without growing the career again.
const session=reload();
const cup=session.Nationals.create({team:session.Nationals.orders[0],seed:'club33',skillMode:'classic'});
assert.ok(session.CupSave.register(cup));
const table=Game.start(session.Nationals.options(cup));
table.nationalStage=0;
for(let i=0;table.phase!=='result'&&i<600;i++)Game.step(table,true);
assert.ok(session.CupSave.save(table));
assert.equal(table.phase,'result');
session.Records.capture(table);
const cupId=read().career.cup;
assert.ok(read().recent[0].stage.startsWith('全国大赛 · 预选赛'));
assert.ok(cupId);
for(let i=0;i<31;i++)session.Records.capture(selfDraw(normal,9));
assert.equal(read().hands,39);
assert.equal(read().recent.length,30);
assert.ok(!read().recent.some(row=>row.id===cupId));
const snapshot=storage.get(key);
const again=reload();
again.Records.capture(again.CupSave.data.game);
assert.equal(storage.get(key),snapshot);
// Drive the resumed event up through its first completed entry. Qualification
// may change with future AI versions, so check the earned medals against the
// actual last round rather than requiring a predetermined winner.
let live=again.CupSave.data.game;
for(let turn=0;turn<10000;turn++){
  if(live.phase!=='result'){assert.ok(Game.step(live,true));continue;}
  assert.ok(again.CupSave.save(live));
  again.Records.capture(live);
  assert.ok(Game.next(live));
  if(live.phase!=='over')continue;
  assert.ok(again.Records.finishCup(live));
  assert.ok(!again.Records.finishCup(live));
  const event=again.CupSave.data.cup;
  const gained=again.Records.growth(live).cupMedals;
  if(event.status!=='ready'){
    assert.ok(gained.includes('全国初行'));
    assert.equal(gained.includes('突破预选'),event.stage>=1);
    assert.equal(gained.includes('决赛舞台'),event.stage===2);
    assert.equal(gained.includes('全国冠军'),event.status==='champion');
    break;
  }
  assert.equal(gained.length,0);
  live=Game.start(again.Nationals.options(event));
  live.nationalStage=event.stage;
}
assert.equal(again.CupSave.archive().entries.length,1);

// Exercise the bounded hall with actual scored payloads, without simulating
// hundreds of additional tournament hands. Lifetime totals do not roll off.
const full=Career.ensure({hands:0,collection:{}});
const example=three.career.hall[0];
for(let i=1;i<=Career.limit+1;i++){
  Career.capture(full,stacked,{at:i,id:'ordinary-'+i,net:160000,stage:example.stage},{...example,at:i});
}
assert.equal(full.yakuman,Career.limit+1);
assert.equal(full.hall.length,Career.limit);
assert.equal(full.hall[0].at,Career.limit+1);
assert.equal(full.hall.at(-1).at,2);
assert.ok(Career.valid(full));
console.log('Passed career XP, medal transitions, winnings, comeback, yakuman hall, legacy migration and simultaneous saves.');
