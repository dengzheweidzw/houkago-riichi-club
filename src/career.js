// Extensions live in the ordinary records backup. Reuse a distinct first-winning
// hand from the old yaku book once, even if several entries were lit by it.
const Career=(()=>{
  const limit=500;
  const numbers=['legacyHands','tsumo','ron','yakuman','counted','fastest','gain','comeback','run','bestRun','quick'];
  const units=w=>w.limit==='累计役满'?0:w.limit==='役满'?1:
    typeof w.limit==='string'&&/^[1-9]\d*倍役满$/.test(w.limit)?parseInt(w.limit,10):null;
  const roster=new Set(ROSTER.map(r=>r.id));
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const stamp=n=>nat(n)&&n<=8640000000000000;
  const tiles=a=>Array.isArray(a)&&a.length<=14&&a.every(t=>nat(t)&&t<34);
  const str=(s,length)=>typeof s==='string'&&s.length<=length;
  function valid(c){
    if(!c||!numbers.every(k=>nat(c[k]))||!str(c.ordinary,512)||!str(c.cup,512)||c.run>c.bestRun||
       !Array.isArray(c.hall)||c.hall.length>limit||c.hall.length>c.yakuman+c.counted)return false;
    for(const key of ['gain','fastest','comeback','quick']){
      const info=c[key+'Info'];
      if(!c[key]){
        if(info!==null)return false;
      }else if(!info||!roster.has(info.role)||!stamp(info.at)||!str(info.stage,120))return false;
    }
    let counted=0;
    for(const w of c.hall){
      if(!w||!stamp(w.at)||!roster.has(w.role)||!['tsumo','ron'].includes(w.type)||!nat(w.points)||
        !str(w.stage,120)||!str(w.limit,24)||units(w)===null||units(w)>100||!nat(w.han)||!tiles(w.hand)||
        !nat(w.tile)||w.tile>=34||!Array.isArray(w.melds)||w.melds.length>4||
        w.melds.some(m=>!tiles(m)||m.length<3||m.length>4)||w.hand.length+3*w.melds.length!==13||
        !Array.isArray(w.yaku)||!w.yaku.length||w.yaku.length>40||!w.yaku.every(n=>str(n,48)))return false;
      if(!units(w))counted++;
    }
    return counted<=c.counted&&c.hall.length-counted<=c.yakuman;
  }
  function ensure(data){
    if(data.career)return data.career;
    const c={...Object.fromEntries(numbers.map(k=>[k,0])),legacyHands:data.hands,
      gainInfo:null,fastestInfo:null,comebackInfo:null,quickInfo:null,ordinary:'',cup:'',hall:[]};
    // The old book has no reliable totals for stacked hands. Only count
    // distinct, verifiable examples. Never guess the round or a missing score.
    const seen=new Set();
    for(const {first:w} of Object.values(data.collection)){
      if(units(w)===null)continue;
      const card={at:w.at,role:w.role,points:w.points,type:w.type,hand:w.hand,melds:w.melds,tile:w.tile,
        yaku:w.yaku,limit:w.limit,stage:'旧版图鉴',han:0};
      const key=JSON.stringify(card);
      if(seen.has(key))continue;
      seen.add(key);
      const candidate={...c,hall:[card],yakuman:1,counted:1};
      if(!valid(candidate))continue;
      if(units(w))c.yakuman++;
      else c.counted++;
      c.hall.push(card);
    }
    c.hall.sort((a,b)=>b.at-a.at);
    c.counted=Math.max(c.counted,data.collection['累计役满']?.count||0);
    return data.career=c;
  }
  const slot=s=>Number.isInteger(s.nationalStage)?'cup':'ordinary';
  function capture(c,s,row,win){
    const r=s.result,p=s.players[0];
    const info={at:row.at,role:p.character,stage:row.stage};
    const records=[];
    function mark(key,title,value){
      if(!Number.isSafeInteger(value)||value<=0)return;
      if(c[key]&&((key==='fastest'||key==='quick')?value>=c[key]:value<=c[key]))return;
      if(c[key]||key==='comeback')records.push(title);
      c[key]=value;
      c[key+'Info']=info;
    }
    // This survives a long pause in one slot while the other slot cycles
    // through more hands than fit in the recent replay list.
    c[slot(s)]=row.id.slice(0,512);
    c.run=win?c.run+1:0;
    c.bestRun=Math.max(c.bestRun,c.run);
    mark('gain','单局净得',row.net);
    if(r.final&&s.handStartScores&&Game.rankOrder(s)[0]===0){
      mark('comeback','末局逆转',Math.max(...s.handStartScores)-s.handStartScores[0]);
    }
    if(win){
      // Match the turn convention used for replay decisions: one more
      // than the number of discards by the player, including called tiles.
      if(win.type==='ron'||win.type==='tsumo')mark('quick','最快和牌',p.river.length+1);
      if(win.type==='tsumo'){c.tsumo++;mark('fastest','最快自摸',p.drawCount)}
      if(win.type==='ron')c.ron++;
      const n=units(win);
      if(n!==null){
        if(n)c.yakuman++;
        else c.counted++;
        c.hall.unshift({...win,stage:row.stage,han:r.scoring.han});
        if(c.hall.length>limit)c.hall.pop();
        records.push('役满入馆');
      }
    }
    return records;
  }
  return {limit,ensure,valid,slot,capture,units};
})();
