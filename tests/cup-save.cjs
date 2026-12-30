const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {Game}=require('./positions.cjs');
const source=['cast','career','mastery','rooms','records','nationals','cup-save'].map(file=>
  fs.readFileSync(path.join(__dirname,'..','src',file+'.js'),'utf8')).join('\n');
const key='saki.after.school.nationals.v1';
const normalKey='saki.after.school.match.v1';
const local=new Map([[normalKey,'normal-game']]);
const copy=data=>JSON.parse(JSON.stringify(data));
const empty={cup:null,game:null,awards:[],felt:null};
const storage=()=>copy(JSON.parse(local.get(key)));
let reads=0,blocked=false,time=1000;
const localStorage={
  getItem(k){reads++;if(blocked)throw Error('denied');return local.get(k)??null},
  setItem(k,v){if(blocked)throw Error('quota');local.set(k,v)}
};
const services={localStorage,app:{validSave:s=>s.version===1&&s.players.length===4},Date:{now:()=>time}};
const slot=withGame=>vm.runInNewContext(source+';({CupSave,Nationals,Records})',withGame?{...services,Game}:{...services});
const {CupSave:C,Nationals:N,Records}=slot(true);
assert.equal(reads,0); // Globals are initialized before the app exists.
assert.deepEqual(copy(C.data),empty);
assert.equal(reads,1);
assert.ok(C.valid(empty));
assert.equal(C.archive().schools.length,10);
assert.ok(C.archive().schools.every(s=>!s.played&&!s.wins&&!s.best&&!s.finals));
assert.equal(C.archive().entries.length,0);
assert.ok(C.ok);
assert.ok(!C.equip('清澄高校'));
assert.ok(!C.save(Game.start({mode:'team'})));
assert.ok(!C.finish(null));
assert.ok(!C.register(null));
function start(team=N.orders[0],seed='club33',skillMode='classic'){
  const c=N.create({team,seed,skillMode});
  assert.ok(C.register(c));
  return c;
}
function table(c){
  const s=Game.start(N.options(c));
  assert.ok(!C.save(s)); // A normal game with an identical seed is still separate.
  s.nationalStage=c.stage;
  assert.ok(C.save(s));
  assert.equal(Records.validGame(s),false);
  assert.equal(Records.validGame(s,c.stage),true);
  assert.equal(C.save({...s,matchId:'other-table'}),false);
  return s;
}
function reject(before,mutate){
  const altered=copy(before);
  mutate(altered);
  assert.equal(C.valid(altered),false,String(mutate));
}
// Use a real tournament. Set only the final points after a hand to exercise
// all branches without relying on AI choices staying fixed across versions.
function cupRun(c,place=1,order=[]){
  for(let stage=c.stage;stage<3;stage++){
    if(order[stage]){
      assert.ok(C.register({...c,team:order[stage]}));
      c=storage().cup;
    }
    let s=table(c);
    assert.deepEqual(storage(),copy(C.data));
    assert.equal(C.finish(s),false);
    let turns=0;
    while(s.phase!=='over'){
      if(s.phase==='result'){
        if(s.result.final){
          const end=place===6-stage?[70000,130000,110000,90000]:
            stage===2&&place===2?[110000,130000,90000,70000]:[130000,90000,80000,100000];
          const last=s.roundHistory.at(-1);
          for(let seat=0;seat<4;seat++){
            const change=end[seat]-s.players[seat].score;
            s.players[seat].score+=change;
            s.result.delta[seat]+=change;
            last.delta[seat]+=change;
            last.scores[seat]+=change;
          }
        }
        assert.ok(C.save(s));
        const lobby=slot(false).CupSave; // A web restore before the table bundle arrives.
        assert.ok(lobby.ok);
        assert.deepEqual(copy(lobby.data),storage());
        assert.ok(!lobby.finish(s));
        s=lobby.data.game;
        assert.ok(Game.next(s));
      }else{
        assert.ok(Game.step(s,true));
        assert.ok(++turns<2000);
        if(turns%19===0){
          assert.ok(C.save(s));
          const view=C.data;
          assert.deepEqual(copy(view.game),copy(s));
          view.game.wall.length=0;
          assert.deepEqual(copy(C.data),storage());
        }
      }
    }
    assert.equal(C.data.game.phase,'result');
    assert.equal(C.save(s),false);
    assert.equal(C.finish({...s,matchId:'wrong'}),false);
    assert.ok(C.finish(s));
    const committed=storage();
    assert.equal(committed.game,null);
    assert.ok(!C.finish(s));
    assert.deepEqual(storage(),committed);
    assert.ok(slot(false).CupSave.valid(committed));
    c=committed.cup;
    if(c.status!=='ready')break;
    assert.equal(committed.previous.length,c.stage);
    reject(committed,d=>d.previous.pop());
    reject(committed,d=>d.previous.at(-1)[0]='unknown');
    assert.ok(!C.register({...c,skillMode:c.skillMode==='classic'?'super':'classic'}));
    C.reload();
    assert.deepEqual(copy(C.data),committed);
  }
  return c;
}
const champ=cupRun(start());
assert.equal(champ.status,'champion');
assert.equal(C.felt,null);
assert.ok(!C.register(champ));
assert.ok(!C.equip('白糸台高校'));
assert.equal(C.equip('清澄高校'),true);
assert.equal(C.felt,'清澄高校');
const first=storage();
assert.deepEqual(copy(C.archive().entries),[{at:time,cup:champ,teams:Array(3).fill(copy(N.orders[0]))}]);
assert.deepEqual(copy(C.archive().schools[0]),{school:'清澄高校',played:1,wins:1,best:1,finals:1});
const mutated=C.archive();
mutated.entries[0].teams[1].reverse();
mutated.entries[0].cup.history.length=0;
mutated.schools[0].played=999;
assert.deepEqual(copy(C.data),first);
assert.equal(C.archive().schools[0].played,1);
assert.deepEqual(first.awards,[{school:'清澄高校',wins:1,at:1000,score:130000,team:copy(N.orders[0])}]);
for(const change of [
  d=>d.cup.status='placed',d=>d.cup.history[2].main.reverse(),d=>d.cup.seed='different',
  d=>d.awards=[],d=>d.awards[0].team.reverse(),d=>d.awards[0].team[0]='koromo',
  d=>d.awards.push(d.awards[0]),d=>d.awards[0].team[0]=d.awards[0].team[1],
  d=>d.awards[0].wins=-1,d=>d.awards[0].wins=1.1,d=>d.awards[0].at='yesterday',
  d=>d.awards[0].score+=100,d=>d.awards[0].school='<b>bad</b>',d=>d.felt='阿知贺女子学院',
  d=>delete d.game,d=>d.game={},d=>d.archive.entries[0].at++,
  d=>d.archive.entries[0].teams[0][0]='koromo',d=>d.archive.entries[0].teams[2].reverse(),
  d=>d.archive.entries[0].teams.pop(),d=>d.archive.entries[0].cup.history[1].other[0].score++,
  d=>d.archive.entries[0].cup.history[0].main.reverse(),d=>d.archive.entries.push(d.archive.entries[0]),
  d=>d.archive.entries=[null],d=>d.archive.older[0][0]=1,d=>d.archive.older[3][1]=-1,
  d=>d.archive.entries=Array(101).fill(d.archive.entries[0]),d=>d.previous=[],d=>d.archive=null
])reject(first,change);
time=2000;
cupRun(start(N.orders[0].slice().reverse(),'重赛','super'));
assert.equal(C.felt,'清澄高校');
assert.equal(C.data.awards.length,1);
assert.equal(C.data.awards[0].wins,2);
assert.equal(C.data.awards[0].at,2000);
assert.deepEqual(copy(C.data.awards[0].team),copy(N.orders[0]).reverse());
const again=storage();
const dragon=copy(N.orders[1]);
const orders=[dragon,dragon.slice().reverse(),dragon.slice(2).concat(dragon.slice(0,2))];
const silver=cupRun(start(N.orders[1],'银牌','standard'),2,orders);
const second=storage();
assert.deepEqual(copy(C.archive().entries[0]),{at:time,cup:silver,teams:orders});
assert.deepEqual(copy(C.archive().schools[1]),{school:'龙门渕高校',played:1,wins:0,best:2,finals:1});
assert.equal(silver.status,'placed');
assert.deepEqual(storage().awards,again.awards);
const another=cupRun(start(N.orders[1],'冠军'));
assert.equal(another.status,'champion');
assert.equal(C.data.awards.length,2);
assert.equal(C.felt,'清澄高校');
assert.ok(C.equip(null));
assert.equal(C.felt,null);

assert.deepEqual(copy(C.archive().schools[1]),{school:'龙门渕高校',played:2,wins:1,best:1,finals:2});
assert.equal(C.archive().entries.length,4);
const early=cupRun(start(N.orders[2],'预选止步','classic'),6);
assert.equal(early.status,'eliminated');
assert.equal(C.archive().schools[2].best,6);
const semi=cupRun(start(N.orders[2],'半决止步','classic'),5);
assert.equal(semi.status,'eliminated');
assert.deepEqual(copy(C.archive().schools[2]),{school:'风越女子高校',played:2,wins:0,best:5,finals:0});
assert.deepEqual(copy(C.archive().entries.map(e=>e.cup.seed)),['半决止步','预选止步','冠军','银牌','重赛','club33']);

// In-game saves must match the exact stage, roster, inventory and balances.
const c=start();
const s=table(c);
while(s.roundIndex<1)s.phase==='result'?Game.next(s):Game.step(s,true);
assert.ok(C.save(s));
const live=storage();
for(const change of [
  d=>d.cup=null,d=>d.cup.team.reverse(),d=>d.cup.seed='x',d=>d.cup.stage++,
  d=>delete d.game.nationalStage,d=>d.game.nationalStage=1,d=>d.game.teams[1].reverse(),
  d=>d.game.wall.pop(),d=>d.game.sticks++,d=>d.game.rng=0x100000000,
  d=>d.game.players[0].score++,d=>d.game.roundHistory=[],d=>d.game.roundHistory[0].delta[0]++,
  d=>d.game.roundHistory[0].characters.reverse(),d=>d.game.handStartScores[0]++,
  d=>{d.game.players[0].score+=1000;d.game.players[1].score-=1000}
])reject(live,change);
assert.equal(local.get(normalKey),'normal-game');
blocked=true;
assert.ok(Game.step(s,true));
assert.ok(C.save(s));
assert.equal(C.ok,false);
assert.deepEqual(copy(C.data.game),copy(s));
assert.deepEqual(storage(),live);
assert.deepEqual(copy(slot(false).CupSave.data),empty);
blocked=false;
assert.ok(C.save(s));
assert.equal(C.ok,true);
assert.deepEqual(storage(),copy(C.data));
// Recover only the one legacy draw that actually exists. Preserve prior
// trophy counts without turning them into imaginary full draws.
for(const original of [again,second]){
  const old=copy(original);
  delete old.archive;
  local.set(key,JSON.stringify(old));
  C.reload();
  const legacy=C.archive();
  assert.equal(legacy.entries.length,1);
  assert.deepEqual(copy(legacy.entries[0]),{at:original===again?2000:null,cup:old.cup,teams:[null,null,old.cup.team]});
  assert.equal(legacy.schools[0].wins,original===again?1:0);
  assert.equal(C.data.awards[0].wins,2);
  start();
  C.reload();
  assert.deepEqual(copy(C.archive()),copy(legacy));
}
// When resuming an old semifinal, the previous lineup is unknown. A
// very different lineup used in the final must not rewrite round one.
const carry=copy(second);
delete carry.archive;
carry.cup={...carry.cup,stage:1,history:carry.cup.history.slice(0,1),status:'ready'};
local.set(key,JSON.stringify(carry));
C.reload();
assert.equal(C.archive().entries.length,0);
const resumed=cupRun(carry.cup,2,orders);
assert.equal(resumed.status,'placed');
assert.deepEqual(copy(C.archive().entries[0].teams),[null,orders[1],orders[2]]);
assert.equal(C.archive().schools[1].played,1);
assert.equal(C.archive().schools[1].best,2);
// Test the retention boundary without simulating a hundred more competitions.
const full=copy(first);
const last=full.archive.entries[0];
full.archive.entries=Array.from({length:100},(_,i)=>({...last,at:1000-i}));
full.awards[0].wins=100;
local.set(key,JSON.stringify(full));
C.reload();
assert.equal(C.archive().schools[0].wins,100);
cupRun(start(N.orders[3],'第101届'),6);
C.reload();
const history=C.archive();
assert.equal(history.entries.length,100);
assert.equal(history.entries[0].cup.seed,'第101届');
assert.equal(history.entries.at(-1).at,902);
assert.deepEqual(copy(history.schools[0]),{school:'清澄高校',played:100,wins:100,best:1,finals:100});
assert.equal(history.schools[3].played,1);
assert.equal(history.schools.reduce((n,s)=>n+s.played,0),101);
assert.equal(storage().archive.older[0][0],1);
assert.equal(C.archive(false).entries.length,0);
assert.deepEqual(copy(C.archive(false).schools),copy(history.schools));
assert.deepEqual(copy(C.awards),storage().awards);
C.awards[0].wins=321;
assert.equal(C.awards[0].wins,100);

local.set(key,'invalid json');
assert.ok(!slot(false).CupSave.ok);
local.set(key,JSON.stringify({...live,felt:'unknown'}));
assert.ok(!slot(false).CupSave.ok);
assert.equal(local.get(normalKey),'normal-game');
console.log('Passed independent tournament storage, session fallback, immutable snapshots, historical draws, reorder, legacy migration and trophy retention.');
