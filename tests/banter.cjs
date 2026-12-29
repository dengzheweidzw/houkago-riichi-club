const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8');
const {ROSTER,Banter}=vm.runInNewContext(read('cast')+'\n'+read('banter')+';({ROSTER,Banter})',{
  Math:Object.assign(Object.create(Math),{random:()=>assert.fail('Dialogue consumed RNG')})
});
const seats=ROSTER.map(c=>c.id);
const school=new Map(ROSTER.map(c=>[c.id,c.school]));
const legal=new Set(['smile','wink','focus','down','blink']);
const hidden=()=>assert.fail('Dialogue must not inspect any hidden or random state');
function table(ids,round=0,declared=[],mode='east') {
  const players=ids.map((character,index)=>Object.freeze({
    character,riichi:declared.includes(index),get hand(){return hidden()},get intel(){return hidden()}
  }));
  return Object.freeze({
    mode,roundHistory:Object.freeze(Array(round)),players:Object.freeze(players),
    get rng(){return hidden()},get wall(){return hidden()},get seed(){return hidden()},
    get rinshan(){return hidden()},get ura(){return hidden()}
  });
}
function check(row,seat) {
  assert.ok(row&&typeof row.text==='string'&&row.text.trim()&&[...row.text].length<=18);
  assert.doesNotMatch(row.text,/[<>&\n]/);
  assert.ok(legal.has(row.expression)&&Number.isInteger(row.seat)&&row.seat>=0&&row.seat<4);
  if(seat!==undefined)assert.equal(row.seat,seat);
  return row.text;
}
const defaults=['saki','nodoka','yuuki','koromo'];
const lead=Banter.opening(table(defaults));
assert.equal(lead.length,2);
check(lead[0],0);check(lead[1],1);
const intros=new Set();
for(let n=0;n<5;n++){
  const hand=table(defaults,n),intro=Banter.opening(hand);
  assert.deepEqual(intro,Banter.opening(hand),'Resume changed greeting');
  intros.add(intro.map(line=>check(line)).join('/'));
}
assert.equal(intros.size,5,'Do not repeat the same school line for every pair');
const sisters=table(['teru','jun','saki','haru']);
const exchange=Banter.opening(sisters);
assert.match(check(exchange[0],2),/姐姐/);check(exchange[1],0);
assert.match(check(Banter.react(sisters,'riichi',2,0),2),/姐姐/);
assert.deepEqual(Banter.opening(table(['teru','jun','saki','haru'],3,[],'team')),exchange);
const ordinary=['izumi','mako','sumiyo','jun'];
for(let round=0;round<4;round++){
  const intro=Banter.opening(table(ordinary,round));
  assert.equal(intro.length,1);
  check(intro[0],round);
}

// Try each character against a neutral opponent, in every seat and situation.
const distinct=new Set();
for(const id of seats){
  const others=seats.filter(x=>x!==id);
  for(const kind of ['riichi','blocked','dealIn','comeback','champion']){
    let first;
    for(let i=0;i<4;i++){
      const ids=others.slice(0,3);ids.splice(i,0,id);
      const state=table(ids,0,[i===1?2:1]);
      const line=Banter.react(state,kind,i);
      const text=check(line,i);
      if(kind==='dealIn')assert.equal(line.expression,'down');
      if(kind==='blocked')assert.equal(line.expression,'blink');
      if(first)assert.equal(first,text);
      first=text;
      assert.deepEqual(Banter.react(state,kind,i),line);
    }
    distinct.add(first);
  }
  const ids=[id,...others.slice(0,3)];
  const second=Banter.react(table(ids,0,[1,2]),'riichi',0);
  distinct.add(check(second,0));
}
assert.equal(distinct.size,6*seats.length,'Each actor has personal reactions and a second riichi line');

// Seat substitutions must never exchange the two speakers or lose a school.
const clubs=new Set();
for(const id of seats)for(const id2 of seats){
  if(id===id2)continue;
  const same=school.get(id)===school.get(id2);
  const rest=seats.filter(x=>![school.get(id),school.get(id2)].includes(school.get(x)));
  const ids=[id,id2,rest[0],rest.find(x=>school.get(x)!==school.get(rest[0]))];
  const state=table(ids,0,[1]);
  check(Banter.react(state,'riichi',0,1),0);
  const duo=Banter.opening(state);
  assert.ok(duo.length===1||duo.length===2);
  duo.forEach(row=>check(row));
  if(duo.length===2)assert.notEqual(duo[0].seat,duo[1].seat);
  if(same){
    assert.equal(duo.length,2);
    clubs.add(school.get(id));
  }
}
assert.equal(clubs.size,new Set(school.values()).size);
assert.equal(Banter.opening({players:[]}).length,0);
assert.equal(Banter.react(sisters,'blocked',-1),null);
assert.equal(Banter.react(sisters,'constructor',1),null);
assert.equal(Banter.react(table(['__proto__','saki','nodoka','yuuki']),'riichi',0,1),null);
console.log('Verified school and pair openings, per-seat reactions, repeat control and public state only.');
