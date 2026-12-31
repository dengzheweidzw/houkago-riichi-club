const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
const names=Array.from(require('./positions.cjs').ROSTER,c=>c.id);
const rigs=vm.runInNewContext(read('src/portrait-rigs.js')+'; PORTRAIT_RIGS');
assert.deepEqual(Object.keys(rigs).sort(),[...names,'hero'].sort());
for(const [id,rig] of Object.entries(rigs)){
  const {width=400,height=400,eyes}=rig;
  assert.match(rig.body,/^M.*Z\s*$/i,id);
  // Mihoko's right eye rests closed. Only the open eye on the viewer's right blinks.
  assert.equal(eyes.length,({kasumi:0,seika:0,mihoko:1})[id] ?? 2,id);
  if(id==='mihoko') assert.ok(eyes[0][0]>width/2,'Do not draw a second lid on her closed eye');
  for(const eye of eyes){
    assert.equal(eye.length,8);
    const [x,y,x2,y2,up,down,skin,ink]=eye;
    assert.ok(x>0 && x<x2 && x2<width && up>0 && down>0,id);
    assert.ok(Math.min(y,y2)>up && Math.max(y,y2)+down<height,id);
    for(const colour of [skin,ink])assert.match(colour,/^#[0-9a-f]{6}$/i);
  }
}
// Rendering must work directly from the in-page image, including offline blob URLs.
// Exercise all fifty rigs without a browser or timers running in the test process.
const api=read('src/portraits.js').replace('  const visibility=new IntersectionObserver',
  '  globalThis.testRig={pose,start,stop,reaction}; return; const visibility=new IntersectionObserver');
const timers=new Map(),frames=new Map();
let token=0,paths=0;
class DrawingPath {
  constructor(d){assert.equal(typeof d,'string');assert.ok(!d.includes('NaN'));paths++;}
}
const ctx=new Proxy({},{
  get(target,key){
    if(key in target)return target[key];
    return (...args)=>args.forEach(arg=>{if(typeof arg==='number')assert.ok(Number.isFinite(arg),key);});
  }
});
function node(selector='.gallery-art'){
  return {
    style:{setProperty(){}},
    children:[],matches:query=>query.split(',').includes(selector),
    appendChild(child){this.children.push(child); this.firstChild=this.children[0];},
    getContext(){return Object.assign(Object.create(ctx),{canvas:this});},
    setAttribute(){},removeAttribute(){},remove(){},addEventListener(){},removeEventListener(){}
  };
}
const globals={
  window:{Path2D:DrawingPath,IntersectionObserver:true,ResizeObserver:true},
  Path2D:DrawingPath,document:{createElement:node,documentElement:{dataset:{motion:'full',portraits:'live'}}},PORTRAIT_RIGS:rigs,
  setTimeout:fn=>{timers.set(++token,fn);return token;},clearTimeout:id=>timers.delete(id),
  requestAnimationFrame:fn=>{frames.set(++token,fn);return token;},cancelAnimationFrame:id=>frames.delete(id),
  performance:{now:()=>0},getComputedStyle:()=>({objectPosition:'50% 50%'})
};
vm.runInNewContext(api,globals);
for(const [id,rig] of Object.entries(rigs)){
  const holder=node();
  const img={dataset:{portrait:id},naturalWidth:rig.width||480,naturalHeight:rig.height||480,
    clientWidth:300,clientHeight:300};
  const record={img,holder};
  globals.testRig.pose(record);
  assert.equal(holder.children.length,1);
  assert.equal(timers.size,Number(!!rig.eyes.length));
  record.respond();
  if(rig.eyes.length){
    for(const t of [40,170,530,600]){
      const [[id,draw]]=frames;
      frames.delete(id);draw(t);
    }
    assert.equal(timers.size,1);
  }
  globals.testRig.stop(record);
  assert.equal(timers.size+frames.size,0);
}
assert.ok(paths>=names.length+1);
const {start,stop,pose,reaction}=globals.testRig;
const card=(id,selector='.seat-preview')=>({
  img:{dataset:{portrait:id},naturalWidth:500,naturalHeight:500,clientWidth:174,clientHeight:146,isConnected:true},
  holder:node(selector),visible:true
});
function advance(time=0){
  const [[id,draw]]=frames;
  frames.delete(id);draw(time);
}
// Only visible, connected seats should consume a frame. Loading / intersection /
// resize callbacks can all enqueue the same portrait in the same turn.
const seats=['saki','nodoka','yuuki','koromo'].map(id=>card(id));
for(const seat of seats){start(seat);start(seat);}
assert.equal(frames.size,1);
assert.ok(seats.every(s=>!s.stage));
stop(seats[1]);
seats[2].img.isConnected=false;
advance();
assert.deepEqual(seats.map(s=>!!s.stage),[true,false,false,false]);
advance();advance();
assert.deepEqual(seats.map(s=>!!s.stage),[true,false,false,true]);
assert.equal(frames.size,0);
for(const seat of seats.filter(s=>s.stage)){
  const patches=seat.stage.firstChild.children;
  assert.equal(patches.length,1);
  assert.equal(patches[0].className,'portrait-eyes');
  assert.ok(patches[0].width*patches[0].height<5000);
  stop(seat);
}
assert.equal(timers.size+frames.size,0);
const pending=card('saki');
start(pending);stop(pending);
assert.equal(frames.size,0);
for(const [obj,key,value] of [[globals.document,'hidden',true],[globals.document.documentElement.dataset,'portraits','still']]){
  const old=obj[key];
  start(pending);obj[key]=value;advance();
  assert.ok(!pending.stage);
  obj[key]=old;
}
// Test the new actions in addition to a plain tap. Naturally closed eyes have
// no patch and remain untouched, even during a win or declaration.
assert.equal(reaction('saki','win').expression,'smile');
assert.equal(reaction('yuuki','win').expression,'wink');
assert.equal(reaction('nodoka','win').expression,'focus');
assert.equal(reaction('saki','riichi').expression,'focus');
assert.notEqual(reaction('yuuki','skill',1700).delay,reaction('nodoka','skill',1700).delay);
for(const selector of ['.ws-actor','.fx-portrait','.skill-actor']){
  for(const id of ['saki','yuuki','nodoka','seika','kasumi']){
    const actor=card(id,selector);
    if(selector==='.ws-actor')actor.holder.dataset={reaction:'win'};
    if(selector==='.skill-actor')actor.holder.closest=()=>({dataset:{duration:1700}});
    pose(actor);
    if(rigs[id].eyes.length){
      const [[key,fire]]=timers;
      timers.delete(key);fire();
      advance(145);advance(590);
      assert.equal(timers.size,1);
    }else assert.equal(timers.size,0);
    stop(actor);
    assert.equal(timers.size+frames.size,0);
  }
}
console.log('Passed portrait coverage, eyelid geometry, reactions, frame budgets and cleanup.');
