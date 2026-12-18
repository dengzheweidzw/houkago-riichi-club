const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {ROSTER}=require('./positions.cjs');
const source=['skill-lines','skill-sound'].map(n=>fs.readFileSync(
  require('node:path').join(__dirname,'..','src',n+'.js'),'utf8')).join('\n');
const {SkillSound,lines}=vm.runInNewContext(source+';({SkillSound,lines:SKILL_LINES})');

class Param {
  constructor(){ this.value=1;this.events=[]; }
  cancelScheduledValues(time){ this.events=this.events.filter(e=>e[1]<time); }
  setValueAtTime(value,time){ this.events.push([value,time]); }
  linearRampToValueAtTime(value,time){ this.events.push([value,time]); }
  exponentialRampToValueAtTime(value,time){ this.events.push([value,time]); }
}
class Node {
  constructor(){
    for(const name of ['gain','delayTime','pan','Q','frequency'])this[name]=new Param();
  }
  connect(target){ this.target=target;return target; }
  disconnect(){ this.target=null; }
  start(at){ this.begin=at; }
  stop(at){ this.end=at; }
}
class Context {
  constructor(){
    this.destination=new Node();this.sources=[];this.gains=[];this.buffers=0;
    this.sampleRate=44100;this.currentTime=1;
  }
  createGain(){ const node=new Node();this.gains.push(node);return node; }
  createDelay(){ return new Node(); }
  createStereoPanner(){ return new Node(); }
  createBiquadFilter(){ return new Node(); }
  createOscillator(){ const node=new Node();this.sources.push(node);return node; }
  createBufferSource(){ return this.createOscillator(); }
  createBuffer(){ this.buffers++;return {getChannelData:()=>new Float32Array(this.sampleRate)}; }
}
const signatures=new Set();
for(const character of ROSTER){
  const ctx=new Context();
  const {id}=character;
  assert.ok(lines[id]?.line && lines[id]?.theme,id);
  SkillSound.play(ctx,character);
  const {sources,gains}=ctx;
  assert.ok(sources.length>=7 && sources.length<24,id);
  assert.equal(gains[0].target,ctx.destination);
  for(const node of sources){
    assert.ok(node.begin>=1 && node.end>node.begin && node.end<2.76,id);
    assert.ok(node.buffer||node.frequency.events.every(([hz])=>hz>=60&&hz<5000),id);
  }
  for(const node of gains)for(const [level,time] of node.gain.events){
    assert.ok(level>=0&&level<=1&&time>=1&&time<=2.76,id);
  }
  signatures.add(JSON.stringify(sources.map(n=>[n.type,n.begin,n.frequency.events])));
  const normalEnd=Math.max(...sources.map(n=>n.end));
  const fast=new Context();
  fast.createStereoPanner=null;
  SkillSound.play(fast,character,{speed:2,voiced:true});
  assert.ok(gains[0].gain.events.at(-1)[0]===0,'previous cue fades out');
  assert.ok(fast.gains[0].gain.value<gains[0].gain.value,'duck under speech');
  const duck=fast.gains[0].gain.events;
  assert.ok(duck[1][0]<duck[0][0] && duck[1][1]<=fast.currentTime+.075,'duck by the start of the first syllable');
  assert.ok(Math.max(...fast.sources.map(n=>n.end))<normalEnd);
  SkillSound.stop();
  assert.equal(fast.gains[0].gain.events.at(-1)[0],0);
  assert.ok(fast.gains[0].gain.events.every(([,t])=>t<=fast.currentTime+.03),'early skip cancels pending automation');
  assert.ok(fast.sources.every(n=>n.end===1.03));
}
assert.equal(signatures.size,ROSTER.length);
const ctx=new Context();
for(const id of ['saki','nodoka']){
  const start=ctx.gains.length;
  SkillSound.play(ctx,{id},{blocked:true});
  assert.equal(ctx.gains[start+1].gain.events.at(-1)[0],0);
  assert.ok(ctx.sources.some(node=>node.frequency.events.some(([hz])=>hz===118)));
  SkillSound.stop();
}
assert.equal(ctx.buffers,1,'reuse the noise sample');
SkillSound.stop();
SkillSound.play(null,{id:'saki'});
ctx.state='closed';
const count=ctx.sources.length;
SkillSound.play(ctx,{id:'saki'});
assert.equal(ctx.sources.length,count);
console.log('Passed unique skill scores, blocked endings, speech ducking, fast playback and cancellation.');
