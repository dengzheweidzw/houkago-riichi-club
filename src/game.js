const Game = (() => {
  const cast = ROSTER.map(c=>c.id);
  const names = Object.fromEntries(ROSTER.map(c=>[c.id,c.name]));
  const titles = Object.fromEntries(ROSTER.map(c=>[c.id,c.skill]));
  const tactical = new Set(['hisa','mako','mihoko','teru','sumire','toki','ryuuka','tomoe','haru','sera','hiroe','kyouko','yuuko',
    'shiromi','kurumi','tomoki','hiroko','miharu']);
  const drawPowers = {saki:4,hisa:3,yuuki:3,koromo:4,kana:5,kuro:6,yuu:5,komaki:5,hatsumi:3,kasumi:5,arata:5,kinue:4,suzu:4,
    aislinn:4,toyone:4,takami:6,seiko:3,izumi:4,sumiyo:4,seika:5,kaori:3,mutsuki:4};
  const postCallSkills = new Set(['ako','yuuko','kurumi','seiko']);
  const warm = t=>t<9||[9,11,13,14,15,17,18,22,24,26,33].includes(t);
  function lineup(opts){
    const chosen=Array.isArray(opts.characters)?opts.characters:[opts.character];
    const roster=Array(4).fill(null),used=new Set();
    for(let i=0;i<4;i++)if(cast.includes(chosen[i])&&!used.has(chosen[i])){
      roster[i]=chosen[i];used.add(chosen[i]);
    }
    return roster.map((id,seat)=>{
      if(id)return id;
      const fallback=seat===0&&cast.includes(opts.character)&&!used.has(opts.character)?opts.character:cast.find(c=>!used.has(c));
      used.add(fallback);return fallback;
    });
  }
  const honors = ['东','南','西','北','白','发','中'];
  const terminal = t => t >= 27 || t % 9 === 0 || t % 9 === 8;
  const nameTile = t => t >= 27 ? honors[t-27] : (t%9+1)+['万','筒','索'][Math.floor(t/9)];
  const nextSeat = i => (i+1)%4;
  const seatWind = (s,i) => (i+4-s.dealer)%4;
  function rankOrder(s,scores=s.players.map(p=>p.score)){
    const first=s.initialDealer ?? 0;
    return [0,1,2,3].map(offset=>(first+offset)%4).sort((a,b)=>scores[b]-scores[a]);
  }
  const unique = a => [...new Set(a)];
  const sort = a => a.sort((x,y)=>x-y);
  const round100 = n => Math.ceil(n/100)*100;
  const count = arr => {const v = Array(34).fill(0); for(const t of arr) v[t]++; return v};
  const remove = (a,t) => {const i = a.indexOf(t); if(i<0) throw Error('缺少牌'); a.splice(i,1)};
  const minus = (a,tiles) => {const b=a.slice();for(const t of tiles)remove(b,t);return b};
  const closed = p => p.calls.every(c=>c.type==='ankan');
  const cache = new WeakMap();
  function memo(s,key,fn){
    let m=cache.get(s);
    if(!m){m=new Map();cache.set(s,m)}
    if(!m.has(key))m.set(key,fn());
    return m.get(key);
  }
  function note(s,str){s.log.push(str)}
  const {schools,stages,stageName,school}=RoundInfo;
  function teamLineups(teams){
    if(teams==null){
      teams=[...new Set(Object.values(schools))].slice(0,4).map(name=>cast.filter(id=>schools[id]===name));
    }
    const seen=new Set();
    if(!Array.isArray(teams)||teams.length!==4)throw Error('请选择四所学校');
    return teams.map(team=>{
      const name=Array.isArray(team)&&schools[team[0]];
      if(!name||seen.has(name)||team.length!==5||new Set(team).size!==5||
        !team.every(id=>cast.includes(id)&&schools[id]===name))throw Error('每校须安排五名不同的本校雀士，四校不能重复');
      seen.add(name);
      return team.slice();
    });
  }
  // Separate match identity from the reproducible shuffle. A seed challenge is a new match.
  function newId(){
    return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  }
  function seedHash(text){
    let hash=2166136261;
    for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    return hash>>>0;
  }
  function random(s){
    if(s.rng==null)return Math.random();
    s.rng=(s.rng+0x6d2b79f5)>>>0;
    let n=s.rng;
    n=Math.imul(n^(n>>>15),n|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/4294967296;
  }
  function optionsFor(s){
    return {mode:s.mode,randomStart:s.randomStart,skills:s.skills,
      difficulty:s.difficulty||'advanced',skillMode:s.skillMode||(s.skills?'classic':'standard'),
      seed:s.seed||'',characters:s.players.map(p=>p.character),teams:s.teams?.map(ids=>ids.slice())};
  }
  function start(opts={}) {
    const mode=['east','team'].includes(opts.mode)?opts.mode:'single';
    const teams=mode==='team'?teamLineups(opts.teams):undefined;
    const roster=teams?teams.map(team=>team[0]):lineup(opts);
    const randomStart=mode!=='east' && opts.randomStart===true;
    const skillMode=['standard','classic','super'].includes(opts.skillMode)?opts.skillMode:
      opts.skills===false?'standard':'classic';
    const difficulty=['casual','advanced','expert'].includes(opts.difficulty)?opts.difficulty:'advanced';
    const seed=String(opts.seed??'').trim().slice(0,64)||newId();
    const s={version:1,matchId:newId(),mode,teams,skillMode,skills:skillMode!=='standard',
      difficulty,seed,rng:seedHash(seed),randomStart,roundIndex:0,honba:0,sticks:0,
      players:roster.map(character=>({character,score:teams?100000:25000,winStreak:0})),roundHistory:[],log:[]};
    s.initialDealer=randomStart?Math.floor(random(s)*4):0;
    s.dealer=s.initialDealer;
    setup(s);return s;
  }
  function setup(s){
    cache.delete(s);
    s.reviewFrames=[];
    delete s.manualOrder;
    if(s.mode==='team'){
      s.players.forEach((p,i)=>{
        p.character=s.teams[i][s.roundIndex];
        p.winStreak=0;
      });
    }
    s.handStartScores=s.players.map(p=>p.score);
    // One shuffle per round, independent of how many skill or AI choices preceded it.
    if(s.seed)s.rng=seedHash(s.seed+'|'+s.roundIndex+'|'+s.honba);
    const deck=Array.from({length:136},(_,i)=>Math.floor(i/4));
    for(let i=135;i>0;i--){const j=Math.floor(random(s)*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    const dead=deck.splice(-14);
    s.rinshan=dead.slice(0,4); s.ind=[];s.ura=[];
    for(let i=4;i<14;i+=2){s.ind.push(dead[i]);s.ura.push(dead[i+1])}
    s.dora=s.ind.slice(0,1);s.deadUsed=[];s.kans=[];s.interrupted=false;s.pending=null;
    s.lastDiscard=null;s.phase='draw';s.turn=s.dealer;s.result=null;s.log=[];
    for(const p of s.players){
      Object.assign(p,{hand:sort(deck.splice(-13)),calls:[],river:[],riichi:false,doubleRiichi:false,
        ippatsu:false,furiten:false,riichiFuriten:false,missedWait:null,skillUsed:false,armed:false,drawn:null,
        passiveIntel:null,passiveHint:null,passiveHits:0,passiveDraw:false,passiveVeil:false,
        skillStatus:null,junChoice:false,narrowTile:null,
        rinshanDraw:false,drawEffect:null,drawCount:0,hint:null,intel:null,veiled:false,ward:false,wardTarget:null,focusSuit:null,forbid:[]});
    }
    s.wall=deck;note(s,stageName(s)+'开局 · '+names[s.players[s.dealer].character]+'坐庄');
  }
  function visible(s,i){
    const v=count(s.players[i].hand);
    for(const p of s.players){
      for(const d of p.river)if(!d.called)v[d.tile]++;
      for(const c of p.calls)for(const t of c.tiles)v[t]++;
    }
    for(const t of s.dora)v[t]++;
    return v;
  }
  function winScore(s,i,t,tsumo,{kanType=null,doubleYakuman=true}={}){
    const p=s.players[i];
    if(!tsumo&&(p.furiten||p.riichiFuriten))return null;
    const ctx={tsumo,doubleYakuman,riichi:p.riichi,doubleRiichi:p.doubleRiichi,ippatsu:p.ippatsu,
      seat:seatWind(s,i),round:0,rinshan:tsumo&&p.rinshanDraw,
      chankan:kanType==='kakan',last:!kanType&&!s.wall.length&&!(tsumo&&p.rinshanDraw),
      dora:s.dora,ura:p.riichi?s.ura.slice(0,s.dora.length):[],
      firstWin:tsumo&&!s.interrupted&&p.drawCount===1&&!p.river.length?(s.dealer===i?'tenhou':'chiihou'):null};
    const scoring=Rules.score(tsumo?p.hand:[...p.hand,t],p.calls,t,ctx);
    if(!scoring||kanType==='ankan'&&(!p.hand.every(terminal)||!terminal(t)||unique([...p.hand,t]).length!==13))return null;
    if(!tsumo&&p.river.length){
      const waits=Rules.waits(p.hand,p.calls);
      if(p.river.some(d=>waits.includes(d.tile)))return null;
    }
    return scoring;
  }
  function handShape(hand){
    const c=count(hand);let n=0;
    for(let t=0;t<34;t++)if(c[t]){
      if(c[t]===4)n+=8;else n+=[0,0,7,16][c[t]];
      if(t<27){if(t%9<8&&c[t+1])n+=6;if(t%9<7&&c[t+2])n+=2;if(t%9>=2&&t%9<=6)n+=0.35}
    }
    return n;
  }
  const fillsGap=(tile,counts)=>tile<27 && tile%9>0 && tile%9<8 && counts[tile-1]>0 && counts[tile+1]>0;
  // Valid open-ended blocks start at ranks 2 to 7 (23 through 78).
  function finishesRyanmen(tile,counts){
    if(tile>=27)return false;
    const rank=tile%9;
    return (rank<=5 && counts[tile+1]>0 && counts[tile+2]>0) ||
      (rank>=3 && counts[tile-1]>0 && counts[tile-2]>0);
  }
  function finishesSequence(tile,counts){
    if(tile>=27)return false;
    const rank=tile%9;
    return fillsGap(tile,counts) || (rank>=2 && counts[tile-1]>0 && counts[tile-2]>0) ||
      (rank<=6 && counts[tile+1]>0 && counts[tile+2]>0);
  }
  function drawPreference(s,i,active,rinshan){
    const p=s.players[i],counts=count(p.hand);
    switch(p.character){
      case 'saki':return rinshan?()=>0:t=>counts[t]===3?0:-1;
      case 'haru':return t=>counts[t]===1?0:-1;
      case 'yuuki':{
        if(active)return ()=>0;
        const before=Rules.shanten(p.hand,p.calls);
        return t=>Rules.shanten(p.hand.concat(t),p.calls)<before?0:-1;
      }
      case 'kuro':{
        const bonuses=s.dora.map(Rules.nextDora);
        return t=>bonuses.includes(t)?0:-1;
      }
      case 'yuu':return t=>warm(t)?0:-1;
      case 'komaki':return t=>terminal(t)&&!counts[t]?0:-1;
      case 'kasumi':{
        const suit=active?p.focusSuit:dominantSuit(p);
        return t=>Math.floor(t/9)===suit?0:-1;
      }
      case 'kinue':return t=>fillsGap(t,counts)?0:-1;
      case 'aislinn':return t=>finishesSequence(t,counts)?0:-1;
      case 'mutsuki':return t=>finishesRyanmen(t,counts)?0:-1;
      case 'sumiyo':return t=>t>=27&&counts[t]===1?0:-1;
      case 'takami':{
        const sown=p.river.slice(0,3).map(d=>d.tile);
        return t=>sown.includes(t)?0:-1;
      }
      case 'kaori':return t=>{
        const hand=p.hand.concat(t);
        if(Rules.shanten(hand,p.calls)<0 && Rules.score(hand,p.calls,t,{tsumo:true,seat:seatWind(s,i),round:0,
          riichi:p.riichi,last:s.wall.length===1,dora:s.dora}))return 1;
        return terminal(t)&&counts[t]===2?0:-1;
      };
      case 'suzu': case 'toyone': case 'izumi': case 'seika':{
        const before=Rules.shanten(p.hand,p.calls);
        return t=>{
          if(p.character==='izumi'&&terminal(t))return -1;
          if(p.character==='seika'&&counts[t]!==1)return -1;
          return Rules.shanten(p.hand.concat(t),p.calls)<before?0:-1;
        };
      }
      case 'hatsumi':{
        const seat=27+seatWind(s,i);
        return t=>{
          if(t<=27||t>30||t===seat)return -1;
          return counts[t]===2?2:counts[t]===1?1:0;
        };
      }
      case 'arata':return t=>t>=9&&t<=17&&(counts[t]>=2||finishesSequence(t,counts))?0:-1;
      default:return ()=>0;
    }
  }
  function dominantSuit(p){
    const counts=[0,0,0];
    for(const tile of p.hand.concat(p.calls.flatMap(m=>m.tiles))){
      if(tile<27)counts[Math.floor(tile/9)]++;
    }
    return counts.indexOf(Math.max(...counts));
  }

  // Passive timing is deterministic, so saving or replaying cannot reroll a perk.
  // A fired active power uses its own window and takes precedence on that draw.
  function passiveWindow(s,i,rinshan){
    const p=s.players[i],turn=p.drawCount+1;
    if(rinshan)return p.character==='saki'?2:0;
    switch(p.character){
      case 'yuuki':return turn===1||turn===3?2:0;
      case 'koromo':
        if(s.wall.length>24)return 0;
        return turn%(s.wall.length<=12?2:3)===0?2:0;
      case 'teru':
        if(turn!==1||!p.winStreak)return 0;
        return p.winStreak>=2?3:2;
      case 'hisa':{
        if(turn%3||Rules.shanten(p.hand,p.calls)!==0)return 0;
        const seen=visible(s,i);
        const remaining=Rules.waits(p.hand,p.calls).reduce((sum,t)=>sum+4-seen[t],0);
        return remaining>0&&remaining<=3?2:0;
      }
      case 'kana':return turn%4===0&&s.players.some(o=>o.score>=p.score+8000)?2:0;
      case 'hatsumi':return turn%(seatWind(s,i)===3?2:3)===0?2:0;
      case 'suzu':return [6,10,14].includes(turn)?2:0;
      case 'izumi':return turn===2||turn===4?2:0;
      case 'takami':return [6,9,12,15].includes(turn)?2:0;
      case 'komaki':return closed(p)&&turn%3===0?2:0;
      case 'aislinn':return closed(p)&&turn%4===0?2:0;
      case 'haru':case 'kaori':return !p.calls.length&&turn%4===0?2:0;
      case 'toyone':return turn%3===0&&s.players.some(o=>o.riichi)?2:0;
      case 'seiko':return !closed(p)&&turn%4===0?2:0;
      case 'seika':return turn%3===0&&s.players.some(o=>o.score>p.score)?2:0;
      case 'kuro':case 'arata':case 'kinue':case 'sumiyo':
        return turn%3===0?2:0;
      case 'saki':case 'yuu':case 'kasumi':case 'mutsuki':
        return turn%4===0?2:0;
      default:return 0;
    }
  }
  const passiveAdviceTurns={
    mako:3,mihoko:5,sumire:4,toki:5,ryuuka:6,tomoe:3,sera:3,
    yuuko:3,hiroe:4,kyouko:4,shiromi:5,tomoki:4,hiroko:4,miharu:3
  };
  function passiveAdvice(s,i,afterCall=false){
    const p=s.players[i],id=p.character,turn=p.drawCount;
    if(id==='nodoka'){
      const distance=Rules.shanten(p.hand,p.calls);
      return {intel:distance<0?'和牌形':distance===0?'听牌':'当前 '+distance+' 向听'};
    }
    if(afterCall){
      if(id==='ako')return openAdvice(s,i);
      if(id==='kurumi'&&Tactical.can(s,i))return Tactical.cast(s,i);
      return;
    }
    if(id==='momoko'&&turn===6){
      p.passiveVeil=true;
      return {intel:'本巡舍牌自动隐身，仍可被荣和。'};
    }
    if(id==='touka'&&closed(p)){
      const dora=s.dora.map(Rules.nextDora);
      const held=count(p.hand.concat(p.calls.flatMap(m=>m.tiles)));
      return {intel:'手中明宝牌 '+dora.reduce((total,t)=>total+held[t],0)+' 张'};
    }
    if(id==='sae'){
      const target=sealTarget(s,i);
      if(target!=null)return {intel:'封印首选 '+names[s.players[target].character]};
    }
    if(id==='shizuno'){
      const ready=s.players.filter(o=>o!==p&&o.armed);
      if(ready.length)return {intel:'等待技能摸牌的对手有'+ready.map(o=>names[o.character]).join('、')+'。'};
    }
    if(id==='yumi'&&turn%3===0){
      const threats=s.players.filter(o=>o!==p&&o.riichi);
      if(threats.length){
        const safe=unique(p.hand).filter(t=>threats.every(o=>o.river.some(d=>d.tile===t)));
        return {intel:safe.length?'对所有立直家的现物有'+safe.map(nameTile).join('、')+'。':'手中没有对所有立直家都安全的现物。'};
      }
    }
    if(id==='jun'&&turn%4===0&&s.wall.length)return {intel:'下家预计摸到'+nameTile(s.wall.at(-1))+'。'};
    if(id==='hajime'&&turn%5===0&&s.wall.length)return {intel:'山底是'+nameTile(s.wall[0])+'。'};
    if(id==='satomi'&&turn%5===0&&s.wall.length>=3)return {intel:'山顶第三张是'+nameTile(s.wall.at(-3))+'。'};
    if(id==='awai'&&turn<=3&&s.wall.length){
      const isDora=s.dora.some(t=>Rules.nextDora(t)===s.wall.at(-1));
      return {intel:isDora?'山顶是明宝牌。':'山顶没有明宝牌。'};
    }
    const period=passiveAdviceTurns[id];
    if(period&&turn%period===0&&Tactical.can(s,i))return Tactical.cast(s,i);
  }
  function updatePassive(s,i,afterCall=false){
    const p=s.players[i];
    p.passiveHint=null;
    p.passiveIntel=null;
    if(!s.skills||s.skillMode!=='super')return;
    const advice=passiveAdvice(s,i,afterCall);
    if(!advice&&!p.passiveDraw)return;
    p.passiveHits=(p.passiveHits||0)+1;
    p.passiveIntel=advice?.intel||'特性生效，摸入'+nameTile(p.drawn)+'。';
    p.passiveHint=advice?.hint||null;
  }
  function drawScore(s,i,t,rinshan){
    const p=s.players[i];
    return Rules.score(p.hand.concat(t),p.calls,t,{
      tsumo:true,rinshan,riichi:p.riichi,doubleRiichi:p.doubleRiichi,ippatsu:p.ippatsu,
      seat:seatWind(s,i),round:0,last:!rinshan&&s.wall.length===1,dora:s.dora,
      ura:p.riichi?s.ura.slice(0,s.dora.length):[],
      firstWin:!s.interrupted&&!p.drawCount&&!p.river.length?(s.dealer===i?'tenhou':'chiihou'):null
    });
  }
  function usefulDraw(s,i,candidates,rinshan,preference){
    const p=s.players[i],natural=candidates[0];
    // Never suppress a legal self-draw or give up an immediate improvement.
    if(drawScore(s,i,natural,rinshan))return 0;
    const baseline=Math.max(0,Rules.shanten(p.hand.concat(natural),p.calls));
    let best=0,bestPriority=-1,bestVal=-Infinity;
    for(let k=0;k<candidates.length;k++){
      const t=candidates[k],priority=preference(t);
      if(priority<0||priority<bestPriority)continue;
      const h=p.hand.concat(t),distance=Rules.shanten(h,p.calls);
      if(distance>baseline)continue;
      const win=distance<0&&drawScore(s,i,t,rinshan);
      if(p.character==='hisa'&&!win)continue;
      const v=(win?10000+(p.character==='kana'?win.base:0):0)-distance*100+handShape(h);
      if(priority>bestPriority||v>bestVal){best=k;bestPriority=priority;bestVal=v}
    }
    return best;
  }
  function draw(s,i,rinshan=false){
    if(!s.wall.length){finishDraw(s);return}
    cache.delete(s);
    const p=s.players[i],pile=rinshan?s.rinshan:s.wall;
    let windowSize=0;
    p.drawEffect=null;
    p.passiveDraw=false;
    p.narrowTile=null;
    const active=p.armed&&(p.character==='saki')===rinshan;
    if(active){
      p.armed=false;
      if(blocked(s,i)){
        p.drawEffect='blocked';
        p.skillStatus='blocked';
      }else{
        windowSize=drawPowers[p.character]||1;
        if(p.character==='hatsumi'&&seatWind(s,i)===3)windowSize=6;
        if(p.character==='seiko')windowSize=Math.min(5,2+p.calls.filter(m=>m.type!=='ankan').length);
      }
    }else if(s.skills&&s.skillMode==='super'){
      windowSize=passiveWindow(s,i,rinshan);
    }
    if(windowSize>0){
      const candidates=pile.slice(-windowSize).reverse();
      const offset=usefulDraw(s,i,candidates,rinshan,drawPreference(s,i,active,rinshan));
      const end=pile.length-1;
      const changed=pile[end]!==pile[end-offset];
      [pile[end],pile[end-offset]]=[pile[end-offset],pile[end]];
      if(active){
        p.drawEffect=changed?'applied':'ordinary';
        p.skillStatus=changed?'applied':'missed';
        note(s,names[p.character]+'的「'+titles[p.character]+'」'+(changed?'生效':'照常摸牌'));
      }else p.passiveDraw=changed;
    }
    const tile=pile.pop();
    if(rinshan)s.deadUsed.push(s.wall.shift());
    sort(p.hand);p.hand.push(tile);p.drawn=tile;p.drawCount++;p.rinshanDraw=rinshan;
    p.furiten=false;p.forbid=[];p.hint=null;
    if(!p.ward&&!p.veiled)p.intel=null;
    s.turn=i;s.phase='discard';s.pending=null;
    if(p.drawEffect==='ordinary'&&!p.riichi&&['kuro','sumiyo','kaori'].includes(p.character)
      &&!winScore(s,i,tile,true))Object.assign(p,Tactical.missAdvice(s,i));
    updatePassive(s,i);
  }
  // An empty reason is the game's permission to activate. The table displays the same result.
  function skillReason(s,i){
    return memo(s,'skill-status'+i,()=>{
      const p=s.players[i],id=p.character,n=s.wall.length;
      if(!s.skills)return '本场未启用技能';
      if(s.result||s.phase==='over')return '本局已结束';
      if(p.junChoice)return '请选择山顶牌的去留';
      if(p.passiveVeil)return '特性隐身中 · 待舍牌';
      if(p.ward)return p.wardTarget==null?'结界守护中':'封锁中 · '+names[s.players[p.wardTarget].character];
      if(p.veiled)return '已隐身 · 待舍牌';
      if(p.armed)return id==='saki'?'已发动 · 待开杠':'已发动 · 待摸牌';
      if(p.skillUsed){
        if(p.drawEffect && p.drawn!=null){
          const status={applied:'生效',ordinary:'照常摸牌',blocked:'被结界抵消'}[p.drawEffect];
          if(status)return status+' · 摸入'+nameTile(p.drawn);
        }
        if(p.skillStatus==='blocked')return '已被抵消';
        if(p.skillStatus==='missed')return '已使用 · 未命中';
        return '本局已使用';
      }
      if(p.riichi)return '立直后无法发动';
      if(!n && (id in drawPowers||id==='shizuno'||id==='momoko'||id==='sae'))return '牌山已空';
      if(id==='koromo'&&n>24)return '余 '+n+' 张，降至 24 张可用';
      if(id==='shizuno'&&n>56)return '余 '+n+' 张，降至 56 张可用';
      if((id==='yuuki'||id==='awai'||id==='izumi')&&p.river.length>=3)return '已过前三次舍牌的发动时机';
      if(s.phase!=='discard'||s.turn!==i)return '等待自己的出牌回合';
      if(p.drawn==null&&!postCallSkills.has(id))return '需在自己摸牌后发动';
      if(tactical.has(id))return Tactical.skillReason(s,i);
      switch(id){
        case 'saki':return s.kans.length<4?'':'场上已有四杠';
        case 'kinue':{
          const counts=count(p.hand);
          return counts.some((_,tile)=>fillsGap(tile,counts))?'':'需持有同花色、相隔两点的数牌';
        }
        case 'suzu':return p.river.length>=4?'':'已舍 '+p.river.length+' 张，至少需 4 张';
        case 'aislinn':return closed(p)?'':'需保持门前清';
        case 'toyone':return s.players.some((o,j)=>j!==i&&o.riichi)?'':'等待对手立直';
        case 'sae':return sealTarget(s,i)!=null?'':'没有可封锁的对手技能';
        case 'hajime':return n>=2?'':'活牌山至少需 2 张';
        case 'satomi':return n>=3?'':'活牌山至少需 3 张';
        case 'takami':return p.river.length>=3?'':'需先舍出三张牌';
        case 'seiko':return closed(p)?'需先吃、碰或明杠':'';
        case 'sumiyo':{
          const counts=count(p.hand),seen=visible(s,i);
          return counts.some((n,t)=>t>=27&&n===1&&seen[t]<4)?'':'需持有仍有未见张数的单张字牌';
        }
        case 'seika':return s.players.some(o=>o.score>p.score)?'':'需有对手点数领先';
        case 'kaori':return p.calls.length?'需无副露、无暗杠':'';
        case 'mutsuki':{
          const counts=count(p.hand);
          return counts.some((_,t)=>finishesRyanmen(t,counts))?'':'需有 23 至 78 的同花连续搭子';
        }
        case 'kana':return s.players.every(o=>o.score>=p.score)&&s.players.some(o=>o.score>p.score)?'':'需处于末位且有人领先';
        case 'shizuno':return s.players.some((o,j)=>j!==i&&(!o.skillUsed||o.armed))?'':'对手已无可抵消的技能';
        case 'ako':return closed(p)?'需先吃、碰或明杠':'';
        case 'touka':return closed(p)?'':'需保持门前清';
        case 'yumi':return s.players.some((o,j)=>j!==i&&o.riichi)?'':'等待对手立直';
        case 'jun':case 'awai':return n>=2?'':'余 '+n+' 张，至少需 2 张';
        case 'komaki': {
          if(!closed(p))return '需保持门前清';
          const kinds=unique(p.hand.filter(terminal)).length;
          return kinds>=5?'':'幺九牌有 '+kinds+' 种，需至少 5 种';
        }
        case 'kasumi':return p.hand.some(t=>t<27)||p.calls.some(m=>m.tiles.some(t=>t<27))?'':'手牌或副露中需有数牌';
        default:return '';
      }
    });
  }
  function sealTarget(s,i){
    const order=[1,2,3].map(k=>(i+k)%4);
    return order.find(j=>s.players[j].armed) ?? order.find(j=>!s.players[j].skillUsed&&!s.players[j].riichi);
  }
  function blocked(s,i){
    const defender=s.players.find(p=>p.ward&&p.wardTarget===i) ??
      s.players.find((p,j)=>j!==i&&p.ward&&p.wardTarget==null);
    if(!defender)return null;
    defender.ward=false;defender.wardTarget=null;defender.skillStatus='applied';
    const name=names[s.players[i].character],title=titles[s.players[i].character];
    defender.intel='「'+titles[defender.character]+'」抵消了'+name+'的「'+title+'」。';
    note(s,defender.intel);return defender;
  }
  function prefer(s,i,choices){
    const p=s.players[i];
    let best=null,value=-Infinity;
    for(const t of choices){
      const rest=minus(p.hand,[t]),v=-100*Rules.shanten(rest,p.calls)+handShape(rest);
      if(v>value){value=v;best=t}
    }
    return best;
  }
  function openAdvice(s,i){
    const p=s.players[i],visibleTiles=visible(s,i),melds=p.calls.flatMap(m=>m.tiles);
    const seat=seatWind(s,i),values=unique([27,27+seat,31,32,33]);
    const scoredValue=p.calls.some(m=>m.type!=='chi'&&values.includes(m.tiles[0]));
    let best=null,rank=-Infinity;
    for(const tile of unique(p.hand).filter(t=>!p.forbid.includes(t))){
      const rest=minus(p.hand,[tile]),counts=count(rest),distance=Rules.shanten(rest,p.calls);
      const routes=[];
      if(scoredValue||values.some(t=>counts[t]+4-visibleTiles[t]>=3)){
        const cost=scoredValue?0:Math.min(...values.filter(t=>counts[t]+4-visibleTiles[t]>=3).map(t=>Math.max(0,3-counts[t])));
        routes.push(['役牌',cost]);
      }
      if(melds.every(t=>!terminal(t)))routes.push(['断幺九',rest.filter(terminal).length]);
      for(let k=0;k<3;k++){
        const off=t=>t<27&&Math.floor(t/9)!==k;
        if(!melds.some(off))routes.push([['万','筒','索'][k]+'子染手',rest.filter(off).length]);
      }
      if(p.calls.every(m=>m.type!=='chi')){
        const trip=counts.filter(x=>x>=3).length,pairs=counts.filter(x=>x===2).length;
        routes.push(['对对和',Math.max(0,(4-p.calls.length-trip)*2+1-pairs)]);
      }
      routes.sort((a,b)=>a[1]-b[1]);
      const ctx={seat,round:0,tsumo:false},wins=distance===0?Rules.waits(rest,p.calls)
        .filter(t=>visibleTiles[t]<4&&Rules.score([...rest,t],p.calls,t,ctx)):[];
      const outs=wins.reduce((n,t)=>n+4-visibleTiles[t],0),route=routes[0];
      const val=-100*distance+(wins.length?65:0)+outs-4*(route?route[1]:12)+handShape(rest)*0.15;
      if(val>rank){rank=val;best={tile,wins,route}}
    }
    const {tile,wins,route}=best;
    const advice=wins.length?'按当前牌形可有役和的待牌为'+wins.map(nameTile).join('、')+'（荣和仍受振听限制）。'
      :route?'可往「'+route[0]+'」方向组牌。':'现有副露难以直接组成常见役，注意避免无役听牌。';
    return {intel:'建议打'+nameTile(tile)+'。'+advice,hint:{tile}};
  }
  function privateIntel(s,i){
    const p=s.players[i],id=p.character;
    if(tactical.has(id))return Tactical.cast(s,i);
    if(id==='ako')return openAdvice(s,i);
    if(id==='touka'){
      const indicator=s.ura[0],bonus=Rules.nextDora(indicator);
      const candidates=unique(p.hand),best=Math.min(...candidates.map(t=>Rules.shanten(minus(p.hand,[t]),p.calls)));
      const efficient=candidates.filter(t=>Rules.shanten(minus(p.hand,[t]),p.calls)===best);
      const keep=efficient.filter(t=>t!==bonus),tile=prefer(s,i,keep.length?keep:efficient);
      return {intel:'第一枚里宝牌指示是'+nameTile(indicator)+'，潜在里宝牌为'+nameTile(bonus)+'。建议打'+nameTile(tile)+'。',hint:{tile}};
    }
    const order=[1,2,3].map(k=>(i+k)%4);
    const j=order.find(j=>s.players[j].riichi),threat=s.players[j],waits=Rules.waits(threat.hand,threat.calls);
    const safe=unique(p.hand).filter(t=>!waits.includes(t)),tile=prefer(s,i,safe);
    return {intel:names[threat.character]+'的待牌：'+waits.map(nameTile).join('、')+'。'+(tile===null?'手中每种牌都在待牌内。':'建议打'+nameTile(tile)+'。'),hint:tile===null?null:{tile}};
  }
  function resolveJun(s,i,bury){
    const p=s.players[i];
    if(bury)s.wall.unshift(s.wall.pop());
    p.junChoice=false;p.skillStatus='applied';
    p.intel=bury?'已将所见牌移至活牌山底。':'已保留山顶的'+nameTile(s.wall.at(-1))+'。';
    note(s,names[p.character]+(bury?'将山顶牌移至山底':'保留山顶牌'));
    cache.delete(s);
  }
  function activate(s,i){
    const p=s.players[i],id=p.character;
    p.skillUsed=true;
    note(s,names[id]+'发动「'+titles[id]+'」');
    const defender=blocked(s,i);
    if(defender)p.intel='本次技能被「'+titles[defender.character]+'」抵消。';
    else if(id==='nodoka')p.hint=Rules.hint(p.hand,p.calls,visible(s,i));
    else if(tactical.has(id)||id==='touka'||id==='yumi'||id==='ako')Object.assign(p,privateIntel(s,i));
    else if(id==='shizuno'){p.ward=true;p.intel='深山结界已布下，等待下一次对手技能。'}
    else if(id==='sae'){
      p.wardTarget=sealTarget(s,i);p.ward=true;
      p.intel=names[id]+'锁定了'+names[s.players[p.wardTarget].character]+'，将抵消该对手下一次发动的技能或即将生效的摸牌技能。';
      note(s,p.intel);
    }
    else if(id==='momoko'){p.veiled=true;p.intel='隐形步已发动，下一张舍牌不会被吃、碰或明杠。'}
    else if(id==='jun'){
      p.junChoice=true;
      p.intel='山顶是'+nameTile(s.wall.at(-1))+'。请选择保留或移至山底。';
    }
    else if(id==='hajime'){
      const end=s.wall.length-1;
      [s.wall[0],s.wall[end]]=[s.wall[end],s.wall[0]];
      p.intel='交换了活牌山的首尾。现在山顶是'+nameTile(s.wall[end])+'，山底是'+nameTile(s.wall[0])+'。';
    }
    else if(id==='satomi'){
      const tile=s.wall.pop();
      s.wall.splice(s.wall.length-2,0,tile);
      p.intel='原山顶移至第三张。现在从山顶起依次为'+s.wall.slice(-3).reverse().map(nameTile).join('、')+'。';
    }
    else if(id==='awai'){
      const next=s.players[nextSeat(i)],end=s.wall.length-1;
      const distance=tile=>Rules.shanten(next.hand.concat(tile),next.calls);
      if(distance(s.wall[end])<distance(s.wall[end-1])){
        [s.wall[end],s.wall[end-1]]=[s.wall[end-1],s.wall[end]];
      }
      p.intel='星轨所见：当前山顶是'+nameTile(s.wall[end])+'。无人鸣牌或改变牌山时，下家将摸到它。';
    }
    else if(id==='kasumi'){
      p.focusSuit=dominantSuit(p);p.armed=true;
      p.intel='一色结界已锁定'+['万','筒','索'][p.focusSuit]+'子，下次普通摸牌时生效。';
    }
    else p.armed=true;
    if(defender)p.skillStatus='blocked';
    else if(p.ward||p.armed||p.junChoice||p.veiled)p.skillStatus='pending';
    else p.skillStatus='applied';
    cache.delete(s);
  }
  function normalOptions(s,i){
    return memo(s,'own'+i,()=>{
      const p=s.players[i],a=[],drawn=p.drawn;
      if(p.junChoice)return [{type:'keepTop'},{type:'sendBottom'}];
      if(drawn!==null&&winScore(s,i,drawn,true))a.push({type:'tsumo',tile:drawn});
      const legal=p.riichi?[drawn]:unique(sort(p.hand.slice())).filter(t=>!p.forbid.includes(t));
      for(const tile of legal)a.push(p.riichi?{type:'discard',tile,handIndex:p.hand.length-1}:{type:'discard',tile});
      if(!p.riichi&&closed(p)&&p.score>=1000&&s.wall.length>=4&&drawn!==null&&Rules.shanten(p.hand,p.calls)<=0)
        for(const tile of legal){const h=minus(p.hand,[tile]);if(Rules.shanten(h,p.calls)===0&&Rules.waits(h,p.calls).length)a.push({type:'riichi',tile})}
      if(s.kans.length<4&&s.wall.length&&drawn!==null){
        const c=count(p.hand);
        for(let t=0;t<34;t++)if(c[t]===4&&(!p.riichi||t===drawn&&Rules.riichiKan(p.hand,p.calls,drawn)))a.push({type:'ankan',tile:t});
        if(!p.riichi)for(const m of p.calls)if(m.type==='pon'&&c[m.tiles[0]])a.push({type:'kakan',tile:m.tiles[0]});
      }
      if(!p.river.length&&!s.interrupted&&drawn!==null&&unique(p.hand.filter(terminal)).length>=9)a.push({type:'kyuushu'});
      if(!skillReason(s,i))a.push({type:'skill'});
      return a;
    });
  }
  function rememberDecision(s,tile,index,declare){
    const p=s.players[0];
    const frames=s.reviewFrames??=[];
    const melds=s.players.map(player=>player.calls.map(m=>({...m,tiles:m.tiles.slice()})));
    const frame={
      kind:declare?'riichi':'discard',turn:p.river.length+1,tile,index,locked:p.riichi,
      hand:p.hand.slice(),forbid:p.forbid.slice(),calls:melds[0],melds,
      rivers:s.players.map(player=>player.river.map(d=>({...d}))),
      dora:s.dora.slice(),riichi:s.players.map(player=>player.riichi)
    };
    // Keep the declaration and the last decision. Never include another player's hand or the wall.
    if(frames.at(-1)?.kind==='discard')frames.pop();
    frames.push(frame);
  }
  function discard(s,i,t,declare,handIndex){
    const p=s.players[i];
    const drawnIndex=p.drawn===null?-1:p.hand.length-1;
    // A tile-only decision (AI or auto-discard) uses the drawn copy when it matches.
    const index=handIndex??(drawnIndex>=0&&p.hand[drawnIndex]===t?drawnIndex:p.hand.indexOf(t));
    if(index<0||p.hand[index]!==t)throw Error('缺少牌');
    const tsumogiri=drawnIndex>=0&&index===drawnIndex;
    if(i===0)rememberDecision(s,t,index,declare);
    p.hand.splice(index,1);sort(p.hand);
    if(p.drawEffect==='ordinary')p.intel=null;
    p.ippatsu=false;p.drawn=null;p.drawEffect=null;p.forbid=[];p.hint=null;p.rinshanDraw=false;
    p.river.push({tile:t,riichi:declare,called:false,tsumogiri});s.lastDiscard={seat:i,tile:t};
    note(s,names[p.character]+(declare?' 立直 · ':' ')+(tsumogiri?'摸切 ':'手切 ')+nameTile(t));
    if(p.veiled)p.skillStatus='applied';
    if(p.narrowTile===t){
      p.armed=true;
      p.skillStatus='pending';
      p.intel='已选窄听，下次普通摸牌优先寻找自摸牌。';
    }
    p.narrowTile=null;
    s.pending={seat:i,tile:t,declare,veiled:!!(p.veiled||p.passiveVeil)};
    p.veiled=false;p.passiveVeil=false;p.passiveDraw=false;p.passiveHint=null;
    p.passiveIntel=s.skills&&s.skillMode==='super'&&p.character==='nodoka'?passiveAdvice(s,i).intel:null;
    s.phase='react';s.turn=i;cache.delete(s);
  }
  function forbidden(tile,group,type){
    const v=[tile];
    if(type==='chi'){
      if(tile===group[0]&&tile%9<6)v.push(tile+3);
      if(tile===group[2]&&tile%9>2)v.push(tile-3);
    }
    return v;
  }
  function takeList(group,tile){return minus(group,[tile])}
  function reactionOptions(s,i){
    return memo(s,'react'+i,()=>{
      const q=s.pending,p=s.players[i],a=[];
      if(!q||i===q.seat)return a;
      const t=q.tile;
      if(winScore(s,i,t,false,{kanType:q.kan}))a.push({type:'ron',tile:t});
      if(q.kan||q.veiled||p.riichi||!s.wall.length||isFourKanAbort(s))return a;
      const c=count(p.hand);
      function offer(type,tiles){
        const rest=minus(p.hand,takeList(tiles,t));
        if(type==='minkan'||rest.some(x=>!forbidden(t,tiles,type).includes(x)))a.push({type,tile:t,tiles});
      }
      if(c[t]>=2)offer('pon',[t,t,t]);
      if(c[t]===3&&s.kans.length<4)offer('minkan',[t,t,t,t]);
      if(nextSeat(q.seat)===i&&t<27)
        for(let low=Math.max(t-t%9,t-2);low<=Math.min(t,t-t%9+6);low++){
          const group=[low,low+1,low+2];
          if(group.every(n=>n===t||c[n]))offer('chi',group);
        }
      return a;
    });
  }
  function actions(s){
    if(s.phase==='result')return [{type:'next'}];
    if(s.phase==='discard'&&s.turn===0)return normalOptions(s,0);
    if(s.phase==='react'){
      const a=reactionOptions(s,0);if(a.length)return [...a,{type:'pass'}];
    }
    return [];
  }
  function breakFirst(s){s.interrupted=true;for(const p of s.players)p.ippatsu=false}
  function declareKan(s,i,action){
    s.pending={seat:i,tile:action.tile,kan:action.type};
    s.phase='react';cache.delete(s);
  }
  function applyKan(s,i,type,t){
    const p=s.players[i];
    if(type==='ankan'){
      p.hand=minus(p.hand,[t,t,t,t]);p.calls.push({type,tiles:[t,t,t,t],from:i,called:t});
    }else if(type==='kakan'){
      remove(p.hand,t);const m=p.calls.find(c=>c.type==='pon'&&c.tiles[0]===t);m.type=type;m.tiles.push(t);
    }
    breakFirst(s);s.kans.push(i);s.dora=s.ind.slice(0,s.kans.length+1);
    note(s,names[p.character]+({ankan:' 暗杠 ',kakan:' 加杠 ',minkan:' 明杠 '}[type])+nameTile(t));
    draw(s,i,true);
  }
  function applyMeld(s,i,action){
    const q=s.pending,p=s.players[i],d=s.players[q.seat].river;
    d[d.length-1].called=true;
    p.hand=minus(p.hand,takeList(action.tiles,q.tile));sort(p.hand);
    p.calls.push({type:action.type,tiles:action.tiles.slice(),from:q.seat,called:q.tile});
    p.furiten=false;p.drawn=null;p.hint=null;p.rinshanDraw=false;
    breakFirst(s);cache.delete(s);
    if(action.type==='minkan'){applyKan(s,i,'minkan',q.tile);return}
    p.forbid=forbidden(q.tile,action.tiles,action.type);
    s.phase='discard';s.turn=i;s.pending=null;
    updatePassive(s,i,true);
    note(s,names[p.character]+(action.type==='chi'?' 吃 ':' 碰 ')+nameTile(q.tile));
  }
  function isFourKanAbort(s){return s.kans.length===4&&new Set(s.kans).size>1}
  function recordRound(s){
    const r=s.result, scores=s.players.map(p=>p.score);
    if(!Array.isArray(s.roundHistory)){
      s.roundHistory=[];
      s.historyIncomplete=s.roundIndex>0||s.honba>0;
    }
    const last=s.roundHistory.at(-1);
    if(last&&last.roundIndex===s.roundIndex&&last.honba===s.honba)return;
    let delta=null;
    if(s.handStartScores?.length===4){
      delta=scores.map((score,i)=>score-s.handStartScores[i]);
    }else if(r.delta?.length===4&&s.players.every(p=>typeof p.riichi==='boolean')){
      // Older saves kept settlement transfers and the four accepted declarations.
      delta=r.delta.map((value,i)=>value-(s.players[i].riichi?1000:0));
    }
    const detail=r.type==='tsumo'&&Number.isInteger(r.tile)?nameTile(r.tile):r.detail;
    s.roundHistory.push({roundIndex:s.roundIndex,honba:s.honba,dealer:s.dealer,characters:s.players.map(p=>p.character),
      title:r.title,detail,scores,delta,sticks:s.sticks});
  }
  function settle(s,r,repeat){
    const p=s.players;
    const team=s.mode==='team';
    r.repeat=!team&&repeat;
    r.final=team?s.roundIndex===stages.length-1:s.mode==='single'||p.some(x=>x.score<0)||
      (s.roundIndex===3&&(!repeat||(r.type==='tsumo'||r.type==='ron'||r.type==='nagashi')&&rankOrder(s)[0]===s.dealer));
    p.forEach((player,i)=>{
      const won=(r.type==='tsumo'||r.type==='ron')&&r.winner===i;
      player.winStreak=won?(player.winStreak||0)+1:0;
    });
    const last=s.reviewFrames?.at(-1);
    if(last?.locked&&r.from!==0)s.reviewFrames.pop();
    // At the end of a match any deposits still on the table go to first place (initial seat breaks ties).
    if(r.final&&s.sticks){
      const lead=rankOrder(s)[0];
      const pot=1000*s.sticks;p[lead].score+=pot;r.delta[lead]+=pot;s.sticks=0;r.detail+=' · 供托 '+pot+' 点归首位';
    }
    s.phase='result';s.result=r;s.pending=null;cache.delete(s);
    recordRound(s);
    note(s,r.title+' · '+r.detail);
  }
  function winningPoints(s,winners,base,tsumo,from,deposit,payments){
    const delta=[0,0,0,0],honba=s.honba*(tsumo?100:300);
    for(const winner of winners){
      const dealer=winner===s.dealer;
      for(let payer=0;payer<4;payer++)if(payer!==winner&&(tsumo||payer===from)){
        const factor=tsumo?(dealer||s.dealer===payer?2:1):(dealer?6:4);
        const hand=round100(base*factor);
        delta[payer]-=hand+honba;delta[winner]+=hand+honba;
        if(payments)payments.push({from:payer,to:winner,hand,honba});
      }
    }
    delta[winners[0]]+=deposit;
    return delta;
  }
  function winDelta(s,i,base,tsumo,from){
    return winningPoints(s,[i],base,tsumo,from,s.sticks*1000);
  }
  function winSettlement(s,winners,base,tsumo,from,deposit){
    const breakdown={payments:[],deposit,recipient:winners[0]};
    const delta=winningPoints(s,winners,base,tsumo,from,deposit,breakdown.payments);
    return {delta,breakdown};
  }
  function paymentBreakdown(s,r){
    if(r.breakdown)return r.breakdown;
    // Older result saves include the four deltas. Their sum is the table's awarded deposit.
    if(r.winner==null||!r.scoring?.base||r.delta?.length!==4)return null;
    const deposit=r.delta.reduce((sum,n)=>sum+n,0);
    if(deposit<0||deposit%1000!==0)return null;
    const previous=winSettlement(s,r.winners||[r.winner],r.scoring.base,r.type!=='ron',r.from,deposit);
    return previous.delta.every((n,j)=>n===r.delta[j])?previous.breakdown:null;
  }
  function finishWin(s,i,t,tsumo,from,kan=null){
    const score=winScore(s,i,t,tsumo,{kanType:kan});
    if(!score)throw Error('不成立的和牌');
    const {delta,breakdown}=winSettlement(s,[i],score.base,tsumo,from,s.sticks*1000);
    s.sticks=0;delta.forEach((d,j)=>s.players[j].score+=d);
    const type=tsumo?'tsumo':'ron';
    const decision=s.reviewFrames?.at(-1);
    if(!tsumo&&from===0&&!kan&&decision?.tile===t)decision.kind='dealIn';
    settle(s,{type,winner:i,from:tsumo?null:from,tile:t,scoring:score,delta,breakdown,tenpai:[],
      title:names[s.players[i].character]+' · '+(tsumo?'自摸':'荣和'),detail:(tsumo?'自摸':names[s.players[from].character]+'放铳')+' · '+nameTile(t)},i===s.dealer);
  }
  function restoreWinScoring(s){
    const r=s.result;
    if(r?.scoring?.limit!=='累计役满'||(r.type!=='ron'&&r.type!=='tsumo'))return;
    // Repair the old label using the multipliers that determined the saved payments.
    const score=winScore(s,r.winner,r.tile,r.type==='tsumo',{doubleYakuman:false});
    if(score?.limit==='役满'&&score.base===r.scoring.base)r.scoring=score;
  }
  function finishNagashi(s){
    const eligible=s.players.map((p,i)=>i).filter(i=>{
      const p=s.players[i];
      return closed(p)&&p.river.length&&p.river.every(d=>terminal(d.tile)&&!d.called);
    }).sort((a,b)=>seatWind(s,a)-seatWind(s,b));
    if(!eligible.length)return false;
    const {delta,breakdown}=winSettlement(s,eligible,2000,true,null,s.sticks*1000);
    s.sticks=0;
    delta.forEach((d,i)=>s.players[i].score+=d);
    settle(s,{type:'nagashi',winner:eligible[0],winners:eligible,from:null,tile:null,
      scoring:{han:5,fu:0,yaku:[['流局满贯',5]],base:2000,limit:'满贯'},delta,breakdown,tenpai:[],
      title:'流局满贯',detail:eligible.map(i=>names[s.players[i].character]).join('、')+' · 全部弃牌均为未被鸣走的幺九牌'},eligible.includes(s.dealer));
    return true;
  }
  function finishDraw(s,abort=''){
    const tenpai=[],delta=[0,0,0,0];
    if(!abort){
      if(finishNagashi(s))return;
      s.players.forEach((p,i)=>{if(Rules.waits(p.hand,p.calls).length)tenpai.push(i)});
      if(tenpai.length&&tenpai.length<4){
        for(let i=0;i<4;i++)delta[i]=tenpai.includes(i)?3000/tenpai.length:-3000/(4-tenpai.length);
        delta.forEach((d,j)=>s.players[j].score+=d);
      }
    }
    settle(s,{type:abort?'abort':'draw',winner:null,from:null,tile:null,scoring:null,delta,tenpai,
      title:abort||'荒牌流局',detail:abort?'途中流局':tenpai.length?tenpai.map(i=>names[s.players[i].character]).join('、')+'听牌':'全员未听'},Boolean(abort)||tenpai.includes(s.dealer));
  }
  function chooseReact(s,i,a){
    const p=s.players[i],ron=a.find(x=>x.type==='ron');if(ron)return ron;
    if(!a.length)return null;
    const old=Rules.shanten(p.hand,p.calls),style=PlayerStyles[p.character];
    const threatened=cpuThreats(s,i).length>0;
    const folding=threatened && lastRound(s) && rankOrder(s)[0]===i;
    let selected=null,best=-Infinity;
    for(const op of a){
      const t=op.tile,rest=minus(p.hand,takeList(op.tiles,t)),calls=[...p.calls,op];
      const valued=v=>v>=31||v===27||v===27+seatWind(s,i);
      const hasValue=calls.some(c=>c.type!=='chi'&&valued(c.tiles[0]))||p.hand.some(v=>valued(v)&&p.hand.filter(n=>n===v).length>=3);
      const noTerminals=calls.every(c=>c.tiles.every(x=>!terminal(x)))&&rest.filter(terminal).length<=1;
      const suitSet=new Set(calls.flatMap(c=>c.tiles).filter(x=>x<27).map(x=>Math.floor(x/9)));
      const flush=suitSet.size<=1&&[0,1,2].some(k=>(!suitSet.size||suitSet.has(k))&&rest.filter(x=>x<27&&Math.floor(x/9)!==k).length<=1);
      if(!hasValue&&!noTerminals&&!flush)continue;
      const f=forbidden(t,op.tiles,op.type);
      const kan=op.type==='minkan';
      const cuts=kan?[rest]:unique(rest).filter(x=>!f.includes(x)).map(x=>minus(rest,[x]));
      const d=Math.min(...cuts.map(h=>Rules.shanten(h,calls)));
      if(d>old||d===old&&!kan)continue;
      if(threatened&&(folding||d>0||kan))continue;
      if(kan&&wouldAbortOnKan(s,i))continue;
      // Opening sacrifices riichi. Never do that for a tenpai shape without
      // a live yaku. The discard is already visible in the discarder’s river.
      if(d===0){
        const seen=visible(s,i),ctx={seat:seatWind(s,i),round:0};
        if(!cuts.some(h=>Rules.waits(h,calls).some(t=>seen[t]<4&&Rules.score(h.concat(t),calls,t,ctx))))continue;
      }
      const honorSet=op.type!=='chi'&&valued(t);
      if(closed(p)&&!lastRound(s)&&!honorSet&&!kan){
        // Players who seek closed hands can decline even an early cheap
        // tenpai; frequent callers still require a route to a yaku above.
        const early=p.river.length<5&&s.wall.length>48;
        const pairs=count(p.hand).filter(n=>n>=2).length;
        if(p.character==='haru'&&pairs>=4)continue;
        if(style.call===-2&&(early||d>0&&s.wall.length>20))continue;
        if(style.call===-1&&d>0&&(early||d>1))continue;
        if(style.call===0&&d>1&&early&&!hasValue)continue;
        if(style.call===1&&d>2&&early&&!hasValue)continue;
      }
      // Do not give up a closed hand for a speculative open kan.
      if(kan&&closed(p)&&p.character!=='saki'&&d>0)continue;
      const value=-10*d+(kan?(p.character==='saki'?4:style.call-style.guard):0)+(honorSet?2:0);
      if(value>best){best=value;selected=op}
    }
    return selected;
  }
  function resolve(s,humanChoice){
    const q=s.pending,i=q.seat,p=s.players[i],choices=[];
    for(let k=1;k<=3;k++){
      const j=(i+k)%4,a=reactionOptions(s,j);
      const op=j===0?humanChoice:chooseReact(s,j,a);
      if(op&&op.type!=='pass')choices.push([j,op]);
      if(!op||op.type!=='ron'){
        // A skipped tile that completes the shape also causes temporary furiten when no yaku existed.
        const other=s.players[j];
        if(!q.kan&&!other.furiten&&!other.riichiFuriten&&Rules.shanten(other.hand,other.calls)===0&&Rules.waits(other.hand,other.calls).includes(q.tile)
           ||q.kan&&a.some(x=>x.type==='ron')){
          if(!other.furiten&&!other.riichiFuriten)other.missedWait=q.tile;
          other.furiten=true;if(other.riichi)other.riichiFuriten=true;
        }
      }
    }
    const win=choices.find(([,op])=>op.type==='ron');
    if(win){finishWin(s,win[0],q.tile,false,i,q.kan);return}
    if(q.kan){applyKan(s,i,q.kan,q.tile);return}
    if(q.declare){
      p.riichi=true;p.doubleRiichi=p.river.length===1&&!s.interrupted;p.ippatsu=true;p.score-=1000;s.sticks++;
      const sealer=s.players.find(o=>o.ward&&o.wardTarget===i);
      if(sealer&&!p.armed){
        sealer.ward=false;sealer.wardTarget=null;sealer.skillStatus='missed';
        sealer.intel=names[p.character]+'已立直，无法再发动技能，封印解除。';
        note(s,sealer.intel);
      }
    }
    if(isFourKanAbort(s)){finishDraw(s,'四杠散了');return}
    const meld=choices.find(([,op])=>op.type==='pon'||op.type==='minkan')||choices.find(([,op])=>op.type==='chi');
    if(meld){applyMeld(s,meld[0],meld[1]);return}
    if(s.players.every(x=>x.riichi)){finishDraw(s,'四家立直');return}
    if(!s.interrupted&&q.tile>=27&&q.tile<=30&&s.players.every(x=>x.river.length===1&&x.river[0].tile===q.tile)){finishDraw(s,'四风连打');return}
    if(!s.wall.length){finishDraw(s);return}
    s.turn=nextSeat(i);s.phase='draw';s.pending=null;cache.delete(s);
  }
  function next(s){
    if(s.phase!=='result')return false;
    if(!Array.isArray(s.roundHistory))recordRound(s);
    if(s.result.final){s.phase='over';cache.delete(s);return true}
    if(s.mode!=='team'&&(s.result.type==='draw'||s.result.type==='abort'||s.result.repeat))s.honba++;
    else s.honba=0;
    if(!s.result.repeat){s.dealer=nextSeat(s.dealer);s.roundIndex++}
    setup(s);return true;
  }
  function execute(s,i,op,handIndex=op.handIndex){
    if(op.type==='skill')activate(s,i);
    else if(op.type==='keepTop'||op.type==='sendBottom')resolveJun(s,i,op.type==='sendBottom');
    else if(op.type==='tsumo')finishWin(s,i,op.tile,true,null);
    else if(op.type==='kyuushu')finishDraw(s,'九种九牌');
    else if(op.type==='ankan'||op.type==='kakan')declareKan(s,i,op);
    else discard(s,i,op.tile,op.type==='riichi',handIndex);
  }
  function act(s,requested){
    if(!requested)return false;
    const op=actions(s).find(a=>a.type===requested.type&&(requested.tile===undefined||a.tile===requested.tile)&&
      (!a.tiles||!requested.tiles||a.tiles.join()===requested.tiles.join()));
    if(!op)return false;
    const handIndex=requested.handIndex;
    if(handIndex!==undefined){
      if(op.type!=='discard'&&op.type!=='riichi')return false;
      if(!Number.isInteger(handIndex)||s.players[0].hand[handIndex]!==op.tile)return false;
      if(op.handIndex!==undefined&&op.handIndex!==handIndex)return false;
    }
    if(op.type==='next')return next(s);
    if(s.phase==='react')resolve(s,op);
    else execute(s,0,op,handIndex);
    return true;
  }
  const lastRound=s=>s.mode==='single'||s.roundIndex===(s.mode==='team'?4:3);
  function expensiveMelds(s,player){
    const open=player.calls.filter(m=>m.type!=='ankan');
    if(open.length<2)return false;
    const tiles=player.calls.flatMap(m=>m.tiles);
    const bonuses=s.dora.map(Rules.nextDora);
    const visibleDora=bonuses.reduce((sum,bonus)=>sum+tiles.filter(t=>t===bonus).length,0);
    const dragonSets=player.calls.filter(m=>m.type!=='chi'&&m.tiles[0]>=31).length;
    const suits=new Set(tiles.filter(t=>t<27).map(t=>Math.floor(t/9)));
    return visibleDora>=3||dragonSets>=2||(open.length>=3&&suits.size<=1);
  }
  function cpuThreats(s,i){
    if(s.difficulty==='casual')return [];
    const id=s.players[i].character;
    const checkMelds=s.difficulty==='expert'||lastRound(s)||id==='tomoe'||id==='sae';
    return s.players.filter((other,j)=>j!==i && (other.riichi || s.pending?.seat===j&&s.pending.declare ||
      checkMelds&&expensiveMelds(s,other)));
  }
  function liveWaitCount(hand,calls,seen){
    return Rules.waits(hand,calls).reduce((total,t)=>total+4-seen[t],0);
  }
  function wouldAbortOnKan(s,i){
    return s.kans.length===3&&s.kans.some(seat=>seat!==i);
  }
  function chooseKan(s,i,options){
    const kans=options.filter(op=>op.type==='ankan'||op.type==='kakan');
    if(!kans.length||wouldAbortOnKan(s,i))return;
    const p=s.players[i],seen=visible(s,i),threatened=cpuThreats(s,i).length>0;
    const before=options.filter(a=>a.type==='discard').map(a=>minus(p.hand,[a.tile]));
    const nearest=Math.min(...before.map(h=>Rules.shanten(h,p.calls)));
    const locked=lastRound(s)&&rankOrder(s)[0]===i;
    const prefersKan=p.character==='saki';
    if(threatened&&(nearest>0||locked))return;
    if(!prefersKan&&s.difficulty==='expert'&&nearest>1&&s.wall.length<20)return;

    const currentOuts=nearest===0?Math.max(...before.map(h=>liveWaitCount(h,p.calls,seen))):0;
    for(const op of kans){
      if(threatened&&(op.type==='kakan'||!prefersKan))continue;
      const t=op.tile, quad={type:op.type,tiles:[t,t,t,t]};
      const concealed=op.type==='ankan';
      const hand=minus(p.hand,concealed?quad.tiles:[t]);
      const calls=concealed?p.calls.concat(quad):p.calls.map(m=>m.type==='pon'&&m.tiles[0]===t?quad:m);
      // Compare the guaranteed shape before drawing an unknown supplement.
      if(Rules.shanten(hand,calls)>nearest)continue;
      if(currentOuts>0){
        const remaining=liveWaitCount(hand,calls,seen);
        if(!remaining||remaining+(prefersKan?1:0)<currentOuts)continue;
      }
      return op;
    }
  }
  function waitValue(s,i,tile,rest,seen){
    const p=s.players[i],waits=Rules.waits(rest,p.calls);
    const furiten=waits.includes(tile)||p.river.some(d=>waits.includes(d.tile));
    const ctx={seat:seatWind(s,i),round:0,dora:s.dora,
      riichi:closed(p)&&p.score>=1000&&s.wall.length>=4};
    let live=0,ronOuts=0,points=0;
    for(const wait of waits){
      const copies=4-seen[wait];
      if(!copies)continue;
      const hand=rest.concat(wait);
      const ron=!furiten&&Rules.score(hand,p.calls,wait,ctx);
      const score=ron||Rules.score(hand,p.calls,wait,{...ctx,tsumo:true});
      if(!score)continue;
      live+=copies;
      if(ron)ronOuts+=copies;
      points+=copies*score.base;
    }
    if(!live)return -50;
    const style=PlayerStyles[p.character];
    const pointsBias=p.character==='takami'&&s.wall.length>32?1:style.value;
    const weight=Math.max(pointsBias,s.difficulty==='expert'?1:0);
    const narrow=p.character==='hisa'&&waits.length===1&&terminal(waits[0])&&ronOuts>=2;
    const wide=waits.length>1&&live>=4;
    const prefersWide=p.character==='nodoka'||p.character==='mutsuki'||p.character==='aislinn';
    const ronBonus=p.character==='hiroe'||p.character==='ako'?ronOuts*.5:0;
    return live+ronOuts+(ronOuts?0:-6)+weight*Math.min(6,points/live/500)+ronBonus+
      (narrow?2:0)+(wide&&prefersWide?1:0);
  }
  function hasDrawTarget(id,hand,seen){
    const c=count(hand);
    if(id==='kaori')return c.some((n,t)=>n===2&&terminal(t)&&seen[t]<4);
    if(id==='sumiyo')return c.some((n,t)=>n===1&&t>=27&&seen[t]<4);
    if(id==='kinue')return c.some((_,t)=>fillsGap(t,c)&&seen[t]<4);
    return false;
  }
  // Shape preferences only break close choices. They never change a legal
  // move, the distance to tenpai in a quiet hand, or the contents of the wall.
  function preference(s,i,tile,rest,seen,order,quiet){
    const p=s.players[i],id=p.character;
    const pair=()=>rest.includes(tile);
    const safeAgainst=j=>quiet&&s.players[j].river.some(d=>d.tile===tile);
    const keepSafe=j=>!pair()&&safeAgainst(j)?-1:0;
    const adjacent=()=>rest.some(t=>Math.floor(t/9)===Math.floor(tile/9)&&Math.abs(t-tile)===1);
    switch(id){
      case 'saki':return rest.filter(t=>t===tile).length===2?-4:0;
      case 'kuro':return s.dora.some(t=>Rules.nextDora(t)===tile)?-5:0;
      case 'yuu':return warm(tile)?-1:0;
      case 'kaori':return terminal(tile)&&pair()&&seen[tile]<4?-1.5:0;
      case 'hatsumi':return tile>=28&&tile<=30&&tile!==27+seatWind(s,i)&&seen[tile]<4?
        (seatWind(s,i)===3?-2:-1):0;
      case 'komaki':return terminal(tile)&&!pair()&&closed(p)&&unique(p.hand.filter(terminal)).length>=7?-1.5:0;
      case 'kasumi':{
        const suit=dominantSuit(p),inSuit=t=>Math.floor(t/9)===suit;
        const tiles=p.hand.concat(p.calls.flatMap(m=>m.tiles));
        return inSuit(tile)&&tiles.filter(inSuit).length>=7?-1.5:0;
      }
      case 'arata':return tile>=9&&tile<18&&(adjacent()||pair())?-1:0;
      case 'aislinn':return tile<27&&adjacent()?-.75:0;
      case 'mutsuki':return tile<27&&!terminal(tile)&&rest.some(t=>Math.abs(t-tile)===1&&!terminal(t))?-1:0;
      case 'izumi':return !terminal(tile)?-.75:0;
      case 'haru':return !p.calls.length&&rest.filter(t=>t===tile).length===1?-2:0;
      case 'seika':return pair()&&seen[tile]<4?-1:0;
      case 'yuuko':return (tile>=31||tile===27||tile===27+seatWind(s,i))&&pair()&&seen[tile]<4?-2:0;
      case 'sumiyo':return tile>=27&&pair()&&seen[tile]<4?-1:0;
      case 'kurumi':return tile>=27&&!s.players[nextSeat(i)].riichi ? .5 : 0;
      case 'hiroko':return keepSafe(order.filter(j=>j!==i).sort((a,b)=>s.players[b].river.length-s.players[a].river.length)[0]);
      case 'sumire':return keepSafe(order[0]===i?order[1]:order[order.indexOf(i)-1]);
      case 'miharu':return keepSafe(order.find(j=>j!==i));
      case 'mihoko':case 'mako':case 'kyouko':case 'sae':case 'ryuuka':case 'momoko':
        return pair()?0:-.5*order.filter(j=>j!==i&&safeAgainst(j)).length;
      default:return 0;
    }
  }
  function chooseDiscard(s,i,a){
    const p=s.players[i],base=a.filter(x=>x.type==='discard');
    if(p.riichi||base.length===1)return base[0].tile;
    const threats=cpuThreats(s,i),expert=s.difficulty==='expert',casual=s.difficulty==='casual';
    const order=rankOrder(s),final=lastRound(s);
    const protectLead=final&&order[0]===i;
    const chasing=expert&&final&&order[3]===i&&s.players[order[2]].score>p.score;
    const seen=visible(s,i),style=PlayerStyles[p.character];
    const advice=p.hint?.tile??p.passiveHint?.tile;
    const bonuses=s.dora.map(Rules.nextDora);
    const candidates=base.map(({tile})=>{
      const rest=minus(p.hand,[tile]),distance=Rules.shanten(rest,p.calls);
      return {tile,rest,distance};
    });
    const closest=Math.min(...candidates.map(row=>row.distance));
    let safety=0;
    if(threats.length){
      // Set a single safety premium before comparing the cuts. A more
      // distant hand should never earn more safety for the same genbutsu.
      safety=closest>=2?115:closest===1?58:4;
      safety*=1+.24*style.guard;
      if(p.character==='shizuno'&&s.wall.length<=12)safety*=.65;
      if(p.character==='koromo'&&s.wall.length<=24)safety*=.65;
      if(expert&&s.wall.length<=12&&closest>0)safety+=25;
      if(protectLead)safety=155;
      else if(chasing)safety=8;
    }
    let best=-Infinity,bestShape=-Infinity,choice=base[0].tile;
    for(const {tile,rest,distance} of candidates){
      if(!threats.length&&distance>closest)continue;
      // In a quiet hand, prefer speed. At tenpai compare live, legal outs.
      let value=-100*distance;
      if(distance===0)value+=waitValue(s,i,tile,rest,seen);
      else if(!casual||p.character==='nodoka'){
        let kinds=0;
        for(let draw=0;draw<34;draw++){
          if(seen[draw]<4&&Rules.shanten(rest.concat(draw),p.calls)<distance){
            value+=(4-seen[draw])/2;
            kinds++;
          }
        }
        if(p.character==='tomoki'||p.character==='shiromi')value+=kinds*.2;
      }
      if(threats.length){
        const safeAgainst=threats.filter(o=>o.river.some(d=>d.tile===tile)).length;
        value+=safety*safeAgainst/threats.length;
        if(tile>=27)value+=seen[tile];
        if(expert&&safeAgainst<threats.length&&tile<27&&tile%9>=3&&tile%9<=5)value-=2;
      }
      // A skill can break close decisions; a defensive tip alone cannot dismantle a ready hand.
      if(tile===advice)value+=p.character==='yumi'&&threats.length?35:2;
      if(p.armed&&hasDrawTarget(p.character,rest,seen))value+=2;
      if(bonuses.includes(tile))value-=expert||style.value===2?2:0;
      if(!threats.length||!protectLead)value+=preference(s,i,tile,rest,seen,order,!threats.length);
      if(p.character==='hisa'&&distance===0&&p.narrowTile===tile)value+=2;
      const valueHonor=tile>=31||tile===27||tile===27+seatWind(s,i);
      const shape=handShape(rest)-(valueHonor&&rest.includes(tile)?3:0);
      if(value>best||value===best&&shape>bestShape){
        best=value;bestShape=shape;choice=tile;
      }
    }
    return choice;
  }
  function shouldRiichi(s,i,discardTile){
    const p=s.players[i],hand=minus(p.hand,[discardTile]);
    const waits=Rules.waits(hand,p.calls),seen=visible(s,i);
    const permanentFuriten=waits.includes(discardTile)||p.river.some(d=>waits.includes(d.tile));
    const live=waits.reduce((total,t)=>total+4-seen[t],0);
    if(!live||permanentFuriten)return false;
    if(!lastRound(s)){
      const id=p.character,style=PlayerStyles[id],ctx={seat:seatWind(s,i),round:0,dora:s.dora};
      let ron=0,high=0;
      for(const t of waits){
        const copies=4-seen[t];
        if(copies<=0)continue;
        const score=Rules.score(hand.concat(t),p.calls,t,ctx);
        if(!score)continue;
        ron+=copies;
        if(score.base>=2000)high+=copies;
      }
      // With no ordinary ron, declaring supplies the missing yaku. With
      // yaku, compare the value of keeping future discards flexible.
      if(!ron)return true;
      if(s.players.filter(o=>o.riichi).length===3)return false;
      const threats=cpuThreats(s,i).length;
      const first=p.river.length<5,late=s.wall.length<=24;
      const deficit=Math.max(...s.players.map(o=>o.score))-p.score;
      let push=2+style.riichi+(live>=5?1:live<=2?-1:0);
      if(ron*2<live)push+=2;
      if(high*2>=live)push-=2;
      if(s.difficulty==='casual')push++;
      if(threats)push-=threats+(s.difficulty==='expert'?1:0)+style.guard*.5;
      if(s.wall.length<12)push--;
      if(id==='toyone'&&s.players.some(o=>o.riichi))push+=3;
      if(id==='hisa'&&live<=3)push++;
      if(id==='teru'&&(s.dealer===i||p.winStreak>0))push++;
      if(id==='suzu'&&p.river.length>=4)push++;
      if(id==='seika'&&deficit>0||id==='kana'&&deficit>=8000)push+=2;
      if(id==='koromo'&&late||id==='yuuki'&&first||id==='awai'&&first)push++;
      return push>=1;
    }
    if(s.difficulty==='casual')return true;
    const scores=s.players.map(player=>player.score),place=rankOrder(s,scores).indexOf(i);
    const afterDeposit=scores.slice();afterDeposit[i]-=1000;
    const risksPlace=rankOrder(s,afterDeposit).indexOf(i)>place;
    const context={seat:seatWind(s,i),round:0,dora:s.dora};
    let damaRonOuts=0,betterOutcomes=0,outcomes=0,damaCanClimb=false;
    // Each possible payment is projected from public scores. A successful declarer
    // recovers their own stick, so the net winning delta uses the existing pot.
    function placeAfterWin(base,tsumo,from){
      const delta=winDelta(s,i,base,tsumo,from);
      return rankOrder(s,scores.map((score,j)=>score+delta[j])).indexOf(i);
    }
    for(const tile of waits){
      const copies=4-seen[tile];
      if(copies<=0)continue;
      const complete=hand.concat(tile);
      for(const tsumo of [false,true]){
        const dama=Rules.score(complete,p.calls,tile,{...context,tsumo});
        if(!tsumo&&dama)damaRonOuts+=copies;
        const declared=Rules.score(complete,p.calls,tile,{...context,tsumo,riichi:true});
        if(!declared)continue;
        const payers=tsumo?[i]:[0,1,2,3].filter(j=>j!==i);
        for(const from of payers){
          const quietPlace=dama?placeAfterWin(dama.base,tsumo,from):place;
          if(quietPlace<place)damaCanClimb=true;
          if(placeAfterWin(declared.base,tsumo,from)<quietPlace)betterOutcomes+=copies;
          outcomes+=copies;
        }
      }
    }
    if(!damaRonOuts)return true;
    // A placement lost to the deposit needs more than a single unlikely payer/wait.
    if(betterOutcomes && (!risksPlace||betterOutcomes*4>=outcomes))return true;
    if(damaRonOuts*2<live && !risksPlace)return true;
    // Fourth with no ordinary route up can still gain from ippatsu or unknown ura.
    return place===3&&!damaCanClimb;
  }
  function timeForSkill(s,i,kan){
    const p=s.players[i],id=p.character,turn=p.river.length;
    if(id==='saki')return !!kan||!wouldAbortOnKan(s,i)&&count(p.hand).some((n,t)=>n===3&&visible(s,i)[t]<4);
    if(id==='sae'||id==='shizuno'||id==='awai')return true;
    const danger=cpuThreats(s,i).length>0;
    if(id==='mako'||id==='sumire'||id==='tomoe')return danger||turn>=7;
    if(id==='yuuki'||id==='izumi')return turn>=1||Rules.shanten(p.hand,p.calls)<=1;
    if(id==='kuro'&&!s.dora.some(t=>visible(s,i)[Rules.nextDora(t)]<4))return false;
    if(id==='kaori')return Rules.shanten(p.hand,p.calls)===0||hasDrawTarget(id,p.hand,visible(s,i));
    if(id==='kinue'&&!hasDrawTarget(id,p.hand,visible(s,i)))return false;
    if(danger||turn>=4||Rules.shanten(p.hand,p.calls)<=1)return true;
    if(['jun','teru','mihoko','momoko','ryuuka','touka','nodoka','kana'].includes(id))return false;
    return turn>=2||['kinue','yuuko','toki','komaki'].includes(id);
  }
  function shouldBury(s,i){
    // Jun only sees the revealed tile and public information about the next seat.
    const top=s.wall.at(-1),next=nextSeat(i),other=s.players[next];
    if(s.dora.some(t=>Rules.nextDora(t)===top))return true;
    if(other.riichi)return !other.river.some(d=>d.tile===top);
    if(top>=27)return top>=31||top===27||top===27+seatWind(s,next);
    return !terminal(top)||other.calls.some(c=>Math.floor(c.tiles[0]/9)===Math.floor(top/9));
  }
  function step(s,auto=false){
    if(s.phase==='draw'){draw(s,s.turn);return true}
    if(s.phase==='react'){
      const options=reactionOptions(s,0);
      if(options.length&&!auto)return false;
      resolve(s,auto?chooseReact(s,0,options):null);return true;
    }
    if(s.phase!=='discard'||(s.turn===0&&!auto))return false;
    const i=s.turn,p=s.players[i],a=normalOptions(s,i);
    if(p.junChoice){resolveJun(s,i,shouldBury(s,i));return true}
    const win=a.find(x=>x.type==='tsumo')||a.find(x=>x.type==='kyuushu'&&Rules.shanten(p.hand,p.calls)>=3);
    if(win){execute(s,i,win);return true}
    const kan=chooseKan(s,i,a);
    if(a.some(x=>x.type==='skill')&&timeForSkill(s,i,kan)){
      activate(s,i);
      if(p.junChoice)resolveJun(s,i,shouldBury(s,i));
    }
    if(kan){execute(s,i,kan);return true}
    const tile=chooseDiscard(s,i,a);
    const declaration=a.find(x=>x.type==='riichi'&&x.tile===tile);
    const op=declaration&&shouldRiichi(s,i,tile)?declaration:a.find(x=>x.type==='discard'&&x.tile===tile);
    execute(s,i,op);return true;
  }
  return {start,actions,act,step,next,seatWind,rankOrder,visible,skillReason,paymentBreakdown,winDelta,restoreWinScoring,
    stageName,school,optionsFor};
})();
