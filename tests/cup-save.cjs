const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {Game}=require('./positions.cjs');
const source=['cast','rooms','records','nationals','cup-save'].map(file=>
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
function cupRun(c,place=1){
  for(let stage=0;stage<3;stage++){
    let s=table(c);
    assert.deepEqual(storage(),copy(C.data));
    assert.equal(C.finish(s),false);
    let turns=0;
    while(s.phase!=='over'){
      if(s.phase==='result'){
        if(s.result.final){
          const end=stage===2&&place===2?[110000,130000,90000,70000]:[130000,90000,80000,100000];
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
assert.deepEqual(first.awards,[{school:'清澄高校',wins:1,at:1000,score:130000,team:copy(N.orders[0])}]);
for(const change of [
  d=>d.cup.status='placed',d=>d.cup.history[2].main.reverse(),d=>d.cup.seed='different',
  d=>d.awards=[],d=>d.awards[0].team.reverse(),d=>d.awards[0].team[0]='koromo',
  d=>d.awards.push(d.awards[0]),d=>d.awards[0].team[0]=d.awards[0].team[1],
  d=>d.awards[0].wins=-1,d=>d.awards[0].wins=1.1,d=>d.awards[0].at='yesterday',
  d=>d.awards[0].score+=100,d=>d.awards[0].school='<b>bad</b>',d=>d.felt='阿知贺女子学院',
  d=>delete d.game,d=>d.game={}
])reject(first,change);
time=2000;
cupRun(start(N.orders[0].slice().reverse(),'重赛','super'));
assert.equal(C.felt,'清澄高校');
assert.equal(C.data.awards.length,1);
assert.equal(C.data.awards[0].wins,2);
assert.equal(C.data.awards[0].at,2000);
assert.deepEqual(copy(C.data.awards[0].team),copy(N.orders[0]).reverse());
const again=storage();
const silver=cupRun(start(N.orders[1],'银牌','standard'),2);
assert.equal(silver.status,'placed');
assert.deepEqual(storage().awards,again.awards);
const another=cupRun(start(N.orders[1],'冠军'));
assert.equal(another.status,'champion');
assert.equal(C.data.awards.length,2);
assert.equal(C.felt,'清澄高校');
assert.ok(C.equip(null));
assert.equal(C.felt,null);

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
local.set(key,'invalid json');
assert.ok(!slot(false).CupSave.ok);
local.set(key,JSON.stringify({...live,felt:'unknown'}));
assert.ok(!slot(false).CupSave.ok);
assert.equal(local.get(normalKey),'normal-game');
console.log('Passed independent tournament storage, session fallback, immutable snapshots and repeat trophies.');
