const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {Game,ROSTER}=require('./positions.cjs');
const script=fs.readFileSync(path.join(__dirname,'..','src','nationals.js'),'utf8')+';Nationals';
const cupMath=Object.create(Math);
cupMath.random=()=>assert.fail('A tournament must not consume the live game RNG.');
const load=scope=>vm.runInNewContext(script,{ROSTER,Math:cupMath,...scope});
const N=load({Game}), lobby=load({}); // Boot, draw and restore before Game is available.
const copy=object=>JSON.parse(JSON.stringify(object));
const sum=rows=>rows.reduce((total,row)=>total+row.score,0);
const place=(cup,result)=>result.main.findIndex(row=>row.school===ROSTER.find(r=>r.id===cup.team[0]).school)+1;
const schools=new Set(ROSTER.map(c=>c.school));
const school=id=>ROSTER.find(c=>c.id===id).school;
const start=(i=0,seed='全国 1',skillMode='classic')=>N.create({team:N.orders[i],seed,skillMode});
function table(cup){
  const game=Game.start(lobby.options(cup));
  assert.ok(lobby.matches(cup,game));
  game.nationalStage=cup.stage;
  return game;
}
// Feed a finished table with a specified score distribution to the bracket.
function settled(cup,scores){
  const s=table(cup);
  s.roundIndex=4;
  s.result={final:true};
  s.phase='over';
  s.players.forEach((p,i)=>{p.score=scores[i];p.character=s.teams[i][4]});
  assert.ok(N.matches(cup,s));
  return s;
}
const scores=[
  [150000,115000,85000,50000],[115000,150000,85000,50000],
  [85000,115000,150000,50000],[50000,115000,85000,150000]
];
function finish(c,rank){
  const s=settled(c,scores[rank-1]);
  const before=JSON.stringify([c,s]);
  const next=N.finish(c,s);
  assert.equal(JSON.stringify([c,s]),before);
  assert.deepEqual(copy(next),copy(N.finish(copy(c),copy(s))));
  assert.ok(lobby.valid(copy(next)));
  const record=next.history.at(-1);
  assert.equal(place(next,record),rank);
  for(const key of ['main','other']){
    const rows=record[key];
    assert.deepEqual(new Set(rows.map(r=>r.school)),new Set(N.field(c)[key]));
    if(!rows.length)continue;
    assert.equal(sum(rows),400000);
    for(let i=1;i<rows.length;i++)assert.ok(rows[i-1].score>=rows[i].score);
  }
  if(next.status!=='ready'){
    assert.deepEqual(copy(N.field(next)),copy(N.field(c)));
    assert.throws(()=>N.finish(next,s));
    assert.throws(()=>N.options(next));
  }
  return next;
}
function assertDraw(cup,eligible){
  const {main,other,byes}=lobby.field(cup);
  assert.equal(main.length,4);
  assert.equal(other.length,cup.stage===2?0:4);
  assert.equal(byes.length,cup.stage===0?2:0);
  assert.deepEqual(new Set([...main,...other,...byes]),eligible);
  assert.equal(main[0],school(cup.team[0]));
  const options=N.options(cup);
  assert.equal(options.mode,'team');
  assert.equal(options.skillMode,cup.skillMode);
  assert.equal(options.difficulty,['casual','advanced','expert'][cup.stage]);
  assert.ok(options.randomStart&&options.seed.length<=64);
  assert.deepEqual(copy(options.teams.map(ids=>school(ids[0]))),copy(main));
  assert.deepEqual(copy(cup.team),copy(options.teams[0]));
  const before=copy(cup);
  options.teams.forEach(t=>t.reverse());
  assert.deepEqual(copy(cup),before);
  assert.deepEqual(copy(N.field(cup)),copy(lobby.field(before)));
}
assert.equal(N.orders.length,10);
assert.deepEqual(new Set(N.orders.flat()),new Set(ROSTER.map(c=>c.id)));
assert.deepEqual(copy(N.names),['预选赛','半决赛','决赛']);
for(const t of N.orders){
  assert.equal(new Set(t.map(school)).size,1);
  assert.equal(new Set(t).size,5);
}
const draws=new Set();
for(let i=0;i<10;i++){
  const q=start(i,'籤'.repeat(62)+i,['classic','standard','super'][i%3]);
  q.team.reverse();
  assert.ok(N.valid(q));
  draws.add(JSON.stringify(N.field(start(0,q.seed))));
  assertDraw(q,schools);
  assert.equal(finish(q,4).status,'eliminated');
  for(let prelim=1;prelim<=3;prelim++){
    const semi=finish(q,prelim);
    assert.equal(semi.stage,1);
    assert.equal(semi.status,'ready');
    const r=semi.history[0],byes=N.field(q).byes;
    assertDraw(semi,new Set([...r.main.slice(0,3),...r.other.slice(0,3)].map(x=>x.school).concat(byes)));
    for(const group of [N.field(semi).main,N.field(semi).other]){
      assert.equal(group.filter(s=>byes.includes(s)).length,1);
      assert.equal(group.filter(s=>s===r.main[0].school||s===r.other[0].school).length,1);
    }
    assert.equal(finish(semi,3).status,'eliminated');
    assert.equal(finish(semi,4).status,'eliminated');
    for(let rank=1;rank<=2;rank++){
      const final=finish(semi,rank),last=final.history[1];
      assert.equal(final.stage,2);
      assert.equal(final.status,'ready');
      assertDraw(final,new Set([...last.main.slice(0,2),...last.other.slice(0,2)].map(x=>x.school)));
      assert.equal(new Set([q,semi,final].map(c=>N.options(c).seed)).size,3);
      for(let k=1;k<=4;k++)assert.equal(finish(final,k).status,k===1?'champion':'placed');
    }
  }
}
assert.ok(draws.size>1);
const full=start(0,'界'.repeat(64));
assert.ok(N.valid(full));
assert.throws(()=>start(0,'界'.repeat(65)));
assert.throws(()=>start(0,'  '));
assert.throws(()=>start(0,'a','invalid'));
assert.throws(()=>N.create({...full,team:[...full.team.slice(1),N.orders[1][0]]}));

// Ties use the same initial dealer priority as the table, including when a
// tie at the cut determines whether the player advances.
const dealers=new Set();
for(let i=0;i<40;i++){
  const q=start(0,'tie'+i),tied=settled(q,[100000,100000,100000,100000]);
  const next=N.finish(q,tied),order=Game.rankOrder(tied);
  dealers.add(tied.initialDealer);
  assert.deepEqual(copy(next.history[0].main.map(r=>r.school)),copy(order.map(i=>Game.school(tied,i))));
  assert.equal(next.status,order.indexOf(0)<3?'ready':'eliminated');
  assert.ok(lobby.valid(next));
  next.history[0].main.reverse();
  assert.ok(!lobby.valid(next));
}
assert.equal(dealers.size,4);
const bad=finish(finish(finish(start(),3),2),1);
const invalid=[
  c=>c.status='placed', c=>c.stage=1, c=>c.history.pop(), c=>c.history[0].stage=1,
  c=>c.team[0]=c.team[1], c=>c.team[0]='__proto__', c=>c.history[0].main[1]=null,
  c=>c.history[1].main[2].school=null,c=>c.history[0].main[1].school=c.history[0].main[0].school,
  c=>c.history[1].other[0].score++,c=>c.history[2].main[2].score-=100,
  c=>c.history[0].main[1].score='100000', c=>c.history[2].other.push('invalid'),
  c=>c.history[1].main.reverse(),c=>c.history[1].main[1].school=N.field(start()).main[3],
  c=>c.history[0].main[0].school='<b>校队</b>',c=>c.seed='changed'
];
for(const mutate of invalid){
  const c=copy(bad);mutate(c);
  assert.equal(N.valid(c),false,String(mutate));
}
for(const input of [null,{},false,[],{team:[]},{...bad,history:[[],null,{}]}])assert.equal(N.valid(input),false);
const ready=start(0,'原局');
const fresh=table(ready);
assert.throws(()=>N.finish(ready,fresh));
for(const modify of [
  s=>s.nationalStage=1,s=>s.difficulty='expert',s=>s.skillMode='super',s=>s.mode='east',
  s=>s.sticks++,s=>s.players[0].score-=100,s=>s.players[3].character=s.players[0].character,
  s=>s.teams[2].reverse(),s=>s.roundIndex=1,s=>s.initialDealer=(s.initialDealer+1)%4,
  s=>s.randomStart=false,s=>s.phase='over',s=>s.phase='result',s=>s.seed='different'
]){
  const s=copy(fresh);modify(s);
  assert.equal(lobby.matches(ready,s),false,String(modify));
}
assert.ok(!N.matches(bad,fresh));
assert.equal(N.matches(ready,null),false);

// Exercise real hands, including save / reload between hands. Compare against
// the original game to check that draw and resume never advance the wall.
const c=start(0,'club33');
let current=c;
for(let stage=0;stage<3&&current.status==='ready';stage++){
  let s=table(current);
  const plain=Game.start(N.options(current));
  let count=0;
  while(s.phase!=='over'){
    assert.ok(lobby.matches(current,s));
    if(s.phase==='result'){
      assert.deepEqual(copy(s.result),copy(plain.result));
      assert.ok(Game.next(s)&&Game.next(plain));
      s=copy(s);
    }else assert.ok(Game.step(s,true)&&Game.step(plain,true));
    assert.ok(++count<2400);
  }
  assert.ok(lobby.matches(current,s));
  current=copy(N.finish(current,s));
  assert.ok(lobby.valid(current));
  assert.equal(place(current,current.history.at(-1)),Game.rankOrder(plain).indexOf(0)+1);
}
assert.notEqual(current.status,'ready');
console.log('Passed ten-school draws, all progression paths, tiebreaks, restore and seeded team matches.');
