const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=['cast','mastery','letters','wardrobe'].map(n=>
  fs.readFileSync(path.join(__dirname,'..','src',n+'.js'),'utf8')).join('\n');

const saved={gear:null}, cup={awards:[]};
const stats={wins:0,roles:{},career:{counted:0,yakuman:0}};
const title={textContent:''}, props=new Map();
const root={dataset:{},style:{setProperty:(k,v)=>props.set(k,v),removeProperty:k=>props.delete(k)}};
const {Wardrobe,Letters,ROSTER}=vm.runInNewContext(src+';({Wardrobe,Letters,ROSTER})',{
  Club:{read:()=>saved},Records:{snapshot:()=>stats},CupSave:cup,
  document:{documentElement:root,getElementById:id=>id==='clubTitle'?title:null}
});
const defaults={frame:'default',back:'default',stick:'default',title:'default'};
const asObject=x=>JSON.parse(JSON.stringify(x));
const shown=()=>asObject(Wardrobe.apply());
const all=value=>Object.fromEntries(Object.keys(defaults).map(key=>[key,value]));
assert.deepEqual(shown(),defaults);
assert.deepEqual(asObject(Wardrobe.count()),{owned:8,total:78});
for(const gear of [null,defaults,all('celadon'),{...defaults,title:'bond:saki'}])assert.ok(Wardrobe.valid(gear));
for(const gear of [undefined,true,'',{},[],{title:'default'},{...defaults,bonus:1},
    {...defaults,title:'bond:invalid'},{...defaults,frame:'bond:saki'},{...defaults,stick:'__proto__'},
    {...defaults,title:['ice']},{...defaults,back:'constructor'},{...defaults,frame:'<b>'}]){
  assert.equal(Wardrobe.valid(gear),false);
}
saved.gear=all('celadon');
assert.deepEqual(shown(),saved.gear);
assert.equal(title.textContent,'青瓷听雨');
assert.deepEqual(root.dataset,{gearback:'celadon',gearstick:'celadon',gearframe:'celadon'});
assert.match(props.get('--gear-back-tile'),/^url\("data:image\/svg\+xml,/);
assert.match(props.get('--gear-stick-bar'),/radial-gradient/);
assert.match(props.get('--gear-frame-icon'),/svg/);

// A valid ID in a restored selection does not grant the reward.
saved.gear=all('sakura');
assert.deepEqual(shown(),defaults);
assert.equal(title.textContent,'');
assert.deepEqual(root.dataset,{});
assert.equal(props.size,0);
for(const [hands,parts] of [[4,[]],[5,['frame']],[24,['frame','stick']],[65,Object.keys(defaults)]]){
  stats.roles.saki={hands};
  const expected={...defaults};
  for(const k of parts)expected[k]='sakura';
  assert.deepEqual(shown(),expected);
}
for(const [id,unlock] of [
  ['star',()=>stats.roles.saki.hands=150],
  ['ice',()=>stats.wins=1],
  ['laurel',()=>cup.awards.push({school:'清澄高校'})],
  ['yakuman',()=>stats.career.counted=1]
]){
  saved.gear=all(id);
  assert.deepEqual(shown(),defaults);
  unlock();
  assert.deepEqual(shown(),saved.gear);
}
stats.career.counted=0;
stats.topYakuman=2;
assert.deepEqual(shown(),saved.gear);
assert.deepEqual(asObject(Wardrobe.count()),{owned:28,total:78});
for(const {id} of ROSTER){
  saved.gear={...defaults,title:'bond:'+id};
  assert.ok(Wardrobe.valid(saved.gear));
  stats.roles[id]={hands:319};
  assert.deepEqual(shown(),defaults);
  stats.roles[id].hands++;
  assert.deepEqual(shown(),saved.gear);
  assert.equal(title.textContent,Letters.get(id).keepsake);
}
assert.deepEqual(asObject(Wardrobe.count()),{owned:78,total:78});
console.log('Wardrobe passed cosmetic validation, independent slots, gated rewards, fifty keepsakes and default restoration.');
