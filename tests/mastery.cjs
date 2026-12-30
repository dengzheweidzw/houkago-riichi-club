const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const {ROSTER}=require('./positions.cjs');
const source=file=>fs.readFileSync(path.join(__dirname,'..','src',file+'.js'),'utf8');
const {level,achievements}=vm.runInNewContext(source('mastery')+';Mastery',{ROSTER});
const medal=(items,id)=>items.find(m=>m.id===id);
const earned=items=>items.filter(m=>m.earned).map(m=>m.id);

const thresholds=[0,10,50,120,240,400,650,1000,1500,2200,3200];
for(const [index,xp] of thresholds.entries()){
  const row=level({hands:xp/10,activated:xp/10});
  assert.equal(row.level,index);
  assert.equal(row.floor,xp);
  assert.equal(row.xp,xp);
  assert.equal(row.next,thresholds[index+1]??null);
  if(index>0)assert.equal(level({hands:xp/10-1}).level,index-1);
}
assert.equal(level({hands:1,wins:1,activated:1,applied:1}).xp,30);
assert.equal(level({hands:3,wins:1,activated:2,applied:1}).level,2);
assert.equal(level({hands:4000}).level,10);
assert.equal(level().level,0);

const blank=achievements();
assert.equal(blank.length,90);
assert.equal(new Set(blank.map(m=>m.id)).size,90);
assert.equal(new Set(blank.map(m=>m.title)).size,90);
assert.equal(new Set(blank.map(m=>m.group)).size,9);
assert.equal(blank.filter(m=>m.hidden).length,10);
assert.ok(blank.every(m=>m.title&&m.desc&&!m.earned&&m.value===0&&m.target>0));

const awards=[{school:'清澄高校',wins:1}];
const old={hands:12,matches:7,best:8000,longest:3,wins:3,topYakuman:2,teamFirst:1,
  roles:{saki:{hands:7,wins:2,applied:1},teru:{hands:5,wins:1,applied:0}},collection:{累计役满:{count:1}}};
const legacy=achievements(old,awards);
for(const title of ['初次和牌','单局八千点','三连冠','役满达成','复合或双倍','校际冠军','全国冠军']){
  assert.equal(legacy.find(m=>m.title===title).earned,true,title);
}
for(const id of ['counted','finish-cup','semis','final','champion'])assert.ok(medal(legacy,id).earned);
assert.equal(medal(legacy,'sisters').value,1);
assert.equal(medal(legacy,'fast').earned,false);
for(const fastest of [0,1,4,5,6,12]){
  const row=medal(achievements({career:{fastest}}),'fast');
  assert.equal(row.target,1);
  assert.equal(row.value,Number(fastest>0&&fastest<=5));
  assert.equal(row.earned,fastest>0&&fastest<=5);
}
assert.equal(medal(achievements({collection:{累计役满:{count:2}}}),'yakuman').earned,false);
const played={school:'清澄高校',played:1,wins:0,finals:0,best:6};
const cup=achievements({},[],{schools:[played]});
assert.ok(medal(cup,'finish-cup').earned);
assert.ok(!medal(cup,'semis').earned);
assert.equal(medal(achievements({},awards,{schools:[played]}),'travel').value,1);
const semis=achievements({},[],{schools:[{...played,best:5}]});
assert.ok(medal(semis,'semis').earned);
assert.ok(!medal(semis,'final').earned);

// Exercise every criterion using the real roster and yaku catalog.
const catalog=source('records').match(/const groups\s*=\s*(\[[\s\S]*?\]);/);
assert.ok(catalog);
const groups=vm.runInNewContext(catalog[1],{});
const collection=Object.fromEntries(groups.flatMap(([,names])=>names).map(name=>[name,{count:1}]));
const roles=Object.fromEntries(ROSTER.map(c=>[c.id,{hands:300,wins:30,applied:20,activated:30}]));
const schools=[...new Set(ROSTER.map(c=>c.school))].map(school=>({school,played:3,wins:2,best:1,finals:2}));
const data={hands:15000,ranks:[600,500,500,400],longest:5,matches:2000,called:100,riichi:100,
  wins:1500,points:9000000,best:96000,topYakuman:3,teamFirst:10,applied:1000,activated:1500,roles,collection,
  career:{comeback:12000,tsumo:500,ron:1000,fastest:5,yakuman:20}};
const input=JSON.stringify(data);
const all=achievements(data,schools,{schools});
assert.equal(JSON.stringify(data),input);
for(const items of [blank,legacy,cup,semis,all]){
  for(const m of items){
    assert.ok(Number.isInteger(m.target)&&m.target>0,m.id);
    assert.ok(Number.isInteger(m.value)&&m.value>=0,m.id);
    assert.equal(m.earned,m.value>=m.target,m.id);
  }
}
assert.equal(earned(all).length,90,all.filter(m=>!m.earned).map(m=>m.id).join());
assert.ok(earned(legacy).every(id=>medal(all,id).earned));
for(const row of ROSTER){
  const short={...roles};
  delete short[row.id];
  const results=achievements({...data,roles:short},schools,{schools});
  assert.equal(results.filter(m=>m.group==='校队集结'&&!m.earned).length,1);
  assert.equal(medal(results,'complete').value,49);
}
console.log('Passed 50-player mastery, 90 medals, hidden challenges, old trophy inference and rank milestones.');
