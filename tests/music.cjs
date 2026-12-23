const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/music.js'),'utf8');

// Deterministic audio clock. Assert what reaches the Web Audio API without
// requiring audio hardware, recorded media or a real-time wait in CI.
function fixture(room='sakura',options={}){
  const prefs={music:true,ambience:false,musicVolume:35,sfx:true,...options};
  const events={},timers=new Set(),live=new Set(),history=[],targets=[],connected=new Set();
  const dataset={room};
  let contexts=0,buffers=0,waves=0,maxLive=0;
  const document={documentElement:{dataset},addEventListener:(event,handler)=>events[event]=handler};
  class Param{
    cancelScheduledValues(){}
    setValueAtTime(value,time){
      assert.ok(Number.isFinite(value)&&Number.isFinite(time));
      this.value=value;
    }
    exponentialRampToValueAtTime(value,time){assert.ok(value>0&&Number.isFinite(time))}
    linearRampToValueAtTime(value,time){assert.ok(Number.isFinite(value)&&Number.isFinite(time))}
    setTargetAtTime(value,time,speed){
      assert.ok(Number.isFinite(value)&&Number.isFinite(time)&&speed>0);
      targets.push({value,time});
    }
  }
  class Node{
    constructor(){
      for(const name of ['frequency','gain','pan','Q','delayTime'])this[name]=new Param();
    }
    connect(target){connected.add(this);return target}
    disconnect(){connected.delete(this)}
    setPeriodicWave(wave){this.wave=wave}
    start(at){
      assert.ok(at>=ctx.currentTime);
      if(!this.buffer)assert.ok(this.frequency.value>20&&this.frequency.value<4000);
      this.at=at;
      live.add(this);
      maxLive=Math.max(maxLive,live.size);
      history.push(this);
    }
    stop(time){this.end=time}
  }
  const make=()=>new Node();
  const ctx={
    currentTime:0,state:'running',destination:make(),createGain:make,createOscillator:make,
    createBufferSource:make,createBiquadFilter:make,createStereoPanner:make,createDelay:make,
    createPeriodicWave(real,imag){
      assert.equal(real.length,imag.length);
      waves++;
      return Array.from(imag);
    },
    createBuffer(channels,length,sampleRate){
      assert.equal(channels,1);
      assert.ok(length<=sampleRate*3);
      buffers++;
      return {getChannelData:()=>new Float32Array(length)};
    },
    addEventListener:document.addEventListener,removeEventListener:(event)=>delete events[event]
  };
  const app={preferences:prefs,audioContext(){contexts++;return ctx}};
  const random=()=>assert.fail('Audio must not modify game randomness');
  const music=vm.runInNewContext(source+';RoomMusic',{
    app,document,window:document,Math:Object.assign(Object.create(Math),{random}),
    setTimeout(fn,ms){
      assert.ok(Number.isFinite(ms)&&ms>0);
      const timer={fn,time:ctx.currentTime+ms/1000};
      timers.add(timer);
      return timer;
    },
    clearTimeout(timer){timers.delete(timer)}
  });
  function advance(seconds){
    const until=ctx.currentTime+seconds;
    for(;;){
      const task=[...timers].sort((a,b)=>a.time-b.time)[0];
      ctx.currentTime=task&&task.time<=until?Math.max(ctx.currentTime,task.time):until;
      for(const node of live)if(node.end<=ctx.currentTime){
        live.delete(node);
        node.onended();
      }
      if(!task||task.time>until)return;
      timers.delete(task);
      task.fn();
    }
  }
  function silent(){
    advance(.5);
    assert.equal(timers.size,0);
    assert.equal(live.size,0);
    assert.equal(connected.size,0);
  }
  return {music,ctx,dataset,document,prefs,advance,events,timers,history,targets,live,silent,
    counts:()=>({buffers,waves,contexts,maxLive})};
}

const titles=new Set(),phrases=new Set();
for(const room of ['sakura','clubroom','rain','lodge','snow','arena']){
  const f=fixture(room,{ambience:true});
  titles.add(f.music.title());
  f.music.sync();
  assert.equal(f.counts().contexts,0,'No autoplay before a user gesture');
  f.events.click();
  f.advance(180);
  phrases.add(f.history.filter(n=>n.wave).slice(0,24).map(n=>n.frequency.value).join(' '));
  assert.equal(f.counts().buffers,1,'Weather shares one noise buffer');
  assert.ok(f.counts().waves<=5&&f.counts().maxLive<32);
  assert.equal(f.timers.size,2);
  f.music.setTable(null);
  f.events.pagehide();
  f.silent();
}
assert.equal(titles.size,6);
assert.equal(phrases.size,6);

{
  const f=fixture('__proto__',{ambience:true});
  assert.equal(f.music.title(),'樱风手帖');
  f.events.keydown();
  f.events.click();
  f.music.sync();
  assert.equal(f.timers.size,2);
  const clock=[...f.timers][0];
  f.prefs.musicVolume=69;
  f.music.sync();
  assert.equal(f.targets.at(-1).value,.69);
  f.prefs.ambience=false;
  f.music.sync();
  assert.deepEqual([...f.timers],[clock],'Ambient switch leaves the music in sync');
  f.advance(1);
  assert.ok(![...f.live].some(node=>node.buffer));
  f.music.duck(3);
  f.music.duck(.4);
  assert.ok(f.targets.at(-2).value<.35);
  assert.deepEqual(f.targets.at(-1),{time:4,value:1});
  f.dataset.room='rain';
  f.music.sync();
  assert.equal(f.music.title(),'玻璃雨');
  assert.ok(f.targets.slice(-3).some(p=>p.value===1&&p.time===4),'Scene change retains ducking');
  f.document.hidden=true;
  f.events.visibilitychange();
  f.silent();
  f.document.hidden=false;
  f.events.visibilitychange();
  assert.equal(f.timers.size,1);
  f.prefs.musicVolume=0;
  f.music.sync();
  f.silent();
  f.prefs.musicVolume=90;
  f.prefs.music=false;
  f.prefs.ambience=true;
  f.music.sync();
  assert.ok([...f.live].some(n=>n.buffer));
  assert.ok(![...f.live].some(n=>n.wave));
  f.prefs.sfx=false;
  f.music.sync();
  f.silent();
  f.events.pageshow();
  f.silent();
  f.prefs.sfx=true;
  f.music.sync();
  const before=f.history.length;
  f.ctx.currentTime+=90;
  f.advance(.1);
  assert.ok(f.history.length-before<=2,'Skip missed events after a stall');
  f.events.pagehide();
  f.silent();
}
{
  const f=fixture();
  f.ctx.state='suspended';
  f.events.touchend();
  assert.equal(f.timers.size,0);
  f.ctx.state='running';
  f.events.statechange();
  assert.equal(f.timers.size,1);
  f.events.pagehide();
  f.silent();
}

function arrange(mode,roundIndex,threats=0,phase='discard'){
  const f=fixture();
  const state={mode,phase,roundIndex,players:Array.from({length:4},(_,i)=>({riichi:i<threats}))};
  const original=JSON.stringify(state);
  f.music.setTable(state);
  f.events.click();
  f.advance(14);
  assert.equal(JSON.stringify(state),original);
  const pulses=f.history.filter(n=>n.frequency.value===101).length;
  f.music.setTable(null);
  f.advance(5);
  assert.equal(f.history.filter(n=>n.frequency.value===101).length,pulses);
  return {pulses,notes:f.history.length};
}
const first=arrange('east',0),last=arrange('east',3);
assert.ok(last.notes>first.notes);
assert.deepEqual(arrange('team',3),first);
assert.deepEqual(arrange('team',4),last);
assert.ok(arrange('east',1,1).pulses>0);
assert.ok(arrange('east',1,2).pulses>arrange('east',1,1).pulses);
assert.equal(arrange('east',3,2,'result').pulses,0);
console.log('Verified six adaptive scores, clock, mix, voice ducking, riichi and audio cleanup.');
