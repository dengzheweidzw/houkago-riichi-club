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
