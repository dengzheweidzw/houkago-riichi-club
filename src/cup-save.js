// Keep tournament progress, the current table and its trophies in one slot.
// A completed final and its award are written together, including on retry.
const CupSave=(()=>{
  const key='saki.after.school.nationals.v1';
  const schools=new Map(ROSTER.map(r=>[r.id,r.school]));
  const limit=100;
  let current,baseJSON,ok=true;
  const copy=value=>JSON.parse(JSON.stringify(value));
  const sameTeam=(team,other)=>team.every((id,i)=>id===other[i]);
  const teamOf=(team,school)=>Array.isArray(team)&&team.length===5&&new Set(team).size===5&&
    team.every(id=>schools.get(id)===school);
  const home=cup=>schools.get(cup.team[0]);
  const sameCup=(a,b)=>home(a)===home(b)&&a.seed===b.seed&&a.skillMode===b.skillMode&&
    a.stage===b.stage&&a.status===b.status&&JSON.stringify(a.history)===JSON.stringify(b.history);
  const schoolNames=Nationals.orders.map(team=>schools.get(team[0]));
  // Six possible finishes: final places 1–4, semifinal exit, first round exit.
  // Roll the oldest entries into counters without rounding win rates or
  // sacrificing a school's best result when its last detailed entry expires.
  const counters=()=>schoolNames.map(()=>[0,0,0,0,0,0]);
  function count(rows,cup){
    const school=home(cup);
    const finish=cup.stage===2?cup.history[2].main.findIndex(r=>r.school===school):5-cup.stage;
    rows[schoolNames.indexOf(school)][finish]++;
  }
  function archive(includeEntries=true){
    const {entries,older}=read().archive||{entries:[],older:counters()};
    const rows=copy(older);
    for(const {cup} of entries)count(rows,cup);
    const sum=values=>values.reduce((a,b)=>a+b,0);
    return {entries:includeEntries?copy(entries):[],schools:schoolNames.map((school,i)=>{
      const r=rows[i];
      return {school,played:sum(r),wins:r[0],best:r.findIndex(n=>n>0)+1,finals:sum(r.slice(0,4))};
    })};
  }
  function addEntry(slot,cup,teams,at){
    const {entries,older}=slot.archive||{entries:[],older:counters()};
    const next=[{at,cup,teams},...entries],rows=copy(older);
    if(next.length>limit)count(rows,next.pop().cup);
    return {entries:next,older:rows};
  }
  // Old saves have just the last draw and its last lineup. Earlier orders
  // and non-winning dates were never stored. Unknown fields stay null.
  function upgrade(slot){
    const {cup,awards}=slot;
    if(!cup||cup.status==='ready'||slot.archive)return slot;
    const teams=Array(cup.stage).fill(null).concat([cup.team]);
    const at=cup.status==='champion'?awards.find(a=>a.school===home(cup)).at:null;
    return {...slot,archive:addEntry(slot,cup,teams,at)};
  }
  function validArchive(data){
    const {cup,previous,archive,awards}=data;
    if(previous!==undefined&&(!Array.isArray(previous)||cup?.status!=='ready'||previous.length!==cup.stage||
       !previous.every(t=>t===null||teamOf(t,home(cup)))))return false;
    if(archive===undefined)return true;
    const {entries,older}=archive||{};
    if(!Array.isArray(entries)||!entries.length||entries.length>limit||
       !Array.isArray(older)||older.length!==schoolNames.length||
       !older.every(row=>Array.isArray(row)&&row.length===6&&row.every(n=>Number.isSafeInteger(n)&&
         n>=0&&n<=1e9&&(!n||entries.length===limit))))return false;
    const rows=copy(older),checked=new Set();
    for(const entry of entries){
      const {cup:c,teams,at}=entry||{};
      if(!Nationals.valid(c)||c.status==='ready'||!Array.isArray(teams)||teams.length!==c.stage+1||
         !teams.every(t=>t===null||teamOf(t,home(c)))||!teams[c.stage]||!sameTeam(c.team,teams[c.stage])||
         at!==null&&(!Number.isSafeInteger(at)||at<=0||at>8.64e15))return false;
      const school=home(c);
      if(c.status==='champion'&&!checked.has(school)){
        const a=awards.find(a=>a.school===school);
        if(!a||a.score!==c.history[2].main[0].score||a.at!==at||!sameTeam(a.team,c.team))return false;
        checked.add(school);
      }
      count(rows,c);
    }
    if(cup&&cup.status!=='ready'&&(!sameCup(cup,entries[0].cup)||!sameTeam(cup.team,entries[0].cup.team)))return false;
    return rows.every((row,i)=>row[0]<=(awards.find(a=>a.school===schoolNames[i])?.wins||0));
  }
  function validTable(cup,s){
    if(!cup||s?.nationalStage!==cup.stage||s.phase==='over'||!Nationals.matches(cup,s)||
       !Records.validGame(s,cup.stage)||!s.handStartScores||!s.matchId||typeof s.matchId!=='string'||
       !Number.isInteger(s.rng)||s.rng<0||s.rng>0xffffffff||
       s.roundHistory?.length!==s.roundIndex+Number(s.phase==='result'))return false;
    // A team leg starts on the preceding four balances. Riichi deposits are
    // already deducted, while the settlement delta only includes payments.
    let scores=[100000,100000,100000,100000];
    for(let leg=0;leg<s.roundHistory.length;leg++){
      const r=s.roundHistory[leg];
      if(r.roundIndex!==leg||r.honba!==0||r.dealer!==(s.initialDealer+leg)%4||
         !r.delta||!r.characters||!Number.isInteger(r.sticks)||r.sticks<0||r.sticks>4*(leg+1)||
         r.scores.reduce((sum,n)=>sum+n,1000*r.sticks)!==400000||
         s.teams.some((t,i)=>r.characters[i]!==t[leg]||r.scores[i]%100||r.scores[i]!==scores[i]+r.delta[i]))return false;
      if(leg<s.roundIndex)scores=r.scores;
    }
    const last=s.roundHistory.at(-1);
    if(s.result&&(last.sticks!==s.sticks||s.players.some((p,i)=>p.score!==last.scores[i])))return false;
    return s.players.every((p,i)=>s.handStartScores[i]===scores[i]&&
      p.score===scores[i]-(p.riichi?1000:0)+(s.result?.delta[i]||0));
  }
  function valid(data){
    if(!data||typeof data!=='object'||Array.isArray(data))return false;
    const {cup,game,awards,felt}=data;
    if(game===null?cup!==null&&!Nationals.valid(cup):!validTable(cup,game))return false;
    if(!Array.isArray(awards)||awards.length>Nationals.orders.length)return false;
    const won=new Set();
    for(const a of awards){
      if(!a||typeof a.school!=='string'||won.has(a.school)||!teamOf(a.team,a.school)||
         !Number.isInteger(a.score)||a.score<100000||a.score>2000000||a.score%100!==0||
         !Number.isSafeInteger(a.wins)||a.wins<1||!Number.isSafeInteger(a.at)||a.at<=0||a.at>8.64e15)return false;
      won.add(a.school);
    }
    if(felt!==null&&!won.has(felt))return false;
    if(cup?.status==='champion'){
      const champion=cup.history[2].main[0];
      const award=awards.find(a=>a.school===champion.school);
      if(!award||award.score!==champion.score||award.team.some((id,i)=>id!==cup.team[i]))return false;
    }
    return validArchive(data);
  }
  function read(){
    if(current)return current;
    current={cup:null,game:null,awards:[],felt:null};
    try{
      const raw=localStorage.getItem(key);
      if(raw!==null){
        const data=JSON.parse(raw);
        if(valid(data))current=upgrade(data);
        else ok=false;
      }
    }catch{ok=false}
    return current;
  }
  // Cache the immutable part between draws. A turn validates and snapshots
  // only the live game. Keep a single localStorage commit for atomic restores.
  function write(gameJSON){
    if(!baseJSON)baseJSON=JSON.stringify({...current,game:undefined}).slice(0,-1);
    const json=baseJSON+',"game":'+gameJSON+'}';
    try{localStorage.setItem(key,json);ok=true}
    catch{ok=false}
    return true;
  }
  function store(data){
    if(!valid(data))return false;
    current=copy(data);
    baseJSON=undefined;
    return write(JSON.stringify(current.game));
  }
  function register(cup){
    if(cup?.status!=='ready'||!Nationals.valid(cup))return false;
    const slot=read();
    if(cup.stage&&(!slot.cup||slot.game||!sameCup(cup,slot.cup)))return false;
    return store({...slot,cup,game:null,previous:cup.stage?slot.previous:undefined});
  }
  function save(game){
    const slot=read();
    if(!game||slot.game&&slot.game.matchId!==game.matchId||!validTable(slot.cup,game))return false;
    const gameJSON=JSON.stringify(game);
    slot.game=JSON.parse(gameJSON);
    return write(gameJSON);
  }
  function finish(game){
    const slot=read();
    if(!slot.game||game?.phase!=='over'||slot.game.matchId!==game.matchId||
       !validTable(slot.cup,{...game,phase:'result'})||!game.result.final)return false;
    const cup=Nationals.finish(slot.cup,game);
    const teams=[...(slot.previous||Array(slot.cup.stage).fill(null)),cup.team];
    if(cup.status==='ready')return store({...slot,cup,game:null,previous:teams});
    const at=Date.now();
    let awards=slot.awards;
    if(cup.status==='champion'){
      const {school,score}=cup.history[2].main[0];
      const wins=1+(awards.find(a=>a.school===school)?.wins||0);
      awards=[{school,team:cup.team,score,wins,at},...awards.filter(a=>a.school!==school)];
    }
    return store({cup,game:null,awards,felt:slot.felt,archive:addEntry(slot,cup,teams,at)});
  }
  function equip(felt){return store({...read(),felt})}
  // Called only after all keys in a confirmed backup restore were written.
  function reload(){current=baseJSON=undefined;ok=true}
  return {register,save,finish,equip,valid,reload,archive,
    get data(){return copy(read())},
    get awards(){return copy(read().awards)},
    get felt(){return read().felt},
    get ok(){read();return ok}
  };
})();
