const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const get=name=>fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8');
const names=['cast','rules','records','career','mastery','letters','daily','wardrobe','club'];
const source=names.map(get).join('\n')+'\nconst CHARS=ROSTER;\n'+get('bonds');
const copy=x=>JSON.parse(JSON.stringify(x));
const slots=new Map();
let blocked=false;
const storage={
  getItem:key=>slots.get(key)??null,
  setItem(key,value){if(blocked)throw Error('quota');slots.set(key,value)}
};
const {Club,Bonds,Letters,CHARS,Mastery}=vm.runInNewContext(source+
  ';({Club,Bonds,Letters,CHARS,Mastery})',{localStorage:storage});
const clean={pin:null,gear:null,quiet:false,daily:null};
assert.deepEqual(copy(Club.read()),clean);
assert.ok(Club.valid(clean));
const gear={frame:'celadon',back:'default',stick:'celadon',title:'default'};
assert.ok(Club.set({gear}));
for(const c of CHARS){
  assert.ok(Club.set({pin:c.id}));
  assert.equal(Club.pin(),c.id);
  assert.equal(Bonds.reward(10,c.id),'称号 · '+Letters.get(c.id).keepsake);
  assert.deepEqual(copy(Club.read().gear),gear);
  for(let n=1;n<=10;n++){
    assert.ok(Bonds.reward(n,c.id));
    assert.equal(Mastery.level({hands:Mastery.xpFor(n)/10}).level,n);
  }
}
assert.ok(Club.set({pin:null,quiet:true}));
for(const invalid of [{pin:'outside'},{pin:'constructor'},{quiet:1},{gear:{}},{daily:{date:'2026-02-31'}},{test:1}]){
  assert.ok(!Club.valid({...clean,...invalid}));
  assert.throws(()=>Club.set(invalid),/Invalid/);
}
assert.equal(Club.pin(),null);
assert.ok(Club.read().quiet);
blocked=true;
assert.equal(Club.set({pin:'kuro'}),false);
assert.ok(Club.unsaved);
assert.equal(Club.pin(),'kuro');
Club.read().gear.frame='default';
assert.equal(Club.read().gear.frame,'celadon');
blocked=false;
assert.ok(Club.set({quiet:false}));
assert.ok(!Club.unsaved);
assert.equal(JSON.parse(slots.get(Club.key)).pin,'kuro');
const broken={...clean,pin:'hisa',daily:{broken:true},gear};
slots.set(Club.key,JSON.stringify(broken));
assert.deepEqual(copy(Club.read()),{...clean,pin:'hisa',gear});
assert.equal(slots.size,1);
console.log('Passed 50 independent lobby pins and milestones, malformed data isolation, fallback storage and recovery.');
