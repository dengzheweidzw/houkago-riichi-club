const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const script = name => fs.readFileSync(path.join(__dirname, '..', 'src', name + '.js'), 'utf8');
const root = {dataset:{}, style:{setProperty(k,v){this[k]=v;}}};
const pending = [], label = {}, button = {setAttribute(){}};
const env = {
  document:{
    documentElement:root, addEventListener(){}, getElementById:()=>button,
    querySelectorAll:sel=>sel==='[data-room-label]'?[label]:[]
  },
  window:{onlineArt:true, addEventListener(){}},
  clearTimeout(){}, setTimeout(){},
  Image:class{constructor(){pending.push(this);}}
};
const Rooms = vm.runInNewContext(script('rooms')+';Rooms',env);
const prefs = Rooms.initial({room:'__proto__',roomMode:'auto'});
assert.equal(prefs.room,'sakura');
assert.equal(prefs.roomMode,'fixed');
assert.equal(Rooms.initial({room:'arena',roomMode:'random'}).room,'arena');
assert.deepEqual([0,4,5,7,8,14,15,16,17,19,20,23].map(Rooms.byHour),
 ['rain','rain','snow','snow','sakura','sakura','lodge','lodge','clubroom','clubroom','rain','rain']);
let saves=0;
Rooms.start(prefs,()=>{saves++;});
assert.equal(root.dataset.room,'sakura');
assert.equal(pending.length,1);
assert.equal(pending[0].src,'assets/sakura.avif');
Rooms.newMatch();
assert.equal(pending.length,1);
assert.equal(saves,0);
prefs.roomMode='random';
const choices=new Set(['sakura','clubroom','lodge','snow','rain','arena']);
for(let i=0;i<20;i++){
  const before=root.dataset.room;
  Rooms.newMatch();
  assert.ok(choices.has(prefs.room));
  assert.notEqual(prefs.room,before);
  assert.equal(root.dataset.room,prefs.room);
}
assert.equal(saves,20);
assert.match(label.textContent,/随机/);
const last=pending.at(-1);
last.onerror();
assert.equal(last.src,'assets/'+prefs.room+'-mini.webp');
last.onload();
pending[0].onload(); // An old image completing late cannot override a newer selection.
assert.equal(root.style['--clubroom'],'url("'+last.src+'")');
const {ROSTER,SchoolArt}=vm.runInNewContext(script('cast')+'\n'+script('schools')+';({ROSTER,SchoolArt})');
const crests=new Map();
for(const c of ROSTER){
  const art=SchoolArt(c);
  assert.match(art.crest,/<svg class="school-crest"/);
  if(crests.has(c.school))assert.equal(crests.get(c.school),art.crest);
  crests.set(c.school,art.crest);
}
assert.equal(crests.size,10);
assert.equal(new Set(crests.values()).size,10);
console.log('Scene selection, time, randomization, late image loads and school crests passed.');
