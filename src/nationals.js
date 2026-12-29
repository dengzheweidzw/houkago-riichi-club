// An event stores just its draw, roster and the completed standings. The live
// table is a regular five-hand team game, kept separately by the caller.
const Nationals=(()=>{
  const names=Object.freeze(['预选赛','半决赛','决赛']);
  const levels=['casual','advanced','expert'];
  const orders=Object.freeze([
    ['yuuki','mako','hisa','nodoka','saki'],['jun','tomoki','hajime','touka','koromo'],
    ['mihoko','miharu','seika','sumiyo','kana'],['kuro','yuu','ako','arata','shizuno'],
    ['teru','takami','sumire','seiko','awai'],['toki','izumi','sera','hiroko','ryuuka'],
    ['mutsuki','kaori','satomi','momoko','yumi'],['komaki','tomoe','haru','hatsumi','kasumi'],
    ['suzu','yuuko','hiroe','kinue','kyouko'],['shiromi','aislinn','kurumi','sae','toyone']
  ].map(Object.freeze));
  const schools=new Map(ROSTER.map(c=>[c.id,c.school]));
  const home=c=>schools.get(c.team[0]);
  const rosters=new Map(orders.map(ids=>[schools.get(ids[0]),ids]));
  const size=(array,n)=>Array.isArray(array)&&array.length===n;
  const points=n=>Number.isInteger(n)&&Math.abs(n)<=2000000&&n%100===0;

  // Private streams keep drawing lots and projecting the other court separate
  // from the live wall. The first draw of a game seed also yields the starting
  // dealer, so the lobby can verify ties before the table bundle has loaded.
  function hash(text){
    let h=2166136261;
    for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
    return h>>>0;
  }
  function stream(text){
    let h=hash(text);
    return limit=>{
      h=(h+0x6d2b79f5)>>>0;
      let n=Math.imul(h^(h>>>15),h|1);
      n^=n+Math.imul(n^(n>>>7),n|61);
      return Math.floor(((n^(n>>>14))>>>0)*limit/4294967296);
    };
  }
  const gameSeed=c=>'cup-'+(c.stage+1)+'-'+hash(c.seed).toString(36);
  function create({team,seed,skillMode}){
    const c={team:team?.slice(),seed,skillMode,stage:0,status:'ready',history:[]};
    if(!valid(c))throw Error('请检查校队阵容、牌山种子和技能模式。');
    return c;
  }
  function field(c){
    const school=home(c);
    if(c.stage===0){
      const rest=[...rosters.keys()].filter(s=>s!==school);
      const draw=stream('draw|'+c.seed);
      for(let i=rest.length-1;i>0;i--){
        const j=draw(i+1);
        [rest[i],rest[j]]=[rest[j],rest[i]];
      }
      return {main:[school,...rest.slice(0,3)],other:rest.slice(3,7),byes:rest.slice(7)};
    }
    const last=c.history[c.stage-1];
    const a=last.main.map(r=>r.school),b=last.other.map(r=>r.school);
    let main,other;
    if(c.stage===1){
      // Split the two winners and the two byes, crossing over second places.
      const [x,y]=field({...c,stage:0}).byes;
      main=[a[0],b[1],a[2],x];
      other=[b[0],a[1],b[2],y];
      if(!main.includes(school))[main,other]=[other,main];
    }else{
      main=[a[0],b[1],b[0],a[1]];
      other=[];
    }
    const i=main.indexOf(school);
    return {main:main.slice(i).concat(main.slice(0,i)),other,byes:[]};
  }
  function options(c){
    if(c.status!=='ready')throw Error('本届全国大赛已结束。');
    return {mode:'team',randomStart:true,skillMode:c.skillMode,difficulty:levels[c.stage],seed:gameSeed(c),
      teams:field(c).main.map((school,i)=>(i===0?c.team:rosters.get(school)).slice())};
  }

  // Off-screen standings only. Each leg transfers a standard payment between
  // two schools or splits it across the table. No hidden live cards are used.
  function simulate(c,other){
    if(!other.length)return [];
    const pick=stream('other|'+c.stage+'|'+c.seed),first=pick(4);
    const scores=other.map(()=>100000);
    for(let leg=0;leg<5;leg++){
      if(pick(6)===0)continue;
      const dealer=(first+leg)%4,winner=pick(4);
      const base=[240,480,800,960,1280,1920,2000,2000,3000,4000][pick(10)];
      const tsumo=pick(3)===0,from=(winner+1+pick(3))%4;
      for(let i=0;i<4;i++){
        if(i===winner||!tsumo&&i!==from)continue;
        const factor=tsumo?(winner===dealer||i===dealer?2:1):(winner===dealer?6:4);
        const payment=Math.ceil(base*factor/100)*100;
        scores[i]-=payment;
        scores[winner]+=payment;
      }
    }
    return [0,1,2,3].map(i=>(i+first)%4).sort((a,b)=>scores[b]-scores[a])
      .map(i=>({school:other[i],score:scores[i]}));
  }
  function outcome(c,main){
    const place=main.findIndex(r=>r.school===home(c))+1;
    if(c.stage===2)return place===1?'champion':'placed';
    return place<=3-c.stage?'ready':'eliminated';
  }
  function valid(c){
    if(!size(c?.team,5)||!rosters.get(home(c))?.every(id=>c.team.includes(id))||
       typeof c.seed!=='string'||!c.seed.trim()||c.seed.length>64||
       !['standard','classic','super'].includes(c.skillMode)||![0,1,2].includes(c.stage)||
       !size(c.history,c.stage+Number(c.status!=='ready')))return false;
    // Reconstruct each draw using only previously verified tables. An
    // eliminated school cannot reappear and simulated scores cannot change.
    let status='ready';
    for(let stage=0;stage<c.history.length;stage++){
      const result=c.history[stage],cup={...c,stage};
      if(status!=='ready'||result?.stage!==stage||!size(result.main,4))return false;
      const {main,other}=field(cup);
      const first=stream(gameSeed(cup))(4);
      let total=0,last=Infinity,priority=-1;
      for(const row of result.main){
        if(!rosters.has(row?.school))return false;
        const seat=main.indexOf(row.school);
        const tie=(seat-first+4)%4;
        if(seat<0||!points(row.score)||row.score>last||row.score===last&&tie<=priority)return false;
        main[seat]=null;
        total+=row.score;
        last=row.score;priority=tie;
      }
      const projected=simulate(cup,other);
      if(total!==400000||!size(result.other,other.length)||projected.some((row,i)=>
        row.school!==result.other[i]?.school||row.score!==result.other[i]?.score))return false;
      status=outcome(cup,result.main);
    }
    return c.status===status;
  }
  function matches(c,s){
    if(!valid(c)||c.status!=='ready'||s?.mode!=='team'||!size(s.teams,4)||!size(s.players,4)||
       (s.nationalStage!==undefined&&s.nationalStage!==c.stage)||
       !['draw','discard','react','result','over'].includes(s.phase)||
       ![0,1,2,3,4].includes(s.roundIndex)||!Number.isInteger(s.sticks)||s.sticks<0||s.sticks>20||
       s.randomStart!==true||s.initialDealer!==stream(gameSeed(c))(4)||
       s.dealer!==(s.initialDealer+s.roundIndex)%4||s.honba!==0||
       s.skillMode!==c.skillMode||s.skills!==(c.skillMode!=='standard')||
       s.difficulty!==levels[c.stage]||s.seed!==gameSeed(c))return false;
    if(s.phase==='over'&&s.roundIndex!==4)return false;
    if(s.phase==='result'||s.phase==='over'){
      if(s.result?.final!==(s.roundIndex===4)||s.result.final&&s.sticks!==0)return false;
    }else if(s.result!=null)return false;
    const teams=options(c).teams;
    let total=s.sticks*1000;
    for(let i=0;i<4;i++){
      const p=s.players[i];
      if(!size(s.teams[i],5)||teams[i].some((id,j)=>s.teams[i][j]!==id)||
         p?.character!==teams[i][s.roundIndex]||!points(p.score))return false;
      total+=p.score;
    }
    return total===400000;
  }
  function finish(c,s){
    if(s?.phase!=='over'||!matches(c,s))throw Error('这场比赛尚未结束或不属于本届赛程。');
    const {main,other}=field(c);
    const ranked=Game.rankOrder(s).map(i=>({school:main[i],score:s.players[i].score}));
    const status=outcome(c,ranked);
    const history=c.history.map(row=>({stage:row.stage,main:row.main.map(r=>({...r})),other:row.other.map(r=>({...r}))}));
    history.push({stage:c.stage,main:ranked,other:simulate(c,other)});
    return {...c,team:c.team.slice(),history,status,stage:c.stage+Number(status==='ready')};
  }
  return {names,orders,create,field,options,finish,valid,matches};
})();
