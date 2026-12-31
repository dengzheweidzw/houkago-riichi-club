const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8');
const probe=source('daily').replace('return {open,valid,summary};',
  'return {open,valid,summary,paper,grade,submit,counts,puzzle,explanation};');
const Daily=vm.runInNewContext([source('rules'),source('records'),probe,'Daily'].join('\n'),
  {tileSVG:()=>'<svg></svg>'});
const copy=o=>JSON.parse(JSON.stringify(o));
const start='2026-12-31',next='2027-01-01';
assert.deepEqual(copy(Daily.summary(null)),{done:0,correct:0,wrong:0});
assert.ok(Daily.valid(null));
const first=Daily.paper(start,[]);
assert.ok(Daily.valid(first));
assert.deepEqual(Daily.paper(start,[]),first);
assert.notDeepEqual(Daily.paper(next,[]).questions,first.questions);
assert.ok(first.questions.every(q=>!q.personal));
let tie;
for(let i=0;i<32;i++){
  const date=new Date(Date.UTC(2026,11,31+i)).toISOString().slice(0,10);
  const paper=Daily.paper(date,[]);
  assert.ok(Daily.valid(paper));
  const defensive=paper.questions[1],hand=defensive.frame.hand;
  const {best,rows}=Daily.grade(defensive);
  assert.ok(rows.filter(r=>r.guard).length>=2);
  for(const t of best){
    assert.ok(hand.includes(t));
    assert.ok(defensive.frame.rivers[defensive.target].some(d=>d.tile===t));
  }
  for(const q of paper.questions)if(!tie&&Daily.grade(q).best.length>1)tie=q;
}
assert.ok(tie);
for(const t of Daily.grade(tie).best){
  const p=copy(first);
  assert.ok(Daily.submit(p,copy(tie),t,false).right);
}

// One real decision, a forced discard, then a called tile and a forbidden
// swap. A called tile must not be counted a second time in the discarder’s river.
const real=copy(first.questions[0].frame);
real.index=3;
real.tile=real.hand[real.index];
real.forbid=[real.hand[0]];
real.rivers[2].push({tile:33,called:true});
real.melds[3].push({type:'pon',tiles:[33,33,33]});
assert.equal(Daily.counts(real)[33],real.dora[0]===33?4:3);
const mine=Daily.paper(start,[{frames:[{...real,locked:true},real]}]);
assert.ok(Daily.valid(mine));
const q=mine.questions[2];
assert.ok(q.personal);
assert.ok(!Daily.paper(start,[{frames:[{...real,riichi:[true,false,false,false]}]}]).questions[2].personal);
assert.ok(!Daily.puzzle(q,null).includes('实战打出'));
assert.equal(Daily.submit(mine,q,real.forbid[0],false),undefined);
const {rows,best}=Daily.grade(q);
assert.ok(!rows.some(r=>real.forbid.includes(r.tile)));
const wrong=rows.at(-1).tile;
assert.equal(Daily.submit(mine,q,wrong,false).right,false);
assert.ok(Daily.explanation(q).includes('实战打出'));
assert.equal(Daily.submit(mine,q,best[0],false),undefined);
assert.ok(Daily.valid(copy(mine)));
assert.deepEqual(copy(Daily.summary(mine,start)),{done:1,correct:0,wrong:1});
assert.deepEqual(copy(Daily.summary(mine,next)),{done:0,correct:0,wrong:1});
const later=Daily.paper(next,[],copy(mine.mistakes));
assert.deepEqual(later.mistakes,copy(mine.mistakes));
Daily.submit(mine,mine.mistakes[0],wrong,true);
assert.equal(mine.mistakes.length,1);
assert.ok(Daily.submit(mine,mine.mistakes[0],best[0],true).right);
assert.deepEqual(copy(Daily.summary(mine,start)),{done:1,correct:0,wrong:0});
assert.ok(Daily.valid(copy(mine)));
for(const corrupt of [
  d=>d.date='2026-02-31',d=>d.questions.length=2,d=>d.questions[0].personal=1,
  d=>d.questions[0].right=true,d=>d.questions[1].target=7,d=>d.questions[1].answer=55,
  d=>d.questions[2].frame.tile=-1,d=>d.questions[2].frame.hand.push(0),d=>d.questions[2].frame.locked=true,
  d=>d.mistakes.push(d.questions[1]),d=>d.mistakes=Array(31).fill(d.questions[2])
]){
  const d=copy(mine);corrupt(d);assert.ok(!Daily.valid(d));
}
console.log('Passed daily papers, defensive targets, tied discards, personal decisions, first attempts, retry and save checks.');
