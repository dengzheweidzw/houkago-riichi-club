// Personal records contain only the local player's choices and public table information.
const Records = (() => {
  const keys = {
    records: 'saki.after.school.records.v2',
    game: 'saki.after.school.match.v1',
    preferences: 'saki.after.school.preferences.v1',
    table: 'saki.after.school.table.v2',
    nationals: 'saki.after.school.nationals.v1',
    get club(){return Club.key}
  };
  const tabs = {career:'雀士生涯',stats:'个人战绩', yaku:'役种图鉴', review:'牌谱复盘', backup:'存档管理'};
  const modes = {single:'一局战', east:'东风战', team:'团体战'};
  const seatNames = ['自己','下家','对家','上家'];
  const recentLimit = 30;
  const groups = [
    ['常见役', ['立直','门前清自摸和','断幺九','平和','一发','一杯口','役牌·白','役牌·发','役牌·中','自风牌','场风牌']],
    ['特殊时机', ['两立直','岭上开花','抢杠','海底摸月','河底捞鱼','流局满贯']],
    ['组合役', ['七对子','对对和','三暗刻','三杠子','三色同顺','三色同刻','一气通贯','混全带幺九','纯全带幺九','混老头','小三元','二杯口','混一色','清一色']],
    ['役满', ['国士无双','四暗刻','大三元','小四喜','字一色','绿一色','清老头','九莲宝灯','四杠子','天和','地和','累计役满']],
    ['双倍役满', ['国士无双十三面','四暗刻单骑','纯正九莲宝灯','大四喜']]
  ];
  const allYaku = groups.flatMap(([,names])=>names);
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const points = value => value.toLocaleString('en-US');
  const signed = value => (value>0?'+':'')+points(value);
  const rate = (value,total) => total ? (100*value/total).toFixed(1)+'%' : '—';
  const role = id => ROSTER.find(c=>c.id===id);
  const roleName = id => role(id)?.name || '雀士';
  const tileName = n => n<27 ? (n%9+1)+['万','筒','索'][Math.floor(n/9)] : '东南西北白发中'[n-27];
  const tile = n => '<span class="rec-tile" role="img" aria-label="'+tileName(n)+'" title="'+tileName(n)+'">'+tileSVG(n)+'</span>';
  const dateLabel = time => new Date(time).toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'});
  const $ = id => document.getElementById(id);
  function blank() {
    return {
      hands:0, wins:0, dealtIn:0, riichi:0, called:0, activated:0, applied:0, points:0, best:0,
      matches:0, ranks:[0,0,0,0], streak:0, longest:0, teamFirst:0, topYakuman:0,
      roles:{}, collection:{}, recent:[]
    };
  }

  let temporary, storageError = false, lastId, lastUnlocks=[], progress, cupMedals=[];
  function read(key) {
    try { return JSON.parse(localStorage.getItem(keys[key])); }
    catch { return null; }
  }
  function load() {
    if(temporary)return temporary;
    const data=read('records');
    const saved=validRecords(data)?data:blank();
    Career.ensure(saved);
    return saved;
  }
  function persist(data) {
    try {
      localStorage.setItem(keys.records, JSON.stringify(data));
      temporary=null;
      storageError=false;
    } catch {
      temporary=data;
      storageError=true;
    }
  }
  function trophy(s, at) {
    const player=s.players[0], result=s.result;
    const hand=player.hand.slice();
    if(result.type==='tsumo')hand.splice(hand.lastIndexOf(result.tile),1);
    const gross=Game.paymentBreakdown(s,result)?.payments.filter(row=>row.to===0).reduce((sum,row)=>sum+row.hand,0);
    return {
      at, role:player.character, points:gross ?? result.delta[0], type:result.type,
      hand:result.type==='nagashi'?player.river.map(discard=>discard.tile):hand,
      melds:player.calls.map(call=>call.tiles.slice()), tile:result.tile,
      yaku:result.scoring.yaku.map(([name])=>name), limit:result.scoring.limit
    };
  }
  function addWin(data,s,win) {
    data.wins++;
    data.points+=win.points;
    data.best=Math.max(data.best,win.points);
    if(/^(?:\d+倍)?役满$/.test(win.limit))data.topYakuman=Math.max(data.topYakuman,s.result.scoring.base/8000);
    const unlocked=[];
    const names=win.limit==='累计役满' ? win.yaku.concat(win.limit) : win.yaku;
    for(const name of new Set(names)){
      if(!allYaku.includes(name))continue;
      if(!data.collection[name]){
        data.collection[name]={count:0,first:win};
        unlocked.push(name);
      }
      data.collection[name].count++;
    }
    return unlocked;
  }
  function resultId(s) {
    // A match ID is independent of the seed, so replaying a deal counts as a new attempt.
    const match=s.matchId || 'old-'+[s.mode,s.dora,s.players[0].hand,s.players.map(p=>p.score),s.players.map(p=>p.river.map(d=>d.tile))].join('.');
    return [match,s.roundIndex,s.honba].join('/');
  }
  function unlocked(s) {
    return s?.result && resultId(s)===lastId ? lastUnlocks.filter(name=>allYaku.includes(name)) : [];
  }
  const medals=data=>Mastery.achievements(data,CupSave.awards,CupSave.archive(false));
  function earned(data) {
    return medals(data).filter(m=>m.earned).map(m=>m.title);
  }
  function finishCup(s) {
    const data=load(),before=new Set(earned(data));
    if(!CupSave.finish(s))return false;
    cupMedals=earned(data).filter(title=>!before.has(title));
    return true;
  }
  function growth(s){
    return s?.result&&lastId===resultId(s)?{...progress,cupMedals,storageError}:null;
  }
  function capture(s) {
    if(!s?.result || !['result','over'].includes(s.phase))return;
    const me=s.players[0], r=s.result, id=resultId(s);
    if(id===lastId)return;
    lastId=id;
    const data=load();
    progress=null;cupMedals=[];lastUnlocks=[];
    const previous=data.recent.find(row=>row.id===id);
    const career=data.career;
    if(previous||career[Career.slot(s)]===id){lastUnlocks=previous?.unlocked||[];return;}
    const before=new Set(earned(data)),level=Mastery.level(data.roles[me.character]);

    const at=Date.now(), won=(r.winners || [r.winner]).includes(0);
    const stats=data.roles[me.character] ||= {hands:0,wins:0,activated:0,applied:0};
    data.hands++;
    stats.hands++;
    if(won)stats.wins++;
    if(r.type==='ron' && r.from===0)data.dealtIn++;
    if(me.riichi)data.riichi++;
    if(me.calls.some(call=>call.type!=='ankan'))data.called++;
    if(me.skillUsed){
      data.activated++;
      stats.activated++;
      if(me.skillStatus==='applied'){data.applied++;stats.applied++;}
    }
    const win=won?trophy(s,at):null;
    lastUnlocks=won?addWin(data,s,win):[];
    if(r.final){
      const place=Game.rankOrder(s).indexOf(0);
      data.matches++;
      data.ranks[place]++;
      data.streak=place===0 ? data.streak+1 : 0;
      data.longest=Math.max(data.longest,data.streak);
      if(s.mode==='team' && place===0)data.teamFirst++;
    }
    const characters=s.players.map(player=>player.character);
    const net=s.handStartScores ? me.score-s.handStartScores[0] : r.delta[0]-(me.riichi?1000:0);
    const row={
      id, at, net, characters, title:r.title, detail:r.detail, unlocked:lastUnlocks,
      stage:(s.nationalStage===undefined?'':'全国大赛 · '+Nationals.names[s.nationalStage]+' · ')+
        Game.stageName(s)+' · '+s.honba+' 本场', mode:s.mode,
      frames:s.reviewFrames || [], log:s.log.slice(), options:s.seed ? Game.optionsFor(s) : null,
      scores:s.players.map(player=>player.score), yaku:r.scoring?.yaku.map(([name])=>name) || []
    };
    const records=Career.capture(career,s,row,win);
    const after=Mastery.level(stats);
    progress={xp:after.xp-level.xp,level:after.level,up:after.level>level.level,title:after.title,
      medals:earned(data).filter(title=>!before.has(title)),records};
    data.recent.unshift(JSON.parse(JSON.stringify(row)));
    data.recent.length=Math.min(data.recent.length,recentLimit);
    persist(data);
  }

  const note = text => '<p class="rec-note">'+text+'</p>';
  const metric = (label,value) => '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  function statsPage(data) {
    const mean=data.ranks.reduce((sum,n,i)=>sum+n*(i+1),0);
    const roles=Object.entries(data.roles).sort((a,b)=>b[1].hands-a[1].hands || b[1].wins-a[1].wins);
    const awards=CupSave.awards;
    const titles=awards.reduce((sum,a)=>sum+a.wins,0);
    const champions=awards.length?'<h3>全国大赛 · '+points(titles)+' 次夺冠</h3>'+
      '<table><thead><tr><th>学校</th><th>冠军</th><th>最近夺冠积分</th></tr></thead><tbody>'+
      awards.map(a=>'<tr><th scope="row">'+escape(a.school)+'</th><td>'+points(a.wins)+'</td><td>'+
        points(a.score)+'</td></tr>').join('')+'</tbody></table>':'';
    const headline='<dl class="rec-metrics rec-head">'+metric('完赛场次',points(data.matches))+
      metric('平均顺位',data.matches?(mean/data.matches).toFixed(2):'—')+
      metric('一位率',rate(data.ranks[0],data.matches))+metric('最长连冠',points(data.longest))+'</dl>';
    const ranks=data.ranks.map((count,i)=>'<div><span>'+['一位','二位','三位','四位'][i]+'</span><b>'+count+'</b></div>').join('');
    const distribution='<div class="rec-rank-line">'+data.ranks.map(n=>'<i style="width:'+100*n/(data.matches||1)+'%"></i>').join('')+'</div>';
    const basics='<h3>累计 '+points(data.hands)+' 小局</h3><dl class="rec-metrics">'+
      metric('和牌率',rate(data.wins,data.hands))+metric('放铳率',rate(data.dealtIn,data.hands))+
      metric('立直率',rate(data.riichi,data.hands))+metric('副露率',rate(data.called,data.hands))+
      metric('平均和牌点',data.wins?points(Math.round(data.points/data.wins)):'—')+
      metric('最高和牌点',data.wins?points(data.best):'—')+metric('主动发动',points(data.activated))+
      metric('技能生效',points(data.applied))+'</dl>';
    const rows=roles.map(([id,r])=>'<tr><th scope="row">'+roleName(id)+'</th><td>'+r.hands+'</td><td>'+rate(r.wins,r.hands)+
      '</td><td>'+r.applied+' / '+r.activated+'</td></tr>').join('');
    const history=rows ? '<h3>我的雀士</h3><table><thead><tr><th>雀士</th><th>小局</th><th>和牌率</th><th>生效 / 发动</th></tr></thead><tbody>'+rows+'</tbody></table>' : '';
    return headline+distribution+'<div class="rec-ranks">'+ranks+'</div>'+basics+
      note('每小局结算后计入战绩，完赛时记录顺位。全国大赛按实际参加的场次统计，另一桌的模拟赛果不计入战绩。和牌点不含本场和供托。')+
      champions+
      '<button class="rec-medal-link" data-career-link="medals">查看全部生涯成就　›</button>'+history;
  }

  function firstWin(name,entry) {
    const win=entry.first;
    const title=win.type==='nagashi'?'流局满贯':win.type==='tsumo'?'自摸':'荣和';
    const melds=win.melds.map(group=>'<span class="rec-meld">'+group.map(tile).join('')+'</span>').join('');
    const hand=win.hand.map(tile).join('')+melds+(win.tile==null?'':'<span class="rec-winning">'+tile(win.tile)+'</span>');
    return '<section class="rec-box"><h3>'+name+' · 达成 '+entry.count+' 次</h3>'+
      note('首次达成　'+dateLabel(win.at)+' · '+roleName(win.role)+' · '+title+' '+points(win.points)+' 点')+
      '<div class="rec-tiles">'+hand+'</div>'+note(escape(win.yaku.join(' · ')))+'</section>';
  }
  function yakuPage(data, selected) {
    const found=Object.keys(data.collection);
    const current=selected || found.at(-1);
    const total=allYaku.length;
    const badge=data.topYakuman?'最高 '+data.topYakuman+' 倍役满':'役满未达成';
    return '<div class="rec-flex"><strong>已收集 '+found.length+' / '+total+'</strong><span>'+badge+'</span></div>'+
      '<div class="rec-progress"><i style="width:'+100*found.length/total+'%"></i></div>'+
      '<div id="rec-proof" aria-live="polite">'+(current ? firstWin(current,data.collection[current]) : note('和牌后点亮对应役种，点选已达成的役种可查看首次和牌的牌型。'))+'</div>'+
      groups.map(([label,names])=>'<h3>'+label+'</h3><div class="rec-grid">'+names.map(name=>{
        const entry=data.collection[name];
        return '<button type="button" data-yaku="'+name+'" '+(entry?'aria-pressed="'+(name===current)+'"':'disabled')+'>'+
          name+'<small>'+(entry?'× '+entry.count:'未达成')+'</small></button>';
      }).join('')+'</div>').join('');
  }

  // Reconstruct the visible tile counts before the decision. Called discards
  // belong to the meld already and must only be deducted once.
  function analysis(frame, index) {
    const hand=frame.hand.slice();
    const [discard]=hand.splice(index,1);
    const seen=Array(34).fill(0);
    for(const t of frame.hand.concat(frame.dora))seen[t]++;
    for(const river of frame.rivers)for(const d of river)if(!d.called)seen[d.tile]++;
    for(const calls of frame.melds)for(const call of calls)for(const t of call.tiles)seen[t]++;
    const calls=frame.melds[0];
    const distance=Rules.shanten(hand,calls), useful=[];
    let outs=0;
    for(let t=0;t<34;t++){
      if(seen[t]>=4 || Rules.shanten(hand.concat(t),calls)>=distance)continue;
      const count=4-seen[t];
      useful.push(tileName(t)+'×'+count);
      outs+=count;
    }
    const safe=seatNames.filter((_,seat)=>seat && frame.rivers[seat].some(d=>d.tile===discard));
    const waits=distance===0 ? Rules.waits(hand,calls) : [];
    const furiten=waits.includes(discard) || frame.rivers[0].some(d=>waits.includes(d.tile));
    const status=distance===0?'听牌'+(furiten?' · 舍牌振听':''):distance+' 向听';
    return '<div class="rec-line"><b>打'+tileName(discard)+'</b><span>'+status+'</span><span>'+outs+' 枚未见进张</span>'+
      '<span>'+(safe.length?safe.join('、')+'现物':'未见同牌舍出')+'</span></div>'+note(useful.join('　') || '当前没有未见进张。');
  }
  function decision(frame,index) {
    const locked=frame.locked || frame.riichi[0];
    const hand=frame.hand.map((t,j)=>{
      const disabled=locked ? j!==frame.index : frame.forbid.includes(t);
      return '<button type="button" data-recut="'+j+'" aria-pressed="'+(index===j)+'" aria-label="打'+tileName(t)+'" '+
        (disabled?'disabled':'')+' class="'+(j===frame.index?'was-cut':'')+'">'+tile(t)+'</button>';
    }).join('');
    return '<div class="rec-choices">'+hand+'</div>'+
      note(locked?'当时已立直，只能摸切。':'下划线标出原舍牌，点选手牌比较另一种打法。')+
      '<div class="rec-box"><h4>原舍牌</h4>'+analysis(frame,frame.index)+
      (frame.index===index?'':'<h4>试打</h4>'+analysis(frame,index))+'</div>'+
      note('未见进张按当时手牌与明牌计算，包含可能在对手手中的牌。')+
      '<div class="rec-dora">宝牌指示 '+frame.dora.map(tile).join('')+'</div>'+
      '<div class="rec-rivers">'+frame.rivers.map((river,seat)=>{
        const melds=frame.melds[seat].map(call=>'<div class="rec-meld">'+call.tiles.map(tile).join('')+'</div>').join('');
        return '<section><h4>'+seatNames[seat]+(frame.riichi[seat]?' · 立直':'')+'</h4><div class="rec-tiles">'+
          (river.map(d=>'<span class="'+(d.called?'is-called':'')+(d.riichi?' is-riichi':'')+'">'+tile(d.tile)+'</span>').join('') || '暂无舍牌')+
          '</div>'+melds+'</section>';
      }).join('')+'</div>';
  }
  function selectedRound(row,frameIndex=0) {
    const options=row.options;
    const frames=row.frames;
    const scoreRows=row.characters.map((id,j)=>'<span>'+roleName(id)+' <b>'+points(row.scores[j])+'</b></span>').join('');
    const history='<details class="rec-log"><summary>本局记录</summary><ol>'+row.log.map(line=>'<li>'+escape(line)+'</li>').join('')+'</ol></details>';
    const play=options?'<div class="rec-flex"><span>牌山种子　'+escape(options.seed)+'</span><button type="button" data-restart>同种子重赛</button></div>'+
      note(row.stage.startsWith('全国大赛 · ')?'按原阵容、技能和难度重开普通团体战。重赛不改变全国大赛的赛程与冠军记录。':
        '沿用本场的阵容、技能与难度，从第一局重新发牌。出牌与鸣牌会影响后续摸牌。'):'';
    const choices=frames.map((frame,j)=>'<button type="button" aria-pressed="'+(j===frameIndex)+'" data-frame="'+j+'">第 '+frame.turn+' 巡 · '+
      (frame.kind==='dealIn'?'放铳':frame.kind==='riichi'?'立直':'舍牌')+'</button>').join('');
    const review=frames.length ? '<div class="rec-frames">'+choices+'</div><div id="rec-decision">'+decision(frames[frameIndex],frames[frameIndex].index)+'</div>' :
      note('本局没有可回看的关键舍牌。');
    return '<div class="rec-result"><strong>'+escape(row.title)+'</strong><b class="'+(row.net>=0?'rec-positive':'rec-negative')+'">'+signed(row.net)+'</b></div>'+
      note(escape([row.detail,...row.yaku].join(' · ')))+'<div class="rec-scores">'+scoreRows+'</div>'+
      (row.unlocked.length?'<p class="rec-unlocked">首次达成　'+escape(row.unlocked.join(' · '))+'</p>':'')+
      review+history+play;
  }
  function reviewPage(data) {
    if(!data.recent.length)return note('完成第一小局后，可在这里回看立直、放铳时的手牌和四家牌河。');
    const items=data.recent.map((row,index)=>'<option value="'+index+'">'+dateLabel(row.at)+'　'+modes[row.mode]+' · '+escape(row.stage)+'　'+escape(row.title)+' '+signed(row.net)+'</option>').join('');
    return '<label class="rec-picker">最近 '+data.recent.length+' 小局<select id="rec-list">'+items+'</select></label>'+
      '<div id="rec-round">'+selectedRound(data.recent[0])+'</div>';
  }

  const object = value => value!==null && typeof value==='object' && !Array.isArray(value);
  const int = n => Number.isSafeInteger(n);
  const natural = n => int(n) && n>=0;
  const seat = n => natural(n) && n<4;
  const validTile = n => natural(n) && n<34;
  const array = (list,check,max) => Array.isArray(list) && list.length<=max && list.every(check);
  const tiles = list => array(list,validTile,136);
  const four = (list,check) => array(list,check,4) && list.length===4;
  const lineup = list => four(list,role) && new Set(list).size===4;
  const optionalBool = value => value==null || typeof value==='boolean';
  const river = list => array(list,d=>object(d) && validTile(d.tile) && optionalBool(d.called) && optionalBool(d.riichi),90);
  const melds = list => array(list,m=>object(m) && ['ankan','minkan','kakan','chi','pon'].includes(m.type) &&
    tiles(m.tiles) && m.tiles.length===(['chi','pon'].includes(m.type)?3:4),4);
  function validFrame(f) {
    return object(f) && ['dealIn','discard','riichi'].includes(f.kind) && natural(f.turn) &&
      four(f.rivers,river) && four(f.melds,melds) && four(f.riichi,v=>typeof v==='boolean') && optionalBool(f.locked) &&
      array(f.dora,validTile,5) && f.dora.length>0 &&
      tiles(f.hand) && f.hand.length+3*f.melds[0].length===14 && tiles(f.forbid) &&
      natural(f.index) && validTile(f.tile) && f.hand[f.index]===f.tile;
  }
  function validOptions(o) {
    if(!object(o))return false;
    if(o.teams!=null || o.mode==='team'){
      const validTeam=team=>array(team,role,5) && new Set(team).size===5 && new Set(team.map(id=>role(id).school)).size===1;
      if(!four(o.teams,validTeam) || new Set(o.teams.map(ids=>role(ids[0]).school)).size!==4)return false;
    }
    return (o.lineup==null || lineup(o.lineup)) && (o.characters==null || lineup(o.characters)) &&
      [o.randomStart,o.sfx,o.skills,o.motion,o.portraits,o.haptics,o.voice,o.cutins,o.winShow,o.banter,o.music,o.ambience].every(optionalBool) &&
      (o.musicVolume==null || Number.isInteger(o.musicVolume) && o.musicVolume>=0 && o.musicVolume<=100) &&
      (o.room==null || Rooms.valid(o.room)) &&
      (o.roomMode==null || ['fixed','clock','random'].includes(o.roomMode)) &&
      (o.voiceLanguage==null || ['zh','ja'].includes(o.voiceLanguage)) &&
      (o.mode==null || typeof o.mode==='string' && Object.hasOwn(modes,o.mode)) &&
      (o.seed==null || typeof o.seed==='string' && o.seed.length<=64) &&
      (o.skillMode==null || ['standard','classic','super'].includes(o.skillMode)) &&
      (o.difficulty==null || ['casual','advanced','expert'].includes(o.difficulty));
  }
  function validResult(r) {
    if(!object(r) || !four(r.delta,int) || typeof r.title!=='string' || typeof r.detail!=='string')return false;
    if(['draw','abort'].includes(r.type))return r.winner==null && r.scoring==null && !r.winners;
    if(!['tsumo','ron','nagashi'].includes(r.type) || !seat(r.winner))return false;
    if(r.type==='ron' && !seat(r.from) || r.type!=='nagashi' && !validTile(r.tile))return false;
    if(r.winners && (!array(r.winners,seat,4) || !r.winners.includes(r.winner)))return false;
    const score=r.scoring;
    if(!object(score) || ![score.han,score.fu,score.base].every(natural) ||
       !array(score.yaku,row=>Array.isArray(row) && typeof row[0]==='string' && natural(row[1]),40))return false;
    const b=r.breakdown;
    return !b || (natural(b.deposit) && seat(b.recipient) &&
      array(b.payments,p=>object(p)&&seat(p.from)&&seat(p.to)&&natural(p.hand)&&natural(p.honba),16));
  }
  function validGame(s,nationalStage) {
    if(!object(s) || s.nationalStage!==nationalStage || !app.validSave(s) || !validOptions(s) || !seat(s.turn) || !seat(s.dealer) ||
       !natural(s.roundIndex) || s.roundIndex>(s.mode==='team'?4:3) || !natural(s.sticks) || !natural(s.honba) ||
       !array(s.log,line=>typeof line==='string',500) || !array(s.kans,seat,4) ||
       ![s.wall,s.rinshan,s.ind,s.ura,s.deadUsed,s.dora].every(tiles))return false;
    if(s.rinshan.length+s.kans.length!==4 || s.ind.length!==5 || s.ura.length!==5 ||
       s.deadUsed.length!==s.kans.length || s.dora.length!==s.kans.length+1 ||
       s.dora.some((t,i)=>t!==s.ind[i]) || !lineup(s.players.map(p=>p.character)))return false;
    if((s.handStartScores && !four(s.handStartScores,int)) || (s.manualOrder && !tiles(s.manualOrder)) ||
       (s.initialDealer!=null && !seat(s.initialDealer)) || (s.rng!=null && !natural(s.rng)))return false;
    const stock=[...s.wall,...s.rinshan,...s.ind,...s.ura,...s.deadUsed];
    for(const [index,p] of s.players.entries()){
      if(!role(p.character) || !int(p.score) || !tiles(p.hand) || !melds(p.calls) || !river(p.river) ||
         !tiles(p.forbid) || (p.drawn!=null&&!validTile(p.drawn)))return false;
      const held=p.hand.length+3*p.calls.length;
      const hasDraw=s.turn===index && (s.phase==='discard' || s.phase==='react' && s.pending?.kan);
      if(s.phase==='result' ? ![13,14].includes(held) : held!==(hasDraw?14:13))return false;
      stock.push(...p.hand,...p.calls.flatMap(m=>m.tiles),...p.river.filter(d=>!d.called).map(d=>d.tile));
    }
    const counts=Array(34).fill(0);
    for(const t of stock)counts[t]++;
    if(stock.length!==136||counts.some(n=>n!==4))return false;
    if(s.players.reduce((sum,p)=>sum+p.score,1000*s.sticks)!==(s.mode==='team'?400000:100000))return false;
    if(s.reviewFrames && !array(s.reviewFrames,validFrame,4))return false;
    if(s.roundHistory && !array(s.roundHistory,h=>object(h) && four(h.scores,int) && (!h.delta || four(h.delta,int)) &&
       natural(h.honba) && natural(h.roundIndex) && seat(h.dealer) && (!h.characters || lineup(h.characters)),2000))return false;
    if(s.phase==='react' && (s.pending?.seat!==s.turn || !validTile(s.pending.tile)))return false;
    return s.phase==='result' ? validResult(s.result) : s.result==null;
  }
  const textList=list=>array(list,value=>typeof value==='string',500);
  function validRecords(d) {
    if(!object(d) || !object(d.roles) || !object(d.collection) || !four(d.ranks,natural))return false;
    for(const [name,value] of Object.entries(blank()))if(typeof value==='number'&&!natural(d[name]))return false;
    if(!Object.entries(d.roles).every(([id,row])=>role(id) && object(row) &&
      [row.hands,row.wins,row.applied,row.activated].every(natural)))return false;
    for(const [name,entry] of Object.entries(d.collection)){
      const w=entry?.first;
      if(!allYaku.includes(name)||!natural(entry.count)||!object(w)||!role(w.role)||!natural(w.at)||
        !int(w.points)||!tiles(w.hand)||!array(w.melds,tiles,4)||!textList(w.yaku)||(w.tile!=null&&!validTile(w.tile)))return false;
    }
    if(d.career!==undefined&&(!Career.valid(d.career)||d.career.legacyHands>d.hands||
      d.career.tsumo+d.career.ron>d.wins||d.career.yakuman+d.career.counted>d.wins))return false;
    return array(d.recent,r=>object(r) && typeof r.id==='string' && natural(r.at) && int(r.net) &&
      lineup(r.characters) && four(r.scores,int) && Object.hasOwn(modes,r.mode) && textList(r.log) &&
      textList(r.yaku) && textList(r.unlocked) && array(r.frames,validFrame,4) &&
      typeof r.title==='string' && typeof r.detail==='string' && typeof r.stage==='string' &&
      (r.options==null || validOptions(r.options) && lineup(r.options.characters) &&
        r.options.mode===r.mode && r.options.nationalStage===undefined && !!r.options.seed), recentLimit);
  }
  function backup() {
    return {
      format:'que-yixia',version:1,at:Date.now(),game:app.savedGame || null,
      preferences:app.preferences, table:read('table'), records:load(), nationals:CupSave.data, club:Club.read()
    };
  }
  function parseBackup(raw) {
    const data=JSON.parse(raw,(key,value)=>{
      if(['__proto__','constructor','prototype'].includes(key))throw Error('Invalid key');
      return value;
    });
    // A legacy raw match has no personal records; import the match slot alone.
    if(data?.version===1 && data.players && validGame(data))return {game:data};
    if(!object(data) || data.format!=='que-yixia' || data.version!==1 || !validOptions(data.preferences) ||
       (data.table!=null&&(!object(data.table)||!Object.values(data.table).every(value=>typeof value==='boolean'))) ||
       (data.game!==null && !validGame(data.game)) || !validRecords(data.records))throw Error('Invalid backup');
    const restored={game:data.game, preferences:data.preferences, table:data.table, records:data.records};
    // An older backup has no tournament slot. Preserve the current tournament
    // and all school awards, even when the normal match slot is empty.
    if(Object.hasOwn(data,'nationals')){
      if(!CupSave.valid(data.nationals))throw Error('Invalid tournament');
      restored.nationals=data.nationals;
    }
    if(Object.hasOwn(data,'club')){
      if(!Club.valid(data.club))throw Error('Invalid club data');
      restored.club=data.club;
    }
    return restored;
  }
  function applyBackup(data) {
    const names=Object.keys(data);
    const original=names.map(key=>[keys[key],localStorage.getItem(keys[key])]);
    function write(key,value){
      if(value===null)localStorage.removeItem(key);
      else localStorage.setItem(key,value);
    }
    // Free space occupied by shrinking slots first. Roll back if another write fails.
    const changes=names.map((key,i)=>{
      const value=data[key]===null?null:JSON.stringify(data[key]);
      return {key:keys[key],value,growth:(value?.length||0)-(original[i][1]?.length||0)};
    }).sort((a,b)=>a.growth-b.growth);
    try {
      for(const item of changes)write(item.key,item.value);
    }catch(error){
      for(const item of changes.slice().reverse())write(item.key,original.find(([key])=>key===item.key)[1]);
      throw error;
    }
    if(data.nationals)CupSave.reload();
    if(data.club)Club.reload();
    temporary=null;
    lastId=null;progress=null;cupMedals=[];
  }
  function cupSummary({cup,game,awards}) {
    const trophies=awards.reduce((n,a)=>n+a.wins,0);
    if(!cup)return '没有全国大赛进度，累计夺冠 '+trophies+' 次。';
    const school=role(cup.team[0]).school;
    const state=game?RoundInfo.stageName(game):{ready:'待开赛',eliminated:'已淘汰',placed:'已完赛',champion:'已夺冠'}[cup.status];
    return '全国大赛 · '+escape(school)+' · '+Nationals.names[cup.stage]+' · '+state+'。累计夺冠 '+trophies+' 次。';
  }
  function backupPage(data) {
    const save=app.savedGame;
    return '<h3>本机存档</h3>'+note('已记录 '+data.matches+' 场比赛、'+data.hands+' 小局和 '+Object.keys(data.collection).length+' 种役。'+
      (save?'当前有一份'+modes[save.mode]+'进度。':'没有普通对局进度。')+
      '牌谱保留最近 '+recentLimit+' 小局。清除浏览器数据前，请先导出备份。')+
      note('已收藏 '+data.career.hall.length+' 手役满牌型，保留 '+(CupSave.data.archive?.entries.length||0)+' 届全国大赛详细战报。')+
      note(cupSummary(CupSave.data))+
      (Club.unsaved?note('当前浏览器未能保存练习或装扮等改动，请在离开前导出备份。'):'')+
      (CupSave.ok?'':note('全国大赛未能正常读写本机存档。离开前请先导出本次会话中的数据。'))+
      '<div class="rec-box"><h4>导出备份</h4>'+note('备份包含战绩、生涯纪录、役满纪念馆、图鉴、近期牌谱、设置、普通牌局、全国大赛进度、历届战报、冠军奖励、每日何切和错题、看板娘与装扮选择。羁绊由角色战绩决定，网页版与离线版都能恢复。')+
      '<button type="button" data-export>保存备份文件</button></div>'+
      '<div class="rec-box"><h4>从文件恢复</h4>'+note('先选择备份查看内容，确认后才会覆盖本机数据并重新载入。')+
      '<button type="button" data-select-file>选择备份文件</button><input hidden id="rec-file" type="file" accept=".json,application/json">'+
      '<div id="rec-confirm" aria-live="polite"></div></div>';
  }
  function setupBackup(root) {
    const input=$('rec-file'), status=$('rec-confirm');
    root.querySelector('[data-export]').onclick=()=>{
      const data=backup();
      const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      const anchor=document.createElement('a');
      anchor.href=url;
      anchor.download='雀一下-'+new Date(data.at).toISOString().slice(0,10)+'.json';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    };
    root.querySelector('[data-select-file]').onclick=()=>input.click();
    let revision=0;
    input.onchange=async()=>{
      const file=input.files[0];
      if(!file)return;
      const current=++revision;
      input.value='';
      status.textContent='正在检查文件…';
      try{
        if(file.size>8*1024*1024)throw Error('Too large');
        const data=parseBackup(await file.text());
        if(current!==revision || !status.isConnected)return;
        const scope=(data.nationals?'战绩与生涯、图鉴、设置、普通牌局、全国大赛进度、历届战报和冠军奖励':
          data.records?'战绩与生涯、图鉴、设置与普通牌局':'当前牌局进度')+(data.club?'、每日何切、看板娘与装扮':'');
        const history=data.records?.career?.hall.length;
        const savedEvents=data.nationals?.archive?.entries.length;
        const info=data.records?data.records.matches+' 场完赛 · '+data.records.hands+' 小局 · '+Object.keys(data.records.collection).length+' 种役　':'';
        status.innerHTML=note(info+(data.game?'包含'+modes[data.game.mode]+'进度':'备份中没有普通牌局进度'))+
          (history!==undefined?note('备份中有 '+history+' 手役满牌型'+(data.nationals?'、'+(savedEvents||0)+' 届已归档的详细战报':'')+'。'):'')+
          (data.records&&!data.records.career?note('这份旧备份没有生涯明细。恢复后会按旧战绩重算熟练度与成就，并从图鉴找回可确认的役满。'):'' )+
          (data.club?note('看板娘 · '+(data.club.pin?roleName(data.club.pin):'跟随阵容')+'　错题 '+(data.club.daily?.mistakes.length||0)+' 道。'):note('旧版备份不含每日何切、看板娘和装扮选择，将保留本机设置，解锁进度按恢复后的战绩计算。'))+
          note(data.nationals?cupSummary(data.nationals):'旧备份不包含全国大赛。本机的赛事进度和冠军奖励将保留。')+
          '<strong>确认覆盖本机的'+scope+'？</strong><div class="rec-frames"><button type="button" data-cancel>取消</button>'+
          '<button type="button" data-apply>确认恢复并重载</button></div>';
        status.querySelector('[data-cancel]').onclick=()=>{status.textContent='已取消恢复。';};
        status.querySelector('[data-apply]').onclick=()=>{
          try { applyBackup(data); location.reload(); }
          catch { status.textContent='恢复失败，请检查浏览器的本地存储权限及可用空间。'; }
        };
      }catch{if(current===revision)status.textContent='这份文件无法恢复，请选择《雀一下》导出的完整 JSON 备份。';}
    };
  }

  function open(section='stats',opener,currentState,part) {
    if(currentState)capture(currentState);
    const data=load();
    const allowed=currentState?['career','stats','yaku','review']:Object.keys(tabs);
    const nav=allowed.map(key=>'<button type="button" data-record-tab="'+key+'" aria-pressed="'+(section===key)+'">'+tabs[key]+'</button>').join('');
    app.showSheet('雀士档案','<div id="rec-root"><nav aria-label="雀士档案">'+nav+'</nav><div id="rec-scroll"></div></div>','records',opener);
    const root=$('rec-root'), body=$('rec-scroll');
    const pages={stats:statsPage,yaku:yakuPage,review:reviewPage,backup:backupPage};
    let row, frame;
    function show(key,part){
      const warning=storageError?note('浏览器未能保存战绩，请在离开前导出备份。'):'';
      if(key==='career'){
        body.innerHTML=warning+'<div id="career-view"></div>';
        CareerUI.mount($('career-view'),body,data,{escape,tile,points,dateLabel,medals:medals(data),
          recent:currentState?[...(progress?.medals||[]),...cupMedals]:[]},part);
        return;
      }
      body.innerHTML=warning+pages[key](data);
      body.scrollTop=0;
      if(key==='backup')setupBackup(body);
      if(key==='review' && data.recent.length){
        row=data.recent[0];
        frame=row.frames[0];
        $('rec-list').onchange=e=>{
          row=data.recent[Number(e.target.value)];
          frame=row.frames[0];
          $('rec-round').innerHTML=selectedRound(row);
        };
      }
    }
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button || button.disabled)return;
      if(button.dataset.recordTab||button.dataset.careerLink){
        const key=button.dataset.recordTab||'career';
        const switchPage=()=>{
          if($('rec-root')!==root)return;
          for(const item of root.querySelectorAll('[data-record-tab]'))item.setAttribute('aria-pressed',String(item.dataset.recordTab===key));
          show(key,button.dataset.careerLink);
        };
        if((key==='career'||key==='backup')&&typeof CareerUI==='undefined')app.enterTable(switchPage);
        else switchPage();
      }else if(button.dataset.yaku){
        const name=button.dataset.yaku;
        for(const item of root.querySelectorAll('[data-yaku]:enabled'))item.setAttribute('aria-pressed',String(button===item));
        $('rec-proof').innerHTML=firstWin(name,data.collection[name]);
        body.scrollTop=0;
      }else if(button.hasAttribute('data-restart')){
        app.startSeeded(row.options);
      }else if(button.hasAttribute('data-frame')){
        const index=Number(button.dataset.frame);
        frame=row.frames[index];
        $('rec-round').innerHTML=selectedRound(row,index);
        $('rec-round').querySelector('[data-frame="'+index+'"]').focus({preventScroll:true});
      }else if(button.hasAttribute('data-recut')){
        const index=Number(button.dataset.recut);
        $('rec-decision').innerHTML=decision(frame,index);
        $('rec-decision').querySelector('[data-recut="'+index+'"]').focus({preventScroll:true});
      }
    };
    show(section,part);
  }
  return {capture,open,unlocked,validGame,growth,finishCup,snapshot:load,validFrame,tile,tileName};
})();
