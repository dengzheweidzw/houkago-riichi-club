const Game = (() => {
  const cast = ROSTER.map(c=>c.id);
  const names = Object.fromEntries(ROSTER.map(c=>[c.id,c.name]));
  const titles = Object.fromEntries(ROSTER.map(c=>[c.id,c.skill]));
  const tactical = new Set(['hisa','mako','mihoko','teru','sumire','toki','ryuuka','tomoe','haru','sera','hiroe','kyouko','yuuko',
    'shiromi','kurumi','tomoki','hiroko','miharu']);
  const drawPowers = {saki:4,yuuki:3,koromo:4,kana:5,kuro:6,yuu:5,komaki:5,hatsumi:3,kasumi:5,arata:5,kinue:4,suzu:4,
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
  function note(s,str){s.log.push(str);if(s.log.length>70)s.log.shift()}
  function start(opts={}) {
    const roster=lineup(opts);
    const mode=opts.mode==='east'?'east':'single';
    const randomStart=mode==='single' && opts.randomStart===true;
    const initialDealer=randomStart?Math.floor(Math.random()*4):0;
    const s={version:1,mode,skills:opts.skills!==false,randomStart,initialDealer,
      dealer:initialDealer,roundIndex:0,honba:0,sticks:0,players:roster.map(character=>({character,score:25000})),roundHistory:[],log:[]};
    setup(s);return s;
  }
  function setup(s){
    cache.delete(s);
    s.handStartScores=s.players.map(p=>p.score);
    const deck=Array.from({length:136},(_,i)=>Math.floor(i/4));
    for(let i=135;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    const dead=deck.splice(-14);
    s.rinshan=dead.slice(0,4); s.ind=[];s.ura=[];
    for(let i=4;i<14;i+=2){s.ind.push(dead[i]);s.ura.push(dead[i+1])}
    s.dora=s.ind.slice(0,1);s.deadUsed=[];s.kans=[];s.interrupted=false;s.pending=null;
    s.lastDiscard=null;s.phase='draw';s.turn=s.dealer;s.result=null;s.log=[];
    for(const p of s.players){
      Object.assign(p,{hand:sort(deck.splice(-13)),calls:[],river:[],riichi:false,doubleRiichi:false,
        ippatsu:false,furiten:false,riichiFuriten:false,missedWait:null,skillUsed:false,armed:false,drawn:null,
        rinshanDraw:false,drawEffect:null,drawCount:0,hint:null,intel:null,veiled:false,ward:false,wardTarget:null,focusSuit:null,forbid:[]});
    }
    s.wall=deck;note(s,'东'+['一','二','三','四'][s.roundIndex]+'局开局 · '+names[s.players[s.dealer].character]+'坐庄');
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
  function drawPreference(s,i){
    const p=s.players[i],counts=count(p.hand);
    switch(p.character){
      case 'kuro':{
        const bonuses=s.dora.map(Rules.nextDora);
        return t=>bonuses.includes(t)?0:-1;
      }
      case 'yuu':return t=>warm(t)?0:-1;
      case 'komaki':return t=>terminal(t)&&!counts[t]?0:-1;
      case 'kasumi':return t=>Math.floor(t/9)===p.focusSuit?0:-1;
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
  function usefulDraw(s,i,candidates,rinshan,preference){
    const p=s.players[i];
    let best=0,bestPriority=-1,bestVal=-Infinity;
    for(let k=0;k<candidates.length;k++){
      const t=candidates[k],priority=preference(t);
      if(priority<0||priority<bestPriority)continue;
      const h=[...p.hand,t],distance=Rules.shanten(h,p.calls);
      const win=distance<0&&Rules.score(h,p.calls,t,{tsumo:true,rinshan,riichi:p.riichi,seat:seatWind(s,i),round:0,last:!rinshan&&s.wall.length===1,dora:s.dora});
      const v=(win?10000+(p.character==='kana'?win.base:0):0)-distance*100+handShape(h);
      if(priority>bestPriority||v>bestVal){best=k;bestPriority=priority;bestVal=v}
    }
    return best;
  }
  function draw(s,i,rinshan=false){
    if(!s.wall.length){finishDraw(s);return}
    cache.delete(s);
    const p=s.players[i],pile=rinshan?s.rinshan:s.wall;
    let n=1;
    p.drawEffect=null;
    if(p.armed&&(p.character==='saki')===rinshan){
      p.armed=false;
      if(blocked(s,i))p.drawEffect='blocked';
      else{
        p.drawEffect='applied';
        n=drawPowers[p.character]||1;
        if(p.character==='hatsumi'&&seatWind(s,i)===3)n=6;
        if(p.character==='seiko')n=Math.min(5,2+p.calls.filter(m=>m.type!=='ankan').length);
        note(s,names[p.character]+'的「'+titles[p.character]+'」生效');
      }
    }
    const preference=p.drawEffect==='applied'?drawPreference(s,i):null;
    const offset=n===1?0:usefulDraw(s,i,pile.slice(-n).reverse(),rinshan,preference);
    const end=pile.length-1;
    [pile[end],pile[end-offset]]=[pile[end-offset],pile[end]];
    if(preference&&preference(pile[end])<0)p.drawEffect='ordinary';
    const tile=pile.pop();
    if(rinshan)s.deadUsed.push(s.wall.shift());
    sort(p.hand);p.hand.push(tile);p.drawn=tile;p.drawCount++;p.rinshanDraw=rinshan;
    p.furiten=false;p.forbid=[];p.hint=null;
    if(!p.ward&&!p.veiled)p.intel=null;
    s.turn=i;s.phase='discard';s.pending=null;
  }
  // An empty reason is the game's permission to activate. The table displays the same result.
  function skillReason(s,i){
    return memo(s,'skill-status'+i,()=>{
      const p=s.players[i],id=p.character,n=s.wall.length;
      if(!s.skills)return '本场未启用技能';
      if(s.result||s.phase==='over')return '本局已结束';
      if(p.ward)return p.wardTarget==null?'结界守护中':'封锁中 · '+names[s.players[p.wardTarget].character];
      if(p.veiled)return '已隐身 · 待舍牌';
      if(p.armed)return id==='saki'?'已发动 · 待开杠':'已发动 · 待摸牌';
      if(p.skillUsed){
        if(p.drawEffect && p.drawn!=null){
          const status={applied:'生效',ordinary:'照常摸牌',blocked:'被结界抵消'}[p.drawEffect];
          if(status)return status+' · 摸入'+nameTile(p.drawn);
        }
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
        case 'kana':return s.players.every(o=>o.score>=p.score)?'':'需处于末位或并列末位';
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
    defender.ward=false;defender.wardTarget=null;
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
    else if(id==='jun'){s.wall.unshift(s.wall.pop());p.intel='原本位于山顶的牌已移到活牌山底。'}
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
      const suits=[0,0,0];
      for(const tile of p.hand.concat(p.calls.flatMap(m=>m.tiles)))if(tile<27)suits[Math.floor(tile/9)]++;
      p.focusSuit=suits.indexOf(Math.max(...suits));p.armed=true;
      p.intel='一色结界已锁定'+['万','筒','索'][p.focusSuit]+'子，下次普通摸牌时生效。';
    }
    else p.armed=true;
    cache.delete(s);
  }
  function normalOptions(s,i){
    return memo(s,'own'+i,()=>{
      const p=s.players[i],a=[],drawn=p.drawn;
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
  function discard(s,i,t,declare,handIndex){
    const p=s.players[i];
    const drawnIndex=p.drawn===null?-1:p.hand.length-1;
    // A tile-only decision (AI or auto-discard) uses the drawn copy when it matches.
    const index=handIndex??(drawnIndex>=0&&p.hand[drawnIndex]===t?drawnIndex:p.hand.indexOf(t));
    if(index<0||p.hand[index]!==t)throw Error('缺少牌');
    const tsumogiri=drawnIndex>=0&&index===drawnIndex;
    p.hand.splice(index,1);sort(p.hand);
    p.ippatsu=false;p.drawn=null;p.drawEffect=null;p.forbid=[];p.hint=null;p.rinshanDraw=false;
    p.river.push({tile:t,riichi:declare,called:false,tsumogiri});s.lastDiscard={seat:i,tile:t};
    note(s,names[p.character]+(declare?' 立直 · ':' ')+(tsumogiri?'摸切 ':'手切 ')+nameTile(t));
    s.pending={seat:i,tile:t,declare,veiled:!!p.veiled};p.veiled=false;s.phase='react';s.turn=i;cache.delete(s);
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
    s.roundHistory.push({roundIndex:s.roundIndex,honba:s.honba,dealer:s.dealer,
      title:r.title,detail,scores,delta,sticks:s.sticks});
  }
  function settle(s,r,repeat){
    const p=s.players;
    r.repeat=repeat;r.final=s.mode==='single'||p.some(x=>x.score<0)||
      (s.roundIndex===3&&(!repeat||(r.type==='tsumo'||r.type==='ron'||r.type==='nagashi')&&rankOrder(s)[0]===s.dealer));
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
    const old=Rules.shanten(p.hand,p.calls);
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
      const d=op.type==='minkan'?Rules.shanten(rest,calls):Math.min(...unique(rest).filter(x=>!f.includes(x)).map(x=>Rules.shanten(minus(rest,[x]),calls)));
      if(d>=old&&!(op.type==='minkan'&&d<=old))continue;
      const value=-10*d+(op.type==='minkan'?3:0)+(valued(t)?1:0);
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
        sealer.ward=false;sealer.wardTarget=null;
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
    if(s.result.type==='draw'||s.result.type==='abort'||s.result.repeat)s.honba++;else s.honba=0;
    if(!s.result.repeat){s.dealer=nextSeat(s.dealer);s.roundIndex++}
    setup(s);return true;
  }
  function execute(s,i,op,handIndex=op.handIndex){
    if(op.type==='skill')activate(s,i);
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
  const lastRound=s=>s.mode==='single'||s.roundIndex===3;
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
  function chooseDiscard(s,i,a){
    const p=s.players[i],base=a.filter(x=>x.type==='discard');
    if(p.riichi||base.length===1)return base[0].tile;
    if(p.hint&&base.some(op=>op.tile===p.hint.tile))return p.hint.tile;
    const final=lastRound(s);
    const threats=s.players.filter((other,j)=>j!==i&&(other.riichi||final&&expensiveMelds(s,other)));
    const protectLead=threats.length>0&&final&&rankOrder(s)[0]===i;
    const seen=visible(s,i);
    // The unrestricted attack uses the same visible-tile calculation as the efficiency hint.
    if(!threats.length&&!p.forbid.length)return Rules.hint(p.hand,p.calls,seen).tile;

    const candidates=base.map(({tile})=>{
      const rest=minus(p.hand,[tile]),distance=Rules.shanten(rest,p.calls);
      return {tile,rest,distance};
    });
    const closest=Math.min(...candidates.map(row=>row.distance));
    let best=-Infinity,bestShape=-Infinity,choice=base[0].tile;
    for(const {tile,rest,distance} of candidates){
      if(!threats.length&&distance>closest)continue;
      let outs=0;
      for(let draw=0;draw<34;draw++){
        if(seen[draw]<4&&Rules.shanten(rest.concat(draw),p.calls)<distance)outs+=4-seen[draw];
      }
      // Four more unseen improving tiles contribute one point against the defensive bonuses.
      let value=-100*distance+outs/4;
      if(threats.length&&(distance>0||protectLead)){
        const safety=protectLead?140:distance>=2?115:18;
        for(const opponent of threats)if(opponent.river.some(d=>d.tile===tile))value+=safety;
        if(tile>=27)value+=2*seen[tile];
      }
      const valueHonor=tile>=31||tile===27||tile===27+seatWind(s,i);
      const shape=handShape(rest)-(valueHonor&&rest.includes(tile)?3:0);
      if(value>best||value===best&&shape>bestShape){
        best=value;bestShape=shape;choice=tile;
      }
    }
    return choice;
  }
  function shouldRiichi(s,i,discardTile){
    if(!lastRound(s))return true;
    const p=s.players[i],hand=minus(p.hand,[discardTile]);
    const waits=Rules.waits(hand,p.calls),seen=visible(s,i);
    const permanentFuriten=waits.includes(discardTile)||p.river.some(d=>waits.includes(d.tile));
    const scores=s.players.map(player=>player.score),place=rankOrder(s,scores).indexOf(i);
    const afterDeposit=scores.slice();afterDeposit[i]-=1000;
    const risksPlace=rankOrder(s,afterDeposit).indexOf(i)>place;
    const context={seat:seatWind(s,i),round:0,dora:s.dora};
    let live=0,damaRonOuts=0,betterOutcomes=0,outcomes=0,damaCanClimb=false;
    // Each possible payment is projected from public scores. A successful declarer
    // recovers their own stick, so the net winning delta uses the existing pot.
    function placeAfterWin(base,tsumo,from){
      const delta=winDelta(s,i,base,tsumo,from);
      return rankOrder(s,scores.map((score,j)=>score+delta[j])).indexOf(i);
    }
    for(const tile of waits){
      const copies=4-seen[tile];
      if(copies<=0)continue;
      live+=copies;
      const complete=hand.concat(tile);
      for(const tsumo of [false,true]){
        if(!tsumo&&permanentFuriten)continue;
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
    if(!live)return false;
    if(!permanentFuriten && !damaRonOuts)return true;
    // A placement lost to the deposit needs more than a single unlikely payer/wait.
    if(betterOutcomes && (!risksPlace||betterOutcomes*4>=outcomes))return true;
    if(!permanentFuriten && damaRonOuts*2<live && !risksPlace)return true;
    // Fourth with no ordinary route up can still gain from ippatsu or unknown ura.
    return place===3&&!damaCanClimb&&!permanentFuriten;
  }
  function step(s){
    if(s.phase==='draw'){draw(s,s.turn);return true}
    if(s.phase==='react'){
      if(reactionOptions(s,0).length)return false;
      resolve(s,null);return true;
    }
    if(s.phase!=='discard'||s.turn===0)return false;
    const i=s.turn,p=s.players[i],a=normalOptions(s,i);
    let op=a.find(x=>x.type==='tsumo')||a.find(x=>x.type==='kyuushu'&&Rules.shanten(p.hand,p.calls)>=3);
    const delay=['nodoka','teru','mihoko','jun','touka','momoko','ryuuka'].includes(p.character);
    if(!op&&a.some(x=>x.type==='skill')&&(!delay||p.river.length>=4||s.players.some(o=>o.riichi)))activate(s,i);
    if(!op)op=a.find(x=>x.type==='ankan'||x.type==='kakan');
    if(!op){
      const tile=chooseDiscard(s,i,a);
      const declaration=a.find(x=>x.type==='riichi'&&x.tile===tile);
      op=declaration&&shouldRiichi(s,i,tile)?declaration:a.find(x=>x.type==='discard'&&x.tile===tile);
    }
    execute(s,i,op);return true;
  }
  return {start,actions,act,step,next,seatWind,rankOrder,visible,skillReason,paymentBreakdown,restoreWinScoring};
})();
