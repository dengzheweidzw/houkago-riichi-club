const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {Game, Rules, ROSTER, position} = require('./positions.cjs');

const source=fs.readFileSync(path.join(__dirname, '..', 'src', 'rooms.js'), 'utf8')+'\n'+fs.readFileSync(path.join(__dirname, '..', 'src', 'records.js'), 'utf8');
const slots = new Map();
const key = name => 'saki.after.school.'+name;
const records = () => JSON.parse(slots.get(key('records.v2')));
const game = () => JSON.parse(slots.get(key('match.v1')));
let blocked, exported, replay, reloads=0;
const localStorage = {
  getItem:k=>slots.get(k) ?? null,
  removeItem:k=>slots.delete(k),
  setItem(k,v){
    if(k===blocked){blocked=null;throw Error('quota');}
    slots.set(k,v);
  }
};
const nodes={};
const node = id => nodes[id] ??= {
  isConnected:true, querySelector:node, click(){}, remove(){}, focus(){},
  set textContent(text){this.innerHTML=text;}
};
const document = {getElementById:node, createElement:node, body:{appendChild(){}}};
const app = {
  showSheet(){},
  validSave:s=>s.version===1 && s.players.length===4,
  preferences:{lineup:['saki','nodoka','yuuki','koromo'], mode:'east', skills:true, room:'snow', roomMode:'clock'},
  startSeeded(options){replay=options;}
};
const instantiate=()=>vm.runInNewContext(source+';Records', {
  Game, Rules, ROSTER, localStorage, document, app, tileSVG:()=>'<svg></svg>',
  Blob, URL:{createObjectURL(blob){exported=blob;return 'blob:test';}}, setTimeout(){},
  location:{reload(){reloads++;}}
});
const Records=instantiate();
const page=()=>node('rec-scroll').innerHTML;
const confirmation=()=>node('rec-confirm').innerHTML;
function click(data) {
  const button={dataset:data,hasAttribute:name=>Object.hasOwn(data,name.slice(5))};
  node('rec-root').onclick({target:{closest:()=>button}});
}
async function select(payload){
  const text=JSON.stringify(payload), input=node('rec-file');
  input.files=[{size:text.length,text:async()=>text}];
  await input.onchange();
}
function tsumo() {
  const s=position('saki',{hand:'19m19p19s1234567z1m',opponents:[{river:'3p',riichi:true}]});
  s.honba=2; s.dealer=1; s.players[0].drawCount=2;
  assert.ok(Game.act(s,{type:'tsumo'}));
  return s;
}
async function run(){
  const win=tsumo(), name='国士无双十三面';
  Records.capture(win);
  Records.capture(win);
  assert.deepEqual([...Records.unlocked(win)],[name]);
  const resumed=instantiate();
  resumed.capture(JSON.parse(JSON.stringify(win)));
  assert.deepEqual([...resumed.unlocked(win)],[name]);
  const first=records();
  assert.equal(first.hands,1);
  assert.equal(first.matches,1);
  assert.equal(first.ranks[0],1);
  assert.equal(first.topYakuman,2);
  assert.equal(first.collection[name].first.hand.length,13);
  assert.equal(first.collection[name].first.tile,0);
  assert.equal(first.best,64000);
  assert.equal(first.recent[0].net,65600);
  const second=tsumo();
  delete second.result.breakdown; // compatible with prior scoring format
  Records.capture(second);
  assert.equal(Records.unlocked(second).length,0);
  assert.equal(records().points,128000);
  assert.equal(records().collection[name].count,2);
  assert.deepEqual(records().collection[name].first,first.collection[name].first);
  Records.open('stats');
  assert.match(page(),/100\.0%/);
  Records.open('yaku');
  assert.match(page(),/国士无双十三面 · 达成 2 次/);
  assert.equal((page().match(/<svg>/g)||[]).length,14);
  assert.equal((page().match(/data-yaku=/g)||[]).length,47);

  const round=Game.start({mode:'east',seed:'rec1',skillMode:'standard',difficulty:'casual'});
  for(let i=0;i<500 && !round.result;i++)Game.step(round,true);
  assert.equal(round.phase,'result');
  round.log.push('<img onerror=1>');
  Records.open('review',null,round);
  const row=records().recent[0], frame=row.frames[0];
  assert.ok(frame && !frame.wall && !frame.players && !frame.ura);
  assert.match(page(),/data-recut=/);
  assert.ok(!page().includes('<img onerror=1>'));
  const index=frame.hand.findIndex((tile,i)=>i!==frame.index && !frame.forbid.includes(tile));
  click({recut:String(index)});
  assert.match(node('rec-decision').innerHTML,/试打/);
  click({restart:''});
  assert.equal(replay.seed,'rec1');
  assert.deepEqual([...Game.start(replay).wall],[...Game.start(Game.optionsFor(round)).wall]);
  assert.equal(records().matches,2);
  assert.equal(records().hands,3);

  app.savedGame=round;
  slots.set(key('table.v2'),JSON.stringify({autoSort:false,noCalls:true,autoWin:false}));
  Records.open('backup');
  node('[data-export]').onclick();
  const backup=JSON.parse(await exported.text());
  assert.ok(backup.game && backup.preferences && backup.table && backup.records);
  slots.clear();
  await select(backup);
  assert.match(confirmation(),/确认覆盖/);
  assert.equal(slots.size,0);
  node('[data-cancel]').onclick();
  assert.equal(slots.size,0);
  await select(backup);
  node('[data-apply]').onclick();
  assert.equal(reloads,1);
  assert.equal(game().matchId,round.matchId);
  assert.deepEqual(records(),backup.records);
  assert.deepEqual(JSON.parse(slots.get(key('table.v2'))),backup.table);
  assert.deepEqual(JSON.parse(slots.get(key('preferences.v1'))),backup.preferences);

  const snapshot=new Map(slots);
  for(const mutate of [
    b=>b.game.players[1].score++,
    b=>b.game.wall.push(0),
    b=>b.game.roundHistory[0].honba='<script>',
    b=>b.records.recent[0].frames[0].hand[0]=34,
    b=>b.records.recent[0].options.characters[0]='unknown',
    b=>b.records.collection[name].first.role='unknown',
    b=>b.preferences.lineup[1]=b.preferences.lineup[0],
    b=>b.preferences.voiceLanguage='auto',
    b=>b.preferences.winShow='yes',
    b=>b.preferences.banter='no',
    b=>b.preferences.music=1,
    b=>b.preferences.ambience={},
    b=>b.preferences.musicVolume=101,
    b=>b.preferences.musicVolume=-1,
    b=>b.preferences.musicVolume='44',
    b=>b.preferences.room='invalid',
    b=>b.preferences.roomMode='invalid',
    b=>b.constructor={},
  ]){
    const bad=structuredClone(backup);
    mutate(bad);
    await select(bad);
    assert.match(confirmation(),/无法恢复/);
    assert.deepEqual(slots,snapshot);
  }
  const next=structuredClone(backup);
  next.preferences.skills=false;
  next.preferences.voiceLanguage='ja';
  next.table=null;
  next.game=Game.start({mode:'team'});
  await select(next);
  assert.match(confirmation(),/团体战/);
  blocked=key('preferences.v1');
  node('[data-apply]').onclick();
  assert.match(confirmation(),/恢复失败/);
  assert.equal(reloads,1);
  assert.deepEqual(slots,snapshot);

  const legacy=Game.start();
  for(const field of ['matchId','rng','seed','skillMode','reviewFrames','handStartScores','roundHistory'])delete legacy[field];
  await select(legacy);
  assert.match(confirmation(),/确认覆盖本机的当前牌局进度/);
  node('[data-apply]').onclick();
  assert.equal(reloads,2);
  assert.deepEqual(game(),JSON.parse(JSON.stringify(legacy)));
  assert.deepEqual(records(),backup.records);

  // A post-riichi losing draw was forced. Other discards must remain unavailable.
  const locked=JSON.parse(JSON.stringify(round));
  locked.matchId='forced-riichi';
  locked.reviewFrames=[{...frame,kind:'dealIn',locked:true}];
  Records.open('review',null,locked);
  assert.match(page(),/当时已立直，只能摸切/);
  assert.equal((page().match(/data-recut=[^>]+disabled/g)||[]).length,frame.hand.length-1);

  for(let i=0;i<31;i++)Records.capture({...second,matchId:'challenge-'+i});
  assert.equal(records().recent.length,30);
  assert.equal(records().collection[name].count,33);
  assert.deepEqual(records().collection[name].first,first.collection[name].first);
  console.log('Local records, collection, review and backup checks passed.');
}
run().catch(error=>{console.error(error);process.exitCode=1;});
