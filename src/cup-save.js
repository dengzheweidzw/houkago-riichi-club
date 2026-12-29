// Keep tournament progress, the current table and its trophies in one slot.
// A completed final and its award are written together, including on retry.
const CupSave=(()=>{
  const key='saki.after.school.nationals.v1';
  const schools=new Map(ROSTER.map(r=>[r.id,r.school]));
  let current,ok=true;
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
      if(!a||typeof a.school!=='string'||won.has(a.school)||!Array.isArray(a.team)||a.team.length!==5||
         new Set(a.team).size!==5||!a.team.every(id=>schools.get(id)===a.school)||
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
    return true;
  }
  function read(){
    if(current)return current;
    current={cup:null,game:null,awards:[],felt:null};
    try{
      const raw=localStorage.getItem(key);
      if(raw!==null){
        const data=JSON.parse(raw);
        if(valid(data))current=data;
        else ok=false;
      }
    }catch{ok=false}
    return current;
  }
  function store(data){
    if(!valid(data))return false;
    const json=JSON.stringify(data);
    // Do not let a subsequent Game.next mutate a pending result via aliasing.
    current=JSON.parse(json);
    try{localStorage.setItem(key,json);ok=true}
    catch{ok=false}
    return true;
  }
  function register(cup){
    return cup?.status==='ready'&&store({...read(),cup,game:null});
  }
  function save(game){
    const slot=read();
    if(!slot.cup||!game||slot.game&&slot.game.matchId!==game.matchId)return false;
    return store({...slot,game});
  }
  function finish(game){
    const slot=read();
    if(!slot.cup||game?.phase!=='over'||slot.game&&slot.game.matchId!==game.matchId||
       !validTable(slot.cup,{...game,phase:'result'})||!game.result.final)return false;
    const cup=Nationals.finish(slot.cup,game);
    let awards=slot.awards;
    if(cup.status==='champion'){
      const {school,score}=cup.history[2].main[0];
      const wins=1+(awards.find(a=>a.school===school)?.wins||0);
      awards=[{school,team:cup.team,score,wins,at:Date.now()},...awards.filter(a=>a.school!==school)];
    }
    return store({...slot,cup,game:null,awards});
  }
  function equip(felt){return store({...read(),felt})}
  // Called only after all keys in a confirmed backup restore were written.
  function reload(){current=undefined;ok=true}
  return {register,save,finish,equip,valid,reload,
    get data(){return JSON.parse(JSON.stringify(read()))},
    get felt(){return read().felt},
    get ok(){read();return ok}
  };
})();
