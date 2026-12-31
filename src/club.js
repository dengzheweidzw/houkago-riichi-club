// A separate local slot keeps practice answers and cosmetics out of the match RNG.
// Only the pinned id is needed before the second script bundle has loaded.
const Club=(()=>{
  const key='saki.after.school.club.v1';
  const ids=new Set(ROSTER.map(r=>r.id));
  const empty=()=>({pin:null,quiet:false,gear:null,daily:null});
  const el=id=>document.getElementById(id);
  let pending=null,ready=false,host,refreshTimer;
  function raw(){
    if(pending)return JSON.parse(pending);
    try{return JSON.parse(localStorage.getItem(key))}catch{return null}
  }
  function pin(){
    const id=raw()?.pin;
    return ids.has(id)?id:null;
  }
  function valid(s){
    return !!s&&typeof s==='object'&&Object.keys(s).length===4&&
      (s.pin===null||ids.has(s.pin))&&typeof s.quiet==='boolean'&&
      Wardrobe.valid(s.gear)&&Daily.valid(s.daily);
  }
  function read(){
    const s=raw();
    if(!s||typeof s!=='object')return empty();
    // An unreadable exercise should never reset an otherwise valid outfit.
    return {pin:ids.has(s.pin)?s.pin:null,quiet:s.quiet===true,
      gear:Wardrobe.valid(s.gear)?s.gear:null,daily:Daily.valid(s.daily)?s.daily:null};
  }
  function set(changes){
    const next={...read(),...changes};
    if(!valid(next))throw Error('Invalid club selection');
    const encoded=JSON.stringify(next);
    try{localStorage.setItem(key,encoded);pending=null}
    catch{pending=encoded}
    if(ready&&changes.daily)dailyStatus(next.daily);
    return pending===null;
  }
  function dailyStatus(data){
    const {done,wrong}=Daily.summary(data);
    el('clubDaily').textContent=done===3?(wrong?'错题 '+wrong+' 道':'今日完成'):'今日 '+done+' / 3';
  }
  function update(person){
    host=person;
    if(ready)Bonds.greet(person);
  }
  function refresh(){
    if(!ready)return;
    const rows=Wardrobe.collection();
    const {owned,total}=Wardrobe.count(rows);
    el('clubWardrobe').textContent='已收集 '+owned+' / '+total;
    dailyStatus(read().daily);
    Wardrobe.apply(rows);
    app.paintHost();
    clearTimeout(refreshTimer);
    schedule();
  }
  function schedule(){
    const next=new Date();
    next.setHours(24,0,0,80);
    refreshTimer=setTimeout(()=>{dailyStatus(read().daily);schedule()},Math.max(1000,next-Date.now()));
  }
  function start(){
    ready=true;
    refresh();
    window.addEventListener('storage',e=>{
      if(e.key===key||e.key===null)refresh();
    });
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden)dailyStatus(read().daily);
    });
  }
  function wire(){
    const entries={
      openDaily:b=>Daily.open(b),
      openWardrobe:b=>Wardrobe.open(b),
      openBonds:b=>Bonds.open(b,host.id),
      greetHost:()=>Bonds.next(),hostLine:()=>Bonds.next(),
      hostQuiet:()=>Bonds.quiet()
    };
    for(const [id,action] of Object.entries(entries)){
      el(id).onclick=()=>{app.sound();app.enterTable(()=>action(el(id)))};
    }
  }
  return {key,read,set,valid,pin,wire,update,start,refresh,get unsaved(){return !!pending},reload(){pending=null}};
})();
