const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {Game,Rules,ROSTER,position}=require('./positions.cjs');
const app={preferences:{banter:true}};
const source=['banter','targets','situation'].map(file=>
  fs.readFileSync(path.join(__dirname,'..','src',file+'.js'),'utf8')).join('\n');
const tableSituation=vm.runInNewContext(source+';tableSituation',{
  app,Game,Rules,ROSTER,characterPortrait:c=>'<img alt="" data-id="'+c.id+'">'
});
const situation=tableSituation({char:id=>ROSTER.find(c=>c.id===id),esc:String,icon:()=>'',name:String,
  points:n=>n.toLocaleString('en-US'),small:String,signed:n=>'+'+n});
const snapshot=s=>({players:s.players.map(p=>({discards:p.river.length,riichi:p.riichi,
  ward:p.ward,skillStatus:p.skillStatus}))});
const game=Game.start({seed:'dialogue',characters:['saki','nodoka','yuuki','koromo'],mode:'east'});
const initial=JSON.stringify(game);
situation.begin(game);
assert.match(situation.chat(game),/宫永咲.*原村和/);
assert.equal(situation.badge(game),'');
assert.equal(situation.link(game),'');
situation.update(null,game);
assert.match(situation.history(game),/本局对话 · 2/);
assert.equal(JSON.stringify(game),initial);
let old=snapshot(game);
game.players[0].river.push({tile:1,riichi:true});
game.pending={seat:0,declare:true,tile:1};
situation.update(old,game);
assert.equal(situation.chat(game),''); // Declaration could still be won against.
old=snapshot(game);
game.players[0].riichi=true;
game.pending=null;
situation.update(old,game);
assert.match(situation.chat(game),/原村和/);
situation.update(snapshot(game),game);
assert.match(situation.history(game),/本局对话 · 3/);
game.players[3].ward=true;
old=snapshot(game);
game.players[3].ward=false;
game.players[1].skillStatus='blocked';
situation.update(old,game);
assert.match(situation.chat(game),/原村和/);
assert.match(situation.history(game),/本局对话 · 4/);
app.preferences.banter=false;
assert.equal(situation.chat(game)+situation.history(game),'');
app.preferences.banter=true;
situation.begin(game,true);
assert.equal(situation.chat(game)+situation.history(game),''); // Do not repeat on resume.
game.result={type:'ron',from:3,winner:1};
assert.match(situation.result(game),/天江衣/);
game.phase='over';
game.players[1].score+=8000;
game.handStartScores=[29000,21000,25000,25000];
const comeback=situation.result(game);
assert.match(comeback,/原村和/);
game.handStartScores=[21000,29000,25000,25000];
assert.notEqual(situation.result(game),comeback);
app.preferences.banter=false;
assert.equal(situation.result(game),'');

const s=position('saki',{hand:'234456m 67844s 46p 1z',river:'8m 6z 1s',indicator:'3s'});
s.mode='east';s.roundIndex=3;s.dealer=3;s.initialDealer=0;
s.players.forEach((p,i)=>p.score=[25000,31200,22000,21800][i]);
const hand=s.players[0].hand.slice(0,-1);
const shape={hand,tiles:Rules.waits(hand),discard:s.players[0].drawn};
const unmodified=JSON.stringify(s);
assert.match(situation.badge(s),/6,200/);
assert.match(situation.link(s),/试算顺位/);
const dama=situation.panel(s,1,shape,true,false);
assert.match(dama,/直击 原村和.*3,200.*直击 片冈优希.*6,400.*1,300 \/ 2,600/);
assert.match(dama,/第二位.*\+5200/);
const declared=situation.panel(s,1,shape,true,true);
assert.match(declared,/第一位.*\+8000/);
assert.equal((declared.match(/race-place-chip achieved/g)||[]).length,8);
assert.equal(JSON.stringify(s),unmodified);
s.players[0].score=36000;
assert.match(situation.panel(s,1,shape,true,false),/守住首位.*放铳对象/);
console.log('Verified dialogue lifecycle, result speakers and independent endgame previews.');
