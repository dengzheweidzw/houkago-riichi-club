const Tactical = (() => {
  const honors = ['东','南','西','北','白','发','中'], suits = ['万','筒','索'];
  const tileName = t => t < 27 ? t%9+1+suits[t/9|0] : honors[t-27];
  const wind = (s,j) => honors[(4+j-s.dealer)%4]+'家';
  const unique = a => [...new Set(a)];
  const handWithout = (hand,tile) => {const h=hand.slice(); h.splice(h.indexOf(tile),1); return h;};
  const hasRiver = (p,tile) => p.river.some(d => d.tile===tile);
  const options = p => unique(p.hand).filter(t => !p.forbid?.includes(t));
  function opponents(s,i) {
    return [0,1,2,3].map(k => (s.dealer+k)%4).filter(j => j!==i);
  }
  function leader(s,i) {
    return opponents(s,i).sort((a,b) => s.players[b].score-s.players[a].score)[0];
  }
  function target(s,i) {
    const greater = opponents(s,i).filter(j => s.players[j].score>s.players[i].score);
    return greater.sort((a,b) => s.players[a].score-s.players[b].score)[0] ?? leader(s,i);
  }
  function seenCounts(s,i) {
    const seen = Array(34).fill(0);
    for (const t of s.players[i].hand) seen[t]++;
    for (const t of s.dora) seen[t]++;
    for (const p of s.players) {
      for (const d of p.river) if (!d.called) seen[d.tile]++;
      for (const c of p.calls) for (const t of c.tiles) seen[t]++;
    }
    return seen;
  }
  function choices(s,i) {
    const p=s.players[i], visible=seenCounts(s,i);
    return options(p).map(tile => {
      const h = handWithout(p.hand,tile), shanten=Rules.shanten(h,p.calls);
      let ukeire=0;
      const improving=[];
      for (let t=0;t<34;t++) {
        if(visible[t]<4 && Rules.shanten(h.concat(t),p.calls)<shanten){
          ukeire+=4-visible[t];improving.push(t);
        }
      }
      return {tile,h,shanten,ukeire,improving};
    });
  }
  // A missed draw can still help plan this discard. Use only the owner's hand
  // and visible tiles, with the role's specialty breaking efficiency ties.
  function missAdvice(s,i){
    const p=s.players[i],seen=seenCounts(s,i),dora=unique(s.dora.map(Rules.nextDora));
    const copies=(hand,t)=>hand.filter(tile=>tile===t).length;
    const targets=hand=>{
      if(p.character==='kuro')return hand.filter(t=>dora.includes(t));
      return unique(hand).filter(t=>{
        if(seen[t]===4)return false;
        if(p.character==='sumiyo')return t>=27&&copies(hand,t)===1;
        return (t>=27||t%9===0||t%9===8)&&copies(hand,t)===2;
      });
    };
    const rows=choices(s,i);
    for(const row of rows)row.targets=targets(row.h);
    const best=rows.sort((a,b)=>a.shanten-b.shanten||b.ukeire-a.ukeire||b.targets.length-a.targets.length)[0];
    const {tile,shanten,ukeire}=best;
    const remaining=tiles=>tiles.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
    let detail;
    if(p.character==='kuro')detail='明宝牌未见张数 '+remaining(dora);
    else if(p.character==='sumiyo')detail=best.targets.length?'字牌配对余张 '+remaining(best.targets):'没有可补对的单张字牌';
    else detail=best.targets.length?'幺九对子可补刻 '+remaining(best.targets):'没有可补刻的幺九对子';
    const status=shanten===0?'听牌':shanten+' 向听';
    return {intel:'建议打'+tileName(tile)+'，'+status+'，有效牌 '+ukeire+' 张。'+detail+'。',hint:{tile,shanten,ukeire}};
  }
  function tenpaiChoices(s,i,tsumo=true) {
    const p=s.players[i], seen=seenCounts(s,i);
    if(Rules.shanten(p.hand,p.calls)>0) return [];
    const context={tsumo,seat:(i+4-s.dealer)%4,round:0,dora:s.dora};
    const result=[];
    for(const tile of options(p)){
      const h=handWithout(p.hand,tile);
      if(Rules.shanten(h,p.calls)!==0) continue;
      const waits=Rules.waits(h,p.calls), outs=[], highTiles=[];
      const furiten=waits.includes(tile)||p.river.some(d=>waits.includes(d.tile));
      if(!tsumo && (furiten||p.furiten||p.riichiFuriten))continue;
      let highest=0,remaining=0;
      for(const t of waits){
        if(seen[t]>=4)continue;
        const score=Rules.score(h.concat(t),p.calls,t,context);
        if(!score)continue;
        outs.push(t);remaining+=4-seen[t];
        if(score.base>highest){highest=score.base;highTiles.length=0;}
        if(score.base===highest)highTiles.push(t);
      }
      if(!outs.length)continue;
      result.push({tile,outs,furiten,remaining,seen,highest,highTiles});
    }
    return result;
  }
  function liveHonorPairs(s,i){
    const p=s.players[i],seen=seenCounts(s,i),ownWind=27+(i+4-s.dealer)%4;
    return unique([27,ownWind,31,32,33]).filter(t=>
      seen[t]<4 && p.hand.filter(tile=>tile===t).length===2);
  }
  // A chi needs two other tiles of a single suit. Count the current player's
  // concealed hand as known, along with every public discard, meld and indicator.
  function impossibleChi(tile,seen){
    if(tile>=27)return true;
    const suit=tile-tile%9;
    for(let low=Math.max(suit,tile-2);low<=Math.min(suit+6,tile);low++){
      if([low,low+1,low+2].every(t=>t===tile||seen[t]<4))return false;
    }
    return true;
  }
  function cannotChiDiscards(s,i){
    const p=s.players[i], next=s.players[(i+1)%4], legal=options(p);
    if(next.riichi||next.calls.length===4||!s.wall.length)return legal;
    const seen=seenCounts(s,i);
    return legal.filter(t=>impossibleChi(t,seen));
  }
  function skillReason(s,i) {
    const p=s.players[i];
    if(!p)return '席位不可用';
    if(p.riichi)return '立直后无法发动';
    if(p.drawn==null&&p.character!=='yuuko'&&p.character!=='kurumi')return '需在自己摸牌后发动';
    switch(p.character){
      case 'shiromi':return options(p).length>=2?'':'需有两种不同的合法舍牌';
      case 'tomoki':return '';
      case 'kurumi':{
        const next=s.players[(i+1)%4];
        if(!next.river.length&&!next.calls.length)return '等待下家舍牌或鸣牌';
        return cannotChiDiscards(s,i).length?'':'手中没有可确认下家无法吃的舍牌';
      }
      case 'hiroko':return opponents(s,i).some(j=>s.players[j].river.length>=3)?'':'等待一名对手舍满三张牌';
      case 'miharu':{
        const other=s.players[leader(s,i)];
        return options(p).some(t=>handWithout(p.hand,t).some(k=>hasRiver(other,k)))?'':'需能留下一张领先对手的现物';
      }
      case 'sera':
        if(!s.wall.length)return '牌山已空';
        // Both skills need a discard with at least one unseen winning draw.
      case 'hisa': return tenpaiChoices(s,i).length?'':'需能打入仍有自摸进张的听牌';
      case 'hiroe':return tenpaiChoices(s,i,false).length?'':'需能打入有未见荣和张的有役非振听听牌';
      case 'kyouko':return opponents(s,i).some(j=>s.players[j].riichi)?'':'等待对手立直';
      case 'yuuko':{
        const pairs=liveHonorPairs(s,i);
        return options(p).some(tile=>pairs.some(t=>t!==tile))?'':'需能保留一对仍有未见牌的役牌';
      }
      case 'tomoe': return opponents(s,i).some(j=>s.players[j].calls.some(m=>m.type!=='ankan'))?'':'等待对手吃、碰或明杠';
      case 'haru': {
        if(p.calls.length)return '手牌须无副露、无暗杠';
        const pairs=unique(p.hand).filter(t=>p.hand.indexOf(t)!==p.hand.lastIndexOf(t)).length;
        return pairs>=2?'':'现有 '+pairs+' 种对子，需至少 2 种';
      }
      case 'mako': return options(p).some(t=>opponents(s,i).some(j=>hasRiver(s.players[j],t)))?'':'需持有对手舍过的牌';
      case 'sumire': {
        const j=target(s,i);
        return options(p).some(t=>hasRiver(s.players[j],t))?'':'需持有'+wind(s,j)+'舍过的牌';
      }
      case 'mihoko': case 'teru': return '';
      case 'toki': return s.wall.length>=4?'':'余 '+s.wall.length+' 张，至少需 4 张';
      case 'ryuuka': return s.wall.length>=2?'':'余 '+s.wall.length+' 张，至少需 2 张';
      default: return '技能不可用';
    }
  }
  const can=(s,i)=>!skillReason(s,i);
  function cast(s,i) {
    const p=s.players[i], encode=(entry,intel)=>({intel,hint:{tile:entry.tile}});
    if(!can(s,i))return {intel:'当前无法发动。',hint:null};
    if(p.character==='hisa'){
      const routes=tenpaiChoices(s,i);
      const narrow=routes.slice().sort((a,b)=>a.remaining-b.remaining || +a.furiten-+b.furiten || b.highest-a.highest)[0];
      const wide=routes.sort((a,b)=>+a.furiten-+b.furiten || b.remaining-a.remaining || b.highest-a.highest)[0];
      const describe=e=>'打'+tileName(e.tile)+'听'+e.outs.map(tileName).join('、')+'（未见 '+e.remaining+' 张'+(e.furiten?'，振听':'')+'）';
      const canBoost=narrow.remaining<=3 && s.wall.length>0;
      const advice=canBoost && !narrow.furiten && narrow.remaining*3>=wide.remaining ? narrow : wide;
      let intel=describe(narrow)+(canBoost?'，下次普通摸牌从山顶三张找自摸。':'。');
      if(narrow.tile!==wide.tile)intel+='另可'+describe(wide)+'。';
      return {intel,hint:{tile:advice.tile},narrowTile:canBoost?narrow.tile:null};
    }
    if(p.character==='sera'){
      const e=tenpaiChoices(s,i).sort((a,b)=>b.highest-a.highest || b.remaining-a.remaining || +a.furiten-+b.furiten)[0];
      const payment=multiple=>100*Math.ceil(e.highest*multiple/100);
      const total=i===s.dealer?3*payment(2):payment(2)+2*payment(1);
      return encode(e,'切'+tileName(e.tile)+'，自摸'+e.highTiles.map(tileName).join('、')+'时打点最高，通常自摸合计 '+total+' 点（不计本场和供托）。可自摸的待牌共余 '+e.remaining+' 枚未见。'+(e.furiten?'此听振听，仅可自摸。':''));
    }
    if(p.character==='hiroe'){
      const entries=tenpaiChoices(s,i,false);
      entries.sort((a,b)=>b.remaining-a.remaining || b.outs.length-a.outs.length || b.highest-a.highest);
      const e=entries[0], waits=e.outs.map(t=>tileName(t)+'×'+(4-e.seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'。有役荣和听口为'+waits+'，共 '+e.remaining+' 枚未见；此听不振听。');
    }
    const rows=choices(s,i), others=opponents(s,i);
    const bestEfficiency=(a,b)=>a.shanten-b.shanten || b.ukeire-a.ukeire;
    if(p.character==='shiromi'){
      const [first,second]=rows.sort(bestEfficiency);
      const describe=e=>'切'+tileName(e.tile)+'：'+(e.shanten===0?'听牌':e.shanten+'向听')+'，进张 '+e.ukeire+' 枚未见';
      return encode(first,describe(first)+'。另一路可'+describe(second)+'。');
    }
    if(p.character==='tomoki'){
      const e=rows.sort(bestEfficiency)[0], seen=seenCounts(s,i);
      const list=e.improving.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'。'+(list?'有效牌有'+list+'，共 '+e.ukeire+' 枚未见。':'目前没有仍有未见张数的进张。'));
    }
    if(p.character==='kurumi'){
      const unclaimable=cannotChiDiscards(s,i);
      const e=rows.filter(row=>unclaimable.includes(row.tile)).sort(bestEfficiency)[0];
      return encode(e,'下家无法吃的舍牌为'+unclaimable.map(tileName).join('、')+'。推荐切'+tileName(e.tile)+'；碰、杠和荣和另按通常规则判定。');
    }
    if(p.character==='hiroko'){
      const j=others.sort((a,b)=>s.players[b].river.length-s.players[a].river.length)[0];
      const other=s.players[j], total=other.river.length;
      const tsumogiri=other.river.filter(d=>d.tsumogiri===true).length;
      const handCuts=other.river.filter(d=>d.tsumogiri===false).length, unknown=total-tsumogiri-handCuts;
      const safe=rows.filter(row=>hasRiver(other,row.tile)),e=(safe.length?safe:rows).sort(bestEfficiency)[0];
      return encode(e,wind(s,j)+'已舍 '+total+' 张，其中手切 '+handCuts+' 张、摸切 '+tsumogiri+' 张'+(unknown?'、来源未知 '+unknown+' 张':'')+'。推荐切'+tileName(e.tile)+(safe.length?'，是该家的现物。':'，手中没有该家的现物。'));
    }
    if(p.character==='miharu'){
      const j=leader(s,i),other=s.players[j];
      const reserves=e=>unique(e.h.filter(t=>hasRiver(other,t)));
      const e=rows.filter(row=>reserves(row).length).sort(bestEfficiency)[0];
      return encode(e,'推荐切'+tileName(e.tile)+'，手中保留'+reserves(e).map(tileName).join('、')+'，以后可对'+wind(s,j)+'打出现物。');
    }
    if(p.character==='kyouko'){
      const threats=others.filter(j=>s.players[j].riichi);
      for(const row of rows)row.safe=threats.filter(j=>hasRiver(s.players[j],row.tile));
      const attack=rows.sort(bestEfficiency)[0];
      const defense=rows.sort((a,b)=>b.safe.length-a.safe.length||bestEfficiency(a,b))[0];
      const summary=e=>'切'+tileName(e.tile)+'（'+(e.shanten===0?'听牌':e.shanten+'向听')+'，进张 '+e.ukeire+' 枚未见）';
      const guard=defense.safe.length?'防守可'+summary(defense)+'，是'+defense.safe.map(j=>wind(s,j)).join('、')+'的现物。':'手中没有立直家本人舍过的现物，保留进攻路线。';
      return encode(defense.safe.length?defense:attack,'进攻可'+summary(attack)+'。'+guard);
    }
    if(p.character==='yuuko'){
      const pairs=liveHonorPairs(s,i),seen=seenCounts(s,i);
      const kept=e=>pairs.filter(t=>t!==e.tile);
      const moves=rows.filter(e=>kept(e).length);
      moves.sort((a,b)=>bestEfficiency(a,b)||kept(b).length-kept(a).length);
      const e=moves[0], live=kept(e).map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'，保留役牌对子。可碰成役牌刻子的未见牌为'+live+'。');
    }
    if(p.character==='tomoe'){
      const opponentsByCalls=[1,2,3].map(step=>{
        const seat=(i+step)%4;
        return {seat,melds:s.players[seat].calls.filter(m=>m.type!=='ankan')};
      }).sort((a,b)=>b.melds.length-a.melds.length);
      const {seat,melds}=opponentsByCalls[0], counts=[0,0,0];
      for(const m of melds)if(m.tiles[0]<27)counts[Math.floor(m.tiles[0]/9)]++;
      const high=Math.max(...counts), dominant=[0,1,2].filter(k=>high>0 && counts[k]===high);
      const inSuit=e=>dominant.includes(Math.floor(e.tile/9));
      const safe=e=>hasRiver(s.players[seat],e.tile);
      rows.sort((a,b)=>+safe(b)-+safe(a) || a.shanten-b.shanten || +inSuit(a)-+inSuit(b) || b.ukeire-a.ukeire);
      const e=rows[0],suitInfo=high?'，其中'+dominant.map(k=>suits[k]+'子').join('、')+'最多':'，均为字牌';
      return encode(e,wind(s,seat)+'已有 '+melds.length+' 组明副露'+suitInfo+'。建议切'+tileName(e.tile)+(safe(e)?'，是该家的现物。':'；手中没有该家的现物。'));
    }
    if(p.character==='haru'){
      const seen=seenCounts(s,i);
      for(const e of rows){
        const counts=Array(34).fill(0);
        for(const t of e.h)counts[t]++;
        const pairs=counts.filter(n=>n>=2).length, types=counts.filter(n=>n>0).length;
        e.pairDistance=6-pairs+Math.max(0,7-types);
        e.singles=counts.flatMap((n,t)=>n===1&&seen[t]<4?[t]:[]);
        e.pairOuts=e.singles.reduce((sum,t)=>sum+4-seen[t],0);
      }
      rows.sort((a,b)=>a.pairDistance-b.pairDistance || b.pairOuts-a.pairOuts || bestEfficiency(a,b));
      const e=rows[0], detail=e.singles.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'建议切'+tileName(e.tile)+'，七对子'+(e.pairDistance===0?'听牌':e.pairDistance+'向听')+'。'+(detail?'可配成对子的单张为'+detail+'，共 '+e.pairOuts+' 枚未见。':'现有单张没有尚未见到的配对牌。'));
    }
    if(p.character==='mako'){
      for(const e of rows)e.safe=others.filter(j=>hasRiver(s.players[j],e.tile));
      rows.sort((a,b)=>b.safe.length-a.safe.length || bestEfficiency(a,b));
      const e=rows[0];
      return encode(e,'牌河重现：'+tileName(e.tile)+'是'+e.safe.map(j=>wind(s,j)).join('、')+'的现物。推荐切出，对这 '+e.safe.length+' 家均安全。');
    }
    if(p.character==='mihoko'){
      const j=leader(s,i), counts=[0,0,0];
      for(const t of s.players[j].hand)if(t<27)counts[t/9|0]++;
      const n=Math.max(...counts), dominant=counts.flatMap((c,k)=>c===n&&n?[k]:[]);
      const inSuit=e=>dominant.includes(e.tile/9|0);
      rows.sort((a,b)=>a.shanten-b.shanten || +inSuit(a)-+inSuit(b) || b.ukeire-a.ukeire);
      const e=rows[0], info=n?'暗手以'+dominant.map(k=>suits[k]+'子').join('、')+'最多（'+n+' 张）':'暗手全为字牌';
      return encode(e,'领先对手'+wind(s,j)+info+'。推荐切'+tileName(e.tile)+'，'+(n&&!inSuit(e)?'避开其主花色。':'保留牌形效率。'));
    }
    if(p.character==='teru'){
      const reports=others.map(j=>({j,d:Rules.shanten(s.players[j].hand,s.players[j].calls)}));
      const min=Math.min(...reports.map(r=>r.d)), threats=reports.filter(r=>r.d===min);
      const safe=e=>threats.filter(r=>hasRiver(s.players[r.j],e.tile)).length;
      rows.sort((a,b)=>a.shanten-b.shanten || safe(b)-safe(a) || b.ukeire-a.ukeire);
      const e=rows[0], summary=reports.map(r=>wind(s,r.j)+(r.d<=0?'听牌':r.d+'向听')).join('、');
      const safeNames=threats.filter(r=>hasRiver(s.players[r.j],e.tile)).map(r=>wind(s,r.j)).join('、');
      return encode(e,summary+'。推荐切'+tileName(e.tile)+(safeNames?'，是'+safeNames+'的现物。':'，保持进张效率。'));
    }
    if(p.character==='sumire'){
      const j=target(s,i), safe=rows.filter(e=>hasRiver(s.players[j],e.tile)).sort(bestEfficiency);
      const e=safe[0], names=safe.map(x=>x.tile).sort((a,b)=>a-b).map(tileName).join('、');
      return encode(e,'锁定'+wind(s,j)+'。手中对其安全的现物为'+names+'。建议切'+tileName(e.tile)+'。');
    }
    if(p.character==='toki'){
      const next=s.wall[s.wall.length-4], seen=seenCounts(s,i);
      seen[next]++;
      for(const e of rows){
        const future=e.h.concat(next);
        const win=Rules.score(future,p.calls,next,{tsumo:true,round:0,seat:(i+4-s.dealer)%4,dora:s.dora});
        if(win){e.nextDistance=-1;e.nextOuts=win.base;}
        else{const h=Rules.hint(future,p.calls,seen);e.nextDistance=h.shanten;e.nextOuts=h.ukeire;}
      }
      rows.sort((a,b)=>a.nextDistance-b.nextDistance || b.nextOuts-a.nextOuts || bestEfficiency(a,b));
      const e=rows[0];
      return encode(e,'若无人鸣牌或改变摸牌，下一巡你会摸到'+tileName(next)+'。建议先切'+tileName(e.tile)+(e.nextDistance===-1?'，届时可自摸。':'。'));
    }
    const next=s.wall[s.wall.length-1], second=s.wall[s.wall.length-2];
    function connection(a,b){
      if(a===b)return 3;
      if(a>=27||b>=27||Math.floor(a/9)!==Math.floor(b/9))return 0;
      return Math.max(3-Math.abs(a-b),0);
    }
    const overlap=e=>connection(e.tile,next)+connection(e.tile,second);
    rows.sort((a,b)=>a.shanten-b.shanten || overlap(a)-overlap(b) || b.ukeire-a.ukeire);
    const e=rows[0];
    return encode(e,'未鸣牌或改变摸牌时，下家将摸'+tileName(next)+'、对家将摸'+tileName(second)+'。建议切'+tileName(e.tile)+'，兼顾向听数与两枚预测牌的关联。');
  }
  return {can,cast,skillReason,missAdvice};
})();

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

// Recompute from lifetime counters only. No recent-game window, current streak,
// active squad or "latest victory" score may revoke a medal on the next deal.
const Mastery = (() => {
  const thresholds=[0,10,50,120,240,400,650,1000,1500,2200,3200];
  const titles=['未出场','初次同桌','社团新人','常驻队员','默契搭档','校队主力','王牌选手','赛场名将','全国强手','巅峰雀士','终身挚友'];
  function level(stats={}){
    const {hands=0,wins=0,applied=0}=stats;
    const xp=10*hands+15*wins+5*applied;
    let n=0;
    while(xp>=thresholds[n+1])n++;
    return {level:n,xp,floor:thresholds[n],next:thresholds[n+1]??null,title:titles[n]};
  }

  // A school challenge asks the player to win a hand with every member.
  // Store only the school and the title here so squad membership follows the roster.
  const schools=[
    ['清澄高校','社团日志'],['龙门渕高校','月下聚光灯'],['风越女子高校','迎风五人'],
    ['阿知贺女子学院','山顶重聚'],['白糸台高校','白糸台列阵'],['千里山女子高校','远望千里'],
    ['鹤贺学园','五人同车'],['永水女子高校','五色结绳'],['姬松高校','浪速合拍'],['宫守女子高校','画里有你']
  ];
  function achievements(data={},awards=[],archive={}){
    const {roles={},ranks=[0,0,0,0],career={},collection={}}=data;
    const roster=ROSTER.map(c=>({...roles[c.id],id:c.id,school:c.school,name:c.name,playstyle:c.playstyle,level:level(roles[c.id]).level}));
    const count=filter=>roster.filter(filter).length;
    const breadth=(field,filter)=>new Set(roster.filter(filter).map(c=>c[field])).size;
    const yaku=name=>collection[name]?.count||0;
    const medals=[];
    let group;
    const add=(id,title,desc,value=0,target=1,hidden=false)=>{
      medals.push({id,group,title,desc,value,target,earned:value>=target,hidden});
    };
    const set=(id,title,names,hidden=false)=>{
      const list=names.split('、');
      add(id,title,'分别达成'+names,list.filter(name=>yaku(name)>0).length,list.length,hidden);
    };
    group='牌桌足迹';
    add('sit','入部申请','完成第 1 小局',data.hands);
    add('practice','放学后的约定','累计完成 100 小局',data.hands,100);
    add('thousand','千局手记','累计完成 1,000 小局',data.hands,1000);
    add('finish','有始有终','完整打完 1 场比赛',data.matches);
    add('season','常驻牌桌','完整打完 50 场比赛',data.matches,50);
    add('first','登上首位','以第一名完赛',ranks[0]);
    add('podium','前二常客','累计 20 场名列前二',ranks[0]+ranks[1],20);
    add('gold','金牌常客','累计 30 场获得第一',ranks[0],30);
    add('triple','三连冠','连续 3 场获得第一',data.longest,3);
    add('streak','势不可挡','连续 5 场获得第一',data.longest,5,true);

    group='和牌纪录';
    add('win','初次和牌','第一次和牌',data.wins);
    add('century','百次和牌','累计和牌 100 次',data.wins,100);
    add('tsumo','手到牌来','累计自摸 10 次',career.tsumo,10);
    add('ron','正中听口','累计荣和 10 次',career.ron,10);
    add('eight','单局八千点','单次和牌达到 8,000 点',data.best,8000);
    add('sixteen','打点翻倍','单次和牌达到 16,000 点',data.best,16000);
    add('thirtytwo','一锤定音','单次和牌达到 32,000 点',data.best,32000);
    add('million','百万点纪念','累计和牌点数达到 1,000,000 点',data.points,1000000);
    add('comeback','终局翻盘','末局逆转至少 4,000 点差夺冠',career.comeback,4000);
    add('upset','奇迹逆转','末局逆转至少 12,000 点差夺冠',career.comeback,12000,true);

    group='役种研习';
    add('book','图鉴初成','点亮 10 种役',Object.keys(collection).length,10);
    add('library','博闻强记','点亮 30 种役',Object.keys(collection).length,30);
    set('basic','门前的功课','立直、平和、断幺九、门前清自摸和');
    set('dragons','三元齐聚','役牌·白、役牌·发、役牌·中');
    set('winds','八面来风','自风牌、场风牌');
    set('pairs','对子收藏家','七对子、对对和');
    set('straight','顺子练习曲','三色同顺、一气通贯、一杯口');
    set('flush','一色到底','混一色、清一色');
    set('terminals','两端相逢','混全带幺九、纯全带幺九、混老头');
    set('cups','举杯再会','一杯口、二杯口',true);

    group='和牌时机';
    add('declaration','千点宣言','累计宣言立直 10 次',data.riichi,10);
    add('open','鸣牌节奏','累计 10 小局有副露',data.called,10);
    add('fast','速攻开场','在自己的前 5 摸内自摸',Number(career.fastest>0&&career.fastest<=5));
    add('double-riichi','开局亮剑','达成两立直',yaku('两立直'));
    add('ippatsu','一击即中','达成一发',yaku('一发'));
    add('rinshan','杠后的花','达成岭上开花',yaku('岭上开花'));
    add('chankan','抢先一步','达成抢杠',yaku('抢杠'));
    add('last','最后一张','达成海底摸月或河底捞鱼',yaku('海底摸月')+yaku('河底捞鱼'));
    set('last-pair','水月相映','海底摸月、河底捞鱼',true);
    add('nagashi','独行牌河','达成流局满贯',yaku('流局满贯'),1,true);

    group='役满挑战';
    add('yakuman','役满达成','达成一次役满（不含累计役满）',Number(data.topYakuman>=1));
    add('double','复合或双倍','单次和牌达到 2 倍役满',data.topYakuman,2);
    add('counted','积少成多','达成累计役满',yaku('累计役满'));
    add('hat-trick','役满常客','累计达成 3 次役满（不含累计役满）',career.yakuman,3);
    add('kokushi','十三幺九','达成国士无双或国士无双十三面',yaku('国士无双')+yaku('国士无双十三面'));
    add('ankou','深藏不露','达成四暗刻或四暗刻单骑',yaku('四暗刻')+yaku('四暗刻单骑'));
    add('daisangen','三龙聚首','达成大三元',yaku('大三元'));
    add('honors','风云际会','达成小四喜、大四喜或字一色',yaku('小四喜')+yaku('大四喜')+yaku('字一色'));
    add('opening','天地之间','达成天和或地和',yaku('天和')+yaku('地和'),1,true);
    add('stack','三倍奇迹','单次和牌达到 3 倍役满',data.topYakuman,3,true);

    group='雀士默契';
    const played=c=>c.hands>0, won=c=>c.wins>0;
    const highest=Math.max(...roster.map(c=>c.level));
    add('rotation','换人上场','让 5 位不同雀士各打完至少一小局',count(played),5);
    add('campus','十校交流','每所学校至少有 1 人出场',breadth('school',played),10);
    add('complete','全员签到','50 位雀士全部出场',count(played),50);
    add('style','各有所长','四种打法各有至少 1 人和牌',breadth('playstyle',won),4);
    add('ensemble','十校开花','每所学校至少有 1 人和牌',breadth('school',won),10);
    add('partner','默契初成','任一雀士熟练度达到 4 级',highest,4);
    add('ace','信赖王牌','任一雀士熟练度达到 6 级',highest,6);
    add('bond','终身挚友','任一雀士熟练度达到 10 级',highest,10);
    add('quintet','五人主力','有 5 位雀士熟练度达到 5 级',count(c=>c.level>=5),5);
    add('all-won','五十人合影','50 位雀士都至少和牌 1 次',count(won),50,true);

    group='技能研习';
    const active=c=>c.applied>0;
    add('skill','第一次发动','首次发动主动技能',data.activated);
    add('applied','心想事成','主动技能生效 10 次',data.applied,10);
    add('skills','百炼成钢','主动技能生效 100 次',data.applied,100);
    add('specialist','拿手绝技','同一位雀士的主动技能生效 20 次',Math.max(...roster.map(c=>c.applied||0)),20);
    add('variety','四种解法','四种打法各有至少 1 人的主动技能生效',breadth('playstyle',active),4);
    add('clubs','校际切磋','十校各有至少 1 人的主动技能生效',breadth('school',active),10);
    const pair=(id,title,a,b,hidden=false)=>{
      const duo=roster.filter(c=>c.id===a||c.id===b);
      add(id,title,duo.map(c=>c.name).join('、')+'的主动技能各生效至少 1 次',duo.filter(active).length,2,hidden);
    };
    pair('sisters','姐妹同行','saki','teru');
    pair('warmth','温暖的宝库','kuro','yuu');
    pair('foresight','看见下一巡','toki','ryuuka');
    pair('seal','双重封印','shizuno','sae',true);

    group='校队集结';
    schools.forEach(([school,title],i)=>{
      const team=roster.filter(c=>c.school===school);
      add('school-'+i,title,school+'的 5 位雀士各和牌至少 1 次',team.filter(won).length,5);
    });

    group='校际赛事';
    const entries=archive.schools||[];
    // Older saves may preserve a trophy without the corresponding event.
    // A trophy proves a completed final, but may also be in the archive.
    const knownSchools=new Set([...entries.filter(s=>s.played>0),...awards].map(s=>s.school)).size;
    const championships=awards.reduce((sum,a)=>sum+a.wins,0);
    add('team','校际冠军','在团体战中获得第一',data.teamFirst);
    add('finish-cup','全国初行','完成一届全国大赛',Number(knownSchools>0));
    add('semis','突破预选','打进半决赛并完成本届比赛',Number(championships>0||entries.some(s=>s.best>0&&s.best<=5)));
    add('final','决赛舞台','完成全国大赛决赛',Number(championships>0||entries.some(s=>s.finals>0)));
    add('champion','全国冠军','在全国大赛中夺冠',championships);
    add('travel','十校征程','带领 10 所学校各打完至少一届全国大赛',knownSchools,10);
    add('repeat','重返巅峰','同一所学校累计 2 次全国夺冠',Math.max(0,...awards.map(a=>a.wins)),2);
    add('five-cups','五冠荣光','累计获得 5 次全国冠军',championships,5);
    add('diverse','群星闪耀','带领 3 所不同学校夺得全国冠军',awards.length,3);
    add('all-cups','十校制霸','带领全部 10 所学校夺得全国冠军',awards.length,10,true);
    return medals;
  }
  return {level,achievements,xpFor:n=>thresholds[n]};
})();

// Loaded with the table pack so the lobby can still start without any
// portraits, galleries or tournament archives being opened.
const CareerUI=(()=>{
  const destinations={home:'总览',players:'熟练度',medals:'成就',hall:'役满馆',events:'全国赛'};
  const modes={standard:'标准',classic:'经典',super:'超能力'};
  const places=['—','冠军','亚军','季军','第四名','半决赛止步','预选赛止步'];
  const players=new Map(CHARS.map(c=>[c.id,c]));
  const bySchool=Nationals.orders.map(t=>players.get(t[0]).school);
  const byName=id=>players.get(id).name;
  const style=c=>'--accent:'+SchoolArt(c).color+';--shade:'+SchoolArt(c).dark;
  const tip=text=>'<p class="life-tip">'+text+'</p>';
  const crest=c=>'<i class="life-seal">'+SchoolArt(c).crest+'</i>';
  const img=c=>window.onlineArt?'<img alt="" loading="lazy" src="assets/'+c.id+'-mini.webp">':characterPortrait(c);
  const link=(key,label)=>'<button type="button" data-life="'+key+'">'+label+'</button>';
  const bar=(v,total)=>'<span class="life-bar"><i style="width:'+(v>=total?100:Math.max(0,Math.min(99,Math.floor(100*v/total))))+'%"></i></span>';
  const xpBar=t=>bar(t.xp-t.floor,t.next?t.next-t.floor:0);
  const xpText=t=>t.next?'再得 '+(t.next-t.xp)+' 经验升级':'熟练度已满';
  const head=(title,count='')=>'<div class="life-head"><h3>'+title+'</h3><span>'+count+'</span></div>';
  const badge='<svg viewBox="0 0 32 36" fill="none" aria-hidden="true"><path d="m9 22-2 12 9-5 9 5-2-12" stroke="currentColor" stroke-width="2"/><path d="M16 1 27 7v13l-11 6L5 20V7Z" fill="currentColor" opacity=".2"/><path d="M16 1 27 7v13l-11 6L5 20V7Z" stroke="currentColor" stroke-width="1.5"/><path d="m16 6 2 5 5 .6-4 3.5 1 5-4-2.7-4 2.7 1-5-4-3.5 5-.6Z" fill="currentColor"/></svg>';
  const empty=(title,copy)=>'<div class="life-empty">'+badge+'<strong>'+title+'</strong>'+tip(copy)+'</div>';
  const choose=(key,label,items,selected)=>'<select data-filter="'+key+'" aria-label="'+label+'">'+
    items.map((text,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+text+'</option>').join('')+'</select>';
  const schoolFilter=i=>choose('school','筛选学校',['全部学校',...bySchool],i);
  const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
  function mount(root,body,data,tools,initial){
    const {escape:esc,tile,points:num,medals,dateLabel:date,recent=[]}=tools;
    const c=data.career,earned=medals.filter(m=>m.earned).length;
    const groups=[...new Set(medals.map(m=>m.group))];
    const roster=CHARS.map(p=>({p,stats:data.roles[p.id],t:Mastery.level(data.roles[p.id])}))
      .sort((a,b)=>b.t.xp-a.t.xp);
    const used=roster.filter(r=>r.t.level>0).length;
    const totals=CupSave.archive(false).schools;
    const played=totals.reduce((n,r)=>n+r.played,0);
    const titles=CupSave.awards.reduce((n,r)=>n+r.wins,0);
    let view=initial||'home',page=0,school=0,filter=0,sort=0,archive;
    function paginate(items,n,render,none){
      if(!items.length)return none;
      const count=Math.ceil(items.length/n);
      const controls=count>1?'<div class="life-pages"><button data-step="-1"'+(!page?' disabled':'')+'>上一页</button>'+
        '<span aria-live="polite">'+(page+1)+' / '+count+'</span><button data-step="1"'+(page+1>=count?' disabled':'')+'>下一页</button></div>':'';
      return render(items.slice(page*n,page*n+n))+controls;
    }
    function home(){
      const {p,t}=used?roster[0]:roster.find(r=>r.p.id===app.preferences.lineup?.[0])||roster[0];
      const banner='<div class="life-hero" style="'+style(p)+'"><div>'+
        '<small>'+crest(p)+(used?'最高熟练度':'首局搭档')+' · '+p.school+'</small>'+
        '<strong>'+p.name+' <em>Lv.'+t.level+'</em></strong>'+
        '<div><b>'+t.title+'</b>　'+num(t.xp)+' 经验</div>'+xpBar(t)+
        '<small>'+xpText(t)+'</small></div><button data-gallery="'+p.id+'" aria-label="查看'+p.name+'立绘">'+characterPortrait(p)+'</button></div>';
      const box=(k,v,label)=>link(k,'<strong>'+v+'</strong><small>'+label+' ›</small>');
      const quick='<div class="life-quick">'+box('players',used+'<i> / 50</i>','已出场')+box('medals',earned+'<i> / '+medals.length+'</i>','成就')+
        box('hall',num(c.yakuman+c.counted),'役满和牌')+box('events',num(titles),'全国冠军')+'</div>';
      const info=(k,name,value,sub)=>{
        const at=['gain','quick','fastest','comeback'].includes(k)?c[k+'Info']:null;
        return '<div><dt>'+name+'</dt><dd>'+value+'</dd><small>'+ (at?byName(at.role)+' · '+date(at.at):sub)+'</small></div>';
      };
      const record=head('个人最佳',num(data.hands)+' 小局 · '+num(data.matches)+' 场完赛')+
        '<dl class="life-bests">'+info('best','最高和牌点',data.best?num(data.best):'—','不含本场和供托')+
        info('gain','单局最高净得',c.gain?'+'+num(c.gain):'—','按本局前后点差计算')+
        info('fastest','最快自摸',c.fastest?'第 '+c.fastest+' 摸':'—','按本人摸牌次数计算')+
        info('quick','最快和牌',c.quick?'第 '+c.quick+' 巡':'—','自家舍牌数加一')+
        info('bestRun','最长连和',c.bestRun?num(c.bestRun)+' 局':'—','连续和牌的小局数')+
        info('comeback','末局逆转点差',c.comeback?num(c.comeback):'—','末局追上首位并夺冠')+'</dl>'+
        '<div class="life-streak">自摸 '+num(c.tsumo)+' 次　荣和 '+num(c.ron)+' 次　最长连冠 '+num(data.longest)+' 场</div>';
      const next=medals.filter(m=>!m.earned&&!m.hidden).sort((a,b)=>b.value/b.target-a.value/a.target).slice(0,2);
      return banner+quick+record+(c.legacyHands?tip('已继承旧版 '+num(c.legacyHands)+' 小局战绩。净得、逆转、速度与连和等新纪录从更新后统计。'):'')+
        (next.length?head('下一枚勋章',link('medals','全部成就 ›'))+medalList(next):head(earned===medals.length?'全部成就已达成':'还剩 '+(medals.length-earned)+' 枚隐藏勋章',link('medals','查看勋章 ›')));
    }
    function characters(){
      const rows=roster.filter(({p})=>!school||p.school===bySchool[school-1]);
      if(sort===1)rows.sort((a,b)=>(b.stats?.hands||0)-(a.stats?.hands||0));
      if(sort===2)rows.sort((a,b)=>a.t.xp-b.t.xp);
      const render=items=>'<div class="life-roster">'+items.map(({p,stats:r,t})=>
        '<button data-gallery="'+p.id+'" data-level="'+t.level+'" style="'+style(p)+'">'+img(p)+'<span><b>'+p.name+' <em>Lv.'+t.level+' · '+t.title+'</em></b>'+
        '<small>'+SchoolArt(p).shortName+' · '+num(t.xp)+' 经验 · '+xpText(t)+'</small>'+xpBar(t)+
        '<small>'+(r?num(r.hands)+' 局 · 和牌 '+pct(r.wins,r.hands)+' · 技能生效 '+r.applied+'/'+r.activated:'尚未出场 · '+p.skill)+'</small></span></button>').join('')+'</div>';
      return head('雀士熟练度','出场 '+used+' / 50')+
        tip('每小局 +10 经验，和牌 +15，主动技能生效 +5。最高 10 级。点头像查看立绘和技能。')+
        '<div class="life-filters">'+schoolFilter(school)+choose('sort','排序方式',['熟练度从高到低','出场次数最多','熟练度从低到高'],sort)+'</div>'+
        paginate(rows,10,render,'');
    }
    function medalList(list){
      return '<div class="life-medals">'+list.map(m=>{
        const locked=m.hidden&&!m.earned;
        return '<article class="'+(m.earned?'earned':locked?'secret':'')+'">'+badge+'<div><b>'+
          (locked?'隐藏成就':m.title)+'<em>'+(m.earned?(m.hidden?'隐藏 · 已达成':'已达成'):locked?'？':num(m.value)+' / '+num(m.target))+'</em></b>'+
          '<small>'+(locked?'达成后揭晓条件':m.desc)+'</small>'+(!locked&&!m.earned?bar(m.value,m.target):'')+'</div></article>';
      }).join('')+'</div>';
    }
    function wall(){
      const list=medals.filter(m=>(!filter||m.group===groups[filter-1])&&[true,m.earned,!m.earned,m.hidden][sort]);
      const newly=medals.filter(m=>m.earned&&recent.includes(m.title));
      return (newly.length&&!sort&&!filter&&!page?head('本次解锁',newly.length+' 项')+medalList(newly):'')+head('成就手册',earned+' / '+medals.length+' 已达成')+bar(earned,medals.length)+
        '<div class="life-filters">'+choose('filter','成就分类',['全部分类',...groups],filter)+
        choose('sort','完成状态',['全部状态','已达成','未达成','隐藏成就'],sort)+'</div>'+
        paginate(list,10,medalList,tip('这组筛选下暂无成就。'));
    }
    function hall(){
      const rows=c.hall.filter(w=>[true,Career.units(w)===1,Career.units(w)>=2,Career.units(w)===0][filter]);
      const render=items=>items.map(w=>{
        const p=players.get(w.role);
        const hand=w.hand.map(tile).join('')+w.melds.map(g=>'<span class="rec-meld">'+g.map(tile).join('')+'</span>').join('');
        return '<article class="life-hand" style="'+style(p)+'"><header>'+img(p)+'<div><b>'+esc(w.limit)+(w.han&&w.limit==='累计役满'?' · '+w.han+' 番':'')+'</b>'+
          '<small>'+p.name+' · '+date(w.at)+'</small></div><strong>'+num(w.points)+' 点<small>'+(w.type==='tsumo'?'自摸':'荣和')+'</small></strong></header>'+
          '<div class="rec-tiles">'+hand+'<span class="rec-winning">'+tile(w.tile)+'</span></div>'+
          '<b>'+w.yaku.map(name=>'<span>'+esc(name)+'</span>').join(' · ')+'</b><small>'+esc(w.stage)+'</small></article>';
      }).join('');
      return head('役满纪念馆',data.topYakuman?'最高 '+data.topYakuman+' 倍役满':'和牌后自动收藏')+
        '<div class="life-filters"><span>役满 '+num(c.yakuman)+' 次 · 累计役满 '+num(c.counted)+' 次</span>'+
        choose('filter','役满类型',['全部牌型','单倍役满','双倍及以上','累计役满'],filter)+'</div>'+
        (c.legacyHands?tip('旧版仅补录图鉴中可确认的首次牌型。累计役满次数沿用原图鉴。'):'')+
        (c.hall.length?tip('粉框标出和牌张，复合役满只记一手。保留最近 '+Career.limit+' 手。'):'')+
        paginate(rows,5,render,empty('等待第一手'+['役满','单倍役满','双倍或复合役满','累计役满'][filter],'达成后会在这里留下和牌张、整手牌型、得分和出场雀士。'));
    }
    function eventCard({cup,at,teams}){
      const p=players.get(cup.team[0]),name=p.school,final=cup.history.at(-1).main;
      const rank=final.findIndex(r=>r.school===name);
      const title=places[cup.stage===2?rank+1:6-cup.stage];
      const table=rows=>'<ol>'+rows.map(r=>'<li'+(r.school===name?' class="mine"':'')+'>'+r.school+'<b>'+num(r.score)+'</b></li>').join('')+'</ol>';
      return '<details class="life-event" style="'+style(p)+'"><summary>'+crest(p)+'<span><b>'+name+'</b><small>'+(at?date(at):'旧存档 · 日期未知')+
        ' · '+modes[cup.skillMode]+'</small></span><span><strong>'+title+'</strong><small>'+num(final[rank].score)+' 点</small></span></summary>'+
        cup.history.map((r,i)=>'<section><b>'+Nationals.names[i]+' · 本桌第 '+(r.main.findIndex(t=>t.school===name)+1)+' 位</b>'+
          '<p>'+(teams[i]?teams[i].map(byName).join(' → '):'旧版未记录本轮阵容')+'</p>'+table(r.main)+
          (r.other.length?'<details><summary>另一桌 · 模拟赛果</summary>'+table(r.other)+'</details>':'')+'</section>').join('')+
        '<small>赛事种子　'+esc(cup.seed)+'</small></details>';
    }
    function events(){
      archive??=CupSave.archive();
      const rows=archive.entries.filter(e=>!school||players.get(e.cup.team[0]).school===bySchool[school-1]);
      const difference=totals.reduce((a,r)=>a+r.wins,0)!==titles;
      const table='<table><thead><tr><th>校队</th><th>完赛</th><th>决赛</th><th>夺冠</th><th>夺冠率</th><th>最佳</th></tr></thead><tbody>'+
        totals.map(r=>'<tr><th>'+SchoolArt(r).shortName+'</th><td>'+r.played+'</td><td>'+r.finals+'</td><td>'+r.wins+'</td><td>'+pct(r.wins,r.played)+'</td><td>'+
          places[r.best].replace('止步','')+'</td></tr>').join('')+'</tbody></table>';
      return head('全国大赛史',num(played)+' 届有记录 · '+num(titles)+' 次夺冠')+
        (difference?tip('夺冠总数含旧版奖杯。下表仅按有完整赛果的赛事计算。'):'')+
        '<details class="life-teams"><summary>各校战绩与夺冠率</summary>'+table+'</details>'+
        '<div class="life-filters"><b>历届战报</b>'+schoolFilter(school)+'</div>'+
        tip('每届结束后自动归档。保留最近 100 届详情，更早的成绩计入校队统计。')+
        paginate(rows,6,items=>items.map(eventCard).join(''),empty('还没有完赛记录','带领校队打完一届全国大赛，就能回看每轮阵容和两桌排名。'));
    }
    const pages={home,players:characters,medals:wall,hall,events};
    function render(focus){
      root.innerHTML='<div class="life-tabs" role="group" aria-label="生涯栏目">'+Object.keys(destinations).map(k=>
        '<button data-life="'+k+'" aria-pressed="'+(view===k)+'">'+destinations[k]+'</button>').join('')+'</div>'+pages[view]();
      body.scrollTop=0;
      if(focus)root.querySelector(focus)?.focus({preventScroll:true});
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(b.dataset.life){
        view=b.dataset.life;
        page=school=sort=filter=0;
        render('[data-life="'+view+'"]');
      }else if(b.dataset.step){
        page+=Number(b.dataset.step);
        render('[data-life="'+view+'"]');
      }
    };
    root.onchange=e=>{
      const name=e.target.dataset.filter;
      if(!name)return;
      const value=Number(e.target.value);
      if(name==='school')school=value;
      if(name==='filter')filter=value;
      if(name==='sort')sort=value;
      page=0;
      render('[data-filter="'+name+'"]');
    };
    render();
  }
  return {mount};
})();

// Each route follows a small keepsake through three rounds. Lines never
// assume a particular seating order, hand result or active skill.
const NationalStory=(()=>{
  const routes=new Map();
  function school(name,motto,title,scene,opening,preliminary,semifinal,final){
    const info=Object.freeze({motto,title,scene});
    routes.set(name,{info,opening,preliminary,semifinal,final});
  }

  school('清澄高校','放学后，五个人一起走','清澄的约定','樱色归途',[
    '久拿出一本崭新的社团日志。全国大赛这一页，谁先写？',
    '和接过日志，认真地画下半决赛的座次。咲在旁边添了朵小花。',
    '日志翻到决赛那页。五个人传了一圈，谁也没舍得先动笔。'
  ],[
    '晋级名单贴出来了。优希抢过笔，在日志第一行写了五个大大的名字。',
    '清澄止步预选。真子把几手难打的牌画进日志，约大家放学后再摆一遍。'
  ],[
    '清澄拿到决赛席位。久在那朵小花上又添了四瓣，合上日志，笑了。',
    '半决赛散场了。咲把日志抱在胸前，跑去追在门口等她的四个人。'
  ],[
    '清澄夺冠。后来谁翻到这页，都会看见五种笔迹写着同一句「明天社团室见」。',
    '清澄收下银牌。日志上多了五个小小的愿望，第一条是再来这张桌子打一次。',
    '拿到季军，五个人挤在窗边写完了决赛那页。纸上还沾了一点卷饼酱。',
    '决赛第四。久把笔留给咲。咲想了半天，写下了下一次社团活动的日期。'
  ]);
  school('龙门渕高校','最好的镜头留给全队','月下主角','月影剧场',[
    '透华找准了镜头的位置，衣却踮着脚，想把五个人都塞进画面。',
    '休息室里，智纪调好自拍倒计时。这次透华也能赶上合影了。',
    '决赛开场前，衣把相机交给了工作人员，郑重地比了个五。'
  ],[
    '龙门渕晋级。照片洗出来时大家才发现，掌镜的透华只露出了一截头发。',
    '预选止步。纯举起相机，拍下了透华一边嫌灯光太暗，一边给衣理头发的样子。'
  ],[
    '晋级决赛的广播恰好响起。快门一闪，五个人同时扭头看向门外。',
    '没能进决赛。国广一变出五张早就准备好的相纸，每张背面都写着今天的日期。'
  ],[
    '龙门渕捧杯。五个人都在画面里，衣趴在奖杯边上，仔细找里面映出的五张脸。',
    '银牌到手。透华挑了半天，最喜欢的还是大家笑得东倒西歪的那一张。',
    '龙门渕获得季军。衣把铜牌举到镜头前，说今天的月亮是这个颜色。',
    '决赛第四。透华没有删掉那张红着眼睛的照片。相册的下一页还空着呢。'
  ]);
  school('风越女子高校','身后有整间社团室','风越旗手','长风晴空',[
    '风越的应援旗大得摊不开。美穗子沿着边角，找到了自己的名字。',
    '旗子挂上看台了。华菜一眼就发现，自己的名字旁边多了个猫爪。',
    '决赛的看台只剩一小块空位，风越的队员们合力把旗举了起来。'
  ],[
    '风越晋级。未春数了两遍，旗上的每个名字，今天都有人在场边喊过。',
    '预选止步。大家把旗叠好，刻意把绣着五个人名字的那一角留在外面。'
  ],[
    '风越闯入决赛。华菜跑到看台下比了个猫爪，整面旗都跟着晃了起来。',
    '风越停在半决赛。五人走出赛场，看台上的同伴还在一遍遍喊着她们的名字。'
  ],[
    '风越夺冠。美穗子刚想说声辛苦了，整个人就被应援旗和一大群队友裹了进去。',
    '风越摘银。合影时华菜把银牌挂在猫爪旁，悄悄用袖子擦了擦眼睛。',
    '风越拿到季军。返程时大家轮流抱着那面旗，五枚铜牌在车窗边轻轻碰响。',
    '决赛第四。美穗子带着队员走向看台，一排排地向还举着旗的同伴鞠躬。'
  ]);
  school('阿知贺女子学院','山顶见，一个都别落下','山巅同行者','金色山路',[
    '稳乃在赛程表上画了一条山路，路边歪歪扭扭站着五个小人。',
    '通往半决赛的楼梯有点长。憧抬头一看，稳乃又在前面招手了。',
    '赛程表上只差最后一段山路了。灼把铅笔郑重地削尖。'
  ],[
    '阿知贺晋级。玄在山路第一个转弯处画了间小店，招牌上写着热茶免费。',
    '预选止步。稳乃抹掉眼泪，把那张赛程表折好，放回登山包最里面。'
  ],[
    '阿知贺进了决赛。宥给山路边的五个小人各添了一条围巾，说上面风大。',
    '没能进决赛。憧把那张山路图贴在了社团室门口，大家约好下次从这里出发。'
  ],[
    '阿知贺登顶。奖杯边摆着那张皱巴巴的赛程表，山顶挤着五个手牵手的小人。',
    '阿知贺获得亚军。稳乃把银牌搭在山顶上比了比，又把那座山画高了一点。',
    '阿知贺拿下季军。回程路上，玄把铜牌的轮廓描在山边，添了一轮夕阳。',
    '决赛第四。灼在山路尽头画了一个路标，箭头指向了大家第一次练牌的地方。'
  ]);
  school('白糸台高校','这一页，写下新的名字','白糸台之星','绯红星轨',[
    '堇在休息室白板上写下今日目标。淡凑上去，在末尾画了颗星。',
    '白板上已经写满了牌形。照拿起板擦，给那颗小星星留了位置。',
    '决赛前，尧深擦干净白板。淡这回只画了五颗并排的小星星。'
  ],[
    '白糸台晋级。诚子刚把半决赛的对阵表贴上白板，大家便凑过去看了起来。',
    '白糸台止步预选。堇擦掉白板上的目标，把今天最难的一手牌重新写了上去。'
  ],[
    '决赛席位到手。堇合上记号笔的笔帽，发现手背上也被淡画了一颗星。',
    '半决赛落幕。照盯着白板看了一会儿，在那颗星的下面补上明天集合的时间。'
  ],[
    '白糸台夺冠。淡嚷着要把整块白板带走。照拍了张照片，发进了五个人的群里。',
    '白糸台收下银牌。堇一个人留在白板前复盘，回头时，四个人又拉开了椅子。',
    '白糸台获得季军。照把铜牌摆在白板下面，等五个人都到齐了，才拆开点心盒。',
    '决赛第四。诚子伸手去拿板擦，大家却一致决定，今晚先把那五颗星留着。'
  ]);
  school('千里山女子高校','下一巡，换我陪你看','千里山远望者','青岚远山',[
    '会场门口的长椅刚好能坐五个人。怜拍了拍身边的位置。',
    '半决赛的钟声还没响。夕一屁股坐下，长椅上五个人都弹了一下。',
    '广播开始叫决赛队名了。龙华伸出手，把长椅上的怜轻轻拉起来。'
  ],[
    '千里山晋级。浩子坐在长椅中间翻开笔记，两边各伸过来两个脑袋。',
    '预选止步。泉在长椅上坐了很久，直到身边的四个人陪她等来了末班车。'
  ],[
    '千里山拿到决赛门票。怜说还想在长椅上眯一会儿，这次连夕也放轻了脚步。',
    '半决赛结束。龙华把借来的外套一件件还回去，五个人在长椅边坐到了天黑。'
  ],[
    '千里山夺冠。捧杯照拍完，五个人又跑去门口那张长椅上，肩并肩拍了一张。',
    '千里山摘银。怜把头靠在龙华肩上，小声商量起明年要早点来占这张长椅。',
    '千里山获得季军。夕把奖牌高高举起，长椅上的影子连成了一排。',
    '决赛第四。泉低头系了三次鞋带。等她抬头时，长椅上还坐着四个人。'
  ]);
  school('鹤贺学园','来时五个人，回去也一起','鹤贺领航员','晴蓝车窗',[
    '智美在地图上画了条通往决赛的路线。佳织认真地问「几站呀？」',
    '半决赛开场前，桃子偷偷在地图的转弯处贴了五只纸鹤。',
    '会场就在走廊尽头。由美还是把那张手绘地图仔细揣进了口袋。'
  ],[
    '鹤贺晋级。睦月刚在地图上圈出下一站，智美已经开始打听附近有什么好吃的。',
    '预选止步。佳织在地图背面写下今天学会的役，写满一面，还借了张纸。'
  ],[
    '鹤贺闯进决赛。由美指了指最小的那只纸鹤。「桃子，你贴歪了哦。」',
    '没能进决赛。桃子低头摸了摸地图上的纸鹤，每一只背后都有队友写的留言。'
  ],[
    '鹤贺夺冠。智美在地图终点画了座奖杯，佳织拿过笔，又画了一条回家的路。',
    '鹤贺获得亚军。银牌压在地图一角，五个人围着它，把这一程从头讲了一遍。',
    '鹤贺拿到季军。智美举起地图当导游旗，四个人笑着排成一队跟她走。',
    '决赛第四。由美在地图背面写下「全员到齐」，桃子在最后画了个小小的勾。'
  ]);
  school('永水女子高校','一人一结，一心同愿','永水祈愿者','水镜铃音',[
    '临出发时，霞拿出一段蓝绳。五个人一人打了个结，系在包上。',
    '初美说蓝绳有点松了。春放下黑糖，把五个绳结挨个捏紧。',
    '决赛就要开始。小莳睁开眼，发现那段蓝绳已经放在了她的掌心。'
  ],[
    '永水晋级。巴提起包，才发现初美不知什么时候在绳结上挂了一枚小铃。',
    '永水止步预选。霞解下包上的蓝绳，把大家的愿望一起带回了山里。'
  ],[
    '永水进入决赛。小铃在走廊里响了五声，初美悄悄收回了拨铃的手。',
    '永水止步半决赛。春拿出最后五块黑糖，一人一块，裹糖的纸叠成了小船。'
  ],[
    '永水夺冠。霞把蓝绳绕在奖杯的把手上，五个人一点点把绳结排齐了。',
    '永水摘银。小莳把奖牌和铃铛碰了碰，清亮的声音一直传到走廊尽头。',
    '永水获得季军。初美提议下次换根更长的绳，好把今天遇见的人也算进去。',
    '决赛第四。巴把小铃收进盒子，盒底垫着那段蓝绳，五个结一个都没松。'
  ]);
  school('姬松高校','台上打牌，台下一起笑','浪速名手','松间晚照',[
    '洋榎把麦克风当成立直棒比划了两下。恭子默默把它推了回去。',
    '等候区的记者又来了。这回姬松约好，半决赛打完再说笑话。',
    '决赛前最后一次试麦。绢惠数到五，身后齐刷刷应了一声到。'
  ],[
    '姬松晋级。记者问赛前说了什么，绢惠想起姐姐那张脸，笑得没能答完。',
    '姬松止步预选。洋榎把准备好的笑话留到回程才讲，连恭子也没忍住。'
  ],[
    '姬松挺进决赛。记者递来麦克风，洋榎张了张嘴，竟然真的忘了包袱。',
    '半决赛止步。漫把脸埋进毛巾里，听见爱宕姐妹为了谁先安慰她争了起来。'
  ],[
    '姬松夺冠。面对一排麦克风，洋榎头一回只说了一句。「最厉害的是我们五个！」',
    '姬松拿到银牌。由子把麦克风递给绢惠，大家这才听见她藏了一路的获奖感言。',
    '姬松收获季军。漫站在台上说完了第一句，底下四个人的掌声比音箱还响。',
    '决赛第四。恭子拿着麦克风，一口气讲完了队友今天打得最漂亮的四手牌。'
  ]);
  school('宫守女子高校','画里一个人也不能少','宫守绘梦人','林间手绘',[
    '丰音指着爱丝琳画的合影，小声问「上面这块空白留给谁呀？」',
    '半决赛的座位还没排好，爱丝琳的画上已经多了三所学校的校徽。',
    '决赛的桌灯亮了。白望从口袋里摸出一支金色的笔，递给爱丝琳。'
  ],[
    '宫守晋级。胡桃找来一块硬纸板，把那张快被丰音攥皱的画稳稳夹好。',
    '预选止步。丰音抱着画跑遍了会场，回来时，上面已经签满了新朋友的名字。'
  ],[
    '宫守拿到决赛席位。塞把画翻过来，背面还有五个挤在一起看分数的小人。',
    '止步半决赛。胡桃催着大家收拾东西，自己却对着那张画悄悄拍了好几张。'
  ],[
    '宫守夺冠。画上方的空白终于填满了，金色奖杯的两边，各画了一只高高举起的手。',
    '宫守摘银。爱丝琳把银牌描在画的正中央，丰音在旁边补了一个大大的笑脸。',
    '宫守获得季军。合影里的每个人都挂上了奖牌，连背面的小人也有一份。',
    '决赛第四。白望看了看画上方的空白，难得主动拿起笔，写下了「明年再来」。'
  ]);

  // Incoming player: protecting first, chasing, or a deficit of at
  // least 8,000 points. Only use the publicly displayed standings.
  const voices=new Map(Object.entries({
    saki:['这份领先，我会好好接住。','再开一次杠，会不会刚好呢？','还差好多呀……让我试试岭上吧。'],
    nodoka:['我会把安全牌也算进去。','听口再宽一张，机会就大一些。','先算清楚，直击哪一家最合适。'],
    yuuki:['第一名也要往前冲！','头几巡，先让我冲！','卷饼吃完了！该我把点数抢回来啦！'],
    hisa:['让她们猜猜，我会守还是攻？','等一张她们意想不到的牌吧。','这分差，正好试试我的坏点子。'],
    mako:['要守分，得从第一张牌记起。','我先瞧瞧她们怎么舍牌。','这种逆风局，店里可没少打。'],
    koromo:['嘻，衣要把头名藏到水底。','陪衣多玩几巡，就要追上啦。','海底还没见月亮呢，别急着认输。'],
    touka:['领跑的位置，最适合上镜了！','请把镜头稍稍往我这边移！','要是现在反超，收视率会有多高呢？'],
    jun:['风向不错，我掌着舵。','我先碰一手，换换节奏。','都坐稳了，我要把这阵风扳过来！'],
    hajime:['头名在我手心里呢。','看好哦，点棒要换位置啦。','手心空空，正好变个大戏法。'],
    tomoki:['首位。优先排除危险牌。','更新点差。比较进张数。','需要高打点。重算候选牌形。'],
    mihoko:['谢谢你们。我会仔细看着的。','嗯，还看得清追上去的路。','不要低头呀，我还在桌上呢。'],
    miharu:['第一位。把安全牌记在这栏。','先记下领头那家的舍牌。','这一页留大一点，写我们怎么追。'],
    seika:['这一级，我要站稳了。','再往上走一级就好。','这么多级啊……那就两级一起跨！'],
    sumiyo:['先留一张能退的字牌。','字牌成对，就有得打。','再等一张，凑个刻子吧。'],
    kana:['谁也别想从华菜手里抢走第一！','嘿，前面的尾巴露出来了喵！','轮到华菜翻盘了，都看着喵！'],
    shizuno:['我在前面带路，大家跟上！','拐过前面那道弯就能看见她们！','坡越陡，跑起来才越有劲嘛！'],
    ako:['快点和了，别给她们机会。','能碰就碰，我赶着追人呢！','还得加番啊，好，我边跑边想！'],
    kuro:['宝牌们，我们一起守好这里。','再来一张宝牌，就更安心了。','宝牌们，今天可要全员到齐呀！'],
    yuu:['手里这点暖意，我会护好的。','慢慢来，等手心再暖一点。','大家靠近些吧。人多就不冷了。'],
    arata:['球道很直。照这样打。','偏了半步，我来校准。','得打个全中才痛快。交给我。'],
    teru:['嗯，轮到我守住了。','她们的节奏，我看清了。','差多少我知道。先让我摸牌。'],
    takami:['先喝口茶，别跟着她们急。','茶刚泡开，再等等就好。','这一手，我想留到味道够浓。'],
    sumire:['盯紧第二位。别给她直击。','上面那家，进射程了。','先瞄准能追回最多点的那一家。'],
    seiko:['收紧线，别让头名溜走。','浮漂一动我就提竿！','小鱼先放回去，这回得钓条大的。'],
    awai:['头名的位置真亮堂！','等我先立直，吓她们一跳！','这么远？那就像流星一样追过去！'],
    toki:['坐前面挺舒服，再待一阵吧。','让我看看下一巡，别急呀。','就算看不远，眼前这巡还能选。'],
    izumi:['我会跑在她们前面的！','先抢半步！中张留给我。','我得加把劲，别让她们跑远了！'],
    sera:['守着第一也能打得痛快！','看我把打点再抬高些！','落后这么多？正好放开手脚打！'],
    hiroko:['我记着呢，谁爱追立。','瞧瞧领头那家的手切。','先翻翻笔记，找找她们的破绽。'],
    ryuuka:['大家放心，退路我会留好。','先看一巡，再决定怎么追。','还有我呢。别一个人扛着。'],
    mutsuki:['先走宽一点的路吧。','两头都能等，就有机会。','得等够番数的那一头了。'],
    kaori:['咦，第一？那我轻点摸。','听说留着对子也能和……','那个，役满的话……够不够呀？'],
    satomi:['头车就位，慢慢开喽。','哈哈，前面那辆打转向灯了！','安全带系好，我要踩油门了！'],
    momoko:['嘘，别提醒她们我们在前面。','她们还没发现我追上来了吧？','偷偷和个满贯，会被发现吗？'],
    yumi:['我会盯着她们的宣言牌。','等她们先动，我找直击的机会。','有多难追，我清楚。让我来。'],
    komaki:['唔，第一呀……这次不睡了。','我梦见过这手牌。让我想想。','咦？要做大牌吗？那我醒了。'],
    tomoe:['她们一开门，我就会留意。','水静下来，就能看清牌河。','先看清哪家在做大牌，再出手。'],
    haru:['糖还有。点数也要留住。','两张一组，慢慢攒。','黑糖吃两块吧。这手得做大点。'],
    hatsumi:['今天的顺风，我接住啦！','再来一张风牌就热闹了。','四面的风呀，一块儿吹过来吧！'],
    kasumi:['这点优势，容我慢慢守好。','颜色渐渐齐了，再等一等。','若能染成一色，就有机会了。'],
    suzu:['我先压压火，不能急。','等牌热起来，我就往前冲！','这次我可要把火烧旺一点！'],
    yuuko:['先碰个役牌，早早和了吧。','只要能碰，离听牌就近了呀。','役牌碰起来，宝牌也得留下呀。'],
    hiroe:['头名坐腻了？我可没坐腻！','想好啦，我就等她自己送来！','直击头名，追分才快！'],
    kinue:['空着的地方，我来补上。','我先把这手牌接起来。','别介意上一局。我来找机会。'],
    kyouko:['第一位，先留两家的现物。','算过了，这里还不用急。','缩小点差和反超，得分开算。'],
    shiromi:['守住就好啊……那我坐了。','让我再想想，哪边更快。','唉，好远。看来得认真选了。'],
    aislinn:['第一名，画一颗星！','还差一点。把线连起来！','画一手大牌，大家一起笑！'],
    kurumi:['第一名也不许松懈！','别催！我还得防着下家吃牌。','要追也不能给下家喂牌，懂吗？'],
    sae:['先看谁想抢我们的位置。','前面那家动了，我来盯。','我会盯住她们。你们别担心。'],
    toyone:['站在最前面，有点紧张呢。','她们要立直吗？我也想跟上！','好远呀！这回我要追到最前面！']
  }));
  const ids=new Set(ROSTER.map(c=>c.id));
  const validRank=n=>Number.isInteger(n)&&n>=1&&n<=4;
  function info(name){return routes.get(name)?.info||null}
  function intro(name,stage=0){
    return Number.isInteger(stage)?routes.get(name)?.opening[stage]||'':'';
  }
  function relay(id,rank,gap=0){
    if(!ids.has(id)||!validRank(rank)||!Number.isFinite(gap)||gap<0)return '';
    return voices.get(id)?.[rank===1?0:gap>=8000?2:1]||'';
  }
  function ending(name,stage,rank){
    const route=routes.get(name);
    if(!route||!validRank(rank))return '';
    if(stage===0)return route.preliminary[rank<=3?0:1];
    if(stage===1)return route.semifinal[rank<=2?0:1];
    return stage===2?route.final[rank-1]:'';
  }
  return Object.freeze({info,intro,relay,ending});
})();

// Championship finishes use the same school colours and badges as the lobby.
const NationalFelt=(()=>{
  const schools=new Set(ROSTER.map(c=>c.school));
  const marks=new Map();
  function finish(school){
    if(!schools.has(school))return null;
    if(!marks.has(school)){
      const {color,dark,crest}=SchoolArt({school});
      // Only internal, one-colour SVGs enter the table's decorative layer.
      const icon=crest.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ')
        .replace('currentColor','#ffe4a4');
      marks.set(school,{'--nf-tone':color,'--nf-cloth':dark,
        '--nf-mark':"url('data:image/svg+xml,"+encodeURIComponent(icon)+"')"});
    }
    return marks.get(school);
  }
  function apply(root,school){
    const previous=root.dataset.nationalFelt;
    if(previous===school)return;
    const theme=finish(school);
    if(theme){
      for(const [key,value] of Object.entries(theme))root.style.setProperty(key,value);
      root.dataset.nationalFelt=school;
    }else if(previous){
      for(const key of ['--nf-mark','--nf-tone','--nf-cloth'])root.style.removeProperty(key);
      delete root.dataset.nationalFelt;
    }
  }
  function preview(school){
    const theme=finish(school);
    if(!theme)return '';
    return '<span class="nf-preview" role="img" aria-label="'+school+'冠军牌桌" style="--nf-tone:'+theme['--nf-tone']+
      ';--nf-cloth:'+theme['--nf-cloth']+'"><span class="nf-seal">'+SchoolArt({school}).crest+'</span></span>';
  }
  return {apply,preview};
})();

// Tournament screens are bundled with the table. The ordinary lobby only
// needs a compact entry and a description of the saved round.
const Cup=(()=>{
  const get=id=>document.getElementById(id);
  const byId=new Map(CHARS.map(c=>[c.id,c]));
  const schoolOf=team=>byId.get(team[0]).school;
  const schools=Nationals.orders.map(schoolOf);
  const roles=['先锋','次锋','中坚','副将','大将'];
  const modes={standard:'标准',classic:'经典',super:'超能力'};
  const levels=['休闲','进阶','专家'];
  const goals=['每桌前三晋级','每桌前二晋级','首位夺冠'];
  const ranks=['第一','第二','第三','第四'];
  const teamFor=school=>Nationals.orders[schools.indexOf(school)].slice();
  const pts=n=>n.toLocaleString('zh-CN');
  const art=school=>SchoolArt({school});
  const tone=school=>'--team:'+art(school).color+';--shade:'+art(school).dark;
  const esc=v=>String(v).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
  const trophy='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 4h16v9a8 8 0 0 1-16 0ZM8 7H3q0 8 6 9M24 7h5q0 8-6 9M16 21v5M11 26h10M8 29h16"/><path d="m16 8 1.5 3 3.5.6-2.5 2.4.6 3.4-3.1-1.7-3.1 1.7.6-3.4-2.5-2.4 3.5-.6Z" fill="currentColor" stroke="none"/></svg>';
  const thumb=id=>window.onlineArt?'<img draggable="false" alt="" src="assets/'+id+'-mini.webp">':characterPortrait(byId.get(id));
  const badge=school=>'<span class="cup-crest" style="'+tone(school)+'">'+art(school).crest+'</span>';
  const btn=(action,label,kind='')=>'<button type="button" class="cup-btn '+kind+'" data-cup="'+action+'">'+label+'</button>';
  const cta=(action,label)=>btn(action,label+' <span aria-hidden="true">›</span>','cup-main');
  const foot=content=>'<div class="cup-actions">'+content+'</div>';
  const national=s=>s?.mode==='team'&&Number.isInteger(s.nationalStage);
  const seed=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  const difficulty=c=>modes[c.skillMode]+'规则 · '+levels[c.stage]+'对手';
  const rules='<details class="cup-rules"><summary>赛制与晋级规则</summary>'+
    '<p>十所学校参赛。你所在的四校和另一桌四校各取前三，另两校轮空。半决赛重新分成两桌，各取前二。决赛四校争冠。</p>'+
    '<p>每轮四校各从 100,000 点开始，随机起庄。五名队员依次各打一局，轮庄不连庄。校队点数、供托随交棒保留，负分不提前结束。同点按本轮起庄座次决定名次。</p>'+
    '<p>对手难度逐轮从休闲升至进阶、专家。另一桌按赛事种子模拟点数。每轮开赛前可调整顺序，开赛后锁定。夺冠可收藏校队纪念卡、称号和专属牌桌。</p></details>';
  let draft=null,selectedSchool;
  function screen(body,focus){
    const sheet=document.querySelector('.app-sheet'),scroll=sheet.scrollTop;
    const warning=CupSave.ok?'':'<p class="cup-notice" role="alert">赛事存档不可用，新进度可能仅在本次会话保留。请及时导出备份。</p>';
    app.showSheet('全国大赛',warning+body,'cup',get('nationalCup'));
    sheet.style.setProperty('--cup-arena','url("'+Rooms.arenaImage()+'")');
    if(focus){
      sheet.scrollTop=scroll;
      get('sheet-body').querySelector(focus)?.focus({preventScroll:true});
    }
  }
  function poster(team,kicker,title,text){
    const school=schoolOf(team);
    return '<header class="cup-banner" style="'+tone(school)+'"><div><small>'+kicker+'</small><h3>'+title+'</h3><p>'+text+'</p></div>'+
      '<div class="cup-banner-art">'+characterPortrait(byId.get(team[4]))+'</div></header>';
  }
  function path(c){
    return '<ol class="cup-path" aria-label="赛事进度">'+Nationals.names.map((name,i)=>{
      const completed=c?.history[i],active=i===(c?.stage??0);
      const place=completed?.main.findIndex(row=>row.school===schoolOf(c.team));
      return '<li class="'+(completed?'done':'')+'"'+(active?' aria-current="step"':'')+'><b>0'+(i+1)+'</b><span>'+name+
        '<small>'+(completed?ranks[place]+'位':goals[i])+'</small></span></li>';
    }).join('')+'</ol>';
  }
  function lineup(team,edit=false,index=-1){
    return '<ol class="cup-order'+(edit?' editable':'')+'" aria-label="校队出场顺序">'+team.map((id,i)=>{
      const c=byId.get(id);
      const move=dir=>'<button type="button" data-cup-move="'+dir+'" data-slot="'+i+'" aria-label="'+(dir<0?'上移':'下移')+c.name+'"'+
        (!team[i+dir]?' disabled':'')+'><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(dir===1?'m5 8 5 5 5-5':'m5 12 5-5 5 5')+'"/></svg></button>';
      return '<li style="--accent:'+c.color+'"'+(i===index?' aria-current="step"':'')+'><em>'+roles[i]+'</em>'+
        '<button type="button" class="cup-member" data-gallery="'+id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'的立绘与技能">'+thumb(id)+
        '<span><b>'+c.name+'</b>'+(edit?'<small>'+(draft.skillMode==='standard'?PlayerStyles[id].label:c.skill)+'</small>':'')+'</span></button>'+
        (edit?move(-1)+move(1):'')+'</li>';
    }).join('')+'</ol>';
  }
  function edit(reorder=false){
    const c=CupSave.data.cup, prefs=app.preferences;
    draft={team:(c?.team||prefs.teams[0]).slice(),skillMode:c?.skillMode||prefs.skillMode,seed:reorder?c.seed:prefs.seed,reorder};
    editPage();
  }
  function editPage(focus){
    const d=draft,school=schoolOf(d.team),info=NationalStory.info(school);
    const selection=schools.map((s,i)=>'<button type="button" style="'+tone(s)+'" data-cup-school="'+i+
      '" aria-label="'+s+'" aria-pressed="'+(s===school)+'">'+art(s).crest+art(s).shortName+'</button>').join('');
    const setup='<h4>选择学校 <small>10 校</small></h4><div class="cup-schools" role="group" aria-label="参赛学校">'+selection+'</div>'+
      '<h4>角色技能</h4><div class="cup-modes" role="group" aria-label="技能规则">'+Object.entries(modes).map(([key,label])=>
        '<button data-cup-mode="'+key+'" aria-pressed="'+(key===d.skillMode)+'">'+label+'</button>').join('')+'</div>'+
      '<p class="cup-hint">'+({standard:'全程关闭主动与被动技能',classic:'每名队员可发动一次主动技能',super:'主动技能与被动特性同时生效'})[d.skillMode]+'</p>'+
      '<label class="cup-seed">赛事种子<input type="text" maxlength="64" value="'+esc(d.seed)+'" id="cupSeed" placeholder="留空随机抽签" spellcheck="false"></label>';
    const old=CupSave.data;
    const title=d.reorder?Nationals.names[old.cup.stage]+' · 调整出场顺序':'全国高中麻将大赛 · 报名';
    const order='<h4>出场顺序 <button data-cup="reset">恢复默认</button></h4>'+lineup(d.team,true);
    screen(poster(d.team,title,school,info.motto)+
      (d.reorder?order:'<div class="cup-columns"><div>'+setup+'</div><div>'+order+'</div></div>')+
      (d.reorder?'<p class="cup-hint">开赛后，本轮出场顺序将锁定。</p>':rules)+
      foot((old.cup?btn('home','返回赛程'):old.awards.length?btn('prizes','荣誉室'):'<span>普通牌局独立保存</span>')+
        (d.reorder?cta('reorder','保存顺序'):cta('register','报名抽签'))),focus);
  }
  function register(confirmed){
    const old=CupSave.data.cup;
    if(!draft.reorder&&old?.status==='ready'&&!confirmed){
      screen('<section class="cup-confirm"><h3>重新报名？</h3><p>'+schoolOf(old.team)+'仍在'+Nationals.names[old.stage]+'。重新报名会替换本届赛程和正在进行的比赛，保留冠军收藏与普通牌局。</p></section>'+
        foot(btn('home','保留本届')+cta('replace','确认重新报名')));
      return;
    }
    const c=draft.reorder?{...old,team:draft.team}:Nationals.create({...draft,seed:draft.seed.trim()||seed()});
    if(!CupSave.register(c))return;
    draft=null;CupEntry.update();hub();
  }
  function tableRows(rows,school,stage,live=false){
    return '<ol class="cup-list">'+rows.map(({school:name,score},i)=>
      '<li'+(school===name?' class="is-me"':'')+'><span>'+(i+1)+'</span>'+badge(name)+'<b>'+name+(school===name?' <small>我</small>':'')+'</b>'+
      '<strong>'+pts(score)+'</strong><em class="'+(i<3-stage?'in':'')+'">'+
      (stage===2?(i===0?(live?'领先':'冠军'):ranks[i]+'位'):(i<3-stage?(live?'线内':'晋级'):(live?'线外':'止步')))+'</em></li>').join('')+'</ol>';
  }
  const currentRows=s=>Game.rankOrder(s).map(i=>({school:Game.school(s,i),score:s.players[i].score}));
  function history(c){
    const school=schoolOf(c.team);
    return c.history.slice().reverse().map(row=>{
      const i=row.main.findIndex(r=>r.school===school);
      return '<details class="cup-rules"><summary>'+Nationals.names[row.stage]+'战报　'+ranks[i]+'位 · '+pts(row.main[i].score)+' 点</summary>'+
        '<p>'+NationalStory.ending(school,row.stage,i+1)+'</p>'+tableRows(row.main,school,row.stage)+
        (row.other.length?'<h4>另一桌 <small>模拟结果</small></h4>'+tableRows(row.other,school,row.stage):'')+'</details>';
    }).join('');
  }
  function fixture(c,s){
    const field=Nationals.field(c),teams=Nationals.options(c).teams,school=field.main[0],leg=s?.roundIndex||0;
    return '<h4>'+(s?'当前排名':'本桌对阵')+'<small>'+goals[c.stage]+'</small></h4>'+
      (s?tableRows(currentRows(s),school,c.stage,true):
       '<div class="cup-grid">'+field.main.map((name,i)=>'<div style="'+tone(name)+'">'+badge(name)+'<span><b>'+name+'</b>'+
          '<small>先锋 · '+byId.get(teams[i][0]).name+'</small></span></div>').join('')+'</div>')+
      '<details class="cup-rules"><summary>查看各校阵容'+(field.other.length?'与分组':'')+'</summary>'+
      field.main.map((name,i)=>'<p><b>'+name+'</b>　'+teams[i].map(id=>byId.get(id).name).join(' → ')+'</p>').join('')+
      (field.other.length?'<p><b>另一桌</b>　'+field.other.join('、')+'（模拟）</p>':'')+
      (field.byes.length?'<p><b>轮空直入半决赛</b>　'+field.byes.join('、')+'</p>':'')+'</details>'+
      '<h4>我的校队 '+(!s?'<button data-cup="arrange">调整顺序</button>':'<small>'+RoundInfo.stages[leg]+' · '+(s.phase==='result'?'结算中':'进行中')+'</small>')+'</h4>'+lineup(c.team,false,leg);
  }
  const story=(school,stage,rank)=>'<p class="cup-story">'+NationalStory.ending(school,stage,rank)+'</p>';
  const prizeText=school=>'称号「'+NationalStory.info(school).title+'」 · 专属牌桌「'+NationalStory.info(school).scene+'」';
  function hub(){
    draft=null;
    const {cup:c,game:s,awards}=CupSave.data;
    if(!c){edit();return}
    const school=schoolOf(c.team),ready=c.status==='ready',won=c.status==='champion';
    const result=c.history.at(-1),rank=result?.main.findIndex(row=>row.school===school)+1;
    const heading=ready?art(school).shortName+' · '+Nationals.names[c.stage]:won?'全国冠军':c.status==='placed'?'全国'+ranks[rank-1]+'名':'止步'+Nationals.names[c.stage];
    const top=poster(c.team,ready?school+' · '+difficulty(c):school+' · 全国大赛',heading,
      ready?NationalStory.intro(school,c.stage):NationalStory.ending(school,c.stage,rank));
    const round=ready?fixture(c,s):
      (won?'<div class="cup-prize-note">'+trophy+'<span>已解锁冠军纪念卡<br>'+prizeText(school)+'</span></div>':'')+
      '<h4>'+Nationals.names[c.stage]+'排名 <small>校队持点</small></h4>'+tableRows(result.main,school,c.stage);
    const action=ready?(s?'继续'+RoundInfo.stageName(s):'开始'+Nationals.names[c.stage]):'再战一届';
    const past=ready&&result&&!s?'<div class="cup-recap"><b>'+Nationals.names[result.stage]+' · '+ranks[rank-1]+'位晋级</b>'+story(school,result.stage,rank)+'</div>':'';
    screen(top+path(c)+past+round+history(c)+rules+
      '<div class="cup-meta"><small>赛事种子　'+esc(c.seed)+'</small><button data-cup="history">历届战报</button>'+(ready?'<button data-cup="new">重新报名</button>':'')+'</div>'+
      foot(btn('prizes','荣誉室 · '+awards.length+'/10')+cta(ready?'start':'new',action)));
  }
  function prizes(school,focus){
    const {awards,felt}=CupSave.data;
    const a=awards.find(x=>x.school===school)||awards[0];
    selectedSchool=a?.school;
    const index=schools.indexOf(selectedSchool);
    const card=!a?'<div class="cup-empty">'+trophy+'<h3>等待第一座奖杯</h3><p>带领一所学校夺得全国冠军，即可在这里收藏校队纪念卡、称号和专属牌桌。</p></div>':
      '<div class="cup-card" style="'+tone(a.school)+'"><div class="cup-photo">'+a.team.map(id=>'<span>'+characterPortrait(byId.get(id))+'</span>').join('')+'</div>'+
      '<div class="cup-medal">'+badge(a.school)+'<div><small>'+a.school+' · 全国冠军 × '+a.wins+'</small><h3>'+NationalStory.info(a.school).title+'</h3></div>'+
      '<div><b>'+pts(a.score)+' 点</b><small>'+new Date(a.at).toLocaleDateString('zh-CN')+'</small></div></div></div>'+
      '<h4>冠军牌桌 · '+NationalStory.info(a.school).scene+'<small>'+(felt===a.school?'使用中':'可启用')+'</small></h4>'+NationalFelt.preview(a.school)+
      '<p class="cup-hint">启用后所有对局都会使用这张桌布，场景和牌局规则保持不变。</p>';
    screen('<h4>冠军纪念卡 <small>'+awards.length+' / 10 所学校</small></h4>'+card+
      '<div class="cup-schools cup-collection">'+schools.map((name,i)=>{
        const owned=awards.some(x=>x.school===name);
        return '<button data-cup-award="'+i+'" aria-pressed="'+(index===i)+'" aria-label="'+name+(owned?'':' 尚未解锁')+'" style="'+tone(name)+'"'+(owned?'':' disabled')+'>'+art(name).crest+art(name).shortName+'</button>';
      }).join('')+'</div>'+foot(btn('home','返回赛程')+(a?cta('equip',felt===a.school?'恢复默认牌桌':'启用冠军牌桌'):'')),focus);
  }
  function play(){
    const {cup:c,game}=CupSave.data;
    if(c?.status!=='ready')return hub();
    app.closeSheet();
    if(game)Table.resume(game);
    else {
      Rooms.newMatch();
      const s=Game.start(Nationals.options(c));
      s.nationalStage=c.stage;
      Table.enterCup(s);
    }
  }
  function open(reward=false){
    if(reward){prizes(CupSave.data.awards[0]?.school);return}
    hub();
  }
  get('sheet-body').addEventListener('input',e=>{if(e.target.id==='cupSeed'&&draft)draft.seed=e.target.value});
  get('sheet-body').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||!b.closest('.is-cup')||b.hasAttribute('data-gallery'))return;
    const d=b.dataset;
    app.sound('tap');
    if(d.cupSchool!==undefined){
      draft.team=teamFor(schools[Number(d.cupSchool)]);
      editPage('[data-cup-school="'+d.cupSchool+'"]');return;
    }
    if(d.cupMode){draft.skillMode=d.cupMode;editPage('[data-cup-mode="'+d.cupMode+'"]');return;}
    if(d.cupMove){
      const i=Number(d.slot),j=i+Number(d.cupMove);
      if(!draft.team[j])return;
      [draft.team[i],draft.team[j]]=[draft.team[j],draft.team[i]];
      editPage('[data-slot="'+j+'"][data-cup-move="'+(draft.team[j+Number(d.cupMove)]?d.cupMove:-Number(d.cupMove))+'"]');return;
    }
    if(d.cupAward!==undefined){prizes(schools[Number(d.cupAward)],'[data-cup-award="'+d.cupAward+'"]');return;}
    switch(d.cup){
      case 'home': hub();break;
      case 'history':Records.open('career',get('nationalCup'),null,'events');break;
      case 'new': edit();break;
      case 'arrange':edit(true);break;
      case 'reset':draft.team=teamFor(schoolOf(draft.team));editPage('[data-cup="reset"]');break;
      case 'register':case 'reorder':register(false);break;
      case 'replace':register(true);break;
      case 'start':play();break;
      case 'prizes':prizes(CupSave.data.felt);break;
      case 'equip':CupSave.equip(CupSave.felt===selectedSchool?null:selectedSchool);prizes(selectedSchool,'[data-cup="equip"]');break;
    }
  });

  // At the table only use the public score order. A player on the cut
  // measures the margin against the first school currently missing out.
  function standing(s){
    const stage=s.nationalStage,order=Game.rankOrder(s);
    const cut=3-stage,rank=order.indexOf(0)+1,inside=rank<=cut;
    const rival=order[inside?cut:cut-1];
    const gap=Math.abs(s.players[0].score-s.players[rival].score);
    const caption=stage===2?(inside?'暂居首位':'追赶首位'):(inside?'晋级线内':'晋级线外');
    const diff=gap?(inside?'领先':'落后')+Game.school(s,rival)+' '+pts(gap)+' 点':'与'+Game.school(s,rival)+'同点，按起庄座次排位';
    return {stage,rank,caption,diff,inside};
  }
  function progress(s){
    if(!national(s)||s.result||s.roundIndex===4)return '';
    const {rank,stage}=standing(s);
    return '<button class="race-badge cup-badge" data-ui="bracket" aria-haspopup="dialog" aria-label="本轮排名和晋级条件">'+
      trophy+'暂列'+ranks[rank-1]+'<span class="race-place"> · '+goals[stage]+'</span><span aria-hidden="true">›</span></button>';
  }
  function standings(s){
    const {stage,rank,caption,diff}=standing(s);
    return '<h4>本桌排名 <small>'+goals[stage]+'</small></h4>'+tableRows(currentRows(s),Game.school(s,0),stage,true)+
      '<p class="cup-note">暂列'+ranks[rank-1]+'位，'+caption+'。'+diff+'。</p>'+
      '<h4>'+Game.school(s,0)+' <small>第 '+(s.roundIndex+1)+' / 5 棒</small></h4>'+
      '<div class="cup-batons">'+s.teams[0].map((id,i)=>'<span'+(i===s.roundIndex?' aria-current="step"':'')+'>'+thumb(id)+'<small>'+roles[i]+'</small><b>'+byId.get(id).name+'</b></span>').join('')+'</div>';
  }
  function relay(s){
    if(!national(s)||s.result.final)return '';
    const {rank,caption}=standing(s),idx=s.roundIndex+1,id=s.teams[0][idx];
    const gap=Math.max(...s.players.map(p=>p.score))-s.players[0].score;
    return '<div class="cup-relay">'+thumb(id)+'<div><b>'+roles[idx]+' · '+byId.get(id).name+'</b><small>暂列'+ranks[rank-1]+' · '+caption+'</small>'+
      (app.preferences.banter?'<p>'+NationalStory.relay(id,rank,gap)+'</p>':'')+'</div></div>';
  }
  function end(s){
    const {cup:c}=CupSave.data,school=Game.school(s,0),stage=s.nationalStage;
    const rank=Game.rankOrder(s).indexOf(0)+1,won=c.status==='champion',advance=c.status==='ready';
    const title=won?'全国冠军':advance?'晋级'+Nationals.names[c.stage]:stage===2?'全国'+ranks[rank-1]+'名':'止步'+Nationals.names[stage];
    const next=won?'查看纪念卡':advance?'前往'+Nationals.names[c.stage]:'查看战报';
    const message='<section class="cup-conclusion">'+story(school,stage,rank)+
      (won?'<div class="cup-prize-note">'+trophy+'<span>'+prizeText(school)+'</span></div>':'')+
      (!CupSave.ok?'<p class="cup-notice">进度仅在会话内保留，请导出备份。</p>':'')+'</section>';
    const button='<button class="m-btn m-play" data-ui="'+(won?'prizes':'cup')+'">'+next+'</button>';
    return {title,message,button};
  }
  return {open,national,progress,standings,relay,end};
})();

// All projections use public points, the player's own tiles and revealed tiles.
// Never read an opponent's hand, unknown indicators or a tile in the wall.
const Targets=(()=>{
  const others=[1,2,3];
  const available=s=>!s.result && s.phase!=='over' && s.phase!=='result' &&
    (s.mode==='single'||(s.mode==='east'&&s.roundIndex===3)||(s.mode==='team'&&s.roundIndex===4));

  const defaultGoal=s=>s.mode==='team'&&Number.isInteger(s.nationalStage)?([3,2,1][s.nationalStage]||1):1;

  function summary(s,goal=defaultGoal(s)){
    const order=Game.rankOrder(s), rank=order.indexOf(0)+1;
    // A qualifying team measures its cushion against the first eliminated
    // team. A team outside the cut needs to catch the last qualifier.
    if(goal!==defaultGoal(s))goal=Math.min(Math.max(1,rank-1),Number.isInteger(goal)&&goal>0?goal:1);
    const seat=order[rank<=goal?goal:goal-1];
    const gap=Math.abs(s.players[seat].score-s.players[0].score);
    const ties=Game.rankOrder(s,[0,0,0,0]);
    return {rank,goal,seat,gap,tieWins:ties.indexOf(0)<ties.indexOf(seat),order};
  }

  // Base-point ladder for a generic hand, not a prediction of the current
  // hand. 20-fu pinfu tsumo and 25-fu pairs have the same base as 40/50 fu
  // at one fewer han. Keep the most common example for each price.
  function ladder(tsumo,declared){
    const rows=new Map();
    for(let han=1;han<=4;han++){
      for(let fu=30;fu<=110;fu+=10){
        const base=fu*2**(han+2);
        if(base>=2000)break;
        // A 30-fu closed ron also scores pinfu. A 110-fu tsumo needs
        // multiple yaku and cannot be made with a closed hand.
        if(declared&&han<declared+Number(tsumo||fu===30))continue;
        if(tsumo&&fu===110&&(declared||han===1))continue;
        rows.set(base,{base,han,fu,label:han+'番'+fu+'符'});
      }
    }
    const limits=[
      {base:2000,label:'满贯'},{base:3000,label:'跳满'},
      {base:4000,label:'倍满'},{base:6000,label:'三倍满'}
    ];
    // Four winds, four concealed triplets on a single wait, all honours
    // and four kans can stack to six units under this table's rules.
    for(let n=1;n<=6;n++)limits.push({base:8000*n,label:(n===1?'':n+'倍')+'役满'});
    return [...rows.values()].sort((a,b)=>a.base-b.base).concat(limits);
  }
  const prices=[0,1,2].map(n=>[ladder(false,n),ladder(true,n)]);

  function project(s,winner,from,score){
    const tsumo=from===null;
    // Current scores already reflect accepted deposits. A future declaration
    // by the winner costs 1,000 and returns it, so it cancels out here.
    const delta=Game.winDelta(s,winner,score.base,tsumo,from);
    const scores=s.players.map((p,i)=>p.score+delta[i]);
    const order=Game.rankOrder(s,scores);
    const final=s.mode!=='east'||scores.some(n=>n<0)||winner!==s.dealer||order[0]===winner;
    const hand=delta[winner]-300*s.honba-1000*s.sticks;
    const share=delta.map((d,i)=>i===winner||d===0?0:-d-s.honba*(tsumo?100:300));
    const label=score.label||score.limit||score.han+'番'+score.fu+'符';
    // rank and gain are always from the local player's perspective, even
    // when estimating the risk of dealing into another player's hand.
    return {winner,from,hand,share,label,gain:delta[0],rank:order.indexOf(0)+1,delta,final};
  }

  function plan(s,goal){
    const status=summary(s,goal);
    function minimum(winner,from){
      const p=s.players[winner],declared=p.doubleRiichi?2:p.riichi?1:0;
      for(const score of prices[declared][Number(from===null)]){
        // For a nondealer, even two concealed terminal kans, a ron
        // triplet and a value pair stop at 100 fu. Reaching 110 needs
        // another concealed triplet (two han) or three kans (two han).
        if(score.fu===110&&winner!==s.dealer&&(declared||score.han===1))continue;
        const row=project(s,winner,from,score);
        if(winner===0?row.rank<=status.goal:row.rank>status.goal)return row;
      }
      return null;
    }
    return {...status,ron:others.map(seat=>minimum(0,seat)),tsumo:minimum(0,null),
      risk:status.rank<=status.goal?others.map(seat=>minimum(seat,0)):[]};
  }

  // shape is the same post-discard (or pre-draw) hand as the wait panel.
  // Ura is never known in advance. Situational yaku are only counted when
  // the win is already available, never in hypothetical future draws.
  function waits(s,shape,withRiichi=false){
    const p=s.players[0],declaration=withRiichi&&!p.riichi;
    if(!shape?.tiles.length)return [];
    if(declaration&&(shape.discard==null||p.score<1000||p.drawn==null||s.wall.length<4||
       p.calls.some(m=>m.type!=='ankan')||p.forbid.includes(shape.discard)))return [];
    const seen=Game.visible(s,0);
    const ctx={seat:Game.seatWind(s,0),round:0,dora:s.dora,riichi:p.riichi||declaration,
      doubleRiichi:p.doubleRiichi||(declaration&&!p.river.length&&!s.interrupted)};
    const pending=s.phase==='react'&&s.pending?.seat!==0?s.pending:null;
    // A kan in the robbing window has been announced but not yet put in calls.
    if(pending?.kan)seen[pending.tile]+=pending.kan==='ankan'?4:1;
    const furiten=shape.furiten||p.furiten||p.riichiFuriten||
      shape.tiles.includes(shape.discard)||p.river.some(d=>shape.tiles.includes(d.tile));
    const fourthKan=s.kans.length===4&&new Set(s.kans).size>1;
    const fourReady=declaration&&others.every(seat=>s.players[seat].riichi);
    const future=s.wall.length>0&&!fourthKan&&!fourReady;
    return shape.tiles.map(tile=>{
      const count=Math.max(0,4-seen[tile]);
      const full=shape.hand.concat(tile);
      const draw=shape.discard==null&&p.drawn===tile&&s.phase==='discard'&&s.turn===0;
      const offered=pending?.tile===tile;
      const live=future&&count>0;
      const tsumoCtx=draw?{
        ...ctx,tsumo:true,ippatsu:p.ippatsu,rinshan:p.rinshanDraw,last:!s.wall.length&&!p.rinshanDraw,
        firstWin:!s.interrupted&&p.drawCount===1&&!p.river.length?(s.dealer===0?'tenhou':'chiihou'):null
      }:{...ctx,tsumo:true};
      const tsumoScore=(live||draw)&&Rules.score(full,p.calls,tile,tsumoCtx);
      const ronScore=!furiten&&live&&Rules.score(full,p.calls,tile,ctx);
      // A last visible copy can still be won right now, even if the usual
      // hand would have no yaku. Only that payer gets situational yaku.
      const ron=others.map(seat=>{
        let score=ronScore;
        if(offered&&!furiten&&seat===pending.seat){
          score=Rules.score(full,p.calls,tile,{...ctx,ippatsu:p.ippatsu,
            chankan:pending.kan==='kakan',last:!pending.kan&&!s.wall.length});
          if(pending.kan==='ankan'&&!score?.yaku.some(([name])=>name.startsWith('国士无双')))score=null;
        }
        return score?project(s,0,seat,score):null;
      });
      return {tile,count,ron,tsumo:tsumoScore?project(s,0,null,tsumoScore):null};
    });
  }
  return {available,defaultGoal,summary,plan,waits};
})();

// Short, silent exchanges. These read public events only and never advance play.
// Each entry gives the greeting, response to riichi, cancelled skill, deal-in,
// comeback and first-place line. A winning expression sets the actor's tone.
const Banter = (() => {
  const schools = new Map(ROSTER.map(c => [c.id, c.school]));
  const lines = {
    // 清澄
    saki: ['smile', '今天，也想摸摸岭上的牌。', '那根立直棒，落得好响。', '咦？刚才明明有感觉的。', '啊……原来你在等这张。', '我再看一眼……真的追上了！', '和大家打牌，真开心。'],
    nodoka: ['smile', '请多指教。我会认真打每一巡。', '立直了。重新算一次吧。', '没关系，我可以自己算。', '那一门的张数，我该再数一遍。', '刚刚好。分差算对了。', '每一巡的选择，都有了答案。'],
    yuuki: ['wink', '卷饼补给完毕，开打！', '居然抢在我前头喊了！', '哇，起跑就撞墙啦！', '呜哇，刹车没踩住！', '终点前超车！帅不帅？', '头名的卷饼得加双份肉！'],
    hisa: ['wink', '来猜猜，我会等哪张？', '这么干脆？反倒让我好奇了。', '哎呀，连这手都防着我？', '真会挑啊，正好挑中我这张。', '你看，留点悬念才有趣嘛。', '猜对我最后在想什么了吗？'],
    mako: ['smile', '这桌凑得好，值得记一记。', '这条牌河……让我再瞧瞧。', '记得住牌河就不怕。', '这回可得把这张记牢了。', '这次翻盘，我得原样摆给你看！', '今晚店里又有新牌谱可讲了。'],
    // 龙门渕
    koromo: ['smile', '别急着走，陪衣玩到月亮出来。', '立直棒把水面都敲皱了。', '是谁把月亮藏起来了？', '呜，衣的牌被捞走了。', '嘻嘻，月亮从水底翻上来了！', '衣赢了！还能再玩一桌吗？'],
    touka: ['wink', '请把最好的座位留给观众！', '哦？有人来抢镜头了？', '聚光灯怎么熄了？灯光师！', '刚才那一幕，请别重放！', '压轴登场，时机正好！', '这下，镜头总该对准我了吧！'],
    jun: ['wink', '今天这阵风，来得挺带劲。', '好一阵逆风啊。', '啧，这股风没扳过来。', '顺着风打，倒送到你手里了。', '最后这阵风，吹得痛快！', '拿下！这桌打得够痛快。'],
    hajime: ['wink', '看仔细咯，手法只演一遍。', '先亮了立直棒，后面藏着什么？', '啊，被人按住袖口了。', '糟糕，你才是变戏法的那个。', '锵锵！头名换人啦！', '谢幕之前，先收下这一位。'],
    tomoki: ['focus', '记录已开。请开始。', '记下宣言牌，再看前一巡。', '检索中断。手动核对。', '放铳。标记这一巡。', '顺位刷新。第一。', '结果已确认。保存这份牌谱。'],
    // 风越
    mihoko: ['smile', '大家坐好了吗？请多指教。', '好漂亮的宣言。得仔细看了。', '嗯，慢慢来，我还看得见。', '是我没看仔细。你打得很好。', '终于赶上了……让大家担心了。', '可以带个好消息回去了。'],
    kana: ['wink', '看好喽，今天轮到华菜出风头！', '立直就立直，吓不倒我喵！', '喂喂，怎么偏拦我呀！', '喵呜！爪子收晚了！', '谁说我追不回来？看分数喵！', '队长，看见没？华菜第一！'],
    miharu: ['smile', '笔记带好了，哪位先来？', '先把她打过的牌圈起来。', '这页空着吧，接着往下记。', '这张旁边，要画个大大的叉。', '数字核了两遍，真的是我第一！', '这一页，想用彩笔记下来。'],
    sumiyo: ['focus', '不用催。牌会一张张来的。', '嗯。再看一遍宣言牌。', '没关系。按原来的节奏。', '早知道，再留它一会儿。', '一张一张，追到了最前面。', '稳稳打完了。很好。'],
    seika: ['smile', '今天也往上走一步吧。', '听见了。先站稳这一级。', '被挡住了……脚下得站稳。', '这一步踩空了。', '最后一级……我爬上来了！', '站在最上面，原来是这种感觉。'],
    // 阿知贺
    shizuno: ['wink', '从这儿能看见山顶吗？', '前面有人了！脚步好快。', '这里也有路障？我绕过去！', '哎呀，跑太快绊了一跤！', '冲过去啦！山顶的风好舒服！', '到了到了！快来看看这边的景色！'],
    ako: ['wink', '节奏快点哦，我可闲不住。', '急什么，这桌还热闹着呢。', '哎，我都想好怎么接了！', '接得倒挺顺……接到你那边了。', '最后接上了，漂亮！', '拿下！刚才那几巡真过瘾。'],
    kuro: ['smile', '给宝牌们留好位置啦。', '听见立直，手都不敢松了。', '宝牌们迷路了吗？', '呜……我也没舍得送你呀。', '绕了好大一圈，终于到第一了！', '最珍贵的，还是这一位。'],
    yuu: ['smile', '把手搓暖一点再摸牌。', '呀……手心忽然凉了一下。', '暖风没吹过来呢。', '这一下，有点冷……', '追上了……手心也暖起来了。', '暖烘烘的……好想快点告诉小玄。'],
    arata: ['focus', '鞋带系好了。开球吧。', '这条球道，挤了点。', '球偏了。换个落点。', '进沟了……这一球。', '追到了。最后这球，全中。', '头名。想把记分单带回去。'],
    // 白糸台
    teru: ['focus', '让我看看你们怎么打。', '这一声立直，我记住了。', '镜面起雾了。', '这张，我看漏了。', '到我了。第一。', '打完了。……点心还在吗？'],
    sumire: ['focus', '坐稳。别让准星晃了。', '目标自己亮出来了。', '准星被挡了。重新瞄。', '偏了一点。代价不小。', '瞄准头名。中了。', '命中。可以收弓了。'],
    takami: ['smile', '茶刚泡好，陪我打一会儿吧。', '立直了啊……先把杯子放下。', '这回，没能收回来。', '这张倒成了你的收成。', '等了这么久，终于轮到我收成了。', '这杯茶，回甘得正好。'],
    seiko: ['wink', '今天水面真静，适合下钩。', '哟，浮漂动得够猛。', '线让人截了！', '坏了，咬钩的竟然是我。', '最后收竿，钓了条大家伙！', '满载而归，收竿！'],
    awai: ['wink', '猜猜这桌最亮的是谁？', '哇，立直棒都摆好啦？', '咦，我的星星掉哪儿去了？', '啊！这颗星飞错方向了！', '一眨眼，我就跑到最前面啦！', '第一名当然要配最亮的星！'],
    // 千里山
    toki: ['smile', '陪我慢慢打，行不行呀？', '这声立直，听得人都精神了。', '下一巡……有点看不清。', '偏偏没料到这一张啊。', '这一刻，比想象中还开心。', '拿到头名，能借个肩膀靠靠吗？'],
    ryuuka: ['smile', '坐舒服了？那就开场吧。', '立直之后，另外两家怎么动呢？', '好吧，先顾眼前这一巡。', '光顾着往后看，脚下踩空了。', '还好，还来得及追上。', '有个人，我想第一个告诉她。'],
    sera: ['wink', '小打小闹可不过瘾啊！', '好！总得有人把场子炒热。', '哎，我才刚点上火啊！', '嘿，这一下可真够疼的。', '追分追到第一，这才叫过瘾！', '痛快！下一桌谁来？'],
    izumi: ['smile', '各就各位！谁先起跑？', '可恶，起跑慢了半步！', '刚要加速就被绊住了。', '抢这半步，反倒吃了亏。', '这半步，总算抢回来了！', '第一！这次能夸我一句了吧？'],
    hiroko: ['focus', '你们的习惯，我可都想知道。', '这次立直前，手切了几张呢？', '这条记录得打个问号。', '好，新增一条教训。', '顺位变化这栏，得重写了。', '这次，轮到你们研究我了。'],
    // 鹤贺
    momoko: ['smile', '我在这里哦，没少人。', '立直的声音，把我也吓出来了。', '咦？居然被发现了。', '那张牌，还是被看见了啊。', '看这边，第一名在这里哦。', '这下，大家都记得我了吗？'],
    yumi: ['focus', '这一局，我会看清楚。', '宣言之前，你舍了什么？', '读不到，就从牌河找。', '判断错了。记住这张。', '抓住了。最后那个机会。', '这一位，值得带回去。'],
    satomi: ['wink', '都坐好啦？我们出发！', '前面亮灯了，注意路口！', '哈哈，这条路临时封了！', '哎哟，拐弯撞上了！', '弯道超车，头一辆是我！', '哈哈，到站啦！一个也没落下吧？'],
    kaori: ['blink', '那个……我会努力跟上的！', '啊，要把牌横过来那种！', '欸？刚才那样不行吗？', '对、对不起……是这张吗？', '我？可是我刚才还在后面呀！', '第一名……名字没写错吧？'],
    mutsuki: ['smile', '两边都看一看，再决定。', '嗯。听见了，别慌。', '还有别的路，慢慢找。', '另一边，会不会更好呢。', '一直等着的机会，终于来了。', '这样就好，没白等。'],
    // 永水
    komaki: ['smile', '嗯……开局了？我醒着呢。', '啊，我听见铃声了……是立直呀。', '刚才的梦，断在这里了。', '唔……这一张，好像见过。', '梦里都没追得这么快。', '真的第一了？还好没有睡过去。'],
    tomoe: ['focus', '诸位，请静心入席。', '水面起了波纹。仔细看看。', '水浑了些，等它澄清吧。', '这条河，没能看透。', '潮头转向，终于赶上了。', '静下心来，便能听见水声。'],
    haru: ['smile', '黑糖分好了。开局吧。', '咔嚓。……是立直啊。', '唔。先吃块糖。', '这块糖，有点苦。', '追上了。值得多吃一块。', '头名。黑糖分你一半。'],
    hatsumi: ['wink', '今天的风从哪边吹来呀？', '哎呀，风向变了呢。', '风被谁关在外面啦？', '呜，风把我往那边吹了。', '转了个弯，风就把我吹到头名啦！', '四面八方，都听得见吧！'],
    kasumi: ['smile', '颜色慢慢挑，不着急。', '这番声势，我也得留心了。', '看来，不能只靠这一色了。', '这张的颜色，是你喜欢的呢。', '最后这一抹颜色，来得正好。', '多谢各位，陪我到最后。'],
    // 姬松
    suzu: ['wink', '今天想早点热起来！', '听见立直，手心都烫了！', '啊，火苗被掐灭了！', '烫手，还是打错了！', '总算赶在结束前烧起来了！', '手还是烫的！再来一局吧！'],
    yuuko: ['smile', '慢些打也好，我等得起。', '呀，立直棒摆得真整齐呢。', '这次没接上呢。', '哎呀，犹豫了还是送出去啦。', '慢了半拍，刚好赶上呢。', '头名呢，今晚加道菜吧。'],
    hiroe: ['wink', '说好了啊，输赢都不许赖账。', '喊得这么响，怕我听不见？', '好家伙，还会拆我的台！', '这一把，算我请客了！', '先让你跑两步，追起来才好玩！', '别光顾着看分数，掌声呢？'],
    kinue: ['smile', '今天也别漏掉任何空当。', '有人射门了，小心补位！', '跑到位了，球却没传来。', '糟了，自己的球门没守住。', '补上最后一脚！赶上了！', '守到终场哨了，我们赢了！'],
    kyouko: ['focus', '先算清楚，值不值得。', '追还是退？得把这千点算进去。', '行，那就换个算法。', '这笔账，回去得重算。', '差一点算漏了这条路。', '终于能把这口气松下来了。'],
    // 宫守
    shiromi: ['smile', '椅子挺舒服……那就打一桌吧。', '唉，又得多想一件事。', '啧，还得自己选。', '果然……该再犹豫一下。', '走了条远路，倒是先到了。', '第一啊……那我坐着歇会儿。'],
    aislinn: ['smile', '画好了，你看，这桌的四个人！', '立直棒，画在这里！', '呀！这条线断了。', '这里……画错一笔。', '换个颜色，第一名是我！', '把这一页，送给大家！'],
    kurumi: ['wink', '坐直！要开始啦。', '立直就立直，别盯着我！', '喂，轮到我了吧！', '啊，拦住别人，漏了自己！', '分数看仔细，第一名换人了！', '好啦好啦，知道我厉害了吧！'],
    sae: ['focus', '眼镜擦好了，坐哪儿都看得清。', '好，我会盯紧你的。', '……连我的封印也能解开？', '一眨眼的工夫，就漏了这张。', '盯了这么久，机会总算来了。', '呼，可以把眼镜摘下来了。'],
    toyone: ['wink', '能跟大家同桌，太开心啦！', '有人立直了！好想追上去呀！', '等等，我的脚被绊住啦！', '呀，追得太近了！', '追上了！还多跑了一小步！', '第一名！能一起拍张照吗？']
  };

  // Speakers are fixed by character, not seat. A different greeting is
  // available even if only one pair at the table has a special exchange.
  const pairs = [
    ['saki','teru','姐姐……这次，能陪我打完吗？','嗯。打到最后。'],
    ['kuro','yuu','姐姐，暖手袋放你那边了。','小玄的手也要捂暖呀。'],
    ['hiroe','kinue','绢惠，今天还给姐姐把门吗？','今天？我守的是自己的球门！'],
    ['saki','nodoka','和，打完要不要一起回去？','好呀。不过牌桌上我可不会让你。'],
    ['yuuki','nodoka','小和和，帮我收好这半个卷饼！','只剩半个了？刚刚还有三个呢。'],
    ['saki','yuuki','优希，你的卷饼……','掉馅了？啊，还真掉了！'],
    ['hisa','mako','真子，猜我今天打什么路数？','你先打两张，别急着考我。'],
    ['hisa','saki','咲，今天想怎么赢？','想听听开杠的声音。'],
    ['mako','nodoka','和，你那套算法，能教我吗？','可以。作为交换，请教我看牌河。'],
    ['koromo','touka','透华，今天轮到谁陪衣玩？','当然是我！可别只顾着赏月。'],
    ['hajime','touka','透华，要不要猜猜我手里有什么？','把手摊开！先让我数一数。'],
    ['jun','tomoki','智纪，今天这阵风怎么说？','没数据。你先打一张。'],
    ['mihoko','kana','华菜，别把袖子卷那么高。','队长放心，今天我手气可热了！'],
    ['sumiyo','mihoko','队长，今天能陪我练练吗？','当然。不过你可别客气哦。'],
    ['kana','sumiyo','纯代，别老坐得这么稳嘛。','你也该坐稳点，椅子要倒了。'],
    ['miharu','seika','星夏，这次也一起看笔记吗？','好！这一页让我自己写吧。'],
    ['ako','shizuno','小稳，比赛完了再跑山，听见没？','那就比比谁先到山顶！'],
    ['kuro','shizuno','小稳，你口袋里鼓鼓的是什么？','松果。给你挑了个像宝牌的！'],
    ['arata','kuro','小玄，你在找什么？','我在数宝牌能坐几个位置呀。'],
    ['teru','sumire','堇，点心放在哪边了？','赢了再告诉你。'],
    ['awai','teru','照，今天我要坐你的位子！','先把分数打上来。'],
    ['sumire','awai','淡，别光盯着别人的点棒。','那等会儿，我把它们都赢过来！'],
    ['takami','seiko','诚子，这杯茶给你。','谢啦，比坐河边吹风暖和多了。'],
    ['toki','ryuuka','龙华，打完这局，肩膀借我靠靠？','好。打完叫我，别自己睡着。'],
    ['sera','hiroko','浩子，今天给我记个大的！','先打出来，再挑笔的颜色。'],
    ['izumi','sera','前辈，今天我想抢在你前头！','好啊，起跑的时候可别眨眼。'],
    ['momoko','yumi','前辈，能看见我举的手吗？','从你进门那一刻就看见了。'],
    ['kaori','yumi','学姐，我还可以问问题吗？','可以。先记下来，打完慢慢问。'],
    ['satomi','kaori','佳织，系好安全带了吗？','咦？打麻将也要系吗？'],
    ['mutsuki','satomi','车钥匙，放桌边不会掉吗？','哈哈，还是你想得周到。'],
    ['komaki','kasumi','霞，刚才我睡着了吗？','只打了个盹。牌还没动呢。'],
    ['haru','hatsumi','初美，黑糖要几块？','四块！东南西北，一边一块。'],
    ['tomoe','komaki','小莳，轮到你时我叫你？','那就……轻轻叫一声吧。'],
    ['kyouko','suzu','漫，准备好了吗？','前辈，今天别在我额头上写字啦！'],
    ['hiroe','yuuko','由子，今天怎么这么安静？','我在等你说完呀。'],
    ['kyouko','hiroe','洋榎，记得先看点差。','你看点差，我看你皱几次眉。'],
    ['kurumi','shiromi','小白，坐直了再摸牌！','唔……坐直好累。'],
    ['aislinn','shiromi','小白，看！我画了张沙发！','这个好……可以画大一点吗？'],
    ['sae','toyone','丰音，把相机先收起来吧。','那说好啦，打完一起拍一张！'],
    ['saki','koromo','衣，今天还要等到最后一张吗？','那要看咲会不会先去岭上啦！'],
    ['shizuno','nodoka','和，跑了这么远，总算同桌了！','嗯。这次，我们好好打一场。'],
    ['ako','nodoka','和，还记得我们挤一张小桌子吗？','记得。那时你也总想碰牌。'],
    ['hisa','mihoko','美穗子，还记得上次我们同桌吗？','嗯。这次，换你来记住我吧。'],
    ['touka','nodoka','原村和，今天的焦点会是谁呢？','我比较在意牌桌上的事。'],
    ['toki','teru','这一巡，不知追不追得上你。','别急。我也会看着你。'],
    ['shizuno','awai','站在山顶，能碰到星星吗？','等你爬上来，自己看呀！'],
    ['hisa','yumi','你盯着我看了好一会儿了吧？','我在等你先开口。'],
    ['saki','kasumi','霞，你会挑什么颜色的花？','挑你喜欢的，整束用同一种。'],
    ['yuuki','suzu','喂，一起比比谁先热起来！','慢点，我还没脱外套呢！'],
    ['toyone','hatsumi','初美，打完能给我签个名吗？','好呀！签在北边的角上行吗？']
  ];

  // All ten clubs have exchanges for members without a handwritten pair.
  const clubs = {
    saki:    ['今天社团室谁锁门？','打完一起走，就不会忘了。'],
    koromo:  ['像不像我们平时的队内赛？','可别让另外两位抢了风头！'],
    mihoko:  ['跟平时练习一样就好。','同校的，也得认真防呢。'],
    shizuno: ['回去还走山路吗？','好啊，路上正好聊聊这局。'],
    teru:    ['平时练习的习惯，你都记住了？','你猜，我会照旧打吗？'],
    toki:    ['这桌还要互相留面子吗？','省了吧。回学校还得复盘呢。'],
    yumi:    ['要不要把这桌记下来？','当然。拿回社里给大家看。'],
    komaki:  ['回去时，绕到神社那边吧。','好。我们一起去还愿。'],
    hiroe:   ['输了的人，回去负责买点心？','先讲好，一人只能拿一份！'],
    shiromi: ['坐得这么近，像回部室了。','是啊。连椅子的声音都像。']
  };
  const clubLines = new Map(Object.entries(clubs).map(([id,words]) => [schools.get(id),words]));
  const challenge = {
    saki:'宣言牌……我得看清楚。', nodoka:'算上这根棒，点差又变了。', yuuki:'嘿，嗓门可不输我呀！',
    hisa:'这么想让我猜你的听口呀？', mako:'是哪一巡转的向呢？',
    koromo:'衣还想玩久一点呢。', touka:'宣言倒是挺有气势。', jun:'哟，场上的风变了。', hajime:'我猜你还藏了一手。', tomoki:'记下这声立直。',
    mihoko:'多了一根立直棒呢。', kana:'怎么又来一根棒喵！', miharu:'这一巡，用红笔记。', sumiyo:'嗯。听清了。', seika:'先看脚下，再看前面。',
    shizuno:'这段山路陡起来了！', ako:'哎呀，桌上可真热闹。', kuro:'立直棒，排好队呀。', yuu:'呼……捂捂手。', arata:'换条球道看看。',
    teru:'好。让我看看你的选择。', sumire:'听见了。准星放稳。', takami:'茶还没凉呢。', seiko:'这回水面真热闹。', awai:'好亮！我也看见啦。',
    toki:'让我歇口气呀。', ryuuka:'下一巡，会轮到谁呢？', sera:'嘿，有意思！', izumi:'这下有得追了。', hiroko:'这笔也记进档案。',
    momoko:'嘘，我轻一点。', yumi:'先回头看牌河。', satomi:'哇，路口有点堵啦！', kaori:'大家都好厉害啊。', mutsuki:'慢点。别被带走了。',
    komaki:'嗯……我醒了。', tomoe:'水声大起来了。', haru:'唔，糖先放下。', hatsumi:'哪边来的风呀？', kasumi:'好，我听见了。',
    suzu:'这桌热得真快！', yuuko:'大家都很有精神呢。', hiroe:'来，谁嗓门大谁先喊！', kinue:'守住，别乱了脚步。', kyouko:'再看一遍分差。',
    shiromi:'唉，真忙。', aislinn:'还要加一笔！', kurumi:'知道啦，听见了！', sae:'别急，一个个看。', toyone:'哇，我好想加入呀！'
  };
  const rivals = {
    saki:{teru:'姐姐的立直……好久没听见了。',nodoka:'和，你这次算了多久？',koromo:'衣，这回不等海底了？'},
    teru:{saki:'咲，宣言比上次响了。',awai:'淡，立直棒摆正。'},
    nodoka:{saki:'咲，我会认真接住的。',yuuki:'优希，别把卷饼也放桌上。'},
    yuuki:{nodoka:'小和和，你居然先喊！'},
    koromo:{saki:'咲，你真要和衣比谁先摸到吗？'},
    kana:{mihoko:'连队长也来考我了喵？'},
    hisa:{mihoko:'美穗子，你笑起来可真难猜。'},
    kuro:{yuu:'姐姐连立直的声音都好轻。'}, yuu:{kuro:'小玄，手别攥得太紧了。'},
    toki:{ryuuka:'龙华，今天下手真不轻啊。'}, ryuuka:{toki:'怜，悠着点呀。'},
    momoko:{yumi:'前辈的立直，我记下了。'}, yumi:{momoko:'桃子，这回我可看得很清楚。'},
    hiroe:{kinue:'绢惠，连姐姐也不放过啊！'}, kinue:{hiroe:'姐姐声儿真大……'},
    shizuno:{nodoka:'和，你还是这么干脆！'}, ako:{shizuno:'小稳，跑得也太快了吧！'},
    toyone:{sae:'塞，能让我追上去吗？'}
  };

  const column = new Map([['riichi',2],['blocked',3],['dealIn',4],['comeback',5],['champion',6]]);
  const say = (seat,text,expression) => ({seat,text,expression});
  const idAt = (s,i) => Number.isInteger(i) && i>=0 && i<4 ? s?.players?.[i]?.character : undefined;
  function order(s) {
    if(Array.isArray(s.roundHistory))return s.roundHistory.length;
    const hand=(s.roundIndex||0)+(s.honba||0);
    return Number.isSafeInteger(hand)&&hand>0?hand:0;
  }
  function opening(s) {
    if(!Array.isArray(s?.players)||s.players.length!==4)return [];
    const ids=s.players.map(p=>p?.character);
    if(!ids.every(id=>schools.has(id)))return [];
    // Team matches replace every seat each hand. A pairing gets only this visit.
    const n=s.mode==='team'?0:order(s);
    const matches=[];
    for(const [a,b,q,r] of pairs) {
      const i=ids.indexOf(a), j=ids.indexOf(b);
      if(i>=0&&j>=0)matches.push([i,j,q,r]);
    }
    // Give the human's special pair the first hand, then rotate the spotlight.
    const priority=([a,b])=>a===0||b===0?0:1;
    matches.sort((a,b)=>priority(a)-priority(b));
    // A three- or four-member school contributes only one shared greeting.
    const seen=new Set();
    for(let i=0;i<3;i++)for(let j=i+1;j<4;j++){
      const school=schools.get(ids[i]);
      if(school!==schools.get(ids[j])||seen.has(school))continue;
      seen.add(school);
      const [q,r]=clubLines.get(school);
      matches.push([i,j,q,r]);
    }
    if(matches.length) {
      if(matches.length===1&&n%2===1){
        // Alternate a sole pairing with a personal line to avoid a repeated dialogue.
        const seat=matches[0][Math.floor(n/2)%2];
        return [say(seat,lines[ids[seat]][1],lines[ids[seat]][0])];
      }
      const [i,j,q,r]=matches[n%matches.length];
      return [say(i,q,lines[ids[i]][0]), say(j,r,lines[ids[j]][0])];
    }
    const seat=order(s)%4;
    return [say(seat,lines[ids[seat]][1],lines[ids[seat]][0])];
  }
  function react(s,kind,actor,other) {
    if(!Array.isArray(s?.players))return null;
    const id=idAt(s,actor);
    if(!schools.has(id)||!column.has(kind))return null;
    const [pose]=lines[id];
    let text=lines[id][column.get(kind)], expression=pose;
    if(kind==='riichi'){
      const opponent=idAt(s,other);
      const count=s.players.filter(p=>p?.riichi).length;
      const reply=rivals[id]?.[opponent];
      if(reply)text=reply;
      else if((order(s)+Math.max(0,count-1))%2===1)text=challenge[id];
      expression=pose==='wink'?'wink':'focus';
    }else if(kind==='dealIn')expression='down';
    else if(kind==='blocked')expression='blink';
    return say(actor,text,expression);
  }
  return {opening,react};
})();

// The two views only read public events and the local player's hand. Nothing
// here advances the engine, consumes its RNG or enters a replay/save.
function tableSituation({char,esc,icon,name,points,small,signed}) {
  const rankName=n=>'第'+['一','二','三','四'][n-1]+'位';
  const who=(s,i)=>char(s.players[i].character);
  let spoken=[],current=[],cue=0,greeting=false;
  const enabled=()=>app.preferences.banter!==false;
  function speak(lines,opening=false) {
    greeting=opening;
    current=lines.filter(Boolean).map(line=>({...line,cue:++cue}));
    spoken.push(...current);
  }
  function begin(s,resume=false) {
    spoken=[];current=[];
    if(!resume && enabled() && !s.result)speak(Banter.opening(s),true);
  }
  function update(before,s) {
    if(!enabled()||s.result){current=[];return;}
    if(!before)return;
    const previous=before.players;
    // Keep the line on screen through CPU draws and animations, until the
    // next human discard. Only accepted riichi declarations get a reply.
    if(previous[0].discards<s.players[0].river.length||
       (greeting&&s.players.some(p=>p.river.length>2)))current=[];
    const lines=[];
    s.players.forEach((p,i)=>{
      if(p.skillStatus==='blocked'&&previous[i].skillStatus!=='blocked'){
        const defender=previous.findIndex((q,j)=>q.ward&&!s.players[j].ward);
        lines.push(Banter.react(s,'blocked',i,defender));
      }
      if(p.riichi&&!previous[i].riichi){
        const speaker=i===0?Game.rankOrder(s).find(j=>j!==0):0;
        lines.push(Banter.react(s,'riichi',speaker,i));
      }
    });
    if(lines.length)speak(lines);
  }
  function card(s,line) {
    if(!line)return '';
    const c=who(s,line.seat);
    return '<div class="talk-line" style="--speaker:'+c.color+'">'+
      '<span class="talk-face" data-expression="'+line.expression+'" data-cue="'+(line.cue||line.expression)+'">'+characterPortrait(c)+'</span>'+
      '<span class="talk-text"><b>'+esc(c.name)+'</b><span>'+esc(line.text)+'</span></span></div>';
  }
  function chat(s) {
    return enabled() && !s.result && current.length?'<div class="talk-stream'+(greeting?' talk-opener':'')+'">'+current.map(line=>card(s,line)).join('')+'</div>':'';
  }
  function history(s) {
    if(!enabled()||!spoken.length)return '';
    return '<details class="talk-history"><summary>本局对话 · '+spoken.length+'</summary>'+
      spoken.map(q=>'<p><b>'+esc(who(s,q.seat).name)+'</b> '+esc(q.text)+'</p>').join('')+'</details>';
  }
  function result(s) {
    if(!enabled())return '';
    const r=s.result;
    if(s.phase==='over'){
      const first=Game.rankOrder(s)[0],start=s.handStartScores;
      const passed=start?.length===4 && start[first]<Math.max(...start);
      return card(s,Banter.react(s,passed?'comeback':'champion',first));
    }
    return r?.type==='ron'?card(s,Banter.react(s,'dealIn',r.from,r.winner)):'';
  }

  function raceTitle(s) {
    if(s.mode==='team'&&Number.isInteger(s.nationalStage))
      return ['预选赛 · 前三晋级','半决赛 · 前二晋级','决赛 · 争冠'][s.nationalStage]||'终局点数';
    return '终局点数';
  }
  function badge(s) {
    if(!Targets.available(s))return '';
    const {gap,rank,goal}=Targets.summary(s);
    const status=goal>1
      ?(gap?'晋级线 '+(rank<=goal?'+':'−')+points(gap):rank<=goal?'同点线内':'同点线外')
      :(gap?(rank===1?'领先 ':'距首位 ')+points(gap):rank===1?'同点领先':'同点追分');
    return '<button class="race-badge" data-ui="targets" aria-haspopup="dialog" aria-label="'+raceTitle(s)+'，'+rankName(rank)+'，'+status+'">'+
      icon('crown',16)+'<span class="race-place">'+rankName(rank)+' · </span>'+status+'<span aria-hidden="true">›</span></button>';
  }
  const link=s=>Targets.available(s)?'<button class="race-link" data-ui="targets" aria-haspopup="dialog">试算顺位 ›</button>':'';
  const place=(r,goal)=>'<span class="race-place-chip'+(r.rank<=goal?' achieved':'')+'">'+rankName(r.rank)+(r.final?'':' *')+'</span>';
  function value(r) {
    if(r.from!==null)return points(r.hand);
    const shares=r.share.filter(x=>x>0).sort((a,b)=>a-b);
    return shares[0]===shares[2]?points(shares[0])+' 全':points(shares[0])+' / '+points(shares[2]);
  }
  function route(s,r,i,plan,leading) {
    const title=i===0?'自摸':(leading?'':'直击 ')+esc(who(s,i).name);
    const unavailable=leading&&plan.goal>1?'常规档位内仍可晋级':'常规档位内无法达成';
    return '<div class="race-route"><span>'+title+'</span>'+
      (r?'<span><b>'+value(r)+'</b><small>'+esc(r.label)+'</small></span>'+
         '<span>'+signed(r.gain)+'</span>'+place(r,plan.goal):'<small>'+unavailable+'</small>')+'</div>';
  }
  function waits(s,shape,offer,declare,goal) {
    if(!shape.tiles.length)return '<p class="race-note">'+(shape.discard!=null?'打出'+name(shape.discard)+'后还未听牌。':'选中能打入听牌的舍牌后，可以逐张试算顺位。')+'</p>';
    const rows=Targets.waits(s,shape,declare);
    const abort=declare&&s.players.slice(1).every(p=>p.riichi);
    const caption=shape.discard!=null?'打'+name(shape.discard)+'后':s.players[0].drawn!=null?'摸牌前的听口':'当前听口';
    const modes=offer?'<div class="race-options" role="group" aria-label="试算方式">'+['默听','立直'].map((label,n)=>
      '<button class="race-option" data-estimate="'+n+'" aria-pressed="'+(!!n===declare)+'">'+label+'</button>').join('')+'</div>':'';
    const cell=r=>r?'<span>'+place(r,goal)+'<b>'+signed(r.gain)+'</b></span>':'<span class="race-na">—</span>';
    return '<section class="race-hand"><div class="race-subtitle"><h3>'+caption+' · 顺位试算</h3>'+modes+'</div>'+
      (abort?'<p class="race-alert">若宣言被接受且没有人鸣牌，将因四家立直而流局。</p>':
        shape.furiten?'<p class="race-alert">振听中，只能自摸。</p>':'')+
      '<div class="race-grid" role="table" aria-label="各待牌和牌后的顺位与净得点">'+
      '<div class="race-wait race-head" role="row">'+['待牌','自摸','下家放铳','对家放铳','上家放铳'].map(k=>'<span role="columnheader">'+k+'</span>').join('')+'</div>'+
      rows.map(row=>'<div class="race-wait" role="row"><span role="rowheader" aria-label="'+name(row.tile)+'，未见'+row.count+'枚">'+small(row.tile)+'<small>未见 '+row.count+'</small></span>'+
        [row.tsumo,...row.ron].map(r=>'<div role="cell">'+cell(r)+'</div>').join('')+'</div>').join('')+'</div>'+
      '<p class="race-note">绿色表示达到目标，数值为净得点。“—” 表示该方式暂不可和。试算不改变出牌，不计里宝牌，也不预加偶发役。</p></section>';
  }
  function panel(s,goal,shape,offer,declare) {
    const plan=Targets.plan(s,goal),leading=plan.rank<=plan.goal;
    const cut=Targets.defaultGoal(s),qualifying=cut>1&&cut===plan.goal;
    const rival=(qualifying?rankName(plan.order.indexOf(plan.seat)+1)+' ':'')+esc(who(s,plan.seat).name);
    const title=qualifying?(leading?'守住晋级席位':'追至晋级线'):leading?'守住首位':'追至'+rankName(plan.goal);
    const goals=[1,2,3].filter(n=>n===1||n===cut||(n<plan.rank&&(cut===1||n<cut)));
    const tabs=goals.length<2?'':'<div class="race-options" role="group" aria-label="目标顺位">'+goals.map(n=>
      '<button class="race-option" data-goal="'+n+'" aria-pressed="'+(n===plan.goal)+'">'+(n===cut&&cut>1?'晋级线':rankName(n))+'</button>').join('')+'</div>';
    const targets=leading?plan.risk:plan.ron;
    const head=['和牌方式','最低点数','净得','顺位'];
    if(leading)head.splice(0,3,'放铳对象',qualifying?'出局门槛':'掉位门槛','净失');
    const routeTable='<div class="race-grid"><div class="race-route race-head">'+head.map(h=>'<span>'+h+'</span>').join('')+'</div>'+
      targets.map((r,i)=>route(s,r,i+1,plan,leading)).join('')+(leading?'':route(s,plan.tsumo,0,plan,false))+'</div>';
    const gap=plan.gap?(leading?'领先 ':'落后 ')+rival+' '+points(plan.gap)+(qualifying?'&nbsp;':' ')+'点':'与 '+rival+' 同点';
    return '<div class="m-modalhead"><h2>'+raceTitle(s)+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<section class="race-summary"><div class="race-subtitle"><h3>'+icon('crown',18)+title+'</h3>'+tabs+'</div>'+
      '<p>你在'+rankName(plan.rank)+' · '+gap+'</p>'+
      '<small>'+Game.stageName(s)+' · '+s.honba+' 本场 · 供托 '+points(s.sticks*1000)+' 点 · 同点时'+(plan.tieWins?'你优先':'对方优先')+'</small></section>'+
      (shape.tiles.length?waits(s,shape,offer,declare,plan.goal):'')+
      '<h3 class="race-label">'+(leading?(qualifying?'放铳后跌出晋级区的最低点数':'放铳后失去首位的最低点数'):'达到目标所需的最低点数')+'</h3>'+
      routeTable+'<p class="race-note">按常规计分档位估算，不限当前牌形。'+(leading?'按单家荣和计算。':'自摸列出每家支付点数，闲家在前。')+
      '和牌点数不含本场，净变动和顺位已计本场与供托。'+(s.mode==='east'?'星号表示连庄，顺位暂定。':'')+'</p>'+
      (!shape.tiles.length?waits(s,shape,offer,declare,plan.goal):'');
  }
  return {begin,update,chat,history,result,badge,link,panel};
}

/* Animate the actual river tile. A redraw reattaches the hand at its elapsed time. */
const DiscardFX = (() => {
  let cue=null, contactTimer=0, endTimer=0;

  function clear(){
    clearTimeout(contactTimer);
    clearTimeout(endTimer);
    if(cue?.target){
      cue.target.classList.remove('discard-moving');
      cue.hand.remove();
    }
    cue=null;
  }
  function refresh(){
    if(!cue)return;
    const elapsed=performance.now()-cue.start;
    const target=document.querySelector(cue.selector);
    if(!target || elapsed>=cue.duration || !app.motionEnabled || document.hidden){clear();return;}
    if(target===cue.target)return;
    const rect=target.getBoundingClientRect();
    if(!rect.width||!rect.height){clear();return;}
    const unit=Math.min(rect.width,rect.height);
    const reach=unit*(cue.tsumogiri?2.2:3.5);
    const [x,y]=[[.26,1],[1,.06],[-.18,-1],[-1,.08]][cue.seat];
    const dx=cue.seat===0 && Number.isFinite(cue.originX)
      ? Math.max(-reach*.75,Math.min(reach*.75,(cue.originX-rect.left-rect.width/2)*.42)) : x*reach;
    target.style.setProperty('--discard-x',dx+'px');
    target.style.setProperty('--discard-y',(y*reach)+'px');
    target.style.setProperty('--discard-ms',cue.duration+'ms');
    target.style.setProperty('--discard-delay',-elapsed+'ms');
    const hand=document.createElement('span');
    hand.className='discard-fx';
    hand.dataset.seat=String(cue.seat);
    hand.dataset.riverIndex=String(cue.index);
    hand.setAttribute('aria-hidden','true');
    target.classList.add('discard-moving');
    target.appendChild(hand);
    cue.target=target;
    cue.hand=hand;
  }
  function present(before,state,speed){
    const last=state.lastDiscard;
    if(!last || state.result)return;
    const {seat}=last, river=state.players[seat].river;
    if(river.length!==before.players[seat].discards+1)return;
    const index=river.length-1, entry=river[index];
    if(entry.called || entry.tile!==last.tile)return;
    clear();
    const contact=()=>{
      app.sound('discard');
      if(seat===0)app.feedback('discard');
    };
    if(app.motionEnabled){
      const duration=Math.round((entry.tsumogiri ? 365 : 440) * (speed===2 ? .60 : 1));
      cue={seat,index,tsumogiri:entry.tsumogiri,originX:before.originX,duration,start:performance.now(),
        selector:'.m-river[data-inspect="'+seat+'"] .m-last-cut[data-river-index="'+index+'"]'};
      refresh();
      if(cue){
        contactTimer=setTimeout(contact,duration*.43);
        endTimer=setTimeout(clear,duration);
        return;
      }
    }
    contact();
  }
  return {present,refresh,clear};
})();

/* Present public table events once, after the engine resolves them. */
const TableFX = (() => {
  const titles = {chi:'吃',pon:'碰',ankan:'暗杠',minkan:'明杠',kakan:'加杠',
    riichi:'立直',ron:'荣和',tsumo:'自摸',nagashi:'流局满贯'};
  const families = {awai:'stars',touka:'stars',yuu:'wind',hatsumi:'wind',jun:'wind',
    shizuno:'seal',komaki:'seal',kasumi:'seal',
    aislinn:'whiteboard',sae:'monocle',toyone:'stars'};
  const wins = new Set(['ron','tsumo','nagashi']);
  function winTier(result){
    const base=result?.scoring?.base||0;
    if(base>=8000)return 5;
    if(base>=6000)return 4;
    if(base>=4000)return 3;
    if(base>=3000)return 2;
    return base>=2000?1:0;
  }
  const inbox = [];
  let active = null, timeout = 0;
  const announce = document.createElement('div');
  announce.className = 'fx-sr';
  announce.setAttribute('role','status');
  announce.setAttribute('aria-atomic','true');
  document.body.appendChild(announce);

  function snapshot(state,sourceTile){
    const source=sourceTile && app.motionEnabled ? sourceTile.getBoundingClientRect() : null;
    return {originX:source?source.left+source.width/2:null,result:!!state.result,players:state.players.map(p=>({
      discards:p.river.length,draws:p.drawCount,used:!!p.skillUsed,skillStatus:p.skillStatus,riichi:!!p.riichi,ward:!!p.ward,calls:p.calls.map(meld=>meld.type)
    }))};
  }

  function changes(before,state){
    const result=state.result;
    if(before.result)return [];
    if(result && wins.has(result.type))
      return [{kind:result.type,seat:result.winner,tier:winTier(result),human:(result.winners||[result.winner]).includes(0)}];
    const events=[];
    state.players.forEach((p,seat)=>{
      const prev=before.players[seat];
      if(!prev.used && p.skillUsed){
        const defender=before.players.findIndex((other,i)=>i!==seat && other.ward && !state.players[i].ward);
        const blocked=defender<0?'':(CHARS.find(c=>c.id===state.players[defender].character)?.skill||'结界');
        events.push({kind:'skill',seat,blocked});
      }
      if(!prev.riichi && p.riichi)events.push({kind:'riichi',seat});
      // A promoted kan replaces a pon at the same index.
      p.calls.forEach((meld,index)=>{
        if(meld.type!==prev.calls[index])events.push({kind:meld.type,seat});
      });
    });
    return events;
  }

  function element(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text)el.textContent=text;
    return el;
  }

  function particles(family){
    const scene=element('span','fx-particles fx-'+family);
    scene.appendChild(element('i','fx-emblem'));
    for(let i=0;i<6;i++)scene.appendChild(element('i','fx-bit'));
    return scene;
  }

  function illustration(character){
    const frame=element('span','fx-portrait');
    frame.innerHTML=characterPortrait(character);
    return frame;
  }

  function layOut(){
    if(!active)return;
    const {node,victory}=active;
    const target=document.querySelector(victory?'#game .m-result-heading':'#game .m-table');
    if(!target){node.hidden=true;return;}
    const rect=target.getBoundingClientRect();
    if(!rect.width || !rect.height){node.hidden=true;return;}
    if(victory){
      node.hidden=false;
      node.style.width=rect.width+'px';
      node.style.height=rect.height+'px';
      node.style.left=rect.left+rect.width/2+'px';
      node.style.top=rect.top+rect.height/2+'px';
      return;
    }
    const view=window.visualViewport;
    const top=Math.max(rect.top+5,view?.offsetTop||0);
    const bottom=Math.min(rect.bottom-5,(view?.offsetTop||0)+(view?.height||window.innerHeight));
    node.style.setProperty('--fx-width',Math.min(rect.width*.88,545)+'px');
    node.style.left=rect.left+rect.width/2+'px';
    node.hidden=false;
    node.hidden=bottom-top<node.offsetHeight;
    if(node.hidden)return;
    const half=node.offsetHeight/2;
    node.style.top=(bottom-top<2*half?(top+bottom)/2:
      Math.max(top+half,Math.min(bottom-half,rect.top+rect.height*.49)))+'px';
  }

  function clear(){
    clearTimeout(timeout);
    timeout=0;
    if(active){
      active.impact?.cancel();
      active.node.remove();
    }
    active=null;
  }
  function reset(){
    inbox.length=0;
    clear();
    SkillScene.cancel();
    SkillAudio.stop();
    DiscardFX.clear();
    announce.textContent='';
  }
  function impact(kind,victory){
    if(!victory && !['riichi','minkan','ankan','kakan'].includes(kind))return null;
    const target=document.querySelector(victory?'#game .m-result-portrait':'#game .m-compass');
    if(!target?.animate)return null;
    const distance=kind==='riichi'?2:3;
    return target.animate([
      {transform:'translate(0,0)'},
      {transform:'translate('+distance+'px,-1px)',offset:.22},
      {transform:'translate(-2px,1px)',offset:.52},
      {transform:'translate(1px,0)',offset:.75},
      {transform:'translate(0,0)'}
    ],{duration:145,easing:'ease-out'});
  }
  function showNext(){
    clear();
    if(document.hidden){reset();return;}
    // At double speed, retain cues that are still relevant to the current turn.
    while(inbox.length && performance.now()-inbox[0].time>2300)inbox.shift();
    const cue=inbox.shift();
    if(!cue)return;
    const {kind,seat,character,blocked}=cue;
    const victory=wins.has(kind), skill=kind==='skill', motion=app.motionEnabled;
    const node=element('div','fx-host');
    node.setAttribute('aria-hidden','true');
    node.dataset.tableFx='';
    node.dataset.kind=kind;
    node.dataset.seat=String(seat);
    node.dataset.motion=motion?'full':'reduced';
    node.dataset.form=victory?'victory':skill?'skill':'call';
    if(blocked)node.dataset.blocked='true';
    node.style.setProperty('--fx-color',character.color);
    const family=families[character.id]||character.icon;
    node.dataset.family=family;
    if(victory){
      // The current result heading already contains the name, type and winning tile.
      node.dataset.tier=String(cue.tier);
      if(motion){
        node.appendChild(particles('victory'));
        if(cue.tier>=3)node.appendChild(particles('victory fx-echo'));
      }
    }else if(motion && skill){
      const ribbon=element('div','fx-ribbon');
      const copy=element('div','fx-title');
      const speaker=element('span','fx-byline');
      speaker.append(element('span','',character.name),element('small','',blocked?'被'+blocked+'抵消':'技能发动'));
      copy.append(speaker,element('strong','',character.skill),element('span','fx-quote',SKILL_LINES[character.id].line));
      ribbon.append(illustration(character),particles(family),copy);
      node.appendChild(ribbon);
    }else{
      const label=element('div','fx-tag');
      if(motion)label.appendChild(illustration(character));
      const copy=element('span','fx-tag-copy');
      copy.append(element('small','',character.name+(blocked?' · 被'+blocked+'抵消':'')),element('strong','',skill?character.skill:titles[kind]));
      if(skill)copy.appendChild(element('span','fx-quote',SKILL_LINES[character.id].line));
      label.appendChild(copy);
      node.appendChild(label);
    }
    active={node,victory,cue,impact:motion?impact(kind,victory):null};
    document.body.appendChild(node);
    layOut();
    timeout=setTimeout(showNext,victory?1020+cue.tier*80:skill?1650:770);
  }

  function present(before,state,speed,resume){
    const events=changes(before,state);
    const skill=events.find(cue=>cue.kind==='skill');
    // One CPU decision can include a skill, discard and riichi. Play them in
    // order without advancing the game or consuming any response opportunity.
    const finish=()=>{
      presentBoard(before,state,speed,events);
      resume();
    };
    if(!document.hidden && !state.result && skill){
      const c=CHARS.find(c=>c.id===state.players[skill.seat].character);
      if(c && app.motionEnabled && app.preferences.cutins){
        reset();
        events.splice(events.indexOf(skill),1);
        if(skill.seat===0)app.feedback('skill');
        SkillScene.play(c,{speed,blocked:skill.blocked,onEnd:finish});
        return;
      }
      if(c)SkillAudio.play(c,{speed,blocked:skill.blocked});
    }
    finish();
  }
  function presentBoard(before,state,speed,events){
    if(!document.hidden)DiscardFX.present(before,state,speed);
    const p=state.players[0];
    if(!document.hidden&&app.motionEnabled&&p.drawn!=null&&p.drawCount!==before.players[0].draws){
      const tile=document.querySelector('#game .m-handtile.m-drawn');
      tile?.animate?.([
        {transform:'translateY(-5px)',filter:'brightness(1.25)'},
        {transform:'translateY(0)',filter:'brightness(1)'}
      ],{duration:300,easing:'ease-out'});
    }
    if(!events.length || document.hidden)return;
    const spoken=[];
    for(const event of events){
      const character=CHARS.find(c=>c.id===state.players[event.seat].character)||CHARS[0];
      const {kind}=event;
      if(wins.has(kind)){
        reset();
        if(event.human)app.sound('win',event.tier);
      }
      if(event.human??(event.seat===0))app.feedback(kind==='nagashi'?'win':
        ['ankan','minkan','kakan'].includes(kind)?'kan':kind);
      // An accepted fourth riichi can end the hand immediately in an abortive draw.
      if(state.result && !wins.has(kind))continue;
      if(!wins.has(kind))spoken.push(character.name+(kind==='skill'?'发动'+character.skill:titles[kind])+(event.blocked?'，被'+event.blocked+'抵消':''));
      inbox.push({...event,character,time:performance.now()});
    }
    if(spoken.length)announce.textContent=spoken.join('。');
    if(!active)showNext();
  }

  function refresh(modal,phase){
    if(modal || phase==='over' || (phase==='result' && !active?.victory))reset();
    else {DiscardFX.refresh();layOut();}
  }
  window.addEventListener('resize',layOut,{passive:true});
  document.addEventListener('scroll',layOut,{capture:true,passive:true});
  window.visualViewport?.addEventListener('resize',layOut,{passive:true});
  new MutationObserver(()=>{
    if(!app.motionEnabled)DiscardFX.clear();
    if(active?.node.dataset.motion==='full' && !app.motionEnabled){
      inbox.unshift({...active.cue,time:performance.now()});
      showNext();
    }
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {snapshot,present,reset,refresh,winTier};
})();

const Table = (() => {
  const winds = ['东','南','西','北'];
  const honors = ['东','南','西','北','白','发','中'];
  const labels = {chi:'吃',pon:'碰',minkan:'明杠',ankan:'暗杠',kakan:'加杠',kyuushu:'九种九牌',tsumo:'自摸',ron:'荣和',pass:'跳过',keepTop:'留在山顶',sendBottom:'送到山底'};
  const paths = {
    back:'m14 5-7 7 7 7',play:'m9 5 10 7-10 7Z',pause:'M8 5v14m8-14v14',
    log:'M6 6h12M6 12h12M6 18h8',fast:'m4 6 6 6-6 6m9-12 6 6-6 6',
    skill:'m14 2-9 12h6l-2 8 10-14h-7Z',dora:'m12 2 8 10-8 10-8-10Z',
    flag:'M5 21V4m0 1c5-6 9 6 15 0l-2 8c-4 4-9-5-13-1',close:'m6 6 12 12m0-12L6 18',
    help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.01',feedback:'M3 8h3l3-5 3 18 3-12 2 5h4',
    tuning:'M4 7h6m4 0h6M4 17h3m4 0h9M10 5h4v4h-4zM7 15h4v4H7z',
    crown:'m3 7 4 3 5-6 5 6 4-3-2 11H5Z',seat:'M3 17h18M6 14v-2a6 6 0 0 1 12 0v2'
  };
  const icon = (name,size=18) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const char = id => CHARS.find(c=>c.id===id) || CHARS[0];
  const name = tile => tile >= 27 ? honors[tile-27] : (tile%9+1)+['万','筒','索'][Math.floor(tile/9)];
  const signed = n => (n>0?'+':'')+n.toLocaleString('en-US');
  const points = n => Number(n).toLocaleString('en-US');
  const root = () => document.getElementById('game');
  const faceCache = [];
  const face = t => faceCache[t] || (faceCache[t] = tileSVG(t));
  const small = (t,extra='') => '<span class="m-tile m-small '+extra+'" title="'+name(t)+'">'+face(t)+'</span>';
  const roundName = () => Game.stageName(state);
  const inCup=()=>Cup.national(state);
  const stageLabel=()=>inCup()?Nationals.names[state.nationalStage]+' · ':'';
  const savedOK=()=>inCup()?CupSave.ok:app.storageOK;
  const school = i => state.mode==='team'?Game.school(state,i):'';
  const sound = kind => { if (app.sound) app.sound(kind); };
  const situation=tableSituation({char,esc,icon,name,points,small,signed});
  let targetGoal=1,estimateRiichi=false;
  let state=null, timer=0, active=false, modal='', selected=-1, declaring=false, speed=1, actions=[];
  let dialogOpener='',waitsOpen=false,arranging=false;
  const tableKey='saki.after.school.table.v2';
  const options={autoWin:false,noCalls:false,autoSort:true};
  try{
    const stored=JSON.parse(localStorage.getItem(tableKey));
    for(const key of Object.keys(options))if(typeof stored?.[key]==='boolean')options[key]=stored[key];
  }catch{}
  function changeOption(key){
    if(!Object.hasOwn(options,key))return;
    options[key]=!options[key];
    try{localStorage.setItem(tableKey,JSON.stringify(options))}catch{}
    if(key==='autoSort')resetChoice();
    save();
  }
  // Keep display order independent of the engine's hand indices and drawn tile.
  function handSlots(player){
    const indices=player.hand.map((_,i)=>i);
    if(options.autoSort||!Array.isArray(state.manualOrder)||!state.manualOrder.length)return indices;
    const drawn=player.drawn!=null?indices.pop():null;
    const ordered=[];
    for(const tile of state.manualOrder){
      const k=indices.findIndex(i=>player.hand[i]===tile);
      if(k>=0)ordered.push(...indices.splice(k,1));
    }
    ordered.push(...indices);
    if(drawn!=null)ordered.push(drawn);
    return ordered;
  }
  function saveOrder(){
    if(options.autoSort){delete state.manualOrder;return}
    const p=state.players[0], slots=handSlots(p);
    if(p.drawn!=null)slots.pop();
    state.manualOrder=slots.map(j=>p.hand[j]);
  }
  function swapSlot(index){
    if(selected===-1){selected=index;return}
    const order=state.manualOrder, slots=handSlots(state.players[0]);
    const a=slots.indexOf(selected),b=slots.indexOf(index);
    [order[a],order[b]]=[order[b],order[a]];
    selected=-1;
    save();
  }
  function stopClock(){ clearTimeout(timer); timer=0; }
  function save(){
    if(!state||state.phase==='over')return;
    saveOrder();
    if(inCup())CupSave.save(state);
    else app.saveGame(state);
    if(state.phase==='result')Records.capture(state);
  }
  function setActive(view){
    active=view;
    root().classList.toggle('hidden',!view);
    root().hidden=!view;
    const lobby=document.getElementById('lobby');
    if(lobby){lobby.classList.toggle('hidden',view);lobby.hidden=view;}
  }
  function enter(s,resuming=false){
    if(typeof WinShow!=='undefined')WinShow.cancel();
    stopClock(); TableFX.reset(); NationalFelt.apply(root(),CupSave.felt); waitsOpen=false; state=s; situation.begin(s,resuming); modal=''; resetChoice(); setActive(true); save(); render();
    if(s.skills)SkillAudio.prepare(s.players.map(p=>p.character));
    window.scrollTo(0,0);
  }
  function start(lineup,mode='single',skills=true,randomStart=false,settings={}){
    if(lineup && !Array.isArray(lineup) && typeof lineup==='object')return enter(Game.start(lineup));
    const roster=Array.isArray(lineup)?{characters:lineup}:{character:lineup};
    enter(Game.start({...roster,mode,skills,randomStart,...settings}));
  }
  function resume(s){
    if(s?.players?.length===4){
      Game.restoreWinScoring(s);
      enter(s,true);
    }
  }
  function leave(){
    if(typeof WinShow!=='undefined')WinShow.cancel();
    if(typeof RoomMusic!=='undefined')RoomMusic.setTable(null);
    delete root().dataset.riichiCue;
    stopClock(); TableFX.reset();
    if(state?.phase!=='over')save();
    else if(!inCup())app.clearSave();
    document.getElementById('table-announce').textContent='';
    setActive(false); modal=''; app.goLobby();
  }
  function imageOf(c){
    return characterPortrait(c,'m-face');
  }
  function sealed(i){
    return !state.result && state.players.some(p=>p.ward && p.wardTarget===i);
  }
  function riverLabel(i,selectedTile,matches){
    const p=state.players[i];
    const count=selectedTile==null?'':'，其中'+name(selectedTile)+' '+matches+' 张';
    return '放大'+char(p.character).name+'的牌河'+(p.riichi?'，已立直':'')+'，共 '+p.river.length+' 张'+count;
  }
  function badge(i){
    const p=state.players[i], c=char(p.character), seat=['自己','下家','对家','上家'][i];
    const current=i===state.turn&&!state.result;
    const marked=sealed(i);
    return '<button type="button" class="m-badge '+(current?'m-current':'')+'" data-inspect="'+i+'" title="查看'+esc(c.name)+'的牌河" aria-label="'+seat+'，'+esc(c.name)+'，'+points(p.score)+' 点'+(marked?'，已被臼泽塞锁定':'')+(p.riichi?'，已立直':'')+(current?'，当前回合':'')+'。查看牌河与副露" style="--mc:'+c.color+'">'+
      '<span class="m-avatar">'+imageOf(c)+'</span><span class="m-btext"><b>'+esc(c.name)+'</b><span>'+points(p.score)+'</span></span>'+
      '<span class="m-board-position"><span class="m-wind '+(i===state.dealer?'m-dealer':'')+'">'+winds[Game.seatWind(state,i)]+'</span><small class="'+(marked?'m-sealed':p.riichi?'m-declared':'')+'">'+(marked?(p.riichi?'立直·封':'封印'):p.riichi?'立直':seat)+'</small></span></button>';
  }
  function river(i){
    const player=state.players[i], pile=player.river, last=state.lastDiscard;
    const selectedTile=state.players[0].hand[selected];
    let matches=0;
    const rows=[];
    for(let j=0;j<pile.length;j+=6){
      const faces=pile.slice(j,j+6).map((d,k)=>{
        const latest=!d.called && last && last.seat===i && j+k===pile.length-1;
        const sameTile=d.tile===selectedTile;
        if(sameTile)matches++;
        const origin=d.tsumogiri===true?'摸切':d.tsumogiri===false?'手切':'';
        const cut=[name(d.tile),origin,d.riichi?'立直':'',d.called?'被鸣':''].filter(Boolean).join(' · ');
        return '<span class="m-discard '+(d.riichi?'m-sideways ':'')+(d.called?'m-taken ':'')+(sameTile?'m-hand-match ':'')+(latest?'m-last-cut':'')+'" data-river-index="'+(j+k)+'" title="'+cut+'">'+small(d.tile)+'</span>';
      }).join('');
      rows.push('<span class="m-river-row">'+faces+'</span>');
    }
    const marker=player.riichi?'<span class="m-riichi-mark" aria-hidden="true">立直</span>':'';
    return '<button type="button" class="m-river" data-inspect="'+i+'" aria-label="'+esc(riverLabel(i,selectedTile,matches))+'" title="放大牌河">'+marker+rows.join('')+'</button>';
  }
  function renderMeld(seat,meld,detail=false){
    const type=meld.type, tiles=meld.tiles.slice();
    const hasSource=Number.isInteger(meld.from)&&meld.from>=0&&meld.from<4&&meld.from!==seat;
    const from=hasSource?meld.from:type==='chi'?(seat+3)%4:null;
    const relative=from===null?0:(from-seat+4)%4;
    const open=type!=='ankan';
    const caption=(labels[type]||type)+(open&&relative?' · 来自'+winds[Game.seatWind(state,from)]+'家（'+['','下家','对家','上家'][relative]+'）':'');
    const called=type==='chi'?meld.called:tiles[0];
    const index=tiles.indexOf(called);
    let sideways=-1;
    // Read each group from the caller's seat. Keep legacy groups with unknown provenance upright.
    if(open&&relative&&index!==-1){
      if(type==='kakan')tiles.pop();
      tiles.splice(index,1);
      sideways=relative===3?0:relative===2?1:tiles.length;
      tiles.splice(sideways,0,called);
    }
    const faces=tiles.map((t,j)=>{
      if(!open&&(j===0||j===tiles.length-1))return '<span class="m-tile m-small m-back"></span>';
      if(j!==sideways)return small(t);
      const turned='<span class="m-meld-layer">'+small(t)+'</span>';
      return '<span class="m-meld-called">'+(type==='kakan'?turned:'')+turned+'</span>';
    }).join('');
    const title=caption+'，'+meld.tiles.map(name).join('、')+(sideways>=0?'，鸣入'+name(called):'');
    const group='<span class="m-meld" role="img" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+faces+'</span>';
    return detail?'<div class="m-check-meld"><span>'+esc(caption)+'</span>'+group+'</div>':group;
  }
  function calls(i,compact){
    const melds=state.players[i].calls;
    if(!melds.length)return '';
    return '<span class="m-melds '+(compact?'m-meldcompact':'')+'">'+melds.map(m=>renderMeld(i,m)).join('')+'</span>';
  }
  function opponent(i,dir){
    const p=state.players[i];
    const backs='<div class="m-concealed" aria-label="暗手 '+p.hand.length+' 张">'+p.hand.map((t,j)=>
      '<i'+(p.drawn!==null && j===p.hand.length-1?' class="m-separated"':'')+'></i>').join('')+'</div>';
    return '<section class="m-opp m-'+dir+'">'+badge(i)+'<div class="m-board-hand">'+backs+calls(i,true)+'</div>'+river(i)+'</section>';
  }
  function core(){
    return '<div class="m-core"><div class="m-compass">'+[0,1,2,3].map(i=>
      '<i class="m-comp-'+i+(i===state.turn&&!state.result?' m-on':'')+'" aria-hidden="true">'+winds[Game.seatWind(state,i)]+'</i>').join('')+
      '<strong>'+roundName()+'</strong><span>余 <b>'+state.wall.length+'</b> 枚</span></div></div>';
  }
  function stage(){
    const reserve='<i class="m-unturned" aria-hidden="true"></i>'.repeat(Math.max(0,5-state.dora.length));
    return '<section class="m-table" aria-label="四人麻将牌桌"><div class="m-felt">'+
      '<div class="m-dora"><span>'+icon('dora',13)+' 宝牌指示</span><div>'+state.dora.map(t=>small(t)).join('')+reserve+'</div></div>'+
      '<div class="m-bets"><span><i class="m-stick m-honba"></i> 本场 <b>'+state.honba+'</b></span><span><i class="m-stick m-kyou"></i> 供托 <b>'+state.sticks+'</b></span></div>'+
      opponent(2,'north')+opponent(3,'west')+core()+opponent(1,'east')+
      '<section class="m-selfriver">'+river(0)+'<span class="m-home-seat '+(state.turn===0&&!state.result?'m-home-turn':'')+'"><b>'+winds[Game.seatWind(state,0)]+'</b> 我的牌河'+(state.players[0].riichi?' <i>立直</i>':'')+'</span></section></div></section>';
  }
  function actionLabel(a){
    if(a.type==='chi')return '吃 '+a.tiles.map(t=>t%9+1).join('')+['万','筒','索'][Math.floor(a.tiles[0]/9)];
    if(['ankan','kakan'].includes(a.type)) return labels[a.type]+' '+name(a.tile);
    return labels[a.type]||a.type;
  }
  function actionButton(i,a,warnPass){
    const label=actionLabel(a);
    if(a.type==='chi'){
      const sequence=a.tiles.map(t=>small(t,t===a.tile?'m-chi-called':'')).join('');
      return '<button type="button" class="m-btn m-call m-chi-option" data-act="'+i+'" aria-label="'+
        esc(label+'，鸣'+name(a.tile))+'"><span>'+esc(label)+'</span>'+
        '<span class="m-chi-tiles" aria-hidden="true">'+sequence+'</span></button>';
    }
    const style=['ron','tsumo'].includes(a.type)?'m-hot':a.type==='pass'?'m-quiet':'m-call';
    const description=a.type==='pass'&&warnPass?' aria-describedby="m-pass-note"':'';
    return '<button type="button" class="m-btn '+style+'" data-act="'+i+'"'+description+'>'+esc(label)+'</button>';
  }
  function skillText(){
    const reason=Game.skillReason(state,0);
    const p=state.players[0];
    if(p.junChoice)return '已发动 · 选择牌山顺序';
    if(sealed(0) && (!reason || p.armed))return '已被臼泽塞锁定 · 技能将被抵消';
    if(p.skillStatus==='applied'&&reason==='本局已使用')return '本局已生效';
    if(p.skillStatus==='missed')return '已使用 · 未命中';
    if(p.skillStatus==='blocked')return '已使用 · 被抵消';
    return reason||'可发动';
  }
  function passiveInfo(c){
    return state.skillMode==='super'&&c.passive?
      '<p class="m-passive-info"><b>被动</b>'+esc(c.passive)+'</p>':'';
  }
  function skillInfo(){
    const c=char(state.players[0].character);
    return dialog('<div class="m-modalhead"><h2>'+esc(c.skill)+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-skill-art">'+characterPortrait(c)+'</div>'+
      '<p class="m-kicker">'+esc(c.name)+' · '+esc(c.school)+'</p><p class="m-skill-desc">'+esc(c.desc)+'</p>'+
      '<p class="m-skill-state">'+icon('skill',16)+' '+esc(skillText())+'</p>'+passiveInfo(c),'m-skill-info-sheet');
  }
  function waitShape(player, index=-1){
    let hand=player.hand;
    const discard=index>=0?hand[index]:null;
    if(index>=0)hand=hand.filter((_,j)=>j!==index);
    else if(player.drawn!=null)hand=hand.slice(0,-1);
    const tiles=hand.length+3*player.calls.length===13 && Rules.shanten(hand,player.calls)===0 ?
      Rules.waits(hand,player.calls) : [];
    const riverHits=[...new Set(player.river.map(d=>d.tile).filter(tile=>tiles.includes(tile)))];
    return {hand,discard,tiles,riverHits,furiten:player.riichiFuriten||player.furiten||
      riverHits.length>0||tiles.includes(discard)};
  }
  function furitenReasons(player,shape){
    const lines=[];
    if(shape.riverHits.length)lines.push('自己打过待牌'+shape.riverHits.map(name).join('、')+'，整手振听。');
    if(shape.tiles.includes(shape.discard))lines.push('要打出的'+name(shape.discard)+'也是待牌，打出后整手振听。');
    const missed=Number.isInteger(player.missedWait)?name(player.missedWait):'待牌';
    if(player.riichiFuriten)lines.push('立直后放过'+missed+'，本局余下时间均不能荣和。');
    else if(player.furiten)lines.push('本巡放过'+missed+'，临时振听，自己再次摸牌或鸣牌后解除。');
    return lines.map(line=>'<p class="m-wait-reason">'+line+'</p>').join('');
  }
  function waitDetails(player,shape,withRiichi){
    const visible=Game.visible(state,0);
    const ctx={riichi:player.riichi||withRiichi,seat:Game.seatWind(state,0),round:0};
    let total=0,situational=false;
    const items=shape.tiles.map(tile=>{
      const count=Math.max(0,4-visible[tile]);
      total+=count;
      let status='';
      if(!withRiichi){
        const full=[...shape.hand,tile];
        const ron=!!Rules.score(full,player.calls,tile,ctx);
        const tsumo=!!Rules.score(full,player.calls,tile,{...ctx,tsumo:true});
        const actual=shape.discard===null && actions.find(a=>a.tile===tile && (a.type==='ron'||a.type==='tsumo'));
        if(actual)status=actual.type==='ron'?'此刻可荣和':'此刻可自摸';
        else if(ron && !shape.furiten)status=tsumo?'荣和／自摸':'可荣和';
        else if(tsumo)status=!ron&&!shape.furiten?'自摸有役 · 荣和通常无役':'可自摸';
        else status=ron?'振听':'通常无役';
        if(!ron||!tsumo)situational=true;
      }
      return '<li class="'+(count?'':'m-wait-exhausted')+'"><span aria-hidden="true">'+small(tile)+'</span>'+
        '<span>'+name(tile)+'</span><b>×'+count+'</b>'+(status?'<small class="m-wait-method">'+status+'</small>':'')+'</li>';
    }).join('');
    const totalLabel='<span class="'+(total?'m-wait-total':'m-wait-total m-wait-none')+'" title="按你的手牌、牌河、副露和已翻开的宝牌指示牌计算">未见 '+total+' 枚</span>';
    const warning=shape.furiten?'<b class="m-wait-warning">'+(withRiichi?'振听 · 仅可自摸':'振听 · 不能荣和')+'</b>':'';
    const rows='<ul class="m-wait-list" aria-label="待牌与未见枚数">'+items+'</ul>'+furitenReasons(player,shape)+
      (situational?'<p class="m-wait-note">通常无役的和法，需要海底、河底或抢杠等额外条件。</p>':'');
    return {totalLabel,warning,rows};
  }
  function riichiPreview(player,shape){
    const {totalLabel,warning,rows}=waitDetails(player,shape,true);
    return '<div id="m-riichi-preview" class="m-wait-preview" role="status" aria-atomic="true">'+
      '<div class="m-wait-heading"><strong>打'+name(shape.discard)+'后听牌</strong>'+totalLabel+warning+'</div>'+rows+situation.link(state)+'</div>';
  }
  function waitsPanel(player,shape,current){
    if(state.result||declaring||(!shape.tiles.length&&!current.tiles.length&&!waitsOpen))return '';
    const lastDraw=player.drawn!=null&&shape.discard===null;
    let caption;
    if(shape.discard!==null)caption='打'+name(shape.discard)+'后'+(shape.tiles.length?'听牌':'未听牌');
    else if(shape.tiles.length)caption=lastDraw?'摸牌前的听口':'已听牌';
    else caption=player.hand.length+3*player.calls.length===14?'选牌后查看':'当前未听牌';
    const toggle='<button type="button" class="m-waits-toggle" data-ui="waits" aria-controls="m-waits-detail" aria-expanded="'+waitsOpen+'">'+
      '<strong>我的听口</strong><span>'+caption+'</span><i aria-hidden="true"></i></button>';
    let body='';
    if(waitsOpen&&shape.tiles.length){
      const {totalLabel,warning,rows}=waitDetails(player,shape,false);
      body='<div class="m-wait-heading">'+totalLabel+warning+'</div>'+rows+
        situation.link(state)+'<p class="m-wait-note">未见枚数已扣除自己的手牌和桌面可见牌。</p>';
    }
    if(waitsOpen&&!body)body='<p class="m-wait-note">'+(shape.discard!==null?'这张舍牌打出后还没有待牌。':
      '手牌摸切或鸣牌后，这里会更新听口。')+'</p>';
    return '<div class="m-waits-panel">'+toggle+'<div id="m-waits-detail"'+(waitsOpen?'':' hidden')+'>'+body+'</div></div>';
  }
  function handPanel(){
    const p=state.players[0], c=char(p.character), hasDiscard=actions.some(a=>a.type==='discard');
    const riichi=actions.some(a=>a.type==='riichi'), sk=actions.findIndex(a=>a.type==='skill');
    const allowed=actions.filter(a=>a.type===(declaring?'riichi':'discard'));
    const legalAt=index=>allowed.some(a=>a.tile===p.hand[index] && (a.handIndex===undefined || a.handIndex===index));
    const chosen=!arranging && selected>=0 && legalAt(selected);
    const currentWaits=waitShape(p);
    const shownWaits=chosen?waitShape(p,selected):currentWaits;
    const preview=declaring && chosen ? riichiPreview(p,shownWaits) : '';
    const skillDisabled = sk<0 || arranging;
    const choosingTop=p.junChoice && actions.some(a=>a.type==='keepTop');
    const suggested=p.hint?.tile??p.passiveHint?.tile;
    const reacting=state.phase==='react' && actions.length>0 && !!state.pending;
    const warnPass=reacting && actions.some(a=>a.type==='ron');
    const restricted=hasDiscard ? (p.forbid||[]).filter(t=>p.hand.includes(t)) : [];
    let passNote='';
    if(warnPass){
      const effect=p.riichi?'立直后跳过荣和，本局余下只能自摸。':'跳过荣和将临时振听，到自己下次摸牌或鸣牌时解除。';
      passNote='<p id="m-pass-note" class="m-choice-note">'+effect+'</p>';
    }
    let guide='';
    if(arranging)guide=selected<0?'点两张手牌交换位置':'再点一张牌交换位置';
    else if(choosingTop)guide='<span aria-hidden="true">'+small(state.wall.at(-1))+'</span> 山顶 · '+name(state.wall.at(-1));
    else if(declaring)guide=chosen?'确认宣言牌':'点选宣言牌查看听口';
    else if(reacting){
      const q=state.pending;
      guide='<span aria-hidden="true">'+small(q.tile)+'</span><span>'+
        esc(char(state.players[q.seat].character).name)+(q.kan?' 杠 ':' 打出 ')+'<strong>'+name(q.tile)+'</strong></span>';
    }
    else if(restricted.length){
      const call=p.calls.at(-1);
      const source=call&&Number.isInteger(call.called)?labels[call.type]+name(call.called)+'后，':'';
      guide='<span id="m-kuikae-note">'+source+'受食替限制，本巡不能打'+restricted.map(name).join('、')+'。</span>';
    }
    else if(actions.some(a=>a.type==='tsumo'))guide='可以自摸和牌';
    else if(hasDiscard && chosen)guide=(p.drawn!==null && selected===p.hand.length-1?'摸切':'手切')+' · 再点一次可打出';
    else if(hasDiscard)guide=p.drawn===null?'选择要打出的手牌':'摸入 <strong>'+name(p.drawn)+'</strong> · 选择舍牌';
    else if(state.phase==='result'||state.phase==='over')guide='本局结束';
    else guide=esc(char(state.players[state.turn].character).name)+' 的回合';
    let hint='';
    if(p.intel && !p.junChoice){
      hint='<div class="m-hint m-intel">'+icon('skill',13)+'<span>'+esc(p.intel)+'</span></div>';
    }else if(p.hint && typeof p.hint.tile==='number' && hasDiscard && typeof p.hint.shanten==='number' && typeof p.hint.ukeire==='number'){
      const h=p.hint;
      hint='<div class="m-hint">'+icon('skill',13)+' 建议打 '+name(h.tile)+' · '+(h.shanten===0?'听牌':h.shanten+' 向听')+' · 有效牌 '+h.ukeire+' 枚</div>';
    }
    if(state.skillMode==='super'&&p.passiveIntel&&!state.result){
      hint+='<div class="m-passive-alert" role="status"><b>被动</b><span>'+esc(p.passiveIntel)+'</span></div>';
    }
    const decisionButtons=declaring||autoPass()?'':actions.map((a,i)=>['riichi','discard','skill','next'].includes(a.type)?'':actionButton(i,a,warnPass)).join('');
    const riichiButton=riichi?'<button type="button" class="m-btn m-riichi '+(declaring?'m-choosing':'')+'" data-ui="riichi" aria-pressed="'+declaring+'">'+(declaring?'取消立直':'立直')+'</button>':'';
    const discardButton=hasDiscard?'<button type="button" class="m-btn m-play" data-ui="discard" '+(preview?'aria-describedby="m-riichi-preview" ':'')+(!chosen?'disabled':'')+'>'+(declaring?'宣言立直':chosen?'打出 '+name(p.hand[selected]):'出牌')+'</button>':'';
    const arrangeButton=!options.autoSort&&hasDiscard&&!p.riichi&&!declaring?
      '<button type="button" class="m-btn m-quiet" data-ui="arrange" aria-pressed="'+arranging+'">'+(arranging?'完成':'理牌')+'</button>':'';
    const commands=arranging?'<button type="button" class="m-btn" data-ui="sort">按花色排</button>'+arrangeButton:
      arrangeButton+decisionButtons+(preview?discardButton+riichiButton:riichiButton+discardButton);
    return '<section class="m-rack'+(reacting||choosingTop?' m-rack-reacting':'')+'" aria-label="我的手牌与操作" style="--actor-color:'+c.color+'"><div class="m-rackhead"><button type="button" class="m-human" data-inspect="0" aria-label="查看我的牌河与副露" title="查看我的牌河" style="--mc:'+c.color+'">'+
      '<span class="m-avatar">'+imageOf(c)+'</span><b>'+esc(c.name)+(school(0)?'<small class="m-school">'+esc(school(0))+'</small>':'')+'</b><span class="m-wind '+(state.dealer===0?'m-dealer':'')+'">'+winds[Game.seatWind(state,0)]+'</span>'+
      '<strong>'+points(p.score)+'</strong>'+(p.riichi?'<em>立直</em>':'')+(currentWaits.furiten?'<em class="m-furiten" title="振听期间仅可自摸">振听</em>':'')+'</button>'+
      '<div class="m-skill-tools" data-status="'+esc(p.skillStatus||'')+'"><button type="button" class="m-skill '+((p.armed||p.ward||p.veiled||p.junChoice)?'m-armed':'')+'" data-act="'+sk+'" '+(skillDisabled?'disabled':'')+' aria-describedby="m-skill-why" title="'+esc(c.desc)+'">'+icon('skill',15)+'<span>'+esc(c.skill)+'</span></button>'+
      '<button type="button" class="m-skill-info" data-ui="skill-info" aria-label="查看'+esc(c.skill)+'的技能说明" title="技能说明">?</button>'+
      '<small id="m-skill-why" class="m-skill-why">'+esc(skillText())+'</small></div></div>'+
      '<div class="m-hand" role="group" aria-label="手牌">'+handSlots(p).map(j=>{
        const t=p.hand[j],drawn=p.drawn!=null && j===p.hand.length-1;
        const legal=arranging?!drawn:legalAt(j);
        const skillDraw=drawn && (p.drawEffect==='applied'||p.passiveDraw);
        const kuikae=restricted.includes(t);
        return '<button type="button" class="m-tile m-handtile '+(j===selected?'m-selected ':'')+(drawn?'m-drawn ':'')+
          (skillDraw?'m-skill-drawn ':'')+(declaring&&!legal?'m-dim ':'')+(kuikae?'m-kuikae ':'')+(suggested===t && hasDiscard?'m-suggest':'')+'" data-hand="'+j+'" aria-label="'+name(t)+(kuikae?'，食替，本巡禁打':'')+(skillDraw?p.passiveDraw?'，被动摸牌':'，'+esc(c.skill)+'摸牌':drawn?'，摸牌':'')+'" aria-pressed="'+(j===selected)+'" '+(kuikae?'aria-describedby="m-kuikae-note" ':'')+(legal?'':'disabled')+'>'+face(t)+
          (kuikae?'<span class="m-forbid-mark" aria-hidden="true">禁</span>':'')+
          (drawn?'<span class="m-draw-mark" aria-hidden="true">'+(p.passiveDraw?'被动':skillDraw?'技摸':'摸')+'</span>':'')+'</button>';
      }).join('')+calls(0,false)+'</div>'+
      '<div class="m-decision'+(preview?' m-decision-preview':'')+'">'+preview+'<div class="m-command">'+
      (preview?'':'<span class="m-guide '+(actions.length?'m-yourturn':'')+'" role="status"><i></i><span>'+guide+'</span></span>')+
      '<div class="m-buttons">'+commands+'</div></div>'+passNote+'</div>'+hint+waitsPanel(p,shownWaits,currentWaits)+'</section>';
  }
  function scores(delta,ranked){
    const seats=ranked?Game.rankOrder(state):[0,1,2,3];
    return '<div class="m-score-sheet"><div class="m-score-columns" aria-hidden="true"><span>'+(ranked?'顺位':'席位')+'</span>'+(delta?'<span>结算变动</span>':'')+'<span>持点</span></div><div class="m-scores">'+seats.map((i,j)=>{
      const p=state.players[i], c=char(p.character), change=delta?delta[i]:0;
      return '<div class="'+(i===0?'m-you':'')+'">'+(ranked?'<small>'+String(j+1).padStart(2,'0')+'</small>':'')+
        '<span class="m-wind">'+winds[Game.seatWind(state,i)]+'</span><b>'+esc(school(i)||c.name)+(i===0?' <i>你</i>':'')+'</b>'+
        (delta?'<em class="'+(change<0?'m-loss':change>0?'m-gain':'')+'">'+signed(change)+'</em>':'')+'<strong>'+points(p.score)+'</strong></div>';
    }).join('')+'</div></div>';
  }
  function dialog(content,className=''){
    const name=modal==='pause'?'aria-label="对局暂停，'+roundName()+'"':'aria-labelledby="table-dialog-title"';
    return '<div class="m-curtain"><div class="m-dialog '+className+'" role="dialog" aria-modal="true" tabindex="-1" '+name+'>'+content+'</div></div>';
  }
  function resultIndicators(label,tiles){
    return '<div class="m-indicators"><strong>'+label+'</strong><div>'+tiles.map(t=>{
      const target=name(Rules.nextDora(t));
      return '<span class="m-indicator-pair" role="img" aria-label="'+label+'：'+name(t)+'，对应宝牌：'+target+'">'+
        small(t)+'<i aria-hidden="true">→</i><b>'+target+'</b></span>';
    }).join('')+'</div></div>';
  }
  function paymentDetail(r){
    const breakdown=Game.paymentBreakdown(state,r);
    if(!breakdown)return '';
    const winners=r.winners||[r.winner],multiple=winners.length>1;
    const label={ron:'荣和',tsumo:'自摸',nagashi:'流局满贯'}[r.type];
    let summary='';
    const groups=winners.map(winner=>{
      const received=breakdown.payments.filter(row=>row.to===winner);
      const hand=received.reduce((sum,row)=>sum+row.hand,0);
      const honba=received.reduce((sum,row)=>sum+row.honba,0);
      const deposit=breakdown.recipient===winner?breakdown.deposit:0;
      const formula='<p class="m-payment-summary"><span>'+label+' '+points(hand)+'</span>'+
        '<span>＋ 本场 '+points(honba)+'</span><span>＋ 供托 '+points(deposit)+'</span></p>';
      if(!multiple)summary=formula;
      const rows=received.map(({from,hand,honba})=>{
        const payer=state.players[from];
        const math=honba?points(hand)+' ＋ 本场 '+points(honba)+' ＝ ':'';
        return '<li><span>'+winds[Game.seatWind(state,from)]+'家 · '+esc(char(payer.character).name)+'</span>'+
          '<span>'+math+'<b>'+points(hand+honba)+' 点</b></span></li>';
      }).join('');
      const title=multiple?'<h3>'+esc(char(state.players[winner].character).name)+'收取</h3>'+formula:'';
      return title+'<ul>'+rows+'</ul>';
    }).join('');
    return '<section class="m-payment-breakdown" aria-label="得点明细">'+summary+
      '<details class="m-payment-detail"><summary>'+(multiple?'各家互付明细':'查看各家支付')+'</summary>'+
      groups+'</details></section>';
  }
  function scoredHand(r){
    const p=state.players[r.winner], d=r.scoring;
    const nagashi=r.type==='nagashi', yakuman=/^(?:\d+倍)?役满$/.test(d.limit);
    let tiles;
    if(nagashi){
      const winners=r.winners?.length?r.winners:[r.winner];
      tiles=winners.map(i=>{
        const player=state.players[i];
        return (winners.length>1?'<strong>'+esc(char(player.character).name)+'</strong>':'')+
          '<div class="m-winhand">'+player.river.map(discard=>small(discard.tile)).join('')+'</div>';
      }).join('');
    }else{
      const before=p.hand.slice();
      if(r.type==='tsumo')before.splice(before.lastIndexOf(r.tile),1);
      tiles='<div class="m-winhand">'+before.map(t=>small(t)).join('')+calls(r.winner,false)+
        '<span class="m-wintile" role="img" aria-label="和牌张：'+name(r.tile)+'" title="和牌张 · '+name(r.tile)+'">'+small(r.tile)+'</span></div>';
    }
    const limit=d.limit?'<strong>'+esc(d.limit)+'</strong>':'';
    const total=limit+(yakuman?'':'<span>'+d.han+' 番'+(d.fu?' · '+d.fu+' 符':'')+'</span>');
    const gain=(r.winners?.length||1)===1?'<div class="m-result-gain"><span>结算得点</span><b>'+signed(r.delta[r.winner])+'</b></div>':'';
    const indicators=nagashi?'':resultIndicators('宝牌指示',state.dora)+
      (p.riichi?resultIndicators('里宝指示',state.ura.slice(0,state.dora.length)):'');
    const yaku=d.yaku.map(([name,han])=>{
      let value=han+'番';
      if(yakuman)value=han===13?'役满':(han/13)+'倍役满';
      return '<span>'+esc(name)+' <b>'+value+'</b></span>';
    }).join('');
    return '<div class="m-result-stats">'+gain+'<p class="m-scoretotal">'+total+'</p></div>'+paymentDetail(r)+
      '<div class="m-result-hand" aria-label="'+(nagashi?'流局满贯牌河':'和牌手牌')+'">'+tiles+'</div><div class="m-yaku">'+yaku+'</div>'+indicators;
  }
  function resultHeading(kicker,title,detail,character){
    const portrait=character?'<span class="m-result-portrait">'+imageOf(char(character))+'</span>':'';
    return '<div class="m-result-heading">'+portrait+'<div><div class="m-kicker">'+kicker+'</div>'+
      '<h2>'+esc(title)+'</h2><p class="m-detail">'+esc(detail)+'</p></div></div>';
  }
  function matchRecap(){
    const history=state.roundHistory||[];
    const hands=history.map(hand=>{
      const round=Game.stageName({mode:state.mode,roundIndex:hand.roundIndex});
      const own=hand.delta?'你 '+signed(hand.delta[0]):'';
      const rows=hand.scores.map((score,i)=>{
        const player=char(hand.characters?.[i]||state.players[i].character);
        const change=hand.delta?.[i];
        const team=state.mode==='team'?'<small class="m-recap-school">'+esc(player.school)+'</small>':'';
        return '<tr><th scope="row">'+team+winds[(i+4-hand.dealer)%4]+'家 · '+esc(player.name)+(i===0?'（你）':'')+'</th>'+
          '<td>'+ (change==null?'—':signed(change))+'</td><td>'+points(score)+'</td></tr>';
      }).join('');
      const endPot=1000*hand.sticks;
      const startPot=hand.delta?endPot+hand.delta.reduce((sum,n)=>sum+n,0):null;
      const pot=startPot!==null && (startPot||endPot)?'<p>桌上供托　局首 '+points(startPot)+' 点 → 局末 '+points(endPot)+' 点</p>':'';
      return '<details class="m-recap-hand"><summary><span><strong>'+round+' · '+hand.honba+' 本场</strong>'+
        '<b>'+esc(own)+'</b></span><span>'+esc(hand.title)+' · '+esc(hand.detail)+'</span></summary>'+
        '<table aria-label="'+round+' '+hand.honba+' 本场点数"><thead><tr><th scope="col">雀士</th><th scope="col">本局净变动</th><th scope="col">局末持点</th></tr></thead>'+
        '<tbody>'+rows+'</tbody></table>'+pot+(hand.delta?'':'<p>这局旧存档仅能还原局末持点。</p>')+'</details>';
    }).join('');
    const legacy=state.historyIncomplete?'<p>旧存档中更早的对局未记录。</p>':'';
    return '<section class="m-recap"><h3>逐局回顾</h3><p>展开查看四家得失。本局净变动包含本局投入的立直棒。</p>'+legacy+hands+'</section>';
  }
  function careerResult(final=false){
    const p=Records.growth(state);
    if(!p)return '';
    const earned=final?p.cupMedals:p.medals;
    const titles=earned?.length?'解锁「'+earned.slice(0,2).map(esc).join('」「')+'」'+(earned.length>2?'等 '+earned.length+' 项成就':''):'';
    const lines=final?[titles]:[p.records?.join(' · '),titles];
    if(!final&&p.storageError)lines.push('战绩仅在本次会话保留，请从大厅导出备份');
    const detail=lines.filter(Boolean).join(' · ');
    const label=final?'全国大赛':char(state.players[0].character).name+'　+'+p.xp+' 经验';
    if(final?!detail:!p.xp)return '';
    return '<button class="career-result" data-ui="career"><span><b>'+label+'</b>'+
      (final?'':(p.up?'升至 ':'')+'Lv.'+p.level+' · '+esc(p.title))+'</span>'+
      (detail?'<small>'+detail+'</small>':'')+'</button>'+
      (!final&&p.up?'<button class="bond-result" data-ui="bonds">角色羁绊　·　'+
        esc(Bonds.reward(p.level,state.players[0].character))+'　›</button>':'');
  }
  function results(){
    const review='<button class="m-btn" data-ui="review">牌谱复盘</button>';
    if(state.phase==='over'){
      const rank=Game.rankOrder(state).indexOf(0)+1;
      const me=state.players[0];
      const cup=inCup()?Cup.end(state):null;
      const kicker=cup?'全国大赛 · '+Nationals.names[state.nationalStage]:'终场顺位';
      return dialog(resultHeading(icon('crown',16)+' '+kicker,cup?.title||'第'+['一','二','三','四'][rank-1]+'位',
        (school(0)||char(me.character).name)+' · '+points(me.score)+' 点',me.character)+
        (cup?cup.message+careerResult(true):situation.result(state))+scores(null,true)+matchRecap()+
        '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">回到大厅</button>'+review+
        (cup?cup.button:'<button class="m-btn m-play" data-ui="replay">再来一场</button>')+'</div>','m-result');
    }
    const r=state.result; if(!r)return '';
    const scored=r.scoring && r.winner!=null?scoredHand(r):'';
    const character=r.winner!=null&&(r.winners?.length||1)===1?state.players[r.winner].character:null;
    const tier=TableFX.winTier(r);
    const unlocked=Records.unlocked(state);
    const achievement=unlocked.length?'<p class="m-first-yaku"><b>图鉴首次达成</b>'+esc(unlocked.join(' · '))+'</p>':'';
    const next=r.final?'查看最终顺位':state.mode==='team'?'交棒给'+char(state.teams[0][state.roundIndex+1]).name:'进入下一局';
    return dialog(resultHeading(icon('flag',15)+' '+stageLabel()+roundName()+' · '+state.honba+' 本场',r.title,r.detail,character)+scored+achievement+situation.result(state)+scores(r.delta,false)+Cup.relay(state)+careerResult()+
      '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">'+(savedOK()===false?'返回大厅':'保存退出')+'</button>'+review+
      '<button class="m-btn m-play" data-ui="next">'+esc(next)+'</button></div>','m-result m-tier-'+tier);
  }
  function inspectSeat(i){
    const p=state.players[i],c=char(p.character);
    const used={pending:'已发动 · 待触发',applied:'本局已生效',blocked:'已被抵消',missed:'已使用 · 未命中'};
    const skillStatus=state.skills?(p.skillUsed?used[p.skillStatus]||'本局已发动':'本局未发动'):'本桌关闭';
    const tabs=state.players.map((player,j)=>{
      const seat=char(player.character);
      return '<button class="m-insp-tab" data-inspect="'+j+'" aria-pressed="'+(i===j)+'"><span class="m-insp-portrait">'+imageOf(seat)+'</span>'+
        '<span><small>'+winds[Game.seatWind(state,j)]+'家</small><b>'+esc(seat.name)+'</b></span></button>';
    }).join('');
    const grid=p.river.map((d,j)=>{
      const origin=d.tsumogiri===true?'摸切':d.tsumogiri===false?'手切':'';
      const flags=[d.riichi?'立直':'',d.called?'被鸣':''].filter(Boolean);
      const description=['第'+(j+1)+'张',name(d.tile),origin||'出牌方式未记录',...flags].join('，');
      return '<span class="m-check-tile" role="img" aria-label="'+description+'" title="'+description+'">'+
        small(d.tile,(d.riichi?'m-standing ':'')+(d.called?'m-taken':''))+
        '<small class="m-cut-meta"><span>'+(j+1)+'</span><b class="m-cut-origin" data-origin="'+origin+'">'+(origin||'—')+'</b></small>'+
        (flags.length?'<small class="m-cut-flags">'+flags.join('·')+'</small>':'')+'</span>';
    }).join('');
    const legacy=p.river.some(d=>typeof d.tsumogiri!=='boolean');
    const melds=p.calls.map(m=>renderMeld(i,m,true)).join('');
    return dialog('<div class="m-modalhead"><h2>牌河与副露</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-insp-tabs">'+tabs+'</div>'+
      '<details class="m-seat-skill"><summary>'+icon('skill',15)+'<strong>'+esc(c.skill)+'</strong><small>'+skillStatus+'</small></summary>'+
      '<p>'+esc(c.desc)+'</p>'+passiveInfo(c)+'</details>'+
      (i>0?'<div class="seat-approach"><b>电脑打法 · '+PlayerStyles[c.id].label+'</b> '+PlayerStyles[c.id].description+'</div>':'')+
      (sealed(i)?'<p class="m-skill-state">臼泽塞已锁定'+esc(c.name)+'。下次发动技能或摸牌技能生效时，将被抵消。</p>':'')+
      '<h3 class="m-insp-h">'+(school(i)?esc(school(i))+' · ':'')+esc(c.name)+'的牌河 <small>'+p.river.length+' 张</small></h3>'+
      (grid?'<div class="m-check-grid">'+grid+'</div>':'<p class="m-empty">还没有舍牌</p>')+
      (legacy?'<p class="m-cut-legacy">— 表示该张牌的出牌方式未记录。</p>':'')+
      '<h3 class="m-insp-h">副露与暗杠 <small>'+p.calls.length+' 组</small></h3>'+(melds||'<p class="m-empty">暂无鸣牌或暗杠</p>'),'m-inspect');
  }
  const settings=[
    ['autoWin','自动和牌','可自摸或荣和时自动确认。'],
    ['noCalls','不鸣牌','自动跳过吃、碰、明杠。仍可荣和。'],
    ['autoSort','自动理牌','关闭后，出牌时可点「理牌」交换手牌位置。']
  ];
  function tuningPanel(){
    const rows=settings.map(([key,title,help])=>
      '<button type="button" class="m-toggle" role="switch" aria-checked="'+options[key]+'" data-option="'+key+'">'+
        '<span><b>'+title+'</b><small>'+help+'</small></span><i aria-hidden="true"></i></button>'
    ).join('');
    return dialog('<div class="m-modalhead"><h2>操作设置</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      rows+'<div class="m-shortcuts"><h3>键盘操作</h3><p>← → 选牌，Enter 确认，Esc 取消。</p>'+
      '<p>R 立直　S 技能　W 和牌　P 跳过鸣牌</p></div>','m-tuning');
  }
  function panel(){
    if(modal==='targets'){
      const player=state.players[0];
      const can=type=>!arranging&&selected>=0&&actions.some(a=>a.type===type&&a.tile===player.hand[selected]&&
        (a.handIndex===undefined||a.handIndex===selected));
      const offer=can('riichi');
      const shape=waitShape(player,can('discard')||offer?selected:-1);
      return dialog(situation.panel(state,targetGoal,shape,offer,offer&&estimateRiichi),'m-targets');
    }
    if(modal.startsWith('bracket')&&inCup())return dialog('<div class="m-modalhead"><h2>'+stageLabel()+roundName()+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+Cup.standings(state),'m-cup');
    if(modal==='tuning')return tuningPanel();
    if(modal==='skill-info')return skillInfo();
    if(modal.startsWith('river'))return inspectSeat(Number(modal.slice(5)));
    if(modal==='log') return dialog('<div class="m-modalhead"><h2>对局记录</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-kicker">'+roundName()+' · '+state.honba+' 本场</div>'+situation.history(state)+'<ol class="m-history">'+state.log.slice().reverse().map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol>','m-log');
    if(modal==='pause')return dialog('<div class="m-kicker">'+icon('pause',14)+' 对局暂停</div><h2>'+stageLabel()+roundName()+'</h2><div class="m-pause-round">'+state.honba+' 本场<span>·</span>余牌 '+state.wall.length+' 枚</div>'+
      '<p class="m-detail">'+(savedOK()===false?'进度仅在本次会话内保留。':'牌局进度已自动保存。')+'</p><div class="m-menubtns">'+
      '<button class="m-btn m-play" data-ui="close">'+icon('play',15)+' 继续对局</button>'+
      (inCup()?'<button class="m-btn" data-ui="bracket">'+icon('crown',15)+' 校队排名</button>':'')+
      '<button class="m-btn" data-ui="tuning">'+icon('tuning',15)+' 操作设置</button>'+
      '<button class="m-btn" data-ui="feedback">'+icon('feedback',15)+' 牌桌反馈</button>'+
      '<button class="m-btn" data-ui="rules">'+icon('help',15)+' 对局规则</button>'+
      '<button class="m-btn m-quiet" data-ui="lobby">'+icon('back',15)+(savedOK()===false?' 返回大厅':' 保存并返回大厅')+'</button></div>','m-pause');
    if(state.phase==='result'||state.phase==='over')return results();
    return '';
  }
  function focusSelector(button){
    if(!button || !root().contains(button) || !button.matches('button'))return '';
    for(const key of ['hand','ui','inspect','goal','estimate']){
      if(button.hasAttribute('data-'+key)){
        return 'button.'+button.classList[0]+'[data-'+key+'="'+button.dataset[key]+'"]';
      }
    }
    return '';
  }
  function tableHeader(){
    const mode=inCup()?Nationals.names[state.nationalStage]:state.mode==='team'?'团体战':state.mode==='east'?'东风战':'一局战';
    const enabled=settings.filter(([key])=>options[key]&&key!=='autoSort').map(([,title])=>title).join('、');
    const compact=(options.autoWin?'<span>自和</span>':'')+(options.noCalls?'<span>不鸣</span>':'');
    const myDecision=actions.length>0 && !autoPass() && !['result','over'].includes(state.phase);
    let status;
    if(state.phase==='result'||state.phase==='over')status='本局结束';
    else if(state.phase==='react')status=autoPass()?'自动跳过':myDecision?'等你应答':'等待应答';
    else if(state.turn===0)status=state.phase==='draw'?'你摸牌':state.players[0].riichi&&actions.every(a=>a.type==='discard')?'自动摸切':'你的回合';
    else status=['','下家','对家','上家'][state.turn]+(state.phase==='draw'?'摸牌':'行动中');
    return '<header class="m-header"><div class="m-heading"><span class="m-logo" aria-hidden="true">'+face(33)+'</span>'+
      '<div><strong>雀一下</strong>'+(Cup.progress(state)||situation.badge(state))+'<small>'+mode+' <i></i><span'+(myDecision?' class="m-turn-now"':'')+'>'+status+'</span></small></div></div>'+
      '<div class="m-tools">'+(enabled?'<span class="m-auto-label" aria-hidden="true"><span>'+enabled+'</span><span>'+compact+'</span></span>':'')+'<button class="m-speed" data-ui="speed" title="切换电脑速度" aria-label="电脑速度 '+speed+' 倍，点击切换">'+icon('fast',16)+'<span>'+speed+'×</span></button>'+
      '<button class="m-iconbtn m-quick'+(enabled?' m-quick-on':'')+'" data-ui="tuning" aria-label="操作设置'+(enabled?'，已开启'+enabled:'')+'" title="操作设置">'+icon('tuning')+'</button>'+
      '<button class="m-iconbtn" data-ui="log" aria-label="对局记录" title="对局记录">'+icon('log')+'</button>'+
      '<button class="m-iconbtn" data-ui="pause" aria-label="暂停菜单" title="暂停菜单">'+icon('pause')+'</button></div></header>';
  }
  function tableRail(){
    const kan=state.phase==='react' && state.pending?.kan?state.pending:null;
    const play=kan || state.lastDiscard;
    const seat=play?play.seat:state.dealer;
    const player=state.players[seat], actor=char(player.character);
    const discard=play&&!kan?player.river.at(-1):null;
    const title=(kan?'杠牌宣言':play?'最近舍牌':'本局庄家')+(school(seat)?' · '+school(seat):'');
    const marks=[winds[Game.seatWind(state,seat)]+'家'];
    if(kan)marks.push(labels[kan.kan]||'杠');
    else if(discard){
      if(typeof discard.tsumogiri==='boolean')marks.push(discard.tsumogiri?'摸切':'手切');
      if(discard.riichi)marks.push('立直宣言');
      if(discard.called)marks.push('已被鸣走');
    }else marks.push(points(player.score)+' 点');
    const subject=play?name(play.tile):actor.name;
    const caption=play?actor.name+' · '+marks.join(' · '):marks.join(' · ');
    const my=state.players[0], c=char(my.character);
    const status=skillText();
    const entries=state.log.slice(-5).reverse().map(line=>'<li>'+esc(line)+'</li>').join('');
    return '<aside class="m-live" aria-label="牌桌动态">'+
      '<button class="m-spot'+(play?'':' m-opening')+'" style="--spot-color:'+actor.color+'" type="button" data-inspect="'+seat+'" title="查看'+esc(actor.name)+'的牌河" aria-label="'+esc(title+'，'+subject+'，'+caption+'，查看牌河')+'">'+characterPortrait(actor,'m-spot-portrait')+
      '<span class="m-spot-caption"><span class="m-spot-label">'+esc(title)+'</span>'+
      '<span class="m-spot-main">'+(play?small(play.tile):'')+'<span><strong>'+esc(subject)+'</strong><span>'+esc(caption)+'</span></span></span></span></button>'+
      situation.chat(state)+'<section class="m-feed"><div class="m-feed-head"><h2>本局记录</h2><button class="m-feed-open" data-ui="log" aria-label="查看完整对局记录">查看全部 <span aria-hidden="true">›</span></button></div>'+
      '<ol>'+entries+'</ol></section>'+
      '<section class="m-ability-note" style="--spot-color:'+c.color+'"><div class="m-ability-head"><span>'+icon('skill',15)+' 我的技能</span><small>'+esc(status)+'</small></div>'+
      '<h2>'+esc(c.skill)+'</h2><p>'+esc(c.desc)+'</p>'+passiveInfo(c)+'</section></aside>';
  }
  function announceDecision(){
    const region=document.getElementById('table-announce');
    let notice='';
    if(!modal && state.phase==='react' && actions.length && !autoPass()){
      const q=state.pending;
      notice=char(state.players[q.seat].character).name+(q.kan?'宣告杠牌':'打出')+name(q.tile)+'。可以'+actions.map(actionLabel).join('、')+'。';
    }else if(!modal && actions.some(a=>a.type==='keepTop')){
      notice='山顶是'+name(state.wall.at(-1))+'。请决定保留或送到山底。';
    }else if(!modal && state.phase==='discard' && state.turn===0 && !state.players[0].riichi){
      const p=state.players[0];
      notice='你的回合。'+(p.drawn==null?'请选择舍牌。':'摸入'+name(p.drawn)+'。')+
        (actions.some(a=>a.type==='tsumo')?'可以自摸。':'')+
        (state.skillMode==='super'&&p.passiveIntel?'被动，'+p.passiveIntel:'');
    }
    if(region.textContent!==notice)region.textContent=notice;
  }
  function restoreFocus(target){
    if(target && !document.hidden && !document.querySelector('#overlay:not([hidden])'))target.focus({preventScroll:true});
  }
  // Selecting and previewing a tile never changes the engine state. Reuse the
  // board, portraits and live discard animations, and patch just the rack and matches.
  function updateChoice(){
    const focused=focusSelector(document.activeElement);
    root().querySelector('.m-shell').classList.toggle('m-declaring',declaring);
    root().querySelector('.m-rack').outerHTML=handPanel();
    const tile=state.players[0].hand[selected];
    for(const river of root().querySelectorAll('.m-river')){
      const seat=Number(river.dataset.inspect),entries=state.players[seat].river;
      let matches=0;
      for(const slot of river.querySelectorAll('[data-river-index].m-discard')){
        const same=entries[Number(slot.dataset.riverIndex)].tile===tile;
        slot.classList.toggle('m-hand-match',same);
        if(same)matches++;
      }
      river.setAttribute('aria-label',riverLabel(seat,tile,matches));
    }
    if(focused)restoreFocus(root().querySelector(focused+':enabled'));
    TableFX.refresh('',state.phase);
  }
  function decisionOptions(){
    const available=Game.actions(state);
    if(options.noCalls && state.phase==='react')return available.filter(a=>a.type==='ron'||a.type==='pass');
    return available;
  }
  function render(before){
    if(!active||!state)return;
    if(typeof RoomMusic!=='undefined')RoomMusic.setTable(state);
    if(app.preferences.winShow!==false)root().dataset.riichiCue=String(speed);
    else delete root().dataset.riichiCue;
    situation.update(before,state);
    const previousDialog=root().querySelector('.m-dialog');
    const previouslyFocused=focusSelector(document.activeElement);
    stopClock(); actions=decisionOptions();
    root().classList.toggle('m-threat',!state.result&&state.players.slice(1).some(p=>p.riichi));
    root().classList.toggle('m-final-draws',!state.result&&state.wall.length<=12);
    root().innerHTML='<div class="m-shell'+(declaring?' m-declaring':'')+'">'+tableHeader()+stage()+handPanel()+tableRail()+panel()+'</div>';
    const currentDialog=root().querySelector('.m-dialog');
    let target=null;
    if(currentDialog){
      currentDialog.querySelector('h2').id='table-dialog-title';
      if(previousDialog && previouslyFocused)target=currentDialog.querySelector(previouslyFocused);
      if(previousDialog && modal==='targets')currentDialog.scrollTop=previousDialog.scrollTop;
      target ||= currentDialog;
    }else if(previousDialog){
      target=dialogOpener && root().querySelector(dialogOpener);
      target ||= root().querySelector('button[data-hand]:enabled') || root().querySelector('.m-tools button');
      dialogOpener='';
    }else if(previouslyFocused){
      target=root().querySelector(previouslyFocused+':enabled');
    }
    restoreFocus(target);
    announceDecision();
    TableFX.refresh(modal,state.phase);
    if(before){
      TableFX.present(before,state,speed,schedule);
      // Only a fresh transition can play. The saved result and its controls
      // are already complete when the optional presentation opens.
      if(!before.result && state.phase==='result' && typeof WinShow!=='undefined')WinShow.play(state,speed);
    }else schedule();
  }
  function autoPass(){
    return options.noCalls && state.phase==='react' && actions.length===1 && actions[0].type==='pass';
  }
  function schedule(){
    if(modal||document.hidden||!active||SkillScene.active||['result','over'].includes(state.phase))return;
    const autoRiichi=state.players[0].riichi && state.phase==='discard' && state.turn===0 &&
      actions.length && actions.every(a=>a.type==='discard');
    const win=actions.find(a=>a.type==='ron'||a.type==='tsumo');
    const automatic=autoRiichi||autoPass()?actions[0]:options.autoWin&&win;
    if(actions.length && !automatic)return;
    const wait=state.phase==='draw'?225:state.phase==='react'?340:550;
    timer=setTimeout(()=>{
      if(!active||modal||document.hidden)return;
      if(automatic){act(automatic,true);return}
      const before=TableFX.snapshot(state);
      const ok=Game.step(state);
      if(ok===false)return;
      resetChoice();save();render(before);
    },Math.round(wait/speed));
  }
  function resetChoice(){selected=-1; declaring=false;arranging=false;}
  function act(action,automatic=false){
    if(!action)return;
    const discarding=action.type==='discard'||action.type==='riichi';
    const source=discarding&&Number.isInteger(action.handIndex)&&root().querySelector('[data-hand="'+action.handIndex+'"]');
    const before=TableFX.snapshot(state,source);
    if(!options.autoSort && discarding){
      const p=state.players[0];
      state.manualOrder=handSlots(p).filter(j=>j!==action.handIndex).map(j=>p.hand[j]);
    }
    if(Game.act(state,action)===false){render();return;}
    if(!automatic&&!discarding&&!state.result&&action.type!=='skill')sound('tap');
    resetChoice(); save(); render(before);
  }
  function discardSelected(){
    const tile=state.players[0].hand[selected];
    const op=actions.find(a=>a.type===(declaring?'riichi':'discard')&&a.tile===tile);
    if(op)act({...op,handIndex:selected});
  }
  function revealDecision(){
    if(!window.matchMedia('(max-width:520px), (max-width:940px) and (max-height:500px) and (orientation:landscape)').matches)return;
    const confirm=root().querySelector('[data-ui="discard"]:enabled');
    if(!confirm)return;
    const viewport=window.visualViewport;
    const height=viewport?viewport.height:window.innerHeight;
    const bottom=(viewport?.offsetTop||0)+height;
    const preview=confirm.closest('.m-decision-preview')?.getBoundingClientRect();
    const bounds=preview && preview.height+12<=height?preview:confirm.getBoundingClientRect();
    const overflow=bounds.bottom-bottom;
    if(overflow>0)window.scrollBy(0,Math.ceil(overflow)+6);
  }
  function onClick(e){
    const b=e.target.closest('button');if(!active||!b||!root().contains(b)||b.disabled)return;
    if(typeof WinShow!=='undefined' && WinShow.active)return;
    if((state.result||modal)&&!b.closest('.m-dialog'))return;
    if(b.dataset.option){
      changeOption(b.dataset.option);
      b.setAttribute('aria-checked',String(options[b.dataset.option]));
      sound('tap');return;
    }
    if(modal==='targets'&&(b.dataset.goal||b.dataset.estimate)){
      if(b.dataset.goal)targetGoal=Number(b.dataset.goal);
      else estimateRiichi=b.dataset.estimate==='1';
      sound('tap');render();return;
    }
    if(!modal && (b.hasAttribute('data-inspect')||['log','pause','skill-info','tuning','targets','bracket'].includes(b.dataset.ui)))dialogOpener=focusSelector(b);
    if(b.hasAttribute('data-inspect')){modal='river'+b.dataset.inspect;sound('tap');render();return;}
    if(b.hasAttribute('data-hand')){
      const j=Number(b.dataset.hand);
      if(arranging)swapSlot(j);
      else if(selected===j){discardSelected();return}
      else selected=j;
      app.feedback('selection');sound('tap');updateChoice();revealDecision();return;
    }
    if(b.hasAttribute('data-act')){act(actions[Number(b.dataset.act)]);return;}
    switch(b.dataset.ui){
      case 'discard':discardSelected();return;
      case 'waits':waitsOpen=!waitsOpen;sound('tap');updateChoice();return;
      case 'riichi':declaring=!declaring;selected=-1;sound('tap');updateChoice();return;
      case 'arrange':arranging=!arranging;selected=-1;sound('tap');updateChoice();return;
      case 'sort':delete state.manualOrder;selected=-1;save();sound('tap');updateChoice();return;
      case 'targets':
        if(!Targets.available(state))return;
        modal='targets';targetGoal=Targets.defaultGoal(state);estimateRiichi=declaring;break;
      case 'bracket':if(!inCup())return;modal=modal==='pause'?'bracket-pause':'bracket';break;
      case 'tuning':modal='tuning';break;
      case 'pause':modal='pause';save();break;
      case 'skill-info':modal='skill-info';break;
      case 'log':modal='log';break;
      case 'close':modal=modal==='bracket-pause'?'pause':'';break;
      case 'speed':speed=speed===1?2:1;break;
      case 'rules':app.showRules();return;
      case 'feedback':app.showFeedback(b);return;
      case 'lobby':leave();return;
      case 'cup':case 'prizes':
        if(!inCup()||state.phase!=='over')return;
        leave();Cup.open(b.dataset.ui==='prizes');return;
      case 'next':
        waitsOpen=false;TableFX.reset();Game.next(state);
        if(inCup()&&state.phase==='over'&&!Records.finishCup(state)){
          state.phase='result';
          save();
          render();
          root().querySelector('.m-dialogbuttons')?.insertAdjacentHTML('beforebegin','<p role="alert">赛程与结算数据不一致，请保存退出并从全国大赛继续。</p>');
          return;
        }
        situation.begin(state);resetChoice();save();
        if(state.skills&&state.mode==='team'&&state.phase!=='over')SkillAudio.prepare(state.players.map(p=>p.character));break;
      case 'bonds':{
        const lv=Records.growth(state)?.level;
        Bonds.open(b,state.players[0].character,lv===1?0:lv===5?1:lv===7?2:3);return;
      }
      case 'career':{
        const p=Records.growth(state);
        const section=p?.records?.includes('役满入馆')&&state.phase!=='over'?'hall':
          p?.medals?.length||p?.cupMedals?.length?'medals':'home';
        Records.open('career',b,state,section);return;
      }
      case 'review':Records.open('review',b,state);return;
      case 'replay':{
        const settings=Game.optionsFor(state);
        delete settings.seed;
        start(settings);
        return;
      }
      default:return;
    }
    sound('tap');render();
  }
  document.addEventListener('click',onClick);
  function shortcut(e){
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const key=e.key.toLowerCase();
    if(key==='escape'){
      if(arranging||declaring||selected!==-1){resetChoice();updateChoice();}
      else root().querySelector('[data-ui="pause"]').click();
      return;
    }
    if(key==='arrowleft'||key==='arrowright'){
      const tiles=[...root().querySelectorAll('.m-handtile:enabled')];
      if(!tiles.length)return;
      e.preventDefault();
      const i=tiles.indexOf(document.activeElement);
      const step=key==='arrowleft'?-1:1;
      const next=i<0?(step<0?tiles.length-1:0):(i+step+tiles.length)%tiles.length;
      const target=tiles[next];
      restoreFocus(target);
      if(!arranging){
        selected=Number(target.dataset.hand);
        updateChoice();
        revealDecision();
      }
      return;
    }
    if(e.repeat){
      if(key==='enter'||key===' ')e.preventDefault();
      return;
    }
    if(key==='enter' && document.activeElement?.matches('#game .m-handtile:enabled')){
      e.preventDefault();
      document.activeElement.click();
      return;
    }
    if(arranging)return;
    const keys={r:'[data-ui="riichi"]',s:'.m-skill'};
    let selector=keys[key];
    if(key==='p'||key==='w'){
      const win=actions.findIndex(a=>a.type==='ron'||a.type==='tsumo');
      if(key==='p'&&win>=0)return;
      const index=key==='w'?win:actions.findIndex(a=>a.type==='pass');
      if(index<0)return;
      selector='[data-act="'+index+'"]';
    }
    if(!selector)return;
    const button=root().querySelector(selector+':enabled');
    if(button){e.preventDefault();button.click();}
  }
  document.addEventListener('keydown',e=>{
    if(typeof WinShow!=='undefined' && WinShow.active)return;
    if(!active||e.defaultPrevented||SkillScene.active||document.querySelector('#overlay:not([hidden])'))return;
    if(!modal&&!state.result){shortcut(e);return}
    if(e.key==='Escape' && modal){e.preventDefault();modal=modal==='bracket-pause'?'pause':'';render();}
    else if((e.key==='Tab'||e.code==='Tab') && (modal||state.phase==='result'||state.phase==='over')){
      const items=[...root().querySelectorAll('.m-dialog button:enabled, .m-dialog summary')].filter(el=>el.getClientRects().length);
      if(!items.length)return;
      const focused=document.activeElement;
      if(!items.includes(focused)||(!e.shiftKey&&focused===items[items.length-1])||(e.shiftKey&&focused===items[0])){
        e.preventDefault();items[e.shiftKey?items.length-1:0].focus();
      }
    }
  });
  document.addEventListener('visibilitychange',()=>{if(!active)return;if(document.hidden){stopClock();TableFX.reset();save();}else render();});
  window.addEventListener('pagehide',()=>{TableFX.reset();if(active && state?.phase!=='over')save();});
  return {start,resume,pauseToLobby:leave,enterCup:enter,
    get currentMatch(){return active?state:null}};
})();

// Spoken at activation, before a delayed draw or counter is resolved.
const SKILL_LINES = {
  saki:    {line:'岭上的花，开吧！',ja:'嶺上の花、咲いて！',theme:'bloom'},
  nodoka:  {line:'每一张，都算数。',ja:'一枚ずつ、正確に。',theme:'vision'},
  yuuki:   {line:'东场！我先冲啦！',ja:'東場だ、飛ばすじぇ！',theme:'thunder'},
  koromo:  {line:'陪衣去海底赏月吧。',ja:'衣と海底で月見だ！',theme:'tide'},
  hisa:    {line:'我偏要等那一张。',ja:'あえて、あの一枚よ。',theme:'fortune'},
  mako:    {line:'这牌河，我见过。',ja:'この河、見覚えあるのう。',theme:'ink'},
  mihoko:  {line:'让我看清你的花色。',ja:'あなたの色、見せて。',theme:'frost'},
  kana:    {line:'垫底？看我反击喵！',ja:'ラスから逆転にゃ！',theme:'flame'},
  shizuno: {line:'进了山，就听我的！',ja:'山なら私に任せて！',theme:'ward'},
  ako:     {line:'吃碰之后才有戏！',ja:'鳴いてからが勝負よ！',theme:'gust'},
  kuro:    {line:'宝牌们，回家啦！',ja:'ドラさん、帰ってきて！',theme:'fortune'},
  yuu:     {line:'暖风，往这边吹。',ja:'あったかい風、こっちへ。',theme:'gust'},
  teru:    {line:'镜子里，藏不住。',ja:'鏡はごまかせない。',theme:'frost'},
  sumire:  {line:'目标，就锁定你。',ja:'狙いは、お前だ。',theme:'vision'},
  toki:    {line:'让我先看一巡。',ja:'一巡先、見るで。',theme:'time'},
  ryuuka:  {line:'接下来，是这两张。',ja:'次はこの二枚や。',theme:'time'},
  touka:   {line:'聚光灯，照过来！',ja:'ライトはわたくしに！',theme:'orbit'},
  momoko:  {line:'嘘，别看见我哦。',ja:'しっ、見ちゃダメっすよ。',theme:'ink'},
  yumi:    {line:'你在等哪一张？',ja:'何待ちだ？',theme:'frost'},
  jun:     {line:'这股风，往哪吹呢？',ja:'風はどっちに吹く？',theme:'gust'},
  komaki:  {line:'请在梦里为我指路。',ja:'夢で、お導きを。',theme:'orbit'},
  tomoe:   {line:'水一清，路就明了。',ja:'水が澄めば、道が見える。',theme:'tide'},
  haru:    {line:'黑糖，也要成双。',ja:'黒糖も、トイツで。',theme:'fortune'},
  hatsumi: {line:'四方的风，起舞吧！',ja:'四方の風よ、舞え！',theme:'gust'},
  kasumi:  {line:'愿此间只余一色。',ja:'どうか、ひと色に。',theme:'ward'},
  arata:   {line:'这一球，瞄准全中。',ja:'狙うはストライク。',theme:'thunder'},
  sera:    {line:'这把就打个大的！',ja:'でっかいの、いくで！',theme:'flame'},
  awai:    {line:'星星，偷偷拐个弯！',ja:'お星さま、ちょっと寄り道！',theme:'orbit'},
  suzu:    {line:'热身结束，开火！',ja:'本番や、撃つで！',theme:'flame'},
  yuuko:   {line:'这对役牌先留着。',ja:'役牌は残すのよー。',theme:'bloom'},
  hiroe:   {line:'听得宽，才够爽！',ja:'待ちは広くてナンボや！',theme:'thunder'},
  kinue:   {line:'中间的空位交给我！',ja:'真ん中は任せて！',theme:'gust'},
  kyouko:  {line:'攻还是守，算算看。',ja:'押すか引くか、計算や。',theme:'vision'},
  shiromi: {line:'好麻烦，选哪张呢？',ja:'だるい…どれ切ろう。',theme:'time'},
  aislinn: {line:'还差一笔，连起来！',ja:'あと一筆、つなげ！',theme:'ink'},
  kurumi:  {line:'这口可不给你吃！',ja:'チーはさせないよ！',theme:'ward'},
  sae:     {line:'盯住你，封印！',ja:'逃がさない、封印！',theme:'ward'},
  toyone:  {line:'等等我，我也要追！',ja:'待って、私も追っかける！',theme:'orbit'},
  hajime:  {line:'别眨眼，首尾互换！',ja:'見てて、上と下を交換！',theme:'fortune'},
  tomoki:  {line:'检索所有进张。',ja:'受け入れ、全件検索。',theme:'vision'},
  takami:  {line:'该到收获的时候了。',ja:'そろそろ、収穫です。',theme:'bloom'},
  seiko:   {line:'鱼儿，来咬钩吧！',ja:'お魚さん、食いつけ！',theme:'tide'},
  izumi:   {line:'先抢一步再说！',ja:'一歩先に行くで！',theme:'thunder'},
  hiroko:  {line:'你的习惯，我记下了。',ja:'その癖、覚えたで。',theme:'vision'},
  miharu:  {line:'留一张，以防万一。',ja:'念のため、一枚。',theme:'ink'},
  sumiyo:  {line:'这张字牌，再等等。',ja:'この字牌、もう少し。',theme:'frost'},
  seika:   {line:'再往上，爬一级！',ja:'もう一段、上へ！',theme:'bloom'},
  satomi:  {line:'前排的，往后挪挪！',ja:'先頭さん、後ろへどうぞ！',theme:'time'},
  kaori:   {line:'这次也拜托好运啦！',ja:'運の神様、今回も！',theme:'fortune'},
  mutsuki: {line:'两头，我都等得起。',ja:'両面で、気長に待つ。',theme:'tide'}
};

// Deterministic environment layers for the skill stage. Geometry uses screen
// coordinates and a normalized timeline, independent of frame rate and skip.
const SkillNature = (() => {
  const {sin,cos,abs,PI}=Math, tau=2*PI;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const loop=n=>n-Math.floor(n);
  const ease=t=>1-(1-clamp(t))**3;
  const noise=(seed,i)=>loop(sin((seed%8191)*11+i*173.34)*43758.55);
  function ramp(gradient,...colors){
    colors.forEach((value,i)=>gradient.addColorStop(i/(colors.length-1),value));
    return gradient;
  }
  function glow(c,x,y,r,color){
    c.fillStyle=ramp(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00');
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);
    c.fillStyle=color;c.fill();
  }
  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function shard(c,x,y,length,halfWidth,angle,light,shadow){
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(0,-length);c.lineTo(halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=light;c.fill();
    c.beginPath();c.moveTo(0,-length);c.lineTo(-halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=shadow;c.fill();c.restore();
  }
  function petal(c,x,y,s,a,depth,color){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s*depth);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-.62,-.65,-.25,-1.22,-.07,-1.02);
    c.lineTo(.015,-.88);c.lineTo(.105,-1.04);
    c.bezierCurveTo(.43,-1.14,.57,-.42,0,0);
    c.fillStyle=color;c.fill();c.restore();
  }
  function blossom(c,x,y,s,a){
    for(let i=0;i<5;i++)petal(c,x,y,s,a+i*tau/5,.91,i%2?'#fba7c9':'#ffd7de');
    dot(c,x,y,s*.38,'#db4d7b');
    dot(c,x,y,s*.19,'#ffe7ab');
  }
  function bloom({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const u=ease(4*t);
    glow(c,x-r*.47,y-r*.62,r*1.64,'#ff458955');
    // The branches enter from offstage. Blossoms open from base to tip.
    c.save();
    c.translate(Math.min(x-r*(tall?1.14:1.36),r*.42),y-r*(tall ? .736 : .61));
    c.rotate(.07*sin(t*5));c.scale(r,r);
    c.beginPath();c.moveTo(-.87,.34);c.quadraticCurveTo(-.16,.18,.21,.07);
    c.lineTo(.03,-.55);c.lineTo(.28,.02);c.lineTo(.75,-.12);
    c.lineTo(1.44,.02);c.lineTo(.75,-.07);c.lineTo(.5,.035);
    c.lineTo(.76,.36);c.lineTo(.44,.05);c.lineTo(-.8,.52);
    c.fillStyle='#380f30';c.fill();stroke(c,'#fd9aa767',.006);
    for(let i=0;i<17;i++){
      const k=i/17, n=noise(seed,i);
      blossom(c,k*1.66-.21,.21-.33*sin(k*2.5)+n*.15,
        (.04+.064*n)*ease(5*t+.35-k),n*5+t*.38);
    }
    blossom(c,.03,-.41,.14*u,t*.3);
    blossom(c,.67,.27,.097*u,-t*.18);
    c.restore();
    // Silk filaments wrap around the focal point, then break up into petals.
    c.save();c.translate(x,y);c.rotate(-.4);c.scale(1,.6);
    for(let j=0;j<7;j++){
      const a=t*1.9+j*.042;
      c.beginPath();c.ellipse(0,0,r*(1.53+j*.035),r*(1.18-j*.03),0,a,a+4.52);
      stroke(c,j===3?'#ffdce36c':'#ff91bb32',r*(j%3?.003:.014));
    }
    c.restore();
    for(let i=0;i<65;i++){
      const n=noise(seed,2*i), f=noise(seed,2*i+1), k=loop(n+t*(.31+f*.22));
      const px=k*(w+r)-r*.5,py=(.04+f)*h+r*(.19*sin(k*6+f*8)-k*.57);
      const s=r*(.015+.077*n*n);
      c.globalAlpha=(.4+.55*f)*clamp(Math.min(k,1-k)*15)*(.35+.65*u);
      petal(c,px,py,s,k*11+n*12,.13+.89*abs(sin(f*8+t*8)),i%3?i%2?'#fff0e8':'#fd779f':accent);
    }
    c.globalAlpha=1;
  }
  function tide({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const mx=x-r*(tall ? .4 : .47),my=y-r*(tall ? .81 : .57)+r*.08*(1-ease(2.1*t));
    const radius=r*(.26+.047*ease(4*t)),horizon=y+r*.47;
    glow(c,mx,my,r*1.74,'#4b7aed66');
    glow(c,mx,my,r*.71,accent+'57');
    for(let i=0;i<60;i++){
      const n=noise(seed,i);
      dot(c,n*w,noise(seed,i+60)*horizon,r*(.0015+.003*n),
        i%3?'#b5edff83':'#fff8f5bb');
    }
    c.save();
    c.beginPath();c.arc(mx,my,radius,0,tau);
    c.fillStyle=ramp(c.createLinearGradient(0,my-radius,0,my+radius),
      '#fff5d2f5','#ccdffff0','#adaae98c');
    c.fill();stroke(c,'#fffada',r*.004);c.clip();
    for(let i=0;i<27;i++){
      const px=(noise(seed,i)*2-1)*radius,py=(noise(seed,i+50)*2-1)*radius;
      dot(c,mx+px,my+py,radius*(.03+noise(seed,i+16)*.22),'#5741a315');
    }
    c.restore();
    for(let i=0;i<5;i++){
      const px=mx+(.3*t-1+noise(seed,i)*1.92)*r,py=my+(.38-.64*noise(seed,i+7))*r;
      c.beginPath();c.moveTo(px-r*.62,py);c.quadraticCurveTo(px,py-r*.055,px+.72*r,py);
      c.fillStyle='#b9dcff58';c.fill();
    }
    const water=ramp(c.createLinearGradient(0,horizon,0,h),'#65c6ed88','#2a5699ab','#11183deb');
    c.fillStyle=water;c.fillRect(0,horizon,w,h-horizon);
    for(let i=0;i<7;i++){
      const shade=i/7;
      const y0=horizon+(h-horizon)*shade**1.3;
      const amp=r*(.01+.062*shade);
      c.beginPath();c.moveTo(0,y0);
      for(let j=0;j<=54;j++){
        const px=j*w/54,a=px/r;
        c.lineTo(px,y0+amp*(sin(a*4.1+2*i-t*5)+.55*sin(a*7.5+t*7-i)+.18*cos(a*13-t*4)));
      }
      stroke(c,'#98e7ff8a',r*.004);
      c.lineTo(w,h);c.lineTo(0,h);c.fillStyle='#11174940';c.fill();
    }
    for(let i=0;i<70;i++){
      const n=noise(seed,i),d=loop(noise(seed,i+70)+.2*t);
      const px=mx+r*(n-.5)*(.23+d*.86)+r*.053*sin(d*28-5*t);
      const py=horizon+(h-horizon)*d;
      c.beginPath();c.moveTo(px,py);c.lineTo(px+r*(.015+n*.22),py);
      stroke(c,i%3?'#bceeff8c':'#fff8eaba',.7+r*d*.006);
    }
    for(let i=0;i<18;i++){
      const d=loop(noise(seed+4,i)-t*.45);
      c.beginPath();c.arc(noise(seed,i)*w,d*h,r*(.009+.019*noise(seed+1,i)),0,tau);
      stroke(c,'#d2efff5a',.9);
    }
  }
  function frost({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.71,'#4bcef44e');
    c.save();c.translate(x,y);c.rotate(t*.51-.35);
    const s=r*(.74+.32*ease(3.2*t));
    c.scale(s,s);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.beginPath();c.moveTo(0,.24);c.lineTo(0,1.14);
      for(const v of [-1,1]){
        c.moveTo(0,.72);c.lineTo(v*.205,.88);
        c.moveTo(0,.85);c.lineTo(v*.102,.956);
        c.moveTo(0,.55);c.lineTo(v*.32,.73);c.lineTo(v*.48,.58);
        c.moveTo(0,.48);c.lineTo(v*.19,.34);c.lineTo(v*.31,.34);
      }
      stroke(c,'#69d2ff42',.035);
      stroke(c,'#e1faff94',.006);
      shard(c,0,1.09,.083,.04,0,'#ddfeffe6','#79c6ff8d');
      shard(c,.42,.73,.25,.064,-PI/6,accent+'82','#7fe6ff53');
    }
    c.restore();
    // Sharp prismatic facets travel outward along the snowflake's rays.
    for(let i=0;i<50;i++){
      const m=noise(seed,i),a=noise(seed,i+51)*tau+t*.09;
      const d=loop(noise(seed,i+12)+t*.56);
      const px=x+sin(a)*r*(.47+1.52*d),py=y+cos(a)*r*(.47+1.52*d);
      const s=r*(.014+.133*m*m);
      c.globalAlpha=sin(PI*d);
      shard(c,px,py,s,s*.36*(.35+abs(sin(7*t+i))),-a,'#c6f8ffb7',accent+'6d');
    }
    c.globalAlpha=1;
    for(let i=0;i<29;i++){
      const k=loop(noise(seed,i+94)+.29*t);
      dot(c,w*noise(seed,i+3)+r*.075*sin(t*5+i),h*k,r*(.003+.007*noise(seed,i)),'#e1f6ffb9');
    }
  }
  function flame({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,h,r*1.84,'#ff380395');
    glow(c,x-r,y,r,'#ff872c46');
    // Separate, folded tongues of fire lean in the direction of the rush.
    for(let i=0;i<24;i++){
      const n=noise(seed,i),f=noise(seed,i+42),k=loop(n+t*.85);
      const px=(i/22-.05)*w,py=h+r*.15;
      const length=(.34+.74*f)*r*(1.32+sin(PI*k)*.55);
      const width=(.05+.19*n)*r;
      const bend=sin(k*tau+i*5)*.19*r;
      const rise=py-length;
      c.beginPath();c.moveTo(px-width,py);
      c.bezierCurveTo(px-width+2*bend,py-length*.48,px-width*.92,rise+length*.42,px+r*.28+bend,rise);
      c.bezierCurveTo(px+r*.03,rise+length*.37,px+bend,rise+length*.8,px+width*1.54,rise+length*.49);
      c.quadraticCurveTo(px+width*.8,rise+length*.73,px+width,py);
      c.fillStyle=ramp(c.createLinearGradient(0,rise,0,py),'#f42e0f32','#ff501da6','#ffc15e');
      c.fill();stroke(c,i%2?'#ffb44176':'#f9371438',r*.004);
    }
    for(let i=0;i<77;i++){
      const n=noise(seed,i),m=noise(seed,i+77),k=loop(n+t*(.5+m*.5));
      const px=m*w+r*(k*.5+.06*sin(k*13+i)),py=h*(1-k);
      c.globalAlpha=sin(k*PI);
      shard(c,px,py,r*(.006+.044*n*n),r*.006,.3+.27*sin(i+7*t),'#ffdfa3',i%2?'#ff8f39':accent);
    }
    c.globalAlpha=1;
  }
  function thunder({ctx:c,w,h,t,x,y,r,accent,seed}){
    const rush=ease(t*4.2);
    glow(c,x,y,r*1.54,'#7562ed72');
    c.save();c.translate(x,y);
    const limit=Math.hypot(w,h);
    for(let i=0;i<84;i++){
      const angle=i*2.4+noise(seed,i)*.08;
      const d=loop(noise(seed,i+21)+t*.77);
      const inner=r*(.72+d*1.3);
      c.beginPath();c.moveTo(cos(angle)*inner,sin(angle)*inner);
      c.lineTo(cos(angle+.007)*limit,sin(angle+.007)*limit);
      c.lineTo(cos(angle)*limit,sin(angle)*limit);
      c.fillStyle=i%3?'#b795ff2e':'#fff1b369';c.fill();
    }
    c.rotate(.18*t);
    // Stable topology avoids random full-screen flashes from frame to frame.
    for(let i=0;i<7;i++){
      c.rotate(tau/7);
      const offset=noise(seed,i)*.42;
      c.beginPath();c.moveTo(0,r*(.31+offset));
      for(let j=0;j<16;j++){
        const d=r*(.36+offset+j*.114*rush);
        const dx=r*((noise(seed+17*i,j)-.5)*.32+sin(t*9+j+i)*.047);
        c.lineTo(dx,d);
        if(j%5===3){
          c.lineTo(dx-r*.18,d+r*.17);
          c.lineTo(dx-r*.114,d+r*.185);
          c.lineTo(dx-r*.25,d+r*.32);
          c.moveTo(dx,d);
        }
      }
      c.lineJoin='round';
      c.lineCap='round';
      const power=.69+.28*cos(i*2+t*8);
      stroke(c,'#9273ff38',r*.072*power);
      stroke(c,i%2?accent+'b3':'#ffd788ae',r*.021*power);
      stroke(c,'#ffffebe6',r*.008*power);
      glow(c,0,r*(.31+offset),r*.15,'#fbd0ff5c');
      const d=r*(.59+offset+loop(t*.77+i*.3)*1.56);
      shard(c,0,d,r*.065,r*.01,.4,'#ffefb9','#fcfcf8');
    }
    c.beginPath();c.arc(0,0,r*(.48+.16*rush),-t*4-.92,PI*1.23-t*4);
    stroke(c,'#ffcd7a54',r*.008);
    c.restore();
  }
  function gust({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.76,'#43e5cb45');
    const fill=ramp(c.createLinearGradient(0,0,w*.73,0),accent+'0a','#95ffe896','#99e7ff14');
    for(let band=0;band<3;band++){
      const k=band-1;
      const center=y+r*(k*.8+.13*sin(4*t+band));
      for(let j=0;j<5;j++){
        const mid=center+r*(j-2)*.075;
        const end=mid-r*(.71+.18*sin(6*t+j*.4));
        const px=x+r*.35*cos(t*4+band);
        c.beginPath();c.moveTo(-r,mid+r*.24);
        c.bezierCurveTo(px-r*.25,mid-r*1.27,px,mid+r*1.49,w+r,end);
        if(!j){
          c.bezierCurveTo(px,mid+r*1.53,px-r*.25,mid-r*1.03,-r,mid+r*.24);
          c.fillStyle=fill;c.fill();
        }
        stroke(c,j===1?accent+'ab':'#dcfff955',r*(j===1 ? .007 : .003));
      }
    }
    // Curved feather vanes, with a pale central rachis and a split tip.
    for(let i=0;i<22;i++){
      const n=noise(seed,i),d=loop(n+t*.79);
      const px=d*(w+r)-r*.5,py=noise(seed,i+74)*h+r*(.19*sin(d*7+i)-d*.45+.25);
      const s=r*(.025+.114*noise(seed,i+33));
      c.save();c.translate(px,py);c.rotate(.47*sin(d*7+i)-.32);
      c.scale(s,s*(.25+abs(sin(d*8+i))));c.globalAlpha=.72;
      c.beginPath();c.moveTo(-1,.36);c.bezierCurveTo(-.67,-.18,.27,-.63,1,-.28);
      c.quadraticCurveTo(.72,-.04,.33,.03);c.lineTo(.1,-.04);c.lineTo(.2,.07);
      c.quadraticCurveTo(-.34,.09,-1,.36);c.fillStyle=i%3?'#ddfff2':accent;c.fill();
      c.beginPath();c.moveTo(-1.23,.53);c.quadraticCurveTo(-.48,-.12,.81,-.245);
      stroke(c,'#88d8d4',.052);c.restore();
    }
  }
  return {bloom,tide,frost,flame,thunder,gust};
})();

// Time is normalised by the cut-in player. All geometry is local to a 300-unit
// radius, so the same choreography works in a tall or a wide viewport.
const SkillMagic = (() => {
  const {PI, sin, cos, max, min, abs, floor} = Math, tau = 2 * PI;
  const frac = n => n - floor(n);
  const sample = (seed,n) => frac(sin((seed % 65521) * .119 + n * 71.07) * 8751.31);
  const enter = t => 1 - Math.pow(max(0,1 - t * 4),3);
  function stage({ctx:c,x,y,r},rotation=0){
    c.translate(x,y);
    c.scale(r/300,r/300);
    c.rotate(rotation);
    c.lineJoin='round';
    return c;
  }
  function ring(c,r,stroke,width=1,a=0,b=tau){
    c.beginPath(); c.arc(0,0,r,a,b);
    c.strokeStyle=stroke; c.lineWidth=width; c.stroke();
  }
  function halo(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function diamond(c,x,y,r,color){
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(x-r*.85,y); c.lineTo(x-r*.16,y-r*.16);
    c.lineTo(x,y-r*1.4); c.lineTo(x+r*.16,y-r*.16);
    c.lineTo(x+r*.85,y); c.lineTo(x+r*.16,y+r*.16);
    c.lineTo(x,y+r*1.4); c.lineTo(x-r*.16,y+r*.16);
    c.fill();
  }
  function marks(c,count,rad,len,thick,color,offset=0){
    c.save(); c.rotate(offset); c.fillStyle=color;
    for(let i=0;i<count;i++){
      c.fillRect(-thick*.5,-rad,thick,len);
      c.rotate(tau/count);
    }
    c.restore();
  }
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  function time(f){
    const {t,seed}=f, q=enter(t);
    const c=stage(f,-.06-.18*t+.34*(1-q));
    const zoom=.8+.18*q+.03*t;
    c.scale(zoom,zoom);
    halo(c,0,0,405,'#66d7ff46');
    ring(c,353,'#ddab6875',1);
    ring(c,332,'#a7fff45c',1);
    marks(c,96,335,4,2,'#fffac765',-t);
    ring(c,313,'#bb701776',10);
    ring(c,315,'#ffe395c0',2.5);
    ring(c,308,'#ffe39599');
    marks(c,120,304,7,1.6,'#fae6ae85');
    marks(c,12,305,17,3.5,'#fffbd3bc');
    ring(c,244,'#ffda8590',1.4);
    ring(c,236,'#ffe4b66e',3.2);
    ring(c,220,'#ffd57835');
    c.fillStyle='#fff3c5ba'; c.font='28px Georgia,serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.save();
    for(let i=0;i<12;i++){
      c.fillText(roman[i],0,-267);
      diamond(c,0,-238,6,'#fff5b6ce');
      c.rotate(PI/6);
    }
    c.restore();
    for(let i=0;i<3;i++){
      const angle=tau*(i/3)+t*1.7;
      ring(c,332,'#a2faff91',2.5,angle-.85,angle);
      diamond(c,332*cos(angle),332*sin(angle),10,'#c9ffffe8');
    }
    const rotation = .26*(seed%18)-tau*(.39*q+.78*t+.05*sin(t*5));
    for(const [a,len,width,color] of [[rotation/5+1.7,174,7,'#ffdb8ae0'],[rotation,269,4,'#bbffffdc']]){
      c.save(); c.rotate(a);
      c.fillStyle=color;
      c.beginPath(); c.moveTo(0,49); c.lineTo(width,3); c.lineTo(width*.58,-len+29);
      c.lineTo(width*1.7,-len+33); c.lineTo(0,-len);
      c.lineTo(-width*1.7,-len+33); c.lineTo(-width*.58,-len+29); c.lineTo(-width,3);
      c.closePath(); c.fill(); c.restore();
    }
    ring(c,19,'#ffedbaad',4); ring(c,9,'#bdffffdd',8);
  }

  function vision(f){
    const {t,seed,ctx:c,w,h}=f, q=enter(t);
    // Streaks of encoded numbers, drifting at different depths behind the reticle.
    const step=max(23,f.r/10);
    c.fillStyle='#50c6ff27';
    for(let i=0;i<w;i+=step)c.fillRect(i,0,.6,h);
    for(let j=0;j<h;j+=step)c.fillRect(0,j,w,.6);
    c.font='bold '+max(11,step*.4)+'px monospace';
    for(let i=0;i<14;i++){
      const xx=sample(seed,13*i+3)*w;
      const yy=frac(sample(seed,i+4)+t*(.5+.55*sample(seed,i)))*(h+step*4)-step*4;
      c.fillStyle='#54d5ff4a';
      for(let j=0;j<5;j++){
        const code=((i*1453+j*789+floor(6*t)*71+seed)>>>0).toString(2);
        c.fillText(code.slice(-5),xx,yy+j*step*.68);
      }
    }
    stage(f);
    halo(c,0,0,389,'#2783ff59');
    const aperture=245+85*(1-q)-18*t;
    ring(c,aperture,'#77e4ff85',2);
    marks(c,84,aperture+10,6,1.8,'#9cfdff99',t*.8);
    for(let i=0;i<4;i++){
      const a=i*PI/2+.18+.15*sin(t*6), b=i*PI/2-.88*t;
      ring(c,aperture+24,'#53bbff95',8,a,a+.68);
      ring(c,aperture+24,'#f3ffffaf',8,a+.7,a+.78);
      ring(c,aperture-15,'#86faff91',2,b,b+1.2);
      c.save();c.rotate(i*PI/2);
      c.fillStyle='#abffffc2'; c.fillRect(-1,-aperture-41,2,66);
      c.fillStyle='#6fe6ffa8'; c.fillRect(-200,-200,35,4); c.fillRect(-200,-200,4,35);
      c.restore();
    }
    c.save();
    c.rotate(-.29);
    const scan=-370+t*795, band=c.createLinearGradient(0,scan-97,0,scan);
    band.addColorStop(0,'#01dfff00');band.addColorStop(1,'#37edff45');
    c.fillStyle=band; c.fillRect(-720,scan-97,1440,97);
    c.fillStyle='#91f5ffbc'; c.fillRect(-720,scan,1440,1.7);
    c.restore();
  }

  function wheelTile(c,index){
    c.fillStyle='#df941ba8'; c.fillRect(-21,-27,45,60);
    c.fillStyle='#ffedabdd'; c.fillRect(-23,-30,45,60);
    c.fillStyle='#6d2708'; c.fillRect(-19,-26,37,52);
    if(index%3===0){
      c.strokeStyle='#ffe4a6'; c.lineWidth=2.5;
      c.strokeRect(-13,-6,25,14); c.fillStyle='#ffce6b';c.fillRect(-2,-19,3.5,38);
    } else if(index%3===1) {
      ring(c,13,'#ffdb74',2.5); ring(c,9,'#ef9960',2);
      diamond(c,0,0,5,'#fff3a3');
    } else {
      c.fillStyle='#f2cc6d';
      for(const d of [-1,1]){
        c.fillRect(d*9-2,-15,4,31);c.fillRect(d*9-4,-3,8,5);
      }
      c.fillStyle='#ffefc0';c.fillRect(-2,-20,4,40);c.fillRect(-4,-4,8,6);
    }
  }
  function fortune(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f);
    halo(c,0,0,500,'#f997285c');
    c.save();c.rotate(t*.17);
    const rays=c.createRadialGradient(0,0,110,0,0,690);
    rays.addColorStop(0,'#ffdf7a00'); rays.addColorStop(.36,'#ffbf4430'); rays.addColorStop(1,'#fcb94e00');
    c.fillStyle=rays;
    for(let i=0;i<58;i++){
      c.rotate(tau/58);
      const breadth=6+sample(seed,i)*26;
      c.beginPath();c.moveTo(-1,-125); c.lineTo(breadth,-690); c.lineTo(-12,-690); c.fill();
    }
    c.restore();
    const radius=289-(1-q)*104+sin(t*5)*7;
    ring(c,radius,'#efb33952',45);ring(c,radius-33,'#ffd58e9a',1.5);
    ring(c,radius+33,'#ffebafb5',2);ring(c,radius+39,'#ffcb588e');
    c.rotate(-(1-q)*.62+t*.46);
    for(let i=0;i<10;i++){
      c.rotate(tau/10);
      c.save();c.translate(0,-radius);
      c.rotate(.12*sin(i+t*6));
      c.scale(.24+.76*abs(cos(i*.56+t*3)),1);
      wheelTile(c,(seed+i)>>>0);c.restore();
      const angle=.1*PI;
      const xx=sin(angle)*radius, yy=-cos(angle)*radius;
      halo(c,xx,yy,28,'#ffce4fb9');
      diamond(c,xx,yy,7+5*abs(sin(t*8+i)),'#fff8bded');
    }
  }

  function ward(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f,-.48*(1-q)+.13*t);
    const radius=275+(1-q)*115;
    halo(c,0,0,455,'#fb234540');
    ring(c,radius,'#e9223b8a',18);ring(c,radius+10,'#ffd090bc',2);
    ring(c,radius+18,'#ff595a91',2);ring(c,radius-13,'#ffb988cf',2);
    marks(c,84,radius+8,16,3,'#ffb38388',-t*.24);
    c.save();c.rotate(-.32*t);
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(0,-radius);
      for(let i=1;i<=3;i++)c.lineTo(sin(i*tau/3)*radius,-cos(i*tau/3)*radius);
      c.strokeStyle='#f0264485';c.lineWidth=9;c.stroke();
      c.strokeStyle='#ffd1a6ac';c.lineWidth=1.7;c.stroke();
      c.rotate(PI/3);
    }
    c.restore();
    ring(c,radius*.48,'#ff613478',4);ring(c,radius*.45,'#ffbd9d85',1.5);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.save();c.translate(0,-radius-13*sin(t*6+i));
      c.rotate(sin(i*2+t*5)*.13);
      c.fillStyle='#ffe9bde3';c.fillRect(-18,-51,36,106);
      c.strokeStyle='#ad142b';c.lineWidth=1.4;c.strokeRect(-14,-47,28,98);
      c.fillStyle='#b52a2a';
      c.fillRect(-8,-38,16,3);c.fillRect(-6,-32,12,2);
      c.beginPath();c.moveTo(0,-28);c.lineTo(-10,-17);c.lineTo(8,-12);c.lineTo(-8,6);
      c.lineTo(9,1);c.lineTo(-8,25);c.lineTo(8,20);c.stroke();
      c.fillRect(-1,-40,2,67);c.strokeRect(-7,30,14,14);
      c.fillRect((seed+i)%2?-5:2,32,3,10); c.restore();
    }
    for(let i=0;i<24;i++){
      const u=frac(sample(seed,i)+t*.35);
      c.fillStyle='#ff7858a1';
      c.fillRect(-430+sample(seed,i+22)*935,490-u*1040,2,7+22*sample(seed,i+59));
    }
  }

  function orbit(f){
    const {ctx:c,t,w,h,seed,accent}=f;
    for(let i=0;i<116;i++){
      const sx=sample(seed,2*i)*w, sy=sample(seed,2*i+1)*h;
      const pulse=.72+.28*sin(t*8+i);
      if(i%8===0)diamond(c,sx,sy,(3+sample(seed,i)*6)*pulse,'#fff5f0c0');
      else{c.fillStyle=i%3?'#ccedffbe':'#ffd5ddbc';c.fillRect(sx,sy,2*pulse,2*pulse);}
    }
    stage(f,-.42);
    halo(c,-90,50,490,'#7f4af65c');halo(c,62,106,330,'#1769ff70');
    for(let i=0;i<5;i++){
      const radius=230+i*71, yRatio=.42+i*.055;
      const a=(i*2.38+t*2.86+.56*enter(t)+sample(seed,i)*.69);
      c.rotate(.13);
      c.save();c.scale(1,yRatio);
      ring(c,radius,'#aba0ff60',2);
      ring(c,radius,'#bcceff99',4,a-1.03,a);
      ring(c,radius,'#ffead777',9,a-.26,a);
      c.restore();
      const xx=radius*cos(a),yy=yRatio*radius*sin(a);
      halo(c,xx,yy,69,i%2?accent+'c0':'#71c2fff1');
      diamond(c,xx,yy,16-i,'#fff8dc');
    }
    for(let i=0;i<7;i++){
      const xx=-860+1750*frac(sample(seed,i+26)+t*.82),yy=-540+sample(seed,i+83)*1050;
      const g=c.createLinearGradient(xx-188,yy,xx,yy);
      g.addColorStop(0,'#a586ff00');g.addColorStop(1,'#fffbdabe');
      c.fillStyle=g;c.fillRect(xx-188,yy,188,2);
      diamond(c,xx,yy,6,'#f4ffff');
    }
  }

  function ink(f){
    const {t,seed,accent}=f;
    const c=stage(f,-.23+t*.09);
    const sweep=1-Math.pow(1-min(1,t*1.75),3);
    halo(c,-16,0,460,'#a2d9ea45');
    // Vary the thickness and radius along an open brush stroke. Dry bristles
    // at the outside of the spiral leave irregular unpainted strips.
    const start=-PI*.77;
    c.fillStyle='#0b101edf';
    c.beginPath();
    for(let i=0;i<=120;i++){
      const p=i<60?1:-1, u=i<60?i/60:(120-i)/60;
      const a=start+tau*u*sweep*.96;
      const taper=Math.pow(1-u,.55)*min(1,u*14);
      const radius=282-58*u+8*sin(3*a)+p*taper*(62+9*sin(5*a)+4*sin(15*a));
      c.lineTo(radius*cos(a),radius*sin(a));
    }
    c.fill();
    c.lineCap='round';
    for(let i=1;i<17;i++){
      const depth=i%2?1:-1;
      const offset=depth*(22+sample(seed,i)*32);
      const length=(.76+sample(seed,i+40)*.21)*sweep*tau;
      c.beginPath();
      for(let j=0;j<=45;j++){
        const u=j/45, a=start+length*u;
        const radius=282-58*u+offset*(1.1-u*.59)+9*sin(3*a+i*.28);
        c.lineTo(radius*cos(a),radius*sin(a));
      }
      c.strokeStyle=i%4===1?'#dfffff8a':i%4===3?accent+'8a':'#151627be';
      c.lineWidth=1.1+sample(seed,i+80)*5;c.stroke();
    }
    for(let i=0;i<85;i++){
      const u=sample(seed,2*i),a=start+tau*u;
      if(u>sweep)continue;
      const v=t-u*.25, radius=253+sample(seed,i+47)*(90+224*v);
      const xx=cos(a)*radius,yy=sin(a)*radius;
      const size=1+Math.pow(sample(seed,i+75),5)*16;
      c.fillStyle=i%7===0?'#ff6b5aae':i%4===0?'#d3fffba1':'#080c1dd9';
      c.beginPath();c.ellipse(xx,yy,size*(1.9-v*.56),size*.81,a,0,tau);c.fill();
    }
    c.rotate(-.27);
    c.fillStyle='#fe6151b0';
    c.beginPath();c.moveTo(-585,167);
    c.quadraticCurveTo(-274,179,195,105);c.quadraticCurveTo(-155,191,-585,167);c.fill();
  }

  return {time,vision,fortune,ward,orbit,ink};
})();

// Score each character separately. The instrument sets the attack, decay and
// overtone, the rhythm gives note onsets, and each number is a MIDI pitch.
const SkillSound=(()=>{
  const instruments={
    harp:   ['sine',.008,.53,2.01,.15],
    reed:   ['triangle',.066,.55,2.00,.055],
    glass:  ['sine',.014,.66,2.71,.10],
    mallet: ['sine',.005,.32,3.03,.115],
    strings:['triangle',.025,.42,1.01,.23],
    chime:  ['sine',.023,.63,1.502,.21],
    bell:   ['sine',.006,.57,2.43,.17],
    synth:  ['triangle',.009,.37,2.00,.10]
  };
  const rhythm={
    lift:[.05,.21,.35,.62], skip:[.06,.145,.44,.535],
    drift:[.09,.38,.68],   race:[.04,.13,.22,.32,.56],
    pulse:[.04,.25,.46,.67],cascade:[.025,.135,.28,.47,.72],
    arc:[.07,.18,.39,.49,.74], pause:[.065,.18,.65]
  };
  const scores={
    saki:   ['harp','cascade',62,69,74,78,81],
    nodoka: ['synth','pulse',76,72,79,84],
    yuuki:  ['strings','race',62,69,71,74,81],
    koromo: ['chime','drift',74,69,62],
    hisa:   ['mallet','pause',69,70,76],
    mako:   ['reed','pulse',67,62,65,60],
    mihoko: ['glass','lift',65,72,77,81],
    kana:   ['strings','arc',62,57,69,74,76],
    shizuno:['bell','drift',55,62,67],
    ako:    ['mallet','race',74,79,74,83,86],
    kuro:   ['bell','cascade',60,67,72,76,84],
    yuu:    ['reed','drift',64,67,72],
    teru:   ['glass','arc',76,71,65,71,76],
    sumire: ['mallet','pause',76,76,64],
    toki:   ['bell','pulse',81,76,72,69],
    ryuuka: ['harp','skip',67,74,69,76],
    touka:  ['strings','lift',60,64,67,79],
    momoko: ['glass','pause',74,73,66],
    yumi:   ['strings','pulse',71,67,64,76],
    jun:    ['reed','arc',69,65,60,65,72],
    komaki: ['chime','cascade',62,67,69,74,72],
    tomoe:  ['harp','drift',69,76,74],
    haru:   ['mallet','skip',72,72,79,79],
    hatsumi:['reed','lift',67,69,74,72],
    kasumi: ['chime','drift',60,67,72],
    arata:  ['mallet','cascade',72,69,67,64,52],
    sera:   ['strings','lift',55,62,67,74],
    awai:   ['glass','arc',76,83,78,71,88],
    suzu:   ['synth','race',55,60,62,65,72],
    yuuko:  ['harp','skip',65,69,72,69],
    hiroe:  ['synth','skip',67,72,76,84],
    kinue:  ['harp','pause',69,76,72],
    kyouko: ['mallet','arc',71,67,69,65,62],
    shiromi:['chime','pause',67,65,69],
    aislinn:['harp','lift',72,79,76,84],
    kurumi: ['mallet','pause',74,67,55],
    sae:    ['bell','pulse',66,60,59,54],
    toyone: ['strings','cascade',57,64,69,72,76],
    hajime: ['bell','skip',67,79,79,67],
    tomoki: ['synth','race',72,76,79,83,86],
    takami: ['reed','lift',60,65,69,72],
    seiko:  ['mallet','arc',72,69,62,69,81],
    izumi:  ['synth','race',64,71,76,78,83],
    hiroko: ['mallet','pulse',67,71,74,71],
    miharu: ['harp','pulse',76,72,69,67],
    sumiyo: ['chime','pause',57,64,69],
    seika:  ['harp','cascade',64,66,68,71,76],
    satomi: ['mallet','lift',72,67,64,79],
    kaori:  ['glass','race',72,81,79,76,84],
    mutsuki:['reed','skip',60,67,72,67]
  };

  // Short filtered bursts share one repeatable noise sample per context.
  // Generating audio never consumes the match's random-number stream.
  const buffers=new WeakMap();
  function noise(ctx){
    if(buffers.has(ctx))return buffers.get(ctx);
    const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    let seed=1031;
    for(let i=0;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      samples[i]=seed/2147483648-1;
    }
    buffers.set(ctx,buffer);
    return buffer;
  }
  const hz=note=>440*Math.pow(2,(note-69)/12);
  let active;
  function stop(){
    if(!active)return;
    const {ctx,out,sources}=active;
    active=null;
    if(ctx.state==='closed')return;
    const t=ctx.currentTime;
    // Fade this cue only. Speech, discard and settlement audio use other buses.
    const level=out.gain.value;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(level,t);
    out.gain.linearRampToValueAtTime(0,t+.024);
    for(const src of sources){
      try{src.stop(t+.03)}catch{/* Already ended on older WebKit. */}
    }
  }
  function play(ctx,character,{blocked=false,speed=1,voiced=false}={}){
    stop();
    const id=character?.id,score=scores[id];
    if(!ctx?.createGain||ctx.state==='closed'||!Array.isArray(score))return;
    const theme=SKILL_LINES[id].theme;
    const [instrument,pattern,...notes]=score;
    const [wave,attack,tail,ratio,harmonic]=instruments[instrument];
    const scale=speed>=2 ? .67 : 1;
    const start=ctx.currentTime+.014;
    const out=ctx.createGain(),scene=ctx.createGain();
    const cue=active={ctx,out,sources:[]};
    try{
      out.gain.value=voiced ? .44 : .81;
      // Keep the cue's attack, then make space for quieter syllables.
      if(voiced){
        out.gain.setValueAtTime(.44,start);
        out.gain.linearRampToValueAtTime(.34,start+.09*scale);
      }
      out.connect(ctx.destination);
      scene.connect(out);
      // A single, subdued early reflection. No feedback or long reverb tails.
      const echo=ctx.createDelay(),wet=ctx.createGain();
      echo.delayTime.value=.102*scale;
      wet.gain.value=.16;
      scene.connect(echo).connect(wet).connect(out);
      let last,latest=0;
      function shape(source,signal,at,len,level,rise,pan,channel){
        const t=start+at*scale,d=len*scale,end=t+d;
        const env=ctx.createGain();
        env.gain.setValueAtTime(0,t);
        env.gain.linearRampToValueAtTime(level,t+Math.min(rise*scale,d*.3));
        env.gain.exponentialRampToValueAtTime(level*.36,t+d*.47);
        env.gain.exponentialRampToValueAtTime(.00001,end);
        signal.connect(env);
        if(ctx.createStereoPanner&&pan){
          const stereo=ctx.createStereoPanner();
          stereo.pan.value=pan;
          env.connect(stereo).connect(channel);
        }else env.connect(channel);
        source.start(t);
        // Keep the destination connected for the final reflection.
        source.stop(end+.12*scale);
        cue.sources.push(source);
        if(end>latest){last=source;latest=end}
      }
      function tone(at,len,from,to,level,pan=0,type='sine',rise=.008,channel=scene){
        const source=ctx.createOscillator();
        source.type=type;
        source.frequency.setValueAtTime(from,start+at*scale);
        if(from!==to)source.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        shape(source,source,at,len,level,rise,pan,channel);
      }
      function sweep(at,len,from,to,gain,rise,pan=0,channel=scene){
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
        source.buffer=noise(ctx);
        filter.type='bandpass';filter.Q.value=1.2;
        filter.frequency.setValueAtTime(from,start+at*scale);
        filter.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        source.connect(filter);
        shape(source,filter,at,len,gain,rise,pan,channel);
      }
      const base=hz(notes[0]);
      switch(theme){
        case 'bloom':
          sweep(0,.77,630,3600,.071,.20,-.24);
          tone(.42,.65,base*2,base*2.02,.017,.36,'sine',.15);
          break;
        case 'tide':
          sweep(0,.92,340,1260,.099,.26,-.37);
          sweep(.38,.79,1070,320,.076,.19,.38);
          tone(.055,.18,base*.57,base*1.33,.04);
          break;
        case 'frost':
          for(const [i,f] of [1.5,2.25,3].entries())
            tone(.115*i,.24,base*f,base*f*.98,.021-i*.004,i%2 ? .5 : -.44);
          sweep(.1,.46,3000,1050,.049,.013);
          break;
        case 'flame':
          sweep(0,.54,195,1550,.16,.08);
          sweep(.26,.64,830,220,.126,.13);
          tone(.135,.34,base,base*.36,.046,0,'triangle');
          break;
        case 'thunder':
          sweep(.015,.29,2250,240,.152,.005);
          tone(.08,.34,202,81,.051,0,'triangle');
          sweep(.133,.51,387,154,.144,.04,.3);
          break;
        case 'orbit':
          tone(.035,.96,base*.5,base*.503,.039,-.38,'sine',.18);
          tone(.17,.93,base*.75,base*.754,.032,.38,'sine',.21);
          break;
        case 'vision':
          tone(0,.23,base*.5,base*2,.023,-.42,'sine',.024);
          for(const t of [.22,.302])tone(t,.09,base*1.5,base*1.5,.026,.4);
          break;
        case 'time':
          for(const i of [0,1,2,3]){
            const at=.04+i*.21,pan=i%2 ? .39 : -.39;
            sweep(at,.07,2500,900,.084,.003,pan);
            tone(at,.08,i%2?1210:980,460,.025,pan);
          }
          break;
        case 'ward':
          tone(0,.73,base*.75,base*.736,.053,0,'triangle',.012);
          tone(.05,.79,base*1.514,base*1.5,.023,.44,'sine',.06);
          sweep(.38,.30,460,1940,.082,.075);
          break;
        case 'gust':
          sweep(0,.65,450,2100,.096,.15,-.56);
          sweep(.29,.69,1750,380,.082,.16,.56);
          tone(.22,.52,base,base*1.5,.019,.33,'sine',.14);
          break;
        case 'fortune':
          for(const [i,at] of [.03,.26,.42,.51].entries()){
            tone(at,.19,base*2.01,base*2,.023-i*.004,i%2 ? .36 : -.32);
            sweep(at,.065,1710,800,.062,.003);
          }
          break;
        case 'ink':
          sweep(.035,.31,2350,710,.082,.053,-.28);
          sweep(.24,.44,600,2460,.065,.078,.32);
          tone(.41,.22,base*.8,base*.33,.036);
          break;
      }
      notes.forEach((note,i)=>{
        const at=rhythm[pattern][i];
        if(blocked&&at>.40)return;
        const f=hz(note),pan=(i/(notes.length-1)-.5)*.74;
        const final=i===notes.length-1;
        const level=i===0 ? .068 : final ? .062 : .049;
        tone(at,final?tail+.14:tail,f,f,level,pan,wave,attack);
        tone(at,tail*.72,f*ratio,f*ratio,level*harmonic,-pan,'sine',attack*.8);
      });
      if(blocked){
        scene.gain.setValueAtTime(1,start+.39*scale);
        scene.gain.linearRampToValueAtTime(0,start+.46*scale);
        sweep(.394,.23,2240,320,.15,.004,0,out);
        tone(.405,.36,332,118,.067,0,'triangle',.004,out);
        tone(.50,.44,216,155,.044,0,'sine',.016,out);
      }
      last.onended=()=>{
        if(active===cue)active=null;
        out.disconnect();
      };
    }catch{
      // Unsupported audio nodes must never interrupt play.
      out.disconnect();
      active=null;
    }
  }
  return {play,stop};
})();

// A single stage is shared by live play and the gallery. It never mutates the hand.
const SkillScene=(()=>{
  const themes={...SkillMagic,...SkillNature};
  const colors={
    bloom:['#4a132c','#ff7d9a'],tide:['#102856','#6cdfff'],frost:['#24426d','#9ee9ff'],
    flame:['#5f171b','#ff9857'],thunder:['#502248','#ffcf60'],gust:['#0d4246','#87f5d0'],
    time:['#35205c','#d0a3ff'],vision:['#082d51','#5cfaff'],fortune:['#542f0a','#ffd05d'],
    ward:['#551321','#ff6966'],orbit:['#221545','#aa9aff'],ink:['#172730','#a2e2ed']
  };
  let current=null;
  function compose(c,blocked,duration,preview){
    const {theme,line,ja}=SKILL_LINES[c.id];
    const reading=preview&&app.preferences.voiceLanguage==='ja'?'<span class="sc-reading" lang="ja">'+ja+'</span>':'';
    const [base,glow]=colors[theme], el=document.createElement('dialog');
    el.id='skillScene';
    el.setAttribute('aria-labelledby','skillHeadline');
    el.setAttribute('aria-describedby','skillDialogue');
    el.dataset.theme=theme;
    el.dataset.duration=duration;
    el.dataset.motion=app.motionEnabled?'full':'still';
    const values={base,glow,accent:c.color,length:duration+'ms'};
    for(const [k,v] of Object.entries(values))el.style.setProperty('--sc-'+k,v);
    el.innerHTML='<div class="sc-stage">'+
      '<canvas class="sc-horizon" aria-hidden="true"></canvas>'+
      '<div class="sc-focus"><div class="skill-actor">'+characterPortrait(c)+'</div></div>'+
      '<div class="sc-glass"></div><div class="sc-ray"></div><div class="sc-flare"></div>'+
      '<div class="sc-dust" aria-hidden="true"></div>'+
      '<div class="sc-bounds" aria-hidden="true"></div>'+
      '<div class="sc-wordmark">'+
        '<div class="sc-cast"><span>'+c.school+'</span><b>'+c.name+'</b></div>'+
        '<h2 id="skillHeadline" aria-label="'+c.skill+'">'+Array.from(c.skill,(letter,i)=>
          '<span aria-hidden="true" style="--i:'+i+'">'+letter+'</span>').join('')+'</h2>'+
        '<div class="sc-rule" aria-hidden="true"><i></i><i></i><i></i></div>'+
        '<p id="skillDialogue">「'+line+'」'+reading+'</p>'+
        (blocked?'<p class="sc-blocked">被「'+blocked+'」抵消</p>':'')+
      '</div>'+
      '<div class="sc-tag">'+(preview?'技能预览':'技能发动')+'</div>'+
      '<button type="button" class="sc-skip" autofocus>跳过 <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M2 2L9 8 2 14M11 2L18 8 11 14" stroke="currentColor" stroke-width="2.5" fill="none"/></svg></button>'+
      '<div class="sc-time"></div></div>';
    const dust=el.querySelector('.sc-dust');
    for(let i=0;i<21;i++){
      const part=document.createElement('i');
      part.style.cssText='--x:'+((i*47+12)%101)+'%;--y:'+((i*31+21)%102)+'%;--sz:'+(i%4+1)+'px;--delay:'+(-i*.053*duration)+'ms';
      dust.append(part);
    }
    const img=el.querySelector('img');
    img.addEventListener('error',()=>{
      const avif=el.querySelector('source');
      if(avif)avif.remove();
      else img.hidden=true;
    });
    return el;
  }
  function paint(scene,c){
    const {el}=scene;
    const canvas=el.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const theme=SKILL_LINES[c.id].theme;
    const f={ctx,accent:c.color,seed:ROSTER.findIndex(p=>p.id===c.id)+1};
    function fit(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1280000/Math.max(1,w*h)));
      canvas.width=Math.max(1,Math.ceil(w*scale));
      canvas.height=Math.max(1,Math.ceil(h*scale));
      ctx.setTransform(scale,0,0,scale,0,0);
      const tall=h>w*1.12;
      Object.assign(f,{w,h,tall,r:Math.min(w,h)*.42,x:w*(tall ? .44 : .32),y:h*(tall ? .67 : .41)});
    }
    function draw(t){
      f.t=t;
      ctx.clearRect(0,0,f.w,f.h);
      ctx.save();
      try{themes[theme](f);}finally{ctx.restore();}
    }
    fit();
    const start=performance.now();
    let last=-Infinity;
    function animate(now){
      if(scene!==current)return;
      if(now-last>=31){
        last=now;
        draw(Math.max(0,Math.min(1,(now-start)/scene.duration)));
      }
      scene.raf=requestAnimationFrame(animate);
    }
    scene.resize=()=>{fit();if(el.dataset.motion==='still')draw(.48);};
    window.addEventListener('resize',scene.resize);
    if(el.dataset.motion==='still')draw(.48);
    else animate(start);
  }
  function finish(scene,advance){
    if(!scene || current!==scene)return;
    current=null;
    clearTimeout(scene.timeout);
    cancelAnimationFrame(scene.raf);
    if(scene.resize)window.removeEventListener('resize',scene.resize);
    if(scene.el?.open)scene.el.close();
    scene.el?.remove();
    SkillAudio.stop();
    if(advance)scene.onEnd?.();
  }
  function cancel(){finish(current,false)}
  function play(c,{speed=1,blocked='',preview=false,onEnd}={}){
    if(current)return;
    const duration=preview?2680:speed===2?1700:2240;
    const scene=current={onEnd,duration};
    const start=performance.now();
    const skip=()=>finish(scene,true);
    // Even if effects are unavailable, the next action must always run once.
    scene.timeout=setTimeout(skip,duration);
    try{
      const el=scene.el=compose(c,blocked,duration,preview);
      el.addEventListener('click',e=>{e.stopPropagation();skip();});
      el.addEventListener('cancel',e=>{e.preventDefault();skip();});
      el.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(['Escape',' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)skip();}
      });
      document.body.appendChild(el);
      el.showModal();
      // Let a long line finish at its own pace. A missing or cancelled clip
      // never holds the table, and a manual skip always releases it at once.
      function hold(remaining){
        const total=Math.ceil(performance.now()-start+remaining);
        if(current!==scene||total<=scene.duration)return;
        scene.duration=total;
        el.dataset.duration=total;
        el.style.setProperty('--sc-length',total+'ms');
        clearTimeout(scene.timeout);
        scene.timeout=setTimeout(skip,remaining);
      }
      SkillAudio.play(c,{speed,blocked,duration,hold});
      paint(scene,c);
    }catch{
      if(!scene.el?.open)skip();
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  window.addEventListener('pagehide',cancel);
  new MutationObserver(()=>{
    if(current&&!app.motionEnabled&&current.el?.dataset.motion==='full')finish(current,true);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {play,cancel,get active(){return !!current;}};
})();

// A presentation of an already settled hand. Closing it never steps the engine.
const WinShow=(()=>{
  let current=null;
  const titles={ron:'荣和',tsumo:'自摸',nagashi:'流局满贯'};
  const esc=v=>String(v).replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
  const points=n=>(n>0?'+':'')+n.toLocaleString('en-US');
  const seat=(s,i)=>'东南西北'[Game.seatWind(s,i)]+'家';
  const character=(s,i)=>CHARS.find(c=>c.id===s.players[i].character)||CHARS[0];

  // Five notched petals. Reuse the same crest in the round mark and the rotating dial.
  function ornaments(tier){
    const petals=Array.from({length:5},(_,i)=>'<path transform="rotate('+i*72+')" d="M0 -8 C-8 -12 -22 -27 -6 -45 L0 -39 L6 -45 Q23 -26 0 -8Z M0 -16 L-1 -30 L1 -30Z"/>').join('');
    const stars=Array.from({length:10+tier*3},(_,i)=>'<i style="--x:'+((i*47+4)%97)+'%;--y:'+((i*29+17)%91+4)+'%;--s:'+(i%5+1)+';--d:'+((i*13)%51)+'"></i>').join('');
    return '<svg aria-hidden="true" class="ws-sea" width="100%" height="100%">'+
      '<defs><g id="ws-blossom" fill="currentColor" fill-rule="evenodd">'+petals+'<circle r="4"/></g>'+
      '<path id="ws-wave" d="M0 16a16 16 0 0 1 32 0m-4 0a12 12 0 0 0-24 0m4 0a8 8 0 0 1 16 0m-4 0a4 4 0 0 0-8 0"/>'+
      '<pattern id="ws-waves" patternUnits="userSpaceOnUse" width="32" height="16" fill="none" stroke="currentColor" stroke-width=".7">'+
      '<use href="#ws-wave" y="8"/><use href="#ws-wave" x="-16"/><use href="#ws-wave" x="16"/><use href="#ws-wave" y="-8"/></pattern></defs>'+
      '<rect width="100%" height="100%" fill="url(#ws-waves)"/></svg>'+
      '<svg class="ws-dial" aria-hidden="true" viewBox="-60 -60 120 120" fill="none" stroke="currentColor" stroke-width=".25">'+
      '<circle r="57"/><circle r="54" stroke-dasharray=".2 1.49646" stroke-width="2.4"/><circle r="51"/><use href="#ws-blossom"/></svg>'+
      '<div aria-hidden="true" class="ws-stars">'+stars+'</div>';
  }
  function paint(s,dialog,tier,duration){
    const r=s.result,d=r.scoring, winners=r.winners||[r.winner], multi=winners.length>1;
    const actors=winners.map(i=>character(s,i)), c=actors[0];
    const nagashi=r.type==='nagashi', yakuman=/^(?:\d+倍)?役满$/.test(d.limit);
    // The saved yaku values include the actual multiplier, also for older single-yakuman rules.
    const details=yakuman?d.yaku.map(([name,han])=>'<span>'+esc(name)+(han>13?'<sup>×'+han/13+'</sup>':'')+'</span>').join(''):
      '<span>'+d.han+' 番'+(d.fu?'　'+d.fu+' 符':'')+'</span>';
    const source=r.type==='ron'?'<span>'+esc(character(s,r.from).name)+'放铳</span>':'';
    const heading=multi?'': '<div class="ws-player"><span>'+seat(s,r.winner)+'</span><b>'+esc(c.name)+'</b>'+esc(c.school)+'</div>';
    const tally=multi?'<div class="ws-list">'+winners.map((i,j)=>'<div><span>'+seat(s,i)+'</span>'+esc(actors[j].name)+'<strong>'+points(r.delta[i])+'</strong></div>').join('')+'</div>':
      '<div class="ws-tally">'+(!nagashi&&d.limit?'<b>'+esc(d.limit)+'</b>':'')+'<strong>'+points(r.delta[r.winner])+'</strong> 点</div>'+
      '<div class="ws-details">'+(nagashi?'<span>幺九牌均未被鸣走</span>':details+source)+'</div>';
    const title=Array.from(titles[r.type],(letter,i)=>'<span style="--i:'+i+'">'+letter+'</span>').join('');
    const tile=nagashi?'':'<span class="ws-tile" aria-hidden="true">'+tileSVG(r.tile)+'</span>';
    dialog.id='winShow';
    dialog.setAttribute('aria-labelledby','ws-title');
    Object.assign(dialog.dataset,{kind:r.type,tier,players:winners.length,duration});
    dialog.style.setProperty('--ws-length',duration+'ms');
    dialog.style.setProperty('--ws-color',c.color);
    dialog.innerHTML='<div class="ws-stage">'+
      '<div class="ws-art" aria-hidden="true">'+actors.map(a=>'<div class="ws-actor" data-reaction="win">'+characterPortrait(a)+'</div>').join('')+'</div>'+
      '<div class="ws-ink"></div>'+ornaments(tier)+
      '<div class="ws-round"><svg aria-hidden="true" viewBox="-50 -50 100 100"><use href="#ws-blossom"/></svg>'+esc(Game.stageName(s))+'<i></i>'+s.honba+' 本场</div>'+
      '<div class="ws-text">'+heading+'<h2 id="ws-title" aria-label="'+esc(r.title)+'">'+title+tile+'</h2>'+
      '<svg class="ws-stroke" viewBox="0 0 550 28" preserveAspectRatio="none" aria-hidden="true" fill="currentColor">'+
      '<path d="M3 21 Q142 -1 485 3 L421 6 L524 6 L492 10 L548 11 Q272 10 83 26 L112 21 L22 27 L41 22 Z M7 16 L172 2 L70 13 Z M196 23 L366 14 L299 21 Z"/></svg>'+
      tally+'</div>'+
      '<button type="button" class="ws-skip" autofocus>跳过 <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M2 2L9 8 2 14M11 2L18 8 11 14" stroke="currentColor" stroke-width="2.5" fill="none"/></svg></button>'+
      '<div class="ws-time"></div></div>';
  }

  function close(scene){
    if(current!==scene||!scene)return;
    current=null;
    clearTimeout(scene.timer);
    if(scene.el.open)scene.el.close();
    scene.el.remove();
  }
  function cancel(){close(current)}
  function play(s,speed=1){
    if(current||document.hidden||!app.motionEnabled||app.preferences.winShow===false||
      !s.result?.scoring||!Object.hasOwn(titles,s.result.type))return;
    const tier=TableFX.winTier(s.result);
    const duration=Math.round((tier===5?3060:1750+tier*165)*(speed===2 ? .62 : 1));
    const el=document.createElement('dialog');
    const scene=current={el};
    const finish=()=>close(scene);
    try{
      // If the large portrait failed to arrive, let <picture> use its WebP.
      el.addEventListener('error',e=>{
        if(!e.target.matches('img[data-portrait]'))return;
        const source=e.target.parentElement.querySelector('source');
        if(source)source.remove();
        else e.target.hidden=true;
      },true);
      paint(s,el,tier,duration);
      el.addEventListener('click',e=>{e.stopPropagation();finish()});
      el.addEventListener('cancel',e=>{e.preventDefault();finish()});
      el.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(['Escape',' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)finish()}
      });
      document.body.appendChild(el);
      el.showModal();
      scene.timer=setTimeout(finish,duration);
      if(app.preferences.sfx && (s.result.winners||[s.result.winner]).includes(0) && typeof RoomMusic!=='undefined'){
        RoomMusic.duck(tier===5?1.15:.72);
      }
    }catch{finish()}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
  window.addEventListener('pagehide',cancel);
  new MutationObserver(()=>{if(current&&!app.motionEnabled)cancel()})
    .observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {play,cancel,get active(){return !!current}};
})();

// Each entry contains a first greeting, a familiar greeting, two scenes and a keepsake title.
const Letters = (() => {
  const pages = new Map();
  function write(id, greet, close, chapter1, chapter2, keepsake) {
    pages.set(id, Object.freeze({greet, close, chapter1, chapter2, keepsake}));
  }

  // 清澄高校
  write('saki', '这里能看见山，要坐窗边吗？', '你来啦。那本书，我读到你夹花的那页了。',
    '咲还书时，书页间掉出一朵干花。她蹲在地上辨认了好一会儿，请你陪她去趟图书馆。借书卡上，上一位读者的名字已经褪色了。',
    '图书老师认出了花，说是以前山坡上常开的那种。春游回来，你和咲把新采的花压进书签。她在背面写道「送给下一位读到这里的人」。',
    '山花书签');
  write('nodoka', '带了牌谱吗？我想听听你的算法。', '今天听你的。我先把屏幕扣上。',
    '原村和把同一手牌摆了两遍，你两次打出的牌却不一样。她仔细核对了十四张牌的位置，连宝牌指示都没放过。你提醒她看看窗外。',
    '第一遍，校车还没来。第二遍，车已进站，你只想赶快和牌。和在表格最右边添了一栏「离发车还有几分钟」，合上电脑，拉着你跑向车站。',
    '末班车演算');
  write('yuuki', '快快快，东一局还热乎着呢！', '卷饼分你一半！大的那半，够意思吧？',
    '优希向你下了挑战书，赌一份玉米卷，看谁能在东场先和牌。她抢先和了牌，你认输去窗口买单，才发现她一直盯着墙上的钟。',
    '最后一份卷饼刚好出炉，厨师隔着窗口喊她的名字。优希把卷饼掰开，往你手里一塞。「说好赌一份，没说不许分你呀！」',
    '东场加餐');
  write('hisa', '好巧呀，正缺一位敢冒险的。', '老规矩，你挑座位，我来猜你的听口。',
    '社团招新，最偏的拐角只剩一张空桌。你担心没人经过，久却把海报裁成一手听牌，偏偏空出唯一能和的那张牌，让你把它贴在楼梯口。',
    '第一个捏着纸牌找来的人问「只能等这一张吗？」久让出椅子请她试试。等你回来，桌边已经围了三层人，争得最响的正是那位新生。',
    '拐角的单骑');
  write('mako', '老地方，眼镜也擦亮了。来吧！', '你这坐姿我记得，上次是要做大牌吧？',
    '停电那晚，真子借着应急灯给你讲一桌老牌局。谁先打了南，谁碰完白又打了什么，她倒背如流。只有最后一张牌，怎么都想不起来。',
    '你翻出旧账本，末页夹着一张照片。四人全挤到窗前看烟花，桌上还剩半座牌山。真子一拍额头笑了，那一局压根儿就没打完。',
    '灯下旧牌谱');

  // 龙门渕高校
  write('touka', '观众就位了吗？好戏要开场了！', '前排给你留好了，谢幕时可要一起上来哦。',
    '透华借来一盏追光灯，要你帮忙彩排翻里宝牌的瞬间。你试了五遍，每回灯一亮，她倒是光彩夺目，桌上的牌却白得什么也看不清。',
    '正式表演时，你悄悄把光投向背后的白墙。巨大的手影缓缓翻开一枚纸牌。掌声响起来，透华忽然回头，把躲在幕后的你也请上了台。',
    '双人谢幕');
  write('jun', '走哪边？偶尔绕远点也挺好。', '嘿，猜到你会来，给车胎打好气了。',
    '骑到河堤，纯伸手接住一片打着旋的叶子，让你选顺风还是逆风。你挑了顺风，轻轻松松到了桥头。她却停了车，指着桥下让你看。',
    '回程遇上顶风，你记起叶子打旋的方向，拐下堤岸。桥洞里凉风反倒推着车往前跑。纯跟你并排冲出阴影，笑着问那片叶子这会儿该往哪儿飘。',
    '桥下回旋风');
  write('hajime', '盯紧我的手哦，眨眼就错过啦。', '今天你当魔术师。我保证不拆穿！',
    '国广一把两张车票叠在掌心，请你记住最上面那张的号码。等她摊开手，上下两张果然换了位置。唯一的麻烦是，检票员也看到了。',
    '检票员想学这招逗孙女，你们索性在站台开起小课堂。车开时，他在窗外一翻掌，变出了两颗糖。国广一趴在窗边，第一个鼓掌。',
    '掌心双程票');
  write('tomoki', '检索完成。你要的那一局，找到了。', '新建了一个文件夹。名字你来取。',
    '智纪问你要找哪局牌。你只记得那天雨很大，窗台上窝着一只橘猫。键盘声停了片刻，她调出当月的天气记录，逐日对照比赛录像。',
    '耳机里传来一声猫叫，你们同时按下暂停。画面里你第一次算对了所有进张，正转头找人击掌。智纪摘下耳机，补上了那一掌。',
    '雨声索引');
  write('koromo', '来得正好，衣要请你看两个月亮。', '末尾那一口留给你。衣说话算话！',
    '衣端着两只空碗在院子里跑，嘱咐你守住井边。你提上来一桶水，她小心地舀了两碗，左看右看，怎么也不肯让你端走。',
    '云缝一开，两只碗里各浮起一轮月亮。你俩蹲着看了许久，衣忽然把两碗水都倒进花盆。她说花也等到这么晚，理应分它一轮。',
    '一碗月光');

  // 风越女子高校
  write('mihoko', '这边光线柔和些，牌看得清吗？', '今天也请帮我看看，我有没有漏掉什么。',
    '美穗子请你看一场练习赛，猜猜谁最紧张。你盯了半天牌河，选了反复拆搭子的那位。她摇摇头，让你听一听桌子底下的声音。',
    '有人正用鞋尖一下一下地敲着椅脚。休息时，你把备用脚凳推给那位新生。下半场敲击声停了。散场后，美穗子拜托你和她一起带下一批新人。',
    '桌下的节拍');
  write('kana', '让华菜先坐末位？你可真敢呀喵！', '你替我看好分数，华菜要追回来啦！',
    '活动室的挂历背面，华菜画了只掉进深井的猫。每追回一千点，她就让你给猫添一级梯子。第一天收工，猫还差半截尾巴才够得着井沿。',
    '隔天她赶在末局翻到首位，抢过笔给猫添了一对翅膀。你问辛苦画的梯子怎么办。华菜把笔塞回你手里，「留着呀，下一只猫还要爬呢！」',
    '逆风猫梯');
  write('miharu', '借我支铅笔吧，今天想多记两笔。', '你留的那一页，我舍不得擦掉呢。',
    '未春的笔记有两栏，一栏记打出去的牌，一栏记特地留下的安全牌。你看见边上还有一道窄窄的空白，刚好能写下几个小字。',
    '你在险些放铳的那一行写了「幸好留着」。下次翻开，旁边多了一句「幸好你也看见了」。从此你们轮流记牌，那道窄栏倒是越画越宽。',
    '留白手记');
  write('sumiyo', '慢慢坐下吧。牌山还没码好。', '今儿的第一壶茶，咱俩一起等它开。',
    '回家路上，你捡到一只绣着「东」字的手套。纯代把它挂在校门边，第二天又去看。放学的人来来往往，谁也没摘走它。',
    '下雪那天，门卫拿来另一只绣着「西」的手套。失主从值班室跑出来，惊喜地戴好一双。纯代笑了，说幸好这回没硬等第二个东。',
    '东西一双');
  write('seika', '又上了一层！你也来歇歇脚吧。', '走吧，今天这一级，我想和你一起迈过去。',
    '星夏每天爬楼时都背一道牌效题。走错一步，就退回上一级重算。你第一次陪她去活动室，短短三层楼，竟走了足足一刻钟。',
    '后来你故意带了一手有两个好答案的牌。星夏抬起脚想了半天，忽然跨了两级。她回过头来，笑得比第一次拿到头名时还要神气。',
    '两级台阶');

  // 阿知贺女子学院
  write('shizuno', '跑上来的？来，先喝口水！', '近路被草盖住啦，咱们再踩一条！',
    '合宿前夕，稳乃领你去找山里的安静角落。头顶蝉声一阵比一阵响，你扯着嗓子问还要走多远。她蹲下来，拨开一丛蕨草。',
    '石缝后藏着一道浅浅的溪流。走到水边，连脚步声都被盖住了。隔天练习赛，对家一立直，你就想起那道水声，握牌的手也松了下来。',
    '深山听水');
  write('ako', '三缺一，正好赶上！坐我上家吧。', '今天你一开口，我就知道该接哪句了。',
    '憧拉你去帮忙摆旧书摊，规定一人只能喊半句。她喊「这套推理小说」，你接「一共七本」。路过的同学听完，连脚步都没停。',
    '你们交换了顺序。你喊「凶手到底是谁」，憧接「买全七本就知道啦」。书刚卖光，她立刻接住你那句「下午有空吗」，答了声「碰！」',
    '半句搭档');
  write('kuro', '今天也许会遇到宝贝呢，一起找吧？', '你的宝物盒，我又替你腾出了一个格子。',
    '玄给每位客人都备了个失物小盒。你的盒子里躺着一粒掉漆的铜扣，你说外套已经换了新的。她拿在手里翻来覆去，有点舍不得扔。',
    '下次拉开牌袋，细细的绳头上多了粒亮闪闪的铜扣。玄等着你发现背面刻的小字。那里藏着你们第一次一起打牌的日期。',
    '铜扣宝库');
  write('yuu', '手冷吗？杯子里还有热麦茶。', '今天的太阳正好，够我们一人分一半。',
    '太阳从方格窗里照进来，宥把椅子挪到最暖的那一格。你在地板上贴了张小小的红纸条，想替她记住明天该把椅子放在哪儿。',
    '第二天下午，阳光偏出纸条一小截。你们每天追着光补一张，等到春分，地上已经弯出一条红线。宥说今年的围巾就织这个花样。',
    '日照围巾');
  write('arata', '鞋带系紧。今天来试试补中吧。', '还记得那个角度吗？这回我给你记分。',
    '灼把十枚筒子立在桌上，拿一颗玻璃珠给你演示保龄球的路线。第一下只剩角落那枚九筒。你伸手去扶，她却拦住你，弯腰看了看桌沿。',
    '你照她指的斜线轻轻一推，九筒应声倒下。晚上到了真正的球道，灼偏偏也剩了角落那一瓶。你在她身后举起九筒，她一球补中。',
    '九筒补中');

  // 白糸台高校
  write('teru', '吃点什么？想牌的时候，容易饿。', '今天我带了两包。另一包也是给你的。',
    '照把三盒饼干推到你面前，问你哪盒快吃完了。你挨个掂过，挑了最轻的一盒。打开一看，里面装着厚厚一叠折成方块的纸。',
    '纸上画着三家的牌河，前后两张只差一巡。你翻到最后，终于指出最接近听牌的那家。照推来另外两盒饼干，自己从口袋里摸出一块巧克力。',
    '镜中茶点');
  write('sumire', '站稳一点。先说说你想追上谁。', '目标交给你选。我的眼力，你尽管考。',
    '堇在黑板上画了一排靶子，让你瞄准最该追的人。你把磁钉按在第一名身上。她把第二名的分数擦掉，重新写了个只比你高一百的数。',
    '练习赛末局，你用一手小牌越过了那一百分，替校队拿到最后一个晋级名额。回到活动室，磁钉已经挪了地方，靶心旁边是你的名字。',
    '靶心一寸');
  write('takami', '茶叶刚舒展开，陪我再等一巡吧。', '你上次收的种子，今天冒芽了。',
    '尧深用三个茶罐当花盆，请你按她东一局最先打出的三张牌给罐子起名。你写下「南」「白」「一索」，一时想不起一索该配什么种子。',
    '收获那天，南罐结了小南瓜，白罐长出白萝卜。一索罐里只有一汪清水。你刚想问，窗外就飞来一只小鸟，低头喝了个痛快。',
    '三罐春秋');
  write('seiko', '有动静了！嘘，先别急着提竿。', '带上小桶，今天换我给你抄鱼。',
    '你跟诚子学钓鱼，第一回浮漂一动就猛地扬竿，只带起一片落叶。她换上新饵，让你盯着漂尖，把接下来每一次颤动都念给她听。',
    '「碰了，松了，又碰了……」话还没说完，漂尖整个没入水下。你稳稳收线，诚子把网抄了个满。晚些时候，最先咬钩的那片叶子成了书签。',
    '浮漂三动');
  write('awai', '来猜猜，今晚第一颗星会落在哪儿？', '我的星图少了条线，就等你来画啦！',
    '淡在天文社借的星图上画满箭头，说每颗星都该有自己的下家。你顺着箭头绕了三圈，总会在同一个位置拐出去，落在窗台上。',
    '到了傍晚，窗台的玻璃映出第一盏路灯，恰好落在缺口。你把那一点连回北斗，淡郑重宣布发现了新星座，名字就用你们的活动室门牌号。',
    '窗台星座');

  // 千里山女子高校
  write('toki', '先坐会儿吧。下一巡又不会长腿跑掉。', '今天的下一巡嘛……想留着陪你慢慢看。',
    '怜说她能猜到下一站谁会上车。你刚掏出硬币准备打赌，司机就踩下刹车。一群背着乐器的学生涌上来，把你们隔在了车厢两头。',
    '下车时，你隔着一排长号问她猜得对不对。怜慢悠悠摊开手，掌心写着「吹小号的」。你数了数，偏偏只有小号手骑着车从窗外过去。',
    '下一站合奏');
  write('ryuuka', '前面有两个空位，咱们坐一块儿吧。', '接下来两步，你肯定已经看出来了吧？',
    '龙华端来一盘热腾腾的章鱼烧。她看看刚进门的两个人，把木签递给你，问下一分钟会发生什么。你猜她们会争最后一颗。',
    '第一个人急着吹凉，第二个人伸手要水。你跟龙华一人递扇子，一人倒凉茶，谁都没顾上盘子。再回头，最后两颗已被好好分在你们的碟子里。',
    '两签留香');
  write('sera', '来来，今天试一把大的！', '难得碰到你，这点火力哪够看啊！',
    '夕拿块粉笔在院里画了三道线，写上满贯、跳满、倍满。说好纸飞机飞到哪儿，晚上就挑战哪个分数。你刚折好机翼，她已经退到墙边准备助跑了。',
    '她的飞机乘风越过倍满线，又打了个圈落回你脚下。你捡起来一看，机腹密密麻麻全是算过的听口。夕挠着头说，飞之前总得心里有个底。',
    '满贯飞行');
  write('hiroko', '今天方便借我观察两局吗？', '你的新习惯，我可还没记进档案呢。',
    '浩子坐在角落，专门记你手切和摸切的次数。练习结束，她推过来一张曲线图，问你为什么每逢周五最后一局，出牌都快得出奇。',
    '你请她周五跟着走一趟。校门外的面包车准点打开后门，刚出炉的咖喱面包只卖十个。浩子咬了一口，把下周五的训练提早了十分钟。',
    '周五的曲线');
  write('izumi', '早啊！这次总算抢在你前面了。', '你先挑，我给自己留了个先手。',
    '泉坚持明天第一个来开门，和你打赌谁先摸到活动室的钥匙。第二天你赶到时，走廊里静悄悄的，门把上已经挂了两瓶还温着的牛奶。',
    '你绕到操场才找到她。钥匙还在值日老师手里，泉索性先跑两圈热身。等你们气喘吁吁地回来，门开了，牛奶也刚好凉到能一口喝完。',
    '晨跑先手');

  // 鹤贺学园
  write('yumi', '先别翻答案。说说你排除了哪几张？', '这次轮到我猜了。出道难点的吧。',
    '由美在一只木箱上挂了把三位数的小锁，盖子上贴着一张牌谱。你依次试过点数、番数和巡目，锁纹丝不动。耳边传来一声轻轻的「立直」。',
    '你顺着宣言牌往回推，找出三种可能的待牌，按从小到大的顺序拨动数字。锁开了。箱子里躺着一副新牌，由美把拆封用的小剪刀递给了你。',
    '三面暗号');
  write('momoko', '这边，这边。还以为你要走过去了呢。', '隔着这么多人，你还是一下就找到我了。',
    '拍集体照时，桃子帮大家调好定时器，自己却总赶不上最后一排的空位。你拿粉笔在前排画了个圈。快门响过三次，圈里仍然空空的。',
    '你把圈擦掉，换成两双并排的脚印，拉她一人站一双。新照片洗出来，桃子笑得有点歪。她偷偷告诉你，快门响时你正踩着她的鞋带。',
    '白线里的合影');
  write('satomi', '哇哈哈，靠窗的座位归你了！', '老搭档，下一站咱们随手抽一张？',
    '智美把周末要去的三处地方写在纸片上，把第一张塞到第三张后面，请你按新顺序规划路线。你展开车站地图，发现三处恰好都在环线上。',
    '车窗外闪过刚刚错过的花店，你们在面包房下了车。兜回花店时，老板正把傍晚卖剩的花分给行人。智美用一只面包换了一大把雏菊。',
    '环线花束');
  write('kaori', '今天能再教我认一个役吗？', '那道题我会啦！换我给你当一次老师吧。',
    '佳织怕记混役名，请你把它们写成小卡片。你刚写完「三暗刻」，她就摸进一张，推倒手牌，指着刚凑齐的第四组暗刻，小声问这该怎么办。',
    '你补了一张「四暗刻」，让她画个记号。她认真画了四扇关着的小门，又在门外添了一双鞋。她说下次看见鞋，就能想起是谁教她的。',
    '门外那双鞋');
  write('mutsuki', '两头都留着吧，兴许会有好消息。', '今天没迟到。两条路我都走熟了。',
    '睦月约你在车站碰面，自己站在两条小路交会的地方。你从左边来，她递给你一张右边那条路的手绘地图，上面只标了两处屋檐。',
    '傍晚忽然落雨。你们沿右边回去，在第一处屋檐下听完一首街头小曲，又在第二处等到雨停。你把地图翻过来，补上左边那条路的树荫。',
    '两面的归途');

  // 永水女子高校
  write('komaki', '刚才梦见一张白板。你来画点什么吧？', '这回我醒着呢，梦的后半段听你讲。',
    '小莳醒来时，面前摊着一排石子和贝壳。她说梦里走过十三道门，每过一道，就捡起一样。你数了数，十三件里有两枚一模一样的贝壳。',
    '你们在海边的鸟居下找了一圈，终于补上缺的那枚黑石头。小莳把多出的贝壳放回原处。她说今晚要是又梦见那道门，就知道路该怎么走了。',
    '第十三道门');
  write('tomoe', '请走这边，河滩的石头还有点滑。', '今天轮到我跟着你的脚印走啦。',
    '巴带你到河边捡祭典用的圆石。你想抄近道，她却让你看看水面。几片落叶在同一个地方打转，底下的石头被水冲得只剩一点尖。',
    '回去时涨了水，你顺着漂得最平稳的那串叶子，找到了来时的浅滩。巴在你的篮子里添上一枚圆石，那是她特意留作明年路标的。',
    '浮叶过浅滩');
  write('haru', '黑糖。吃一块？', '你来得正好。还剩一对。',
    '春把一袋黑糖按大小排成两列。你坐下来帮她配对，配到最后，只剩一块小小的三角形。你问她准备怎么办。她把那一块推到桌子中央。',
    '茶泡好了。春用勺背敲开最后一块，往你和她的杯里各放了一半。你问大小不一样也算一对吗。她把两只茶杯并拢，点了点头。',
    '黑糖成对');
  write('hatsumi', '北边有风来啦，快帮我按住这头！', '风向一变我就猜到，今天会见到你呢。',
    '初美要在屋檐下挂四只风铃，却坚持让你先挑一只带到北窗。午后海风从南边吹来，另外三只叮当响，偏偏你的那只连动都没动。',
    '入夜后陆风吹起，北窗的风铃第一个报信。初美从走廊另一头跑来，把手里写着「北」的纸签换成你的名字。她说今晚轮到你领奏了。',
    '北窗领奏');
  write('kasumi', '这篮线里，你最喜欢哪一种颜色？', '你选的颜色，我隔老远就能认出来。',
    '霞把染布剩下的线分给大家，只让每人挑一种颜色。你嫌单调，偷偷把三种蓝绞在一起。她俯身看了看，又从篮底找出一束更浅的蓝。',
    '祭典当晚，四种深浅的蓝织成一片海，远看浑然一色。霞让你把布幡举高些。灯光从背后透过，细细的浪纹一路漫到了屋檐。',
    '一色潮纹');

  // 姬松高校
  write('suzu', '先让我热热手，等会儿可别眨眼！', '数到四就该我啦。你来喊拍子！',
    '漫借了只小鼓，打算给校队编段助威曲。每回敲到第四拍，她就急着往后赶。你干脆把鼓槌藏到背后，让她先听四声洗牌的节奏。',
    '比赛当天，观众席传来四下整齐的拍手声。漫深吸一口气，鼓点轰地铺开。曲子结束，你才发现自己一直紧攥着那根备用鼓槌。',
    '第四拍起鼓');
  write('yuuko', '还差一位搭档吗？我来凑个对呀。', '看，我把最合拍的那一对留给你啦。',
    '义卖会上，由子把两只印着红中的杯子摆在最前面。有人想单买一只，你正要答应，她却请对方稍等，钻进装杂物的纸箱堆里。',
    '第三只红中被翻了出来，杯把上还挂着半张价签。客人乐得给一家三口全买了。由子合上账本，提醒你回去别忘了给那对发财也找找亲戚。',
    '三杯团圆');
  write('hiroe', '来得好！这桌就缺个会接话的。', '咱俩的默契，拿去卖票都够啦！',
    '校庆要演双人漫才，洋榎让你帮忙想个谁都接得住的包袱。你俩在活动室排练到天黑，她铺垫了整整五分钟，你愣是没找到插嘴的空当。',
    '上台前你把讲稿剪到只剩三个字。洋榎刚对着话筒喊完「谁放铳」，台下三排人齐刷刷指向她。她扭头看你，笑得连下一句都忘了。',
    '全场接梗');
  write('kinue', '中间空了一格，我去补上吧！', '放心传过来，这个角度我接得住。',
    '绢惠请你帮忙画球场的战术图。左路一枚蓝磁钉，右路一枚，中间少了接应的人。你把口袋翻了个遍，只找到一枚从旧牌里挑出的五筒。',
    '晚上复盘，四筒和六筒中间空着。你抬头往黑板上一瞧，绢惠正把那枚五筒往中路推。她回头对你眨眨眼，两场练习一下子都通了。',
    '中路接应');
  write('kyouko', '想攻还是想守？咱们先把账算清。', '那本账我又算了一遍，有一笔得问你。',
    '恭子教你把一张纸左右对折，左边列进攻的收益，右边写防守能保住的分数。你在折痕上画了颗小星星，正好压住两边相同的数字。',
    '轮到她拿不定主意时，你翻出那颗星星。恭子看了眼身后的队友，留下了安全牌。赛后她在折痕边上补了一行小字「还有大将可以接棒」。',
    '折痕上的星');

  // 宫守女子高校
  write('shiromi', '选哪边都好……让我再想一会儿。', '今天你挑路吧。我负责找到长椅。',
    '白望站在岔路口，左边是回学校的近道，右边通往小卖部。你等她做决定，等到路边的猫都睡着了。她忽然指着两条路中间的草坡。',
    '你们爬上草坡，发现坡顶有张旧长椅。从这里恰好能看见小卖部门口的冰柜。白望眯着眼看了一会儿，说冰棍卖完了，走左边吧。',
    '岔路长椅');
  write('aislinn', '你好！画到这里，接下来请你画。', '猜中了！这次只画两笔你就懂了！',
    '爱丝琳在白板上画了一段断掉的铁轨，递给你一支蓝笔。你补上枕木，她添了一节车厢。直到她画出三个圆点，你才看出那是三筒。',
    '第二天你画了一二索，等她补三索。她却在两头添上车站，画了五个探出车窗的小人。最后一扇窗空着，笔尖轻轻点了点你的鼻子。',
    '白板列车');
  write('kurumi', '停！先把椅子拉好再坐。', '这次我忍住了。轮到你提醒我啦。',
    '胡桃坐你上家，刚摸完牌便问你想吃哪张。你当然不肯说。她指了指你搁在桌边的两根手指，每逢她摸到万子，那两根手指就会抬起来。',
    '一周后，你总算能把手放稳。胡桃盯了你半天，放心打出五万。「吃！」你摊开四六万。她愣了两秒，笑着把那张牌往你面前推了推。',
    '指尖停顿');
  write('sae', '先替我拿一下镜盒，别让它滑下去了。', '今天你盯左边，我盯右边，怎么样？',
    '塞皱着眉摘下单片眼镜。每到傍晚，窗上的反光就落在她最想盯紧的那个座位上。你搬来一架屏风，挡住了光，也挡住了半张牌桌。',
    '你剪了张圆纸片，沿着窗玻璃慢慢挪，直到亮斑刚好消失。塞给纸片添了两只耳朵。此后每到傍晚，窗上便有一只小猫替她守着那扇窗。',
    '守窗小猫');
  write('toyone', '今天也能一起打牌吗？太好啦！', '上次你的签名，大家都说超好看！',
    '丰音请你在纪念册上签名，翻开一看，前面每一页都挤满了名字，唯独这一页只有一道铅笔画的横线。她特意叮嘱你，要把名字写在线上。',
    '下回再见，横线已经画成一根横放的立直棒，旁边紧挨着另一根，上面是丰音的签名。她捧着本子给你看，说这是她最舍不得翻过去的一页。',
    '并肩追立');
  return Object.freeze({get: id => pages.get(id)});
})();

// A daily paper is frozen on first open. Only the player's own hand and
// public information are copied, so replay pruning cannot change a question.
const Daily=(()=>{
  const seats=['自己','下家','对家','上家'];
  const limit=30;
  const schoolHands=[
    '234456m34567p346s','2468m223456p4578s','12234m4567p45678s','123357m34567p445s',
    '25567m4678p22267s','23456m34556p2378s','34456m456p456678s','11134m46678p3355s',
    '12345m33379p2346s','122456m23445p668s','1234556m56789p34s','123355m233457p79s',
    '2357m113456p2346s','222345m23456p788s','1223345m34456p22s','1368m56789p23345s',
    '12567m44556p2345s','33456m55667p2388s','13579m123455p124s','111235m344p22446s',
    '22346m45667p3444s','123445m45667p356s','122234m22344p567s','77m345667p235789s',
    '11234m11234p1236s','334456m12345p678s','2346678m34456p66s'
  ];
  function today(){
    const t=new Date();
    return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
  }
  function counts(f){
    const seen=Array(34).fill(0);
    f.hand.concat(f.dora).forEach(t=>seen[t]++);
    for(const calls of f.melds)for(const call of calls)for(const t of call.tiles)seen[t]++;
    for(const river of f.rivers)for(const d of river)if(!d.called)seen[d.tile]++;
    return seen;
  }
  const legal=f=>[...new Set(f.hand)].filter(t=>!f.forbid.includes(t));
  const safe=(f,t,seat)=>f.rivers[seat].some(d=>d.tile===t);
  function usable(f){
    return Records.validFrame(f)&&!f.locked&&!f.riichi[0]&&!f.forbid.includes(f.tile)&&
      f.turn===f.rivers[0].length+1&&legal(f).length>1&&counts(f).every(n=>n<=4)&&!Rules.complete(f.hand,f.melds[0]);
  }
  // Explicit lexicographic objective, not a prediction of expected points.
  // All tile types tied on every criterion receive full credit.
  function grade({frame:f,target}){
    const seen=counts(f),calls=f.melds[0];
    const rows=legal(f).map(tile=>{
      const rest=f.hand.slice();
      rest.splice(rest.indexOf(tile),1);
      const sh=Rules.shanten(rest,calls),useful=[];
      let outs=0;
      for(let t=0;t<34;t++){
        if(seen[t]===4||Rules.shanten(rest.concat(t),calls)>=sh)continue;
        useful.push([t,4-seen[t]]);
        outs+=4-seen[t];
      }
      const furiten=sh===0&&Rules.waits(rest,calls).some(t=>t===tile||safe(f,t,0));
      return {tile,sh,outs,useful,furiten,guard:!!target&&safe(f,tile,target)};
    });
    const compare=(a,b)=>b.guard-a.guard||a.sh-b.sh||b.outs-a.outs;
    rows.sort(compare);
    const best=rows.filter(r=>compare(r,rows[0])===0).map(r=>r.tile);
    return {rows,best};
  }
  const question=(frame,target,personal)=>({frame,target,personal,answer:null,right:false});
  function personalQuestion(recent,day){
    const frames=recent.flatMap(r=>r.frames).filter(usable);
    for(let i=0;i<frames.length;i++){
      const f=frames[(i+day)%frames.length];
      const target=f.riichi.findIndex((ready,s)=>ready&&legal(f).filter(t=>safe(f,t,s)).length>=2);
      const q=question(f,Math.max(0,target),true);
      if(grade(q).best.length<legal(f).length)return q;
    }
  }
  function lesson(day,slot){
    // Rotate suits and mirror numbers independently of the match RNG.
    const n=day+slot*8;
    const pattern=schoolHands[n%schoolHands.length];
    const hand=[...pattern.matchAll(/(\d+)([mps])/g)].flatMap(([,digits,s])=>{
      const suit=('mps'.indexOf(s)+Math.floor(n/schoolHands.length))%3;
      return [...digits].map(d=>suit*9+(Math.floor(n/(schoolHands.length*3))%2?9-d:d-1));
    }).sort((a,b)=>a-b);
    const target=slot===1?1+(day%3):0;
    const f={kind:'discard',turn:1,hand,tile:hand[0],index:0,forbid:[],riichi:Array(4).fill(false),
      melds:[[],[],[],[]],dora:[],rivers:[[],[],[],[]]};
    const pool=Array.from({length:136},(_,i)=>Math.floor(i/4));
    const take=t=>pool.splice(pool.indexOf(t),1)[0];
    hand.forEach(take);
    let seed=n+1;
    function randomIndex(length){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed%length;
    }
    const draw=()=>pool.splice(randomIndex(pool.length),1)[0];
    f.dora.push(draw());
    if(target){
      // Include a tempting second genbutsu so defense still tests tile efficiency.
      const choices=grade(question(f,0,false)).rows.filter(r=>pool.includes(r.tile));
      const river=f.rivers[target];
      river.push({tile:take(choices[1].tile)},{tile:take(choices.at(-1).tile)});
      f.riichi[target]=true;
    }
    const turns=target?7:slot===2?5:0;
    for(const river of f.rivers)while(river.length<turns)river.push({tile:draw()});
    if(target){
      const river=f.rivers[target];
      for(let i=river.length-1;i>0;i--){
        const j=randomIndex(i+1);
        [river[i],river[j]]=[river[j],river[i]];
      }
      river.at(-1).riichi=true;
    }
    f.turn=turns+1;
    return question(f,target,false);
  }
  function paper(date,recent,mistakes=[]){
    const day=Math.abs(Math.floor(Date.parse(date)/86400000));
    return {date,questions:[lesson(day,0),lesson(day,1),personalQuestion(recent,day)||lesson(day,2)],mistakes};
  }
  function validQuestion(q){
    if(!q||typeof q.personal!=='boolean'||typeof q.right!=='boolean'||!usable(q.frame)||
       !Number.isInteger(q.target)||q.target<0||q.target>3)return false;
    if(q.target&&(!q.frame.riichi[q.target]||!legal(q.frame).some(t=>safe(q.frame,t,q.target))))return false;
    return q.answer===null?!q.right:legal(q.frame).includes(q.answer);
  }
  function valid(data){
    if(data===null)return true;
    return !!data&&typeof data.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(data.date)&&
      Number.isFinite(Date.parse(data.date))&&new Date(data.date).toISOString().slice(0,10)===data.date&&
      Array.isArray(data.questions)&&data.questions.length===3&&data.questions.every(validQuestion)&&
      Array.isArray(data.mistakes)&&data.mistakes.length<=limit&&data.mistakes.every(q=>validQuestion(q)&&q.answer!==null&&!q.right);
  }
  function summary(data,date=today()){
    const questions=data?.date===date?data.questions:[];
    return {done:questions.filter(q=>q.answer!==null).length,correct:questions.filter(q=>q.right).length,
      wrong:data?.mistakes?.length||0};
  }
  const same=(a,b)=>a.target===b.target&&JSON.stringify(a.frame)===JSON.stringify(b.frame);
  function submit(data,q,answer,retry){
    if(!retry&&q.answer!==null||!legal(q.frame).includes(answer))return;
    const right=grade(q).best.includes(answer);
    const result={...q,answer,right};
    if(!retry)Object.assign(q,result);
    data.mistakes=data.mistakes.filter(m=>!same(m,q));
    if(!right)data.mistakes.unshift({...result});
    if(data.mistakes.length>limit)data.mistakes.length=limit;
    return result;
  }

  const name=t=>Records.tileName(t);
  const face=t=>Records.tile(t);
  const label=q=>q.target?'现物防守':'进张比较';
  const correct=q=>q.answer===null?'未答':q.right?'答对':'答错';
  function riverHTML(f,seat){
    const tiles=f.rivers[seat].map(d=>'<span class="'+(d.called?'is-called ':'')+(d.riichi?'is-riichi':'')+'">'+face(d.tile)+'</span>').join('');
    const calls=f.melds[seat].map(m=>'<span class="dq-call">'+m.tiles.map(face).join('')+'</span>').join('');
    return '<div class="dq-river"><b>'+seats[seat]+(f.riichi[seat]?' · 立直':'')+'</b><div>'+(tiles||'暂无舍牌')+'</div>'+
      (calls?'<div>副露与杠'+calls+'</div>':'')+'</div>';
  }
  function puzzle(q,selected){
    const {frame:f,target}=q;
    const targetName=seats[target];
    const title=target?targetName+'立直，打哪张现物？':'打哪张牌，进张最多？';
    const hint=target?'只选'+targetName+'打过的牌。向听数越低越好，同向听再比未见进张。':
      '先让向听数尽可能低，同向听时选未见进张最多的打法。';
    const ready=q.answer!==null;
    const tiles=f.hand.slice().sort((a,b)=>a-b).map(t=>{
      const blocked=f.forbid.includes(t),on=t===selected;
      return '<button type="button" data-dq-tile="'+t+'" aria-label="'+(blocked?'禁打':'打')+name(t)+'" aria-pressed="'+on+'" '+
        (blocked||ready?'disabled':'')+(blocked?' class="dq-block"':'')+'>'+face(t)+'</button>';
    }).join('');
    const own=f.melds[0].map(m=>'<span class="dq-call">'+m.tiles.map(face).join('')+'</span>').join('');
    return '<section class="dq-problem"><div class="dq-tags"><span>'+(q.personal?'我的牌谱':'社团练习')+' · 第 '+f.turn+' 巡</span>'+
      '<span>宝牌指示 '+f.dora.map(face).join('')+'</span></div><h3>'+title+'</h3><p>'+hint+'</p>'+
      (target?riverHTML(f,target):'')+(own?'<div class="dq-own">副露与杠 '+own+'</div>':'')+
      '<div class="dq-hand">'+tiles+'</div>'+
      (f.forbid.length?'<p>暗色牌受食替限制，本巡不能打出。</p>':'')+
      (!ready?'<div class="dq-actions"><span aria-live="polite" data-dq-selection>点手牌选择</span><button type="button" data-dq-submit disabled>确认舍牌</button></div>':'')+
      '</section>';
  }
  function publicInfo(q){
    const f=q.frame;
    if(!f.rivers.some(r=>r.length)&&!f.melds.some(r=>r.length))return '';
    return '<details class="dq-public"><summary>查看四家牌河与副露</summary>'+
      seats.map((_,s)=>riverHTML(f,s)).join('')+
      '<p>粉框表示立直宣言牌，淡色表示已被鸣走。</p></details>';
  }
  function explanation(q){
    const {rows,best}=grade(q);
    const chosen=rows.find(r=>r.tile===q.answer),lead=rows[0];
    const gen=q.target?seats[q.target]+'的现物':'';
    const reason=q.right?'符合本题目标':gen&&!chosen.guard?'所选牌不在'+seats[q.target]+'的牌河中':
      chosen.sh>lead.sh?'可少 '+(chosen.sh-lead.sh)+' 向听':'同向听可多 '+(lead.outs-chosen.outs)+' 枚进张';
    function line(r){
      return '<div class="dq-comparison">'+face(r.tile)+'<span>打'+name(r.tile)+'</span><span>'+(r.sh?r.sh+' 向听':'听牌')+
        ' · '+r.outs+' 枚'+(r.furiten?' · 振听':'')+(gen&&r.guard?' · 现物':'')+'</span></div>';
    }
    const top=rows.filter(r=>r.tile===q.answer||best.includes(r.tile)||q.personal&&r.tile===q.frame.tile);
    const useful=r=>'<p>'+ (r.useful.map(([t,n])=>name(t)+'×'+n).join('　')||'未见进张为 0')+'</p>';
    return '<section class="dq-solution" aria-live="polite"><strong class="'+(q.right?'dq-ok':'dq-miss')+'">'+
      (q.right?'答对了':'再想一想')+' · '+reason+'</strong><p>参考舍牌　<b>'+best.map(name).join('、')+'</b>'+
      (best.length>1?'（任选其一）':'')+'</p><p>本次选择　'+name(q.answer)+(q.personal?'　实战打出　'+name(q.frame.tile):'')+'</p>'+
      top.map(r=>line(r)+useful(r)).join('')+
      '<details><summary>比较全部 '+rows.length+' 种舍牌</summary>'+rows.map(line).join('')+'</details>'+
      '<p>进张按手牌与公开牌计算，未见牌可能在对手手里。只比较牌形'+(gen?'与'+gen:'')+'，不计役种、打点或振听。</p></section>';
  }
  function open(opener){
    const saved=Club.read().daily;
    const date=today(),previous=valid(saved)?saved:null,resume=previous?.date===date;
    const data=resume?previous:paper(date,Records.snapshot().recent,previous?.mistakes);
    let persisted=!Club.unsaved,index=0,retry=null,selected=null,book=false;
    function store(){persisted=Club.set({daily:data})}
    if(!resume)store();
    const pending=()=>data.questions.findIndex(q=>q.answer===null);
    index=Math.max(0,pending());
    app.showSheet('每日何切','<div id="daily"></div>','daily',opener);
    const root=document.getElementById('daily');
    const sheet=root.closest('.app-sheet');
    function render(){
      const {done,correct:score,wrong}=summary(data,date);
      const banner='<header><span>'+date.slice(5).replace('-',' / ')+'　'+(done?'首答正确 '+score+' / '+done:'今日三题')+'</span>'+
        '<button type="button" data-dq-wrong>'+(book||retry?'返回今日':'错题本 · '+wrong)+'</button></header>';
      const nav='<nav aria-label="今日三题">'+data.questions.map((q,i)=>
        '<button type="button" data-dq-question="'+i+'" aria-pressed="'+(i===index)+'"><b>0'+(i+1)+'　'+correct(q)+'</b>'+
        '<span>'+(q.personal?'我的牌谱':i===2?'综合练习':label(q))+'</span></button>').join('')+'</nav>';
      const tips='<footer>每天三题，按本地日期更新，当天首次打开后固定。第三题优先取自最近 30 小局。答错可到错题本重练。</footer>';
      const warning=persisted?'':'<p role="alert">浏览器无法保存，离开前请导出备份。</p>';
      if(book){
        root.innerHTML=banner+warning+'<p>保留最近 '+limit+' 道错题，答对自动移出。重练不改变当日首答成绩。</p>'+
          (wrong?data.mistakes.map((q,i)=>
            '<button type="button" class="dq-retry" data-dq-retry="'+i+'"><span>'+label(q)+' · '+(q.personal?'我的牌谱':'社团练习')+
            '</span><span>重练 ›</span><span>'+q.frame.hand.slice().sort((a,b)=>a-b).map(face).join('')+'</span></button>').join(''):
            '<p class="dq-blank">错题本是空的</p>');
      }else{
        const q=retry||data.questions[index];
        selected=q.answer;
        const solved=q.answer!==null;
        const result=solved?explanation(q):'';
        const next=retry?'返回错题本':pending()>=0?'下一题':wrong?'去重练错题':'完成练习';
        const bottom=solved?'<div class="dq-actions"><span>'+(retry?(q.right?'已移出错题本':'已保留此题'):
          done===3?'今日完成 · 答对 '+score+' 题':'已完成 '+done+' / 3 题')+'</span><button type="button" data-dq-next>'+next+'</button></div>':'';
        root.innerHTML=banner+warning+(retry?'':nav)+puzzle(q,selected)+publicInfo(q)+result+bottom+(retry?'':tips);
      }
      sheet.scrollTop=0;
    }
    function select(tile){
      selected=tile;
      for(const b of root.querySelectorAll('[data-dq-tile]'))b.setAttribute('aria-pressed',String(Number(b.dataset.dqTile)===tile));
      root.querySelector('[data-dq-selection]').textContent='打 '+name(tile);
      root.querySelector('[data-dq-submit]').disabled=false;
    }
    root.onclick=event=>{
      const b=event.target.closest('button');
      if(!b||b.disabled)return;
      const a=b.dataset;
      if('dqTile' in a){select(Number(a.dqTile));return}
      if('dqWrong' in a){book=!(book||retry);retry=null}
      if('dqQuestion' in a)index=Number(a.dqQuestion);
      if('dqRetry' in a){retry={...data.mistakes[Number(a.dqRetry)],answer:null,right:false};book=false}
      if('dqNext' in a){
        if(retry||pending()<0&&data.mistakes.length){book=true;retry=null}
        else if(pending()>=0)index=pending();
        else {app.closeSheet();return}
      }
      if('dqSubmit' in a){
        // Don't overwrite the next day's paper, or another tab's answers.
        if(today()!==date||JSON.stringify(data)!==JSON.stringify(Club.read().daily)){
          open(opener);
          document.getElementById('daily').insertAdjacentHTML('afterbegin','<p role="status">题目或进度已更新，请重新选择。</p>');
          return;
        }
        const result=submit(data,retry||data.questions[index],selected,!!retry);
        if(!result)return;
        if(retry)retry=result;
        store();
      }
      render();
      if('dqSubmit' in a){
        const solution=root.querySelector('.dq-solution'),next=root.querySelector('[data-dq-next]');
        const short=next.getBoundingClientRect().bottom-solution.getBoundingClientRect().top>sheet.clientHeight-76;
        (short?solution:next).scrollIntoView({block:short?'start':'nearest'});
        next.focus({preventScroll:true});
      }else if('dqQuestion' in a){
        root.querySelector('[data-dq-question][aria-pressed="true"]').focus({preventScroll:true});
      }
    };
    render();
  }
  return {open,valid,summary};
})();

// Only selections persist. The player's results and individual mastery decide ownership.
const Wardrobe=(()=>{
  const labels={back:'牌背',frame:'头像框',stick:'立直棒',title:'称号'};
  const categories=Object.keys(labels);
  const placement={back:'暗手、暗杠和宝牌指示区',frame:'大厅首席卡片和牌桌上的自己',stick:'供托区和立直演出',title:'大厅称号栏'};
  // A common palette and emblem are used both at table scale and on the sample tray.
  const themes={
    default:['原装','不佩戴','#ffdf9b','#efaf57','#985628'],
    celadon:['青瓷','青瓷听雨','#e9fff0','#65dfcb','#106578'],
    ice:['初雪','初雪初和','#f7fcff','#8ec9ff','#4053ad'],
    sakura:['花信','花开有信','#ffefd6','#ff91ae','#a72c63'],
    star:['星河','星河同行','#ffebaf','#ab99ff','#39318c'],
    laurel:['月桂','全国之巅','#fff4b6','#ffc253','#855528'],
    yakuman:['绯羽','云上役满','#fff1a4','#fc624f','#740e32']
  };
  const rewardLevel={frame:2,stick:4,back:6,title:6};
  const roleIds=new Set(ROSTER.map(p=>'bond:'+p.id));

  function valid(gear){
    return gear===null||!!gear&&typeof gear==='object'&&!Array.isArray(gear)&&
      Object.keys(gear).length===categories.length&&categories.every(k=>
        Object.hasOwn(gear,k)&&typeof gear[k]==='string'&&
        (Object.hasOwn(themes,gear[k])||k==='title'&&roleIds.has(gear[k])));
  }
  function collection(){
    const data=Records.snapshot(), levels=new Map(ROSTER.map(c=>[c.id,Mastery.level(data.roles[c.id]).level]));
    const max=Math.max(...levels.values()), cups=CupSave.awards.length;
    const rows=[];
    for(const k of categories){
      const need=rewardLevel[k];
      const requirements={
        default:[true,'初始装扮'],celadon:[true,'入部礼物'],
        ice:[data.wins>0,'首次和牌'],
        sakura:[max>=need,'任一雀士达到 Lv.'+need+' · 当前 Lv.'+max],
        star:[max>=8,'任一雀士达到 Lv.8 · 当前 Lv.'+max],
        laurel:[cups>0,'全国大赛夺冠'],
        yakuman:[data.topYakuman>0||data.career?.counted>0||data.career?.yakuman>0,'达成役满或累计役满']
      };
      for(const [id,[name,title]] of Object.entries(themes)){
        const [owned,hint]=requirements[id];
        rows.push({k,id,name:k==='title'?title:name,theme:id,owned,hint});
      }
    }
    for(const c of ROSTER){
      const lv=levels.get(c.id);
      rows.push({k:'title',id:'bond:'+c.id,name:Letters.get(c.id).keepsake,theme:'star',role:c,
        owned:lv>=10,hint:c.name+'达到 Lv.10 · 当前 Lv.'+lv});
    }
    return rows;
  }
  function count(rows=collection()){
    return {owned:rows.filter(r=>r.owned).length,total:rows.length};
  }
  function equipped(rows){
    const gear=Club.read().gear;
    return Object.fromEntries(categories.map(k=>[k,rows.find(r=>r.k===k&&r.id===gear?.[k]&&r.owned)?.id||'default']));
  }

  // Motifs stay legible on the 12px indicator tiles. Scale the same lines up in the gallery.
  const radial=(n,d)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 20 20)" d="'+d+'"/>').join('');
  const motifs={
    default:'<path d="M20 3 34 20 20 37 6 20Z" fill="none" stroke="currentColor" stroke-width="3"/>',
    celadon:'<path d="M3 24q9-22 20-8Q34 26 38 13q0 18-16 10Q11 15 3 24ZM3 30q8-11 18-4 9 6 15 0-6 11-16 5-8-5-17-1ZM11 11q7-10 16-1-8-4-16 1Z"/>',
    ice:radial(6,'M19 20V14L13 8L15 6L19 10V2H21V10L25 6L27 8L21 14V20Z'),
    sakura:radial(5,'M20 17Q11 12 15 4L20 6L25 4Q29 12 20 17Z')+'<circle cx="20" cy="20" r="2"/>',
    star:'<path d="M4 23Q16 21 18 5 20 21 32 23 20 25 18 39 16 25 4 23ZM25 10Q31 9 32 2 33 9 39 10 33 11 32 18 31 11 25 10ZM3 8 6 4 9 8 6 12Z"/>',
    laurel:'<path d="M4 11 14 19 20 5 26 19 36 11 32 27 8 27ZM9 30H31V34H9Z"/><circle cx="4" cy="8" r="2"/><circle cx="36" cy="8" r="2"/>',
    yakuman:'<path d="M3 36 21 14 6 27Q6 7 35 3L31 14 23 18 29 18Q23 29 13 29L10 28 6 37Z"/>'
  };
  function emblem(id,ink){
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="'+ink+'" color="'+ink+'">'+motifs[id]+'</svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  function paint(theme){
    const [,,light,mid,dark]=themes[theme];
    const icon=emblem(theme,light);
    return {
      tile:icon+' center / 75% auto no-repeat,linear-gradient(146deg,'+mid+','+dark+' 78%)',
      bar:'radial-gradient(circle closest-side,#db1340 50%,#fff8d4 63% 76%,transparent 82%),'+
        'linear-gradient(90deg,'+dark+' 4%,transparent 4% 8%,'+dark+' 8% 10%,transparent 10% 90%,'+dark+' 90% 92%,transparent 92% 96%,'+dark+' 96%),'+
        'linear-gradient('+light+','+mid+' 45%,'+mid+' 66%,'+dark+')',
      icon,light,mid,dark
    };
  }
  function apply(rows=collection()){
    const gear=equipped(rows), root=document.documentElement;
    for(const k of ['back','stick','frame']){
      const id=gear[k], brush=paint(id);
      if(id==='default')delete root.dataset['gear'+k];
      else root.dataset['gear'+k]=id;
      for(const part of {back:['tile','light','mid','dark'],stick:['bar','mid'],frame:['light','mid','dark','icon']}[k]){
        const prop='--gear-'+k+'-'+part;
        if(id==='default')root.style.removeProperty(prop);
        else root.style.setProperty(prop,brush[part]);
      }
    }
    const title=document.getElementById('clubTitle');
    if(title)title.textContent=gear.title==='default'?'':rows.find(r=>r.k==='title'&&r.id===gear.title).name;
    return gear;
  }
  function sample(item,big=false){
    const {theme,k,role,name}=item;
    const [,,light,mid,dark]=themes[theme];
    const mark=role?SchoolArt(role).crest:'<svg aria-hidden="true" viewBox="0 0 40 40" fill="currentColor">'+motifs[theme]+'</svg>';
    const style='--wd-light:'+light+';--wd-mid:'+(role?SchoolArt(role).color:mid)+';--wd-dark:'+(role?SchoolArt(role).dark:dark);
    let html;
    if(k==='back'){
      html='<i>'+mark+'</i>';
      if(big)html=html.repeat(3);
    }else if(k==='stick'){
      html='<i style="background:'+paint(theme).bar+'"></i>';
    }else if(k==='frame'){
      const lead=document.querySelector('#cards .seat-preview:first-child [data-portrait]')?.dataset.portrait;
      const face=CHARS.find(c=>c.id===(lead||app.preferences.lineup[0]))||CHARS[0];
      html='<i>'+characterPortrait(face)+mark+'</i>';
    }else{
      html='<i>'+mark+(big?name:'')+'</i>';
    }
    return '<div aria-hidden="true" class="wd-sample wd-'+k+'" data-theme="'+theme+'" style="'+style+'">'+html+'</div>';
  }
  function open(opener,category='back',key){
    const rows=collection(), total=count(rows);
    let gear=equipped(rows), k=Object.hasOwn(labels,category)?category:'back', available=false, unsaved=false;
    const byCategory=()=>rows.filter(r=>r.k===k);
    const select=id=>byCategory().find(r=>r.id===id)||byCategory().find(r=>r.id===gear[k]);
    let item=select(key);
    const tabs=categories.map(cat=>'<button data-gear-tab="'+cat+'">'+labels[cat]+'</button>').join('');
    app.showSheet('装扮收藏',
      '<div id="wardrobe"><nav aria-label="装扮分类">'+tabs+'</nav>'+
      '<div class="wd-layout"><div id="wd-preview"></div>'+
      '<div class="wd-rack"><div class="wd-counter"><span></span><button data-gear-owned>仅看已获得</button></div>'+
      '<div id="wd-list" role="group" aria-label="选择装扮预览"></div></div></div>'+
      '<div class="wd-footer"><span>已收藏 <strong>'+total.owned+'</strong> / '+total.total+'</span>'+
      '<button data-gear-reset>恢复本类默认</button></div></div>','wardrobe',opener);
    const root=document.getElementById('wardrobe'), list=root.querySelector('#wd-list');
    function preview(){
      const active=item.id===gear[k];
      const msg=!item.owned?'尚未解锁':active?'已装备':'装备'+labels[k];
      root.querySelector('#wd-preview').innerHTML=
        '<div class="wd-stage">'+sample(item,true)+'</div><div class="wd-caption" aria-live="polite">'+
        '<b>'+item.name+(k==='title'?'':' · '+labels[k])+'</b>'+
        '<span>'+item.hint+'</span><small>'+(unsaved?'当前仅在本次会话生效':placement[k])+'</small></div>'+
        '<button class="btn-gold" data-gear-equip'+(active||!item.owned?' disabled':'')+'>'+msg+'</button>';
      root.querySelector('[data-gear-reset]').disabled=gear[k]==='default';
      for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.gearPick===item.id));
    }
    function render(focusSelection=false){
      for(const tab of root.querySelectorAll('[data-gear-tab]'))tab.setAttribute('aria-pressed',String(tab.dataset.gearTab===k));
      root.querySelector('[data-gear-owned]').setAttribute('aria-pressed',String(available));
      const all=byCategory(), sub=count(all);
      root.querySelector('.wd-counter span').textContent=labels[k]+'　'+sub.owned+' / '+sub.total;
      const shown=all.filter(r=>!available||r.owned);
      list.scrollTop=0;
      list.innerHTML=shown.map(r=>{
        const note=gear[k]===r.id?'使用中':!r.owned?'未获得':'已获得';
        return '<button type="button" data-gear-pick="'+r.id+'" data-use="'+(gear[k]===r.id)+'" data-owned="'+r.owned+'">'+
          sample(r)+'<b>'+r.name+'</b><small>'+(r.role?r.role.name+'<br>':'')+note+'</small></button>';
      }).join('');
      preview();
      const selected=list.querySelector('[aria-pressed=true]');
      if(focusSelection)selected.focus({preventScroll:true});
      selected.scrollIntoView({block:'nearest'});
    }
    function equip(id){
      const candidate=select(id);
      if(!candidate.owned)return;
      item=candidate;
      unsaved=!Club.set({gear:{...gear,[k]:candidate.id}});
      gear=apply(rows);
      render(true);
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(b.dataset.gearTab){
        k=b.dataset.gearTab;item=select(gear[k]);render();
      }else if(b.hasAttribute('data-gear-owned')){
        available=!available;
        if(available&&!item.owned)item=select(gear[k]);
        render();
      }else if(b.dataset.gearPick){
        item=select(b.dataset.gearPick);preview();
      }else if(b.hasAttribute('data-gear-equip'))equip(item.id);
      else if(b.hasAttribute('data-gear-reset'))equip('default');
    };
    render();
  }
  return {open,apply,count,valid,collection};
})();

// Bond rewards use existing lifetime stats, including records from earlier releases.
// They never consume game randomness or modify the four seats.
const Bonds=(()=>{
  const el=id=>document.getElementById(id);
  const actors=new Map(CHARS.map(p=>[p.id,p]));
  const schools=[...new Set(CHARS.map(p=>p.school))];
  const host=()=>actors.get(el('heroProfile').dataset.gallery);
  const timeLine=h=>h<5?'还没睡呀？陪你打完这局就休息吧。':h<11?'早上好，第一局想坐哪边？':
    h<14?'午休时间，来道何切热热手？':h<18?'放学了！社团室的门还开着。':'晚上好，今天想挑战哪支队伍？';
  const scenery={
    sakura:'窗边那张桌子又落了一片花瓣。',clubroom:'夕阳照到西家了，我去拉一下窗帘。',
    rain:'你听，雨声跟洗牌声有点像。',lodge:'刚才那一点绿光，是萤火虫吗？',
    snow:'外面下雪了，先来暖暖手。',arena:'看台上好热闹。一起去抽签吧！'
  };
  function lines(p,level,data,time,room){
    const letter=Letters.get(p.id);
    const result=data.recent.find(row=>row.characters[0]===p.id);
    const hint=result?.net>0?'上一局净赚了 '+result.net.toLocaleString('en-US')+' 点呢。':
      result?.net<0?'刚才那一局，想一起看看牌谱吗？':'有空的话，来做一道何切吧。';
    return [level>=3?letter.close:letter.greet,scenery[room],timeLine(time),hint,
      ...(level>=3?[letter.greet]:[]),...(level>=9?['我们已经一起打过 '+data.roles[p.id].hands+' 局啦。']:[])].filter(Boolean);
  }
  let index=0;
  function greet(person,advance=false){
    const prefs=Club.read(),data=Records.snapshot(),t=Mastery.level(data.roles[person.id]);
    const messages=lines(person,t.level,data,new Date().getHours(),document.documentElement.dataset.room);
    const box=el('hostNote'),button=el('greetHost');
    index=advance&&!box.hidden?(index+1)%messages.length:0;
    box.hidden=prefs.quiet;
    el('hostLine').textContent=messages[index];
    button.setAttribute('aria-label','与'+person.name+'互动'+(box.hidden?'，恢复问候':''));
    el('clubBonds').textContent=prefs.pin?'看板娘 · Lv.'+t.level:'更换看板娘';
  }
  function next(){
    if(el('hostNote').hidden)Club.set({quiet:false});
    greet(host(),true);
    document.querySelector('.hero-art').dispatchEvent(new Event('portrait-tap'));
  }
  function quiet(){
    Club.set({quiet:true});
    greet(host());
    el('greetHost').focus({preventScroll:true});
  }
  const gear={
    2:['花信头像框','frame','sakura'],4:['花信立直棒','stick','sakura'],
    6:['花信牌背与称号','back','sakura'],8:['星河套装','back','star']
  };
  function reward(level,id){
    if(level===10)return '称号 · '+Letters.get(id).keepsake;
    if(gear[level])return gear[level][0];
    return {1:'羁绊故事 · 上篇',3:'专属问候',5:'羁绊故事 · 下篇',7:'同行纪念卡',9:'对局纪念问候'}[level];
  }
  function open(opener,initial,initialPart=0){
    const data=Records.snapshot(),level=p=>Mastery.level(data.roles[p.id]);
    const hi=Math.max(...CHARS.map(p=>level(p).level));
    let person=actors.get(initial)||host(),pool=CHARS,part=initialPart,turn=0;
    app.showSheet('角色羁绊',
      '<div id="bonds"><nav aria-label="选择雀士"><select id="bondSchool" aria-label="筛选学校"><option value="">全部学校</option>'+
      schools.map(s=>'<option>'+s+'</option>').join('')+'</select>'+
      '<button data-bond-step="-1" aria-label="上一位">‹</button><select id="bondRole" aria-label="选择雀士"></select>'+
      '<button data-bond-step="1" aria-label="下一位">›</button></nav>'+
      '<div id="bondCover"></div><div id="bondTabs"></div><div id="bondContent"></div>'+
      '<p class="bond-note">每出场一小局获得 10 经验，和牌再加 15，主动技能生效再加 5。设为看板娘只改变大厅展示。</p></div>',
      'bonds',opener);
    const root=el('bonds'),selector=el('bondRole');
    function list(){
      selector.innerHTML=pool.map(p=>'<option value="'+p.id+'">'+p.name+' · Lv.'+level(p).level+'</option>').join('');
    }
    function page(){
      const p=person,t=level(p),letter=Letters.get(p.id),r=data.roles[p.id];
      const tabs=['上篇','下篇','纪念卡','解锁一览'];
      const need=[1,5,7,0][part];
      el('bondTabs').innerHTML=tabs.map((label,i)=>'<button data-bond-tab="'+i+'" aria-pressed="'+(i===part)+'">'+label+'</button>').join('');
      const content=el('bondContent');
      if(part===3){
        content.innerHTML='<div class="bond-milestones">'+Array.from({length:10},(_,i)=>{
          const n=i+1,shared=gear[n],outfit=shared||n===10,has=(shared?hi:t.level)>=n;
          const tag=outfit?'button':'div';
          return '<'+tag+(outfit?' data-bond-gear="'+n+'"':'')+' class="'+(has?'active':'')+'"><small>Lv.'+n+'</small><b>'+
            reward(n,p.id)+'</b><span>'+(has?'已获得':shared?'任一雀士':'未解锁')+(outfit?' ›':'')+'</span></'+tag+'>';
        }).join('')+'</div><p class="bond-note">花信、星河装扮全员共用。故事、纪念卡和 10 级称号由每位雀士单独解锁。</p>';
      }else if(t.level<need){
        content.innerHTML='<div class="bond-letter sealed"><small>来自'+p.name+'的'+(part===2?'纪念卡':'信笺')+'</small>'+
          '<b>Lv.'+need+' 开启'+(part===2?'纪念卡':'故事'+tabs[part])+'</b><span>还需 '+(Mastery.xpFor(need)-t.xp)+' 经验</span></div>';
      }else if(part===2){
        content.innerHTML='<div class="bond-souvenir"><div><small>同行纪念卡 · '+p.school+'</small><h3>'+letter.keepsake+'</h3>'+
          '<b>'+p.name+'　Lv.'+t.level+'</b><span>出场 '+r.hands+' 局　和牌 '+r.wins+' 次</span>'+
          '<span>「'+p.skill+'」生效 '+r.applied+' 次</span></div><div>'+characterPortrait(p)+'</div></div>'+
          '<button data-bond-gear="10" class="bond-prize">'+(t.level===10?'前往佩戴专属称号':'预览 10 级称号')+'　›</button>';
      }else{
        content.innerHTML='<article class="bond-paper"><header>'+SchoolArt(p).crest+letter.keepsake+'　·　'+tabs[part]+'</header><p>'+
          letter[part===0?'chapter1':'chapter2']+'</p></article>';
      }
    }
    function render(){
      const p=person,s=SchoolArt(p),t=level(p),isPin=Club.pin()===p.id;
      selector.value=p.id;
      root.style.setProperty('--bond-ink',s.color);
      root.style.setProperty('--bond-night',s.dark);
      const pct=t.next?100*(t.xp-t.floor)/(t.next-t.floor):100;
      const goal=t.next?'再得 '+(t.next-t.xp)+' 经验 · '+(gear[t.level+1]&&hi>t.level?'升至 Lv.'+(t.level+1):reward(t.level+1,p.id)):'已满级 · '+Letters.get(p.id).keepsake;
      el('bondCover').innerHTML='<div class="bond-hero"><div class="bond-person"><small>'+s.crest+p.school+'</small>'+
        '<h3>'+p.name+' <em>Lv.'+t.level+'</em></h3><p>'+t.title+'　'+t.xp+' 经验</p>'+
        '<div class="bond-progress"><i style="width:'+pct+'%"></i></div><small>'+goal+'</small></div>'+
        '<button type="button" class="bond-photo" data-gallery="'+p.id+'" aria-label="查看'+p.name+'立绘与技能">'+characterPortrait(p)+'</button></div>'+
        '<div class="bond-buttons"><button data-bond-pin class="'+(isPin?'btn-glass':'btn-gold')+'">'+(isPin?'恢复跟随阵容':'设为看板娘')+'</button>'+
        '<button data-bond-talk class="btn-glass">互动问候</button></div><div id="bondNotice" role="status"></div>';
      notice();
      page();
    }
    function notice(text){
      const id=Club.pin();
      el('bondNotice').textContent=text||(id?'当前看板娘 · '+actors.get(id).name:'当前看板娘跟随出战阵容');
    }
    function select(p){
      turn=0;
      person=p;part=0;render();
      el('sheet-body').scrollTop=0;
    }
    el('bondSchool').onchange=e=>{
      pool=CHARS.filter(p=>!e.target.value||p.school===e.target.value);
      list();select(pool.includes(person)?person:pool[0]);
    };
    selector.onchange=()=>select(actors.get(selector.value));
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.dataset.gallery)return;
      app.sound();
      const d=b.dataset;
      if(d.bondStep){
        select(pool[(pool.indexOf(person)+Number(d.bondStep)+pool.length)%pool.length]);
      }else if(d.bondTab){
        part=Number(d.bondTab);page();
        el('bondTabs').children[part].focus({preventScroll:true});
      }else if(d.bondGear){
        const [_,category,key]=gear[d.bondGear]||['','title','bond:'+person.id];
        Wardrobe.open(opener,category,key);
      }else if(b.hasAttribute('data-bond-pin')){
        const pin=Club.pin()===person.id?null:person.id;
        const saved=Club.set({pin,quiet:false});
        app.paintHost();
        render();
        notice((pin?'已设为看板娘 · '+person.name:'已恢复跟随阵容')+(saved?'':' · 仅本次有效'));
        root.querySelector('[data-bond-pin]').focus({preventScroll:true});
      }else if(b.hasAttribute('data-bond-talk')){
        const msgs=lines(person,level(person).level,data,new Date().getHours(),document.documentElement.dataset.room);
        notice('「'+msgs[turn++%msgs.length]+'」');
      }
    };
    list();render();
    if(initialPart)el('bondTabs').scrollIntoView({block:'nearest'});
  }
  return {greet,next,quiet,open,reward};
})();

Club.start();