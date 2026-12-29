const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {Game,Rules,position,value,conserved}=require('./positions.cjs');
const Targets=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','src','targets.js'),'utf8')+';Targets',{Game,Rules});
const plain=x=>JSON.parse(JSON.stringify(x));
function board(scores,{mode='east',dealer=3,initialDealer=0,honba=0,sticks=0}={}){
  const s=Game.start({mode,seed:'last-round'});
  s.players.forEach((p,i)=>p.score=scores[i]);
  return Object.assign(s,{roundIndex:mode==='single'?0:mode==='team'?4:3,dealer,initialDealer,honba,sticks});
}
for(const mode of ['single','east','team']){
  const s=Game.start({mode});
  assert.equal(Targets.available(s),mode==='single');
  s.roundIndex=mode==='team'?4:mode==='single'?0:3;
  assert(Targets.available(s));
  for(const phase of ['result','over'])assert(!Targets.available({...s,phase}));
}
const chase=board([25000,31200,22000,21800]);
const chasePlan=Targets.plan(chase);
assert.deepEqual(plain(Targets.summary(chase)),{rank:2,goal:1,seat:1,gap:6200,tieWins:true,order:[1,0,2,3]});
assert.deepEqual(Array.from(chasePlan.ron,r=>r.hand),[3200,6400,6400]);
assert.equal(chasePlan.tsumo.hand,5200);
assert.deepEqual(plain(chasePlan.tsumo.share),[0,1300,1300,2600]);
assert.equal(chasePlan.ron[0].label,'2番50符');

// Exact ties use initial starting order rather than the current wind.
const tie=board([25000,31400,22000,21600]);
assert.equal(Targets.plan(tie).ron[0].hand,3200);
assert.equal(Targets.plan(tie).ron[1].hand,6400);
tie.initialDealer=1;
assert(!Targets.summary(tie).tieWins);
assert.equal(Targets.plan(tie).ron[0].hand,3900);
assert.equal(Targets.plan(tie).ron[1].hand,7100);
assert.equal(Targets.plan(tie).ron[1].label,'2番110符');
const even=board([25000,25000,25000,25000],{initialDealer:1});
assert.equal(Targets.summary(even).rank,4);
assert.equal(Targets.summary(even).gap,0);
assert.equal(Targets.summary(even,3).seat,3);
assert.equal(Targets.summary(even,4).goal,3);
assert.equal(Targets.summary(even,-1).goal,1);

// Every payer can matter. Hitting the leader might leave another rival ahead.
const crowd=board([18000,29100,28600,24300]);
const top=Targets.plan(crowd),second=Targets.plan(crowd,2),third=Targets.plan(crowd,3);
assert.equal(top.ron[0].hand,12000);
assert.equal(second.ron[0].hand,6400);
assert.equal(third.ron[2].hand,3200);
assert.equal(third.ron[2].rank,3);
const distant=board([-54000,380000,70000,4000],{mode:'team'});
assert.equal(Targets.plan(distant).ron[0],null);
assert.equal(Targets.plan(distant).tsumo,null);
assert.equal(Targets.plan(distant,2).ron[1].hand,64000);
assert.equal(Targets.plan(distant,2).ron[1].rank,2);
assert.equal(Targets.plan(distant,2).ron[1].label,'2倍役满');

// Protecting first is about losing a place, not necessarily to the winner.
const lead=board([31000,29000,24000,15000],{honba:1,sticks:1});
const hold=Targets.plan(lead);
assert.equal(hold.seat,1);
assert.equal(hold.risk[0].hand,1000);
assert.equal(hold.risk[0].gain,-1300);
assert.equal(hold.risk[0].rank,2);
assert.equal(hold.risk[0].delta[1],2300);
assert.equal(hold.risk[2].hand,2000);
assert.equal(hold.risk[2].rank,2);
assert.equal(hold.risk[2].final,false);
assert.equal(Targets.summary(lead,3).goal,1);
const rich=board([550000,-50000,-50000,-50000],{mode:'team'});
assert(Targets.plan(rich).risk.every(r=>r===null));
const withPot=board([25000,28000,24000,21000],{honba:2,sticks:2});
const pot=Targets.plan(withPot);
assert.equal(pot.ron[0].hand,1000);
assert.equal(pot.ron[0].gain,3600);
assert.equal(pot.tsumo.hand,1100);
assert.deepEqual(plain(pot.tsumo.delta),[3700,-500,-500,-700]);
withPot.players[0].riichi=true;
assert.equal(Targets.plan(withPot).ron[0].hand,1300);
assert.equal(Targets.plan(withPot).tsumo.hand,2000);
withPot.players[0].doubleRiichi=true;
assert.equal(Targets.plan(withPot).ron[0].hand,2600);
assert.equal(Targets.plan(withPot).tsumo.hand,4000);
const dealer=board([16000,36000,28000,20000],{dealer:0});
assert.equal(Targets.plan(dealer,3).ron[3-1].final,false);
assert.equal(Targets.plan(dealer).ron[0].final,true);
assert.equal(Targets.plan(dealer).tsumo.label,'跳满');

// First, second and third can all fall below the qualifying line. The
// dangerous discard may pay a team already ahead of another challenger.
const nationals=board([106000,103000,99000,92000],{mode:'team'});
assert.equal(Targets.defaultGoal(nationals),1);
assert.equal(Targets.defaultGoal({...nationals,nationalStage:'0'}),1);
assert.equal(Targets.defaultGoal({...chase,nationalStage:0}),1);
nationals.nationalStage=0;
assert(!Targets.available({...nationals,roundIndex:3}));
assert(Targets.available(nationals));
assert.equal(Targets.defaultGoal(nationals),3);
const prelim=Targets.plan(nationals);
assert.equal(prelim.seat,3);
assert.equal(prelim.gap,14000);
assert.deepEqual(plain(prelim.risk.map(r=>[r.rank,r.hand])),[[4,16000],[4,16000],[4,7700]]);
assert.equal(Targets.plan(nationals,1).risk[0].hand,1600);
const semi=Targets.plan({...nationals,nationalStage:1});
assert.equal(semi.goal,2);
assert.equal(semi.seat,2);
assert.deepEqual(plain(semi.risk.map(r=>[r.rank,r.hand])),[[3,7100],[3,3900],[4,7700]]);
assert.deepEqual(plain(Targets.plan({...nationals,nationalStage:2})),plain(Targets.plan(nationals,1)));
nationals.players.forEach((p,i)=>p.score=[103000,106000,99000,92000][i]);
assert.equal(Targets.plan(nationals).risk[2].hand,5800);
assert.equal(Targets.plan({...nationals,nationalStage:1}).risk[1].hand,2300);
nationals.players.forEach((p,i)=>p.score=[99000,106000,103000,92000][i]);
assert.equal(Targets.plan(nationals).risk[0].rank,4);
assert.equal(Targets.plan(nationals,2).ron[1].hand,2000);
const below=Targets.plan({...nationals,nationalStage:1});
assert.equal(below.risk.length,0);
assert.equal(below.ron[1].hand,2000);
assert.equal(below.ron[1].rank,2);
assert.equal(below.tsumo.hand,3200);
assert.equal(Targets.plan({...nationals,nationalStage:1,initialDealer:1}).ron[1].hand,2300);
nationals.players.forEach((p,i)=>p.score=[92000,106000,103000,99000][i]);
assert.equal(Targets.plan(nationals).ron[2].hand,3900);
assert.equal(Targets.plan(nationals,2).ron[2].hand,12000);
assert.equal(Targets.plan(nationals,1).ron[2].hand,16000);

// Mirror the wait panel's candidate-discard input.
function shape(s,cut=true){
  const p=s.players[0],hand=p.hand.slice(),discard=cut?hand.pop():null;
  if(!cut&&p.drawn!=null)hand.pop();
  return {hand,discard,tiles:Rules.waits(hand,p.calls)};
}
function offer(s,from=3){
  const p=s.players[0],tile=p.hand.pop();
  p.drawn=null;
  s.players[from].river.push({tile,called:false,riichi:false,tsumogiri:true});
  Object.assign(s,{phase:'react',turn:from,pending:{tile,seat:from,declare:false,veiled:false}});
  return tile;
}
function checkWin(s,tsumo,from=3){
  const me=s.players[0];
  const tile=tsumo?me.drawn:offer(s,from);
  const forecast=Targets.waits(s,shape(s,false)).find(w=>w.tile===tile);
  const row=tsumo?forecast.tsumo:forecast.ron[from-1];
  assert(row);
  assert(Game.act(s,{type:tsumo?'tsumo':'ron',tile}));
  conserved(s);
  assert.deepEqual(plain(row.delta),plain(s.result.delta));
  assert.equal(row.rank,Game.rankOrder(s).indexOf(0)+1);
  assert.equal(row.final,s.result.final);
  assert.equal(row.hand,s.result.breakdown.payments.reduce((sum,p)=>sum+p.hand,0));
}
for(const tsumo of [true,false])for(const dealer of [0,1,2,3]){
  const s=position('saki',{hand:'224466m 224466p 55s',indicator:'1m',opponents:[{river:'1z',riichi:true}]});
  Object.assign(s,{dealer,honba:2,mode:'east',roundIndex:3});
  checkWin(s,tsumo,1);
}
const yakuman=position('saki',{hand:'11122233344455z',indicator:'2m'});
assert.equal(Targets.waits(yakuman,shape(yakuman,false)).find(w=>w.tile===value('5z')).tsumo.label,'5倍役满');
checkWin(yakuman,true);
const reach=position('saki',{hand:'123456m 23455p 67s 4z',river:'1z'});
const before=JSON.stringify(reach);
const dama=Targets.waits(reach,shape(reach)),declaration=Targets.waits(reach,shape(reach),true);
assert.equal(dama[0].ron[0].hand,1500);
assert.equal(declaration[0].ron[0].hand,2900);
assert.equal(declaration[0].ron[0].gain,2900);
assert.equal(JSON.stringify(reach),before);
reach.players[0].river=[];
assert.equal(Targets.waits(reach,shape(reach),true)[0].ron[0].label,'3番30符');
reach.players[0].score=900;
assert.equal(Targets.waits(reach,shape(reach),true).length,0);

const blocked=position('saki',{river:'5s'});
assert(Targets.waits(blocked,shape(blocked)).every(w=>w.tsumo&&w.ron.every(r=>!r)));
const noYaku=position('saki',{hand:'123456m 789p 55s 24s 7z'});
assert.equal(Targets.waits(noYaku,shape(noYaku))[0].ron[0],null);
assert(Targets.waits(noYaku,shape(noYaku),true)[0].ron[0]);
const last=position('saki',{hand:'123456m 789p 55s 243s',opponents:[{river:'333s'}]});
last.deadUsed.push(...last.wall.splice(0));
const lastTile=offer(last);
const hit=Targets.waits(last,shape(last,false))[0];
assert.equal(hit.count,0);
assert.equal(hit.tsumo,null);
assert.equal(hit.ron[0],null);
assert(hit.ron[2]);
assert(Game.act(last,{type:'ron',tile:lastTile}));
assert.deepEqual(plain(last.result.delta),plain(hit.ron[2].delta));
conserved(last);
const first=position('saki',{hand:'123456m 789p 55s 243s'});
first.players[0].drawCount=1;
checkWin(first,true);

// Never inspect hidden information or use the match RNG, even after riichi.
const guarded=position('saki',{hand:'123456m 23455p 67s 4z',river:'1z'});
const guardedShape=shape(guarded);
const hidden=()=>{throw new Error('private information accessed')};
for(const p of guarded.players.slice(1))Object.defineProperty(p,'hand',{get:hidden});
for(const key of ['ura','ind','rinshan','rng'])Object.defineProperty(guarded,key,{get:hidden});
guarded.wall=new Proxy(guarded.wall,{get(a,k){return k==='length'?a.length:hidden()}});
guarded.players[0].riichi=true;
guarded.players[0].ippatsu=true;
assert(Targets.plan(guarded));
assert.equal(Targets.waits(guarded,guardedShape)[0].ron[0].label,'2番30符');
console.log('Passed endgame rank thresholds, ties, dealer repeats, deposits, defense, live waits and information limits.');
