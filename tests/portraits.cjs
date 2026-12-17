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
  assert.equal(eyes.length,['kasumi','seika'].includes(id)?0:2,id);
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
  '  globalThis.testRig={pose,stop}; return; const visibility=new IntersectionObserver');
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
function node(){
  return {
    style:{setProperty(){}},
    children:[],matches:selector=>selector.includes('.gallery-art'),
    appendChild(child){this.children.push(child); this.firstChild=this.children[0];},
    getContext(){return Object.assign(Object.create(ctx),{canvas:this});},
    setAttribute(){},removeAttribute(){},remove(){},addEventListener(){},removeEventListener(){}
  };
}
const globals={
  window:{Path2D:DrawingPath,IntersectionObserver:true,ResizeObserver:true},
  Path2D:DrawingPath,document:{createElement:node,documentElement:{}},PORTRAIT_RIGS:rigs,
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
console.log('Passed portrait coverage, eyelid geometry, gesture frames and animation cleanup.');
