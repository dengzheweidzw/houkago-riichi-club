// The scene must never settle a hand, queue another turn or depend on animationend.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {Game, ROSTER, position, conserved} = require('./positions.cjs');
const code = ['tiles','fx','win-show'].map(name =>
  fs.readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8')).join('\n');
const app = {preferences:{winShow:true,sfx:true},motionEnabled:true};
const noop=()=>{};
let modal, timer, duck=0, unsupported=false;
const observed=[];
function node(tag){
  const events={};
  return {
    tag, events, dataset:{}, style:{setProperty:noop}, setAttribute:noop,
    addEventListener(type,fn){events[type]=fn},
    showModal(){if(unsupported)throw new Error('No dialog support');this.open=true},
    close(){this.open=false},
    remove(){if(modal===this)modal=null}
  };
}
const document=Object.assign(node(),{
  createElement:node, body:{appendChild(el){if(el.tag==='dialog')modal=el}}
});
const env={
  Game,CHARS:ROSTER,app,document,window:node(),
  RoomMusic:{duck(){duck++}},
  MutationObserver:class{constructor(fn){observed.push(fn)} observe(){}},
  setTimeout(fn,ms){timer={fn,ms};return timer},
  clearTimeout(id){if(id===timer)timer=null},
  characterPortrait:c=>'<img data-portrait="'+c.id+'">'
};
const scene=vm.runInNewContext(code+'\nWinShow',env);
function checkClosed(){
  assert(!modal&&!timer&&!scene.active);
}
function display(s,speed=1){
  scene.play(s,speed);
  assert(scene.active&&modal.open&&timer);
  assert.equal(Number(modal.dataset.duration),timer.ms);
  return modal.innerHTML;
}
const cases=[
  ['19m19p19s1234567z1m','国士无双十三面'],
  ['11123456789999m','纯正九莲宝灯'],
  ['11122233344455m','四暗刻单骑'],
  ['11122233344455z','大四喜']
];
for(const [hand,title] of cases){
  const s=position('saki',{hand,indicator:'5p'});
  assert(Game.act(s,{type:'tsumo'}));
  conserved(s);
  const saved=JSON.stringify(s);
  const text=display(s);
  assert(text.includes(title+'<sup>×2</sup>'));
  assert(text.includes('tile-face')&&!text.includes(' 番'));
  if(title==='大四喜'){
    assert(text.includes('5倍役满')&&text.includes('字一色')&&text.includes('四暗刻单骑'));
    assert(text.includes('+240,000'));
  }
  const first=timer;
  scene.play(s);
  assert.equal(timer,first);
  modal.events.click({stopPropagation:noop});
  checkClosed();
  display(s,2);
  assert(timer.ms<first.ms);
  first.fn();
  assert(scene.active,'A callback from the last scene must not dismiss the new one');
  timer.fn();
  checkClosed();
  assert.equal(JSON.stringify(s),saved);
}
assert.equal(duck,2*cases.length);
app.preferences.sfx=false;
const ron=position('saki',{hand:'224466m 224466p 55s',indicator:'1m',opponents:[{river:'1z',riichi:true}]});
ron.dealer=1;
ron.honba=1;
const me=ron.players[0], tile=me.hand.pop();
me.drawn=null;
ron.players[3].river.push({tile,called:false,riichi:false,tsumogiri:false});
Object.assign(ron,{turn:3,phase:'react',pending:{seat:3,tile}});
assert(Game.act(ron,{type:'ron',tile}));
const text=display(ron);
assert(text.includes('天江衣放铳')&&text.includes('+9,300'));
assert.equal(modal.dataset.kind,'ron');
assert.equal(duck,2*cases.length);
modal.events.keydown({key:'Escape',preventDefault:noop,stopPropagation:noop});
checkClosed();

for(const [tier,[base,limit]] of [[960,''],[2000,'满贯'],[3000,'跳满'],[4000,'倍满'],[6000,'三倍满'],[8000,'累计役满']].entries()){
  const scoring={base,limit,han:13,fu:30};
  const html=display({...ron,result:{...ron.result,scoring}});
  assert(html.includes(limit)&&html.includes(' 番')&&!html.includes('×2'));
  assert.equal(Number(modal.dataset.tier),tier);
  scene.cancel();
  checkClosed();
}

const multi=position('saki',{opponents:[{river:'2p',riichi:true},{river:'9m'},{river:'5p'}]});
multi.players[0].river.push({tile:multi.players[0].hand.pop(),called:false,riichi:false,tsumogiri:true});
multi.players[0].drawn=null;
multi.honba=1;
multi.deadUsed.push(...multi.wall.splice(0));
multi.phase='draw';
assert(Game.step(multi));
assert.equal(multi.result.type,'nagashi');
const html=display(multi);
assert(html.includes('宫永咲')&&html.includes('片冈优希'));
assert(html.includes('+9,200')&&html.includes('+4,200')&&!html.includes('tile-face'));
assert.equal(Number(modal.dataset.players),2);
document.hidden=true;
document.events.visibilitychange();
scene.play(ron);
checkClosed();
document.hidden=false;
display(ron);
app.motionEnabled=false;
observed.forEach(fn=>fn());
scene.play(ron);
checkClosed();
app.motionEnabled=true;
app.preferences.winShow=false;
scene.play(ron);
checkClosed();
app.preferences.winShow=true;
scene.play({result:{type:'abort'}});
scene.play({result:{type:'draw'}});
checkClosed();
unsupported=true;
scene.play(ron);
checkClosed();
console.log('Passed win scenes, score tiers, special and stacked yakuman, shared nagashi, speed, skip and fallback.');
