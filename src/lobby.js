const CHARS=ROSTER.map(c=>({...c}));
const embeddedArt=/*__ART__*/null;
function portraitURL(encoded){
 try {const raw=atob(encoded), bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))}
 catch{return 'data:image/webp;base64,'+encoded}
}
if(embeddedArt){
 CHARS.forEach(c=>{c.img=portraitURL(embeddedArt[c.id])});
}
function characterPortrait(c, imageClass=''){
 const attributes=' data-portrait="'+c.id+'" class="'+imageClass+'" alt="" draggable="false"';
 if(!window.onlineArt)return '<img'+attributes+' src="'+c.img+'">';
 const asset='assets/'+c.id;
 return '<picture class="character-art"><source type="image/avif" srcset="'+asset+'.avif"><img'+attributes+' src="'+asset+'-mini.webp"></picture>';
}
const app=(()=>{
 const $=id=>document.getElementById(id);
 const icons={
  search:'M16.5 16.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  shuffle:'M3 7h3c4 0 8 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 4-3 6-6m2-2c2-2 3-2 6-2m-3-4 4 4-4 4',
  book:'M3 5.5c3-1.2 6-.6 9 1.5 3-2.1 6-2.7 9-1.5V19c-3-1.2-6-.6-9 1.5-3-2.1-6-2.7-9-1.5ZM12 7v13',
  play:'M7 3.8 20 12 7 20.2Z',
  stats:'M4 20V10h4v10m2 0V4h4v16m2 0v-7h4v7M2 20h20',
  tiles:'M8 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1m-3 1h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm4 4 2 3-2 3-2-3Z',
  review:'M3 4v5h5M3.6 9a9 9 0 1 1-.1 6M10 8l6 4-6 4Z',
  archive:'M3 4h18v5H3ZM5 9v11h14V9m-9 4h4',
  up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
  sliders:'M3 7h5m5 0h8M3 17h10m5 0h3M8 4v6m5-3h-5m5 7v6m0-3h5',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m2.5-11a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l5 6m0-6-5 6',
  close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5 11-11',arrow:'M3 12h16m-6-6 6 6-6 6',
  flower:'M12 4c2-5 7-1 5 4 5-2 9 3 4 6l-4 1c2 6-3 9-6 4l-1-2c-3 5-9 2-7-2l3-3c-6-1-6-7-1-7l5 2Z',
  scan:'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m3-3 3-4 3 5 4-6',
  bolt:'M14 2 4 14h7l-1 8L21 9h-8Z',
  moon:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12ZM16 4v4m-2-2h4'
 };
 const icon=n=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+(icons[n]||icons.flower)+'"/></svg>';
 const saveKey='saki.after.school.match.v1', prefKey='saki.after.school.preferences.v1';
 function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 const storedPrefs=read(prefKey)||{};
 const seatNames=['自己','下家','对家','上家'];
 const lookup=id=>CHARS.find(c=>c.id===id);
 let saved=read(saveKey), sheetType='', guidePage=0, focusReturn=null, audio=null, storageOK=true;
 const schools=[...new Set(CHARS.map(c=>c.school))];
 const draftGroups=[
  {key:'0',label:'全部 '+CHARS.length,members:CHARS},
  ...schools.map((school,i)=>({key:String(i+1),label:school,members:CHARS.filter(c=>c.school===school)}))
 ];
 const playstyles=[...new Set(CHARS.map(c=>c.playstyle))];
 let editSeat=0, draftGroup=draftGroups[0], draftStyle='', draftQuery='', previewId='';
 function normalizeSeats(list,lead){
  const ids=[], candidates=[...(Array.isArray(list)?list:[]),lead,'saki','nodoka','yuuki','koromo',...CHARS.map(c=>c.id)];
  for(const id of candidates)if(lookup(id)&&!ids.includes(id)){ids.push(id);if(ids.length===4)break}
  return ids;
 }
 const modes={single:'一局战',east:'东风战',team:'团体战'};
 const skillModes={standard:'标准',classic:'经典',super:'超能力'};
 const difficulties={casual:'休闲',advanced:'进阶',expert:'专家'};
 const roles=['先锋','次锋','中坚','副将','大将'];
 // School membership comes from the roster. The initial order is independent of card release order.
 const startingOrders=Nationals.orders;
 function schoolOf(team){return lookup(team?.[0])?.school}
 function validTeam(team,school){
  return !!school&&Array.isArray(team)&&team.length===roles.length&&new Set(team).size===roles.length&&
   team.every(id=>lookup(id)?.school===school);
 }
 function validTeams(teams){
  return Array.isArray(teams)&&teams.length===4&&new Set(teams.map(schoolOf)).size===4&&
   teams.every(team=>validTeam(team,schoolOf(team)));
 }
 function defaultTeam(school){
  return startingOrders.find(team=>validTeam(team,school))?.slice()||
   CHARS.filter(c=>c.school===school).slice(0,roles.length).map(c=>c.id);
 }
 const pickOption=(choices,value,fallback)=>Object.keys(choices).includes(value)?value:fallback;
 const skillModeFor=s=>pickOption(skillModes,s.skillMode,s.skills===false?'standard':'classic');
 const difficultyFor=s=>pickOption(difficulties,s.difficulty,'advanced');
 const cleanSeed=value=>typeof value==='string'?value.trim().slice(0,64):'';
 const lineup=normalizeSeats(storedPrefs.lineup || (Array.isArray(saved?.players)?saved.players.map(p=>p?.character):null),storedPrefs.character);
 const defaultSchools=[...new Set([...lineup.map(id=>lookup(id).school),...schools])].slice(0,4);
 const skillMode=skillModeFor(storedPrefs);
 const cfg={
  ...Rooms.initial(storedPrefs),lineup,mode:pickOption(modes,storedPrefs.mode,'east'),
  teams:validTeams(storedPrefs.teams)?storedPrefs.teams:defaultSchools.map(defaultTeam),
  skillMode,skills:skillMode!=='standard',difficulty:difficultyFor(storedPrefs),seed:cleanSeed(storedPrefs.seed),
  randomStart:storedPrefs.randomStart!==false,sfx:storedPrefs.sfx===true,
  haptics:storedPrefs.haptics!==false,motion:storedPrefs.motion!==false,
  portraits:storedPrefs.portraits ?? (storedPrefs.motion!==false),
  cutins:storedPrefs.cutins!==false,winShow:storedPrefs.winShow!==false,banter:storedPrefs.banter!==false,voice:storedPrefs.voice!==false,
  music:storedPrefs.music!==false,ambience:storedPrefs.ambience!==false,
  musicVolume:Number.isInteger(storedPrefs.musicVolume)?Math.max(0,Math.min(100,storedPrefs.musicVolume)):35,
  voiceLanguage:storedPrefs.voiceLanguage==='ja'?'ja':'zh'
 };
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const motionEnabled=()=>cfg.motion&&!reducedMotion?.matches;
 const canVibrate=()=>typeof navigator.vibrate==='function';
 const pulses={
  selection:[8],discard:[18],chi:[12,24,16],pon:[14,24,20],meld:[12,24,18],
  kan:[15,24,15,28,24],riichi:[18,40,35],skill:[10,26,34],
  ron:[23,35,42],tsumo:[18,25,18,35,46],win:[23,35,42]
 };
 let vibratingUntil=0;
 function feedback(kind){
  const pulse=pulses[kind];
  if(!cfg.haptics||document.hidden||!canVibrate()||!pulse)return;
  try{
   if(navigator.vibrate(pulse)!==false)vibratingUntil=performance.now()+pulse.reduce((sum,ms)=>sum+ms,0);
  }catch{}
 }
 function stopVibration(){
  if(vibratingUntil>performance.now()&&canVibrate()){
   try{navigator.vibrate(0)}catch{}
  }
  vibratingUntil=0;
 }
 function syncMotion(){
  document.documentElement.dataset.motion=motionEnabled()?'full':'reduced';
  document.documentElement.dataset.portraits=cfg.portraits&&!reducedMotion?.matches?'live':'still';
  if(sheetType==='settings'||sheetType==='feedback')refreshSwitches();
 }
 syncMotion();
 if(reducedMotion?.addEventListener)reducedMotion.addEventListener('change',syncMotion);
 else reducedMotion?.addListener?.(syncMotion);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVibration()});
 window.addEventListener('pagehide',stopVibration);
 function valid(s){
  return !!s&&s.version===1&&Object.keys(modes).includes(s.mode)&&['draw','discard','react','result'].includes(s.phase)&&
   Number.isInteger(s.roundIndex)&&s.roundIndex>=0&&s.roundIndex<(s.mode==='team'?5:4)&&
   Array.isArray(s.players)&&s.players.length===4&&Array.isArray(s.wall)&&
   (s.mode!=='team'||validTeams(s.teams))&&
   s.players.every((p,i)=>Array.isArray(p?.hand)&&Array.isArray(p.calls)&&Array.isArray(p.river)&&Number.isFinite(p.score)&&
    lookup(p.character)&&(s.mode!=='team'||s.teams[i][s.roundIndex]===p.character));
 }
 if(!valid(saved)||saved.nationalStage!==undefined)saved=null;
 function remember(){try{localStorage.setItem(prefKey,JSON.stringify(cfg))}catch{}}
 function saveGame(s){if(s.phase==='over'){clearSave();return}saved=s;try{localStorage.setItem(saveKey,JSON.stringify(s));storageOK=true}catch{storageOK=false}}
 function clearSave(){saved=null;try{localStorage.removeItem(saveKey)}catch{}}
 function audioContext(){
  if(!cfg.sfx)return null;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;
   audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
   return audio;
  }catch{return null}
 }
 function sound(kind='tap',tier=0){
  if(!audioContext())return;
  try{
   const t=audio.currentTime;
   const tone=(freq,end,delay,tail,wave,vol)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=wave;o.frequency.setValueAtTime(freq,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+tail);g.gain.setValueAtTime(.0001,t+delay);g.gain.exponentialRampToValueAtTime(vol,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+tail);o.connect(g).connect(audio.destination);o.start(t+delay);o.stop(t+delay+tail+.008)};
   if(kind==='win'){
    const rank=Math.max(0,Math.min(5,Math.trunc(tier)||0));
    const melody=[523,659,784,1046,1318,1046,1318,1568,2093].slice(0,4+rank);
    melody.forEach((f,i)=>tone(f,f,.065*i,i===melody.length-1 ? .3+.045*rank : .2,'sine',.065));
    if(rank>=2)tone(261,261,0,.48+.06*rank,'triangle',.042);
    if(rank===5)[523,659,784].forEach(f=>tone(f,f,.53,.62,'sine',.03));
   }else if(kind==='skill'){[523,784].forEach((f,i)=>tone(f,f,.06*i,.18,'sine',.075))}
   else if(kind==='discard'){tone(820,230,0,.047,'triangle',.13);tone(1020,650,.018,.035,'sine',.055)}
   else tone(490,670,0,.055,'sine',.06);
  }catch{}
 }
 function paintSound(){
  const b=$('toggleSound');
  b.innerHTML=icon(cfg.sfx?'sound':'mute');
  b.setAttribute('aria-pressed',String(cfg.sfx));b.setAttribute('aria-label',cfg.sfx?'关闭游戏声音':'开启游戏声音');b.title=b.getAttribute('aria-label');
 }
 function toggleSound(warm=true){
  cfg.sfx=!cfg.sfx;remember();paintSound();
  RoomMusic.sync();
  if(!cfg.sfx)SkillAudio.stop();
  else {
   sound();
   if(warm&&cfg.skills)SkillAudio.prepare([activeLineup()[0]]);
  }
 }
 const activeLineup=()=>cfg.mode==='team'?cfg.teams.map(team=>team[0]):cfg.lineup;
 const skillLabel=s=>({standard:'标准规则',classic:'经典技能',super:'超能力'})[skillModeFor(s)];
 const matchLabel=s=>[modes[s.mode],skillLabel(s),difficulties[difficultyFor(s)]+'对手'].join(' · ');
 const passiveDescription=c=>c.passive?'<span class="passive-desc">被动 · '+c.passive+'</span>':'';
 function paintSeed(){
  const note=$('nextMatch');
  note.textContent=(saved?matchLabel(cfg):'')+(cfg.seed?(saved?' · ':'')+'固定种子 '+cfg.seed:'');
  note.hidden=!saved&&!cfg.seed;
  if(!saved){
   $('saveSummary').hidden=!cfg.seed;
   $('saveSummary').textContent=cfg.seed?'已固定牌山种子':'';
  }
 }
 function paintLead(c){
  const school=SchoolArt(c),hero=document.querySelector('.hero-art');
  if(hero.dataset.lead===c.id)return;
  $('lobby').style.setProperty('--school-accent',school.color);
  $('lobby').style.setProperty('--school-dark',school.dark);
  const rig=PORTRAIT_RIGS[c.id];
  // Use the same silhouette in motion and still modes, including reduced motion.
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path fill-rule="evenodd" d="'+rig.body+'"/></svg>';
  hero.style.setProperty('--portrait-matte','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  hero.style.setProperty('--eye-y',rig.eyes.length?(rig.eyes[0][1]/4)+'%':'37%');
  hero.dataset.lead=c.id;
  hero.innerHTML=characterPortrait(c);
  $('heroSchool').innerHTML=school.crest+'<b>'+c.school+'</b><i></i>麻雀部';
  const b=$('heroProfile');
  b.dataset.gallery=c.id;
  b.setAttribute('aria-label','查看'+c.name+'立绘与技能');
  b.innerHTML='<span class="hero-name"><b>'+c.name+'</b><small>'+c.rom+'</small></span>'+icon('arrow');
 }
 function paintHost(){
  const c=lookup(Club.pin()||activeLineup()[0]);
  paintLead(c);
  Club.update(c);
 }
 function paintCards(){
  const team=cfg.mode==='team',ids=activeLineup();
  $('rosterTitle').textContent=saved?'新局阵容':team?'先锋阵容':'本桌阵容';
  $('rosterCount').innerHTML=team?schools.length+' 所学校<span> · 五人接力</span>':CHARS.length+' 位雀士<span> · 点击席位换人</span>';
  $('rosterPlay').querySelector('span').textContent=team?'配置校队':'配置四席';
  $('cards').innerHTML=ids.map((id,i)=>{
   const c=lookup(id),name=team?c.school:c.name;
   const school=SchoolArt(c);
   const subtitle=team?'先锋 · '+c.name:cfg.skills?icon(c.icon)+c.skill:c.school;
   const seatLabel=i?'电脑 · '+seatNames[i]:team?'我的校队':'我的雀士';
   return '<button class="pick seat-preview" data-edit-seat="'+i+'" style="--accent:'+c.color+';--school:'+school.color+';--school-base:'+school.dark+'" aria-label="配置'+seatNames[i]+'，目前是'+name+(team?'，先锋'+c.name:'')+'">'+characterPortrait(c)+'<span class="pick-seat '+(!i?'is-me':'')+'">'+seatLabel+'</span><span class="pick-crest" title="'+c.school+'">'+school.crest+'</span><span class="pick-copy"><span class="pick-name">'+name+'</span><span class="pick-skill">'+subtitle+'</span></span></button>';
  }).join('');
  const c=lookup(ids[0]),brief=$('skillBrief');
  paintHost();
  brief.style.setProperty('--accent',c.color);
  const title=team?c.school+' · 出场顺序':c.name+' · '+(cfg.skills?c.skill:'标准规则');
  const info=team?cfg.teams[0].map(id=>lookup(id).name).join(' → '):
   cfg.skills?c.desc:'四家均不发动主动或被动技能。';
  brief.innerHTML='<span class="brief-icon">'+icon(team?'tiles':cfg.skills?c.icon:'book')+'</span><div class="brief-body"><strong>'+title+'</strong><span>'+info+'</span>'+(!team&&cfg.skillMode==='super'?passiveDescription(c):'')+'</div>';
 }
 function summary(){
  const current=saved||cfg;
  $('play').querySelector('span').textContent=saved?'继续对局':'快速开局';
  $('modeText').textContent=modes[current.mode];
  $('skillText').textContent=skillLabel(current);
  $('levelText').textContent=difficulties[difficultyFor(current)]+'对手';
  const note=$('saveSummary');
  if(saved){
   note.hidden=false;
   const p=saved.players[0],name=saved.mode==='team'?RoundInfo.school(saved,0):lookup(p.character).name;
   const stage=RoundInfo.stageName(saved)+(saved.honba?' '+saved.honba+' 本场':'');
   note.textContent=[stage,name,p.score.toLocaleString('zh-CN')+' 点',saved.phase==='result'?'结算中':''].filter(Boolean).join(' · ');
  }
  paintSeed();paintSound();paintCards();
 }
 function goLobby(){
  $('lobby').hidden=false;$('lobby').classList.remove('hidden');$('game').hidden=true;$('game').classList.add('hidden');summary();CupEntry.update();Club.refresh();window.scrollTo(0,0);
 }
 function fitSheetViewport(){
  const view=window.visualViewport, overlay=$('overlay');
  const keyboard=(sheetType==='draft'||sheetType==='settings'||sheetType==='cup')&&view&&(view.width<=600||view.height<=480)&&
   Math.abs(view.scale-1)<0.05&&window.innerHeight-view.height>100;
  overlay.classList.toggle('draft-keyboard',!!keyboard);
  if(keyboard){
   overlay.style.setProperty('--draft-height',view.height+'px');
   overlay.style.setProperty('--draft-top',view.offsetTop+'px');
   if((sheetType==='settings'&&document.activeElement?.id==='seed')||
      (sheetType==='cup'&&document.activeElement?.id==='cupSeed')){
    document.activeElement.scrollIntoView({block:'nearest'});
   }
  }
 }
 window.visualViewport?.addEventListener('resize',fitSheetViewport);
 window.visualViewport?.addEventListener('scroll',fitSheetViewport);
 function showSheet(title,body,type,opener){
  if(sheetType==='settings'||sheetType==='feedback')SkillAudio.stop();
  stopDraftObserver();
  if($('overlay').hidden)focusReturn=opener||document.activeElement;
  const sheet=document.querySelector('.app-sheet');
  sheetType=type;
  for(const kind of ['draft','team','records','settings','install','rules','feedback','cup','daily','bonds','wardrobe'])sheet.classList.toggle('is-'+kind,type===kind);
  $('sheet-title').textContent=title;$('sheet-body').innerHTML=body;
  $('lobby').inert=true;
  if(!$('game').hidden&&!$('game').classList.contains('hidden'))$('game').inert=true;
  $('overlay').hidden=false;fitSheetViewport();sheet.scrollTop=0;sheet.focus({preventScroll:true});
 }
 function closeSheet(){
  if(sheetType==='settings'||sheetType==='feedback')SkillAudio.stop();
  stopDraftObserver();
  $('overlay').hidden=true;sheetType='';fitSheetViewport();$('game').inert=false;$('lobby').inert=false;
  let opener=focusReturn;
  if(opener && !opener.isConnected){
   if(opener.dataset.ui)opener=$('game').querySelector('[data-ui="'+opener.dataset.ui+'"]');
   else if(opener.hasAttribute('data-edit-seat'))opener=$('cards').querySelector('[data-edit-seat="'+opener.dataset.editSeat+'"]');
   else if(opener.id)opener=$(opener.id);
  }
  if(opener&&opener.getClientRects().length)opener.focus({preventScroll:true});
  focusReturn=null;
 }
 function normalizeQuery(text){return text.normalize('NFKC').replace(/\s+/g,'').toLowerCase()}
 function draftMembers(){
  const query=normalizeQuery(draftQuery);
  return draftGroup.members.filter(c=>(!draftStyle||c.playstyle===draftStyle) &&
   (!query||[c.name,c.skill,c.jp,c.rom,PlayerStyles[c.id].label].some(value=>value&&normalizeQuery(value).includes(query))));
 }
 let draftObserver;
 function stopDraftObserver(){draftObserver?.disconnect();draftObserver=null}
 function loadDraftThumb(image){
  if(!image?.dataset.thumb)return;
  image.src=image.dataset.thumb;
  delete image.dataset.thumb;
  draftObserver?.unobserve(image);
 }
 function watchDraftThumbs(){
  if(!window.onlineArt)return;
  const pool=$('draftPool');
  if('IntersectionObserver' in window){
   stopDraftObserver();
   draftObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting)loadDraftThumb(entry.target);
   },{root:pool});
   for(const image of pool.querySelectorAll('img[data-thumb]'))draftObserver.observe(image);
  }else{
   const showVisible=()=>{
    const bounds=pool.getBoundingClientRect();
    for(const image of pool.querySelectorAll('img[data-thumb]')){
     const rect=image.getBoundingClientRect();
     if(rect.bottom>bounds.top && rect.top<bounds.bottom)loadDraftThumb(image);
    }
   };
   pool.onscroll=showVisible;
   showVisible();
  }
 }
 function mountDraft(){
  const schools=draftGroups.map(group=>{
   const school=group.key==='0'?null:SchoolArt(group.members[0]);
   return '<button type="button" data-school="'+group.key+'" aria-pressed="false">'+
    (school?'<span style="color:'+school.color+'">'+school.crest+'</span>'+group.label:'全部学校')+'</button>';
  }).join('');
  const styles=playstyles.map(style=>'<option>'+style+'</option>').join('');
  $('sheet-body').innerHTML='<div class="draft-surface"><div class="draft-toolbar"><span>'+matchLabel(cfg)+'</span><button id="shuffleTeam">'+icon('shuffle')+' 随机三位对手</button></div>'+
   '<div class="draft-seats" id="draftSeats" aria-label="选择要更换的席位"></div>'+
   '<div class="draft-filters"><label class="draft-search">'+icon('search')+'<input type="search" id="draftSearch" aria-label="搜索雀士姓名、技能或电脑打法" aria-controls="draftPool" placeholder="搜姓名、技能、打法" autocomplete="off" spellcheck="false"></label>'+
   '<button type="button" id="draftSchoolToggle" aria-expanded="false" aria-controls="draftSchools"><span></span><i aria-hidden="true"></i></button>'+
   '<div class="draft-schools" id="draftSchools" role="group" aria-label="选择学校" hidden>'+schools+'</div>'+
   '<select id="draftStyle" aria-label="按打法筛选"><option value="">全部打法</option>'+styles+'</select>'+
   '<span id="draftCount" role="status"></span></div>'+
   '<div class="draft-scroller" id="draftPool" aria-label="雀士选择"></div><section class="draft-footer" id="draftFooter" aria-label="雀士预览"></section></div>';
 }
 function setSchoolMenu(open){
  $('draftSchools').hidden=!open;
  $('draftSchoolToggle').setAttribute('aria-expanded',String(open));
 }
 function renderDraft(message='',preserveScroll=false,focusSelector=''){
  if(!$('draftPool'))mountDraft();
  const top=preserveScroll?$('draftPool').scrollTop:0;
  const c=lookup(previewId), pending=c.id!==cfg.lineup[editSeat];
  const occupied=cfg.lineup.indexOf(c.id);
  $('draftSeats').innerHTML=cfg.lineup.map((id,i)=>{
   const ch=lookup(id);
   return '<button class="draft-seat" data-seat="'+i+'" data-id="'+id+'" aria-pressed="'+(editSeat===i)+'" aria-label="选择'+seatNames[i]+'席位，当前'+ch.name+'" style="--accent:'+ch.color+'">'+characterPortrait(ch)+'<span><small>'+(i?'电脑 · '+seatNames[i]:'自己')+'</small><b>'+ch.name+'</b></span></button>';
  }).join('');
  const schoolLabel=draftGroup.key==='0'?'全部学校':draftGroup.label;
  $('draftSchoolToggle').firstElementChild.textContent=schoolLabel;
  $('draftSchoolToggle').setAttribute('aria-label','按学校筛选，当前'+schoolLabel);
  for(const button of $('draftSchools').querySelectorAll('[data-school]'))button.setAttribute('aria-pressed',String(button.dataset.school===draftGroup.key));
  if($('draftSearch').value!==draftQuery)$('draftSearch').value=draftQuery;
  $('draftStyle').value=draftStyle;
  const members=draftMembers();
  const count=members.length+' 位';
  if($('draftCount').textContent!==count)$('draftCount').textContent=count;
  // Keep loaded thumbnails and the current row in place while comparing players.
  const pool=$('draftPool'), key=cfg.lineup.join(',')+'|'+members.map(ch=>ch.id).join(',');
  const listChanged=pool.dataset.list!==key;
  if(listChanged){
   pool.dataset.list=key;
   const cards=members.map(ch=>{
    const seat=cfg.lineup.indexOf(ch.id), school=SchoolArt(ch);
    const image=window.onlineArt?'<img data-thumb="assets/'+ch.id+'-mini.webp" alt="" draggable="false">':characterPortrait(ch);
    return '<button class="draft-pick" data-pick="'+ch.id+'" aria-pressed="false" aria-label="预览'+ch.name+'，'+ch.school+'，'+ch.playstyle+(seat<0?'':'，已在'+seatNames[seat]+'席')+'" style="--accent:'+school.color+';--school-dark:'+school.dark+'">'+
     image+'<span class="draft-pick-name">'+ch.name+'</span>'+(seat<0?'':'<small>'+seatNames[seat]+'</small>')+'</button>';
   }).join('');
   pool.innerHTML=cards?'<div class="draft-grid">'+cards+'</div>':'<p class="draft-empty">没有匹配的雀士。<button type="button" id="clearDraftFilters">重置筛选</button></p>';
   pool.classList.toggle('draft-shortlist',members.length<=6);
  }
  for(const pick of pool.querySelectorAll('[data-pick]')){
   const active=pick.dataset.pick===c.id;
   pick.setAttribute('aria-pressed',String(active));
   if(active)pick.setAttribute('aria-describedby','draftSkillName draftSkillDesc');
   else pick.removeAttribute('aria-describedby');
  }
  const confirmLabel=occupied<0?'确认入座':'确认换位';
  const pendingNote=occupied<0?'将由'+c.name+'替换'+lookup(cfg.lineup[editSeat]).name:
   c.name+'在'+seatNames[occupied]+'席，确认后与'+lookup(cfg.lineup[editSeat]).name+'换位';
  const footer=$('draftFooter');
  // A keystroke or a seat confirmation must not restart the live portrait.
  if(footer.dataset.preview!==c.id){
   const detail=cfg.skills?c.desc+(cfg.skillMode==='super'?passiveDescription(c):''):'标准模式下四家均不使用技能。';
   const school=SchoolArt(c);
   footer.dataset.preview=c.id;
   footer.style.setProperty('--school-light',school.color);
   footer.style.setProperty('--school-dark',school.dark);
   const artwork='<button type="button" class="draft-cover" data-gallery="'+c.id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'立绘与技能预览">'+characterPortrait(c)+
    '<span class="draft-zoom"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6"/></svg>立绘</span></button>';
   const caption='<div class="draft-identity"><span class="draft-campus">'+school.crest+c.school+'</span>'+
    '<b class="draft-name">'+c.name+'</b><span class="draft-rom" aria-hidden="true">'+c.rom+'</span></div>';
   footer.innerHTML='<div class="draft-intel" aria-live="polite">'+artwork+caption+
    '<div class="draft-readout"><strong id="draftSkillName">'+icon(c.icon)+c.skill+'<small>'+c.playstyle+'</small></strong><p id="draftSkillDesc">'+detail+'</p>'+
    '<div class="draft-style"><b>电脑打法 · '+PlayerStyles[c.id].label+'</b> '+PlayerStyles[c.id].description+'</div></div></div>'+
    '<div class="draft-ready"></div>';
  }
  footer.querySelector('.draft-ready').innerHTML='<span role="status">'+(pending?pendingNote:message || (saved?'开新局会替换已保存的牌局。':seatNames[editSeat]+'席 · 已入座'))+'</span><div class="draft-actions">'+
   (pending?'<button id="keepPick">保留原人选</button><button id="assignPick">'+confirmLabel+'</button>':'')+
   '<button id="deal" class="btn-gold"'+(pending?' disabled':'')+'>'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div>';
  pool.scrollTop=top;
  if(listChanged)watchDraftThumbs();
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function openDraft(seat=0,opener){
  if(cfg.mode==='team'){openTeams(seat,opener);return}
  editSeat=seat;draftGroup=draftGroups[0];draftStyle='';draftQuery='';previewId=cfg.lineup[seat];showSheet('赛前选人','', 'draft',opener);renderDraft();
 }
 function assignPreview(){
  const id=previewId;
  const dest=cfg.lineup.indexOf(id);
  if(dest===editSeat)return;
  if(dest>=0)[cfg.lineup[editSeat],cfg.lineup[dest]]=[id,cfg.lineup[editSeat]];
  else cfg.lineup[editSeat]=id;
  remember();paintCards();sound();
  renderDraft(dest>=0?seatNames[editSeat]+'与'+seatNames[dest]+'已交换角色':lookup(id).name+'已入座',true,'[data-seat="'+editSeat+'"]');
 }
 function shuffleTeam(){
  const self=cfg.lineup[0], pool=CHARS.map(c=>c.id).filter(id=>id!==self);
  for(let n=pool.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[pool[n],pool[j]]=[pool[j],pool[n]]}
  if(pool.slice(0,3).every((id,i)=>id===cfg.lineup[i+1]))[pool[0],pool[1]]=[pool[1],pool[0]];
  cfg.lineup=[self,...pool.slice(0,3)];previewId=cfg.lineup[editSeat];
  remember();paintCards();sound();renderDraft('已随机分配三位电脑对手',true,'#shuffleTeam');
 }
 function openTeams(seat,opener){
  editSeat=seat;
  showSheet('校际团体战',
   '<p class="team-format">四校各持 100,000 点，五人每人打一局，点数与供托由队友接力。每局轮庄，无连庄或击飞。</p>'+
   '<div id="teamSeats" role="group" aria-label="选择要编辑的校队"></div>'+
   '<div class="team-picker"><label for="teamSchool">参赛学校</label><select id="teamSchool"></select><button id="resetTeam">恢复顺序</button></div>'+
   '<p class="team-note" role="status" id="teamNote"></p>'+
   '<ol id="teamLineup" aria-label="出场顺序"></ol>'+
   '<div class="lineup-actions"><span>'+matchLabel(cfg)+'</span><button id="deal" class="btn-gold">'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div>',
   'team',opener);
  renderTeams();
 }
 function renderTeams(message='',focusSelector=''){
  const current=cfg.teams[editSeat],assigned=cfg.teams.map(schoolOf);
  $('teamSeats').innerHTML=assigned.map((name,i)=>
   '<button data-team-seat="'+i+'" aria-pressed="'+(editSeat===i)+'"><small>'+(i?'电脑 · '+seatNames[i]:'我的校队')+'</small><strong>'+name+'</strong></button>'
  ).join('');
  $('teamSchool').innerHTML=schools.map((school,i)=>{
   const seat=assigned.indexOf(school);
   return '<option value="'+i+'"'+(seat===editSeat?' selected':'')+'>'+school+(seat>=0&&seat!==editSeat?'（与'+seatNames[seat]+'交换）':'')+'</option>';
  }).join('');
  $('teamNote').textContent=message||'选择已上场的学校会互换席位。用箭头调整下方出场顺序。';
  $('teamLineup').innerHTML=current.map((id,i)=>{
   const c=lookup(id);
   const image=window.onlineArt?'<img src="assets/'+id+'-mini.webp" alt="" draggable="false">':characterPortrait(c);
   const info=cfg.skills?'<details><summary>'+c.name+'<small>'+c.skill+'</small></summary><p>'+c.desc+(cfg.skillMode==='super'?passiveDescription(c):'')+'</p></details>':'<strong>'+c.name+'</strong>';
   const move=(amount,iconName,label)=>'<button data-team-move="'+amount+'" data-role="'+i+'" aria-label="'+label+c.name+'"'+
    (i+amount<0||i+amount>=roles.length?' disabled':'')+'>'+icon(iconName)+'</button>';
   const artwork='<button type="button" data-gallery="'+id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'立绘">'+image+'</button>';
   return '<li><span>'+roles[i]+'</span>'+artwork+info+move(-1,'up','上移')+move(1,'down','下移')+'</li>';
  }).join('');
  $('deal').disabled=!validTeams(cfg.teams);
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function applyTeamEdit(message,focusSelector){
  remember();paintCards();sound();renderTeams(message,focusSelector);
 }
 function chooseSchool(school){
  const other=cfg.teams.findIndex(team=>schoolOf(team)===school);
  if(!schools.includes(school)||editSeat===other)return;
  if(other>=0){
   [cfg.teams[other],cfg.teams[editSeat]]=[cfg.teams[editSeat],cfg.teams[other]];
  }else cfg.teams[editSeat]=defaultTeam(school);
  applyTeamEdit(seatNames[editSeat]+'已选'+school+(other>=0?'，与'+seatNames[other]+'交换席位。':'。'),'#teamSchool');
 }
 function moveMember(index,step){
  const team=cfg.teams[editSeat],next=index+step;
  if(!team[index]||!team[next])return;
  [team[index],team[next]]=[team[next],team[index]];
  const direction=team[next+step]?step:-step;
  applyTeamEdit(lookup(team[next]).name+'已调整为'+roles[next]+'。','[data-role="'+next+'"][data-team-move="'+direction+'"]');
 }
 function gameOptions(){
  const {mode,randomStart,skillMode,skills,difficulty,seed}=cfg;
  return {characters:activeLineup().slice(),mode,randomStart,skillMode,skills,difficulty,seed,
   teams:mode==='team'?cfg.teams.map(team=>team.slice()):undefined};
 }
 function enterTable(run){
  if(typeof TablePack==='undefined')run();
  else TablePack.open(run);
 }
 function start(options){
  if(options.skills&&options.characters)SkillAudio.prepare(options.characters);
  enterTable(()=>{
   if(!$('overlay').hidden)closeSheet();
   Rooms.newMatch();sound('skill');Table.start(options);
  });
 }
 function requestStart(options=gameOptions(),challenge=false){
  if(!saved&&!challenge){start(options);return}
  const names=options.mode==='team'?options.teams.map(schoolOf):options.characters.map(id=>lookup(id).name);
  showSheet(challenge?'重打同一牌山':'开始新对局',
   '<div class="guide-entry"><strong>'+matchLabel(options)+'</strong><p>'+names.join('、')+'</p>'+
   (challenge?'<p>按原对局设置和种子重新开局。起始牌山相同，之后的选择会改变牌局走向。</p>':'')+
   (saved?'<p class="replace-warning">确认开局将替换当前保存的对局进度。</p>':'')+'</div>'+
   '<div class="sheet-row-buttons"><button class="btn-glass sheet-cta" id="keepGame">'+(challenge?'取消':'返回阵容')+'</button><button class="btn-gold sheet-cta" id="newGame">确认开局</button></div>','confirm');
  $('keepGame').onclick=()=>challenge?closeSheet():openDraft(editSeat);
  $('newGame').onclick=()=>start(options);
 }
 const settingLabels={randomStart:'随机起家',sfx:'游戏声音',voice:'技能语音',music:'场景音乐',ambience:'环境音',cutins:'全屏技能演出',winShow:'立直与和牌演出',banter:'角色对话',motion:'牌桌动效',portraits:'动态立绘',haptics:'操作震动'};
 function settingRow(key){
  const label=settingLabels[key];
  return '<div class="option-row"><div><strong>'+label+'</strong><small id="pref-note-'+key+'"></small></div><button type="button" class="switch" role="switch" aria-label="'+label+'" aria-describedby="pref-note-'+key+'" data-switch="'+key+'"><span></span></button></div>';
 }
 const voiceLabels={zh:'中文',ja:'日语'};
 function voiceButtons(){
  return '<div class="voice-languages" role="group" aria-label="配音语言">'+
   Object.entries(voiceLabels).map(([code,label])=>'<button type="button" data-voice-lang="'+code+
    '" aria-pressed="'+(code===cfg.voiceLanguage)+'">'+label+'</button>').join('')+'</div>';
 }
 function selectVoice(code,scope){
  if(!Object.hasOwn(voiceLabels,code)||code===cfg.voiceLanguage)return;
  SkillAudio.stop();
  cfg.voiceLanguage=code;remember();
  for(const button of scope.querySelectorAll('[data-voice-lang]')){
   button.setAttribute('aria-pressed',String(button.dataset.voiceLang===code));
  }
  sound();
 }
 const voiceSeats=()=>{
  const game=sheetType==='feedback'?(Table.currentMatch||saved):null;
  return game?game.players.map(p=>p.character):activeLineup();
 };
 function sampleStatus(status='idle'){
  const button=$('voiceSample');
  if(!button)return;
  const active=status==='loading'||status==='playing';
  button.disabled=!cfg.sfx||!cfg.voice;
  button.textContent=active?'停止':status==='error'?'重试':'试听';
  button.dataset.status=status;
  const name=lookup(voiceSeats()[0]).name;
  $('voiceHint').textContent=!cfg.sfx?'开启游戏声音后可试听':!cfg.voice?'开启技能语音后可试听':
    status==='loading'?'正在加载语音…':status==='error'?'语音未加载，请重试':
    status==='playing'?name+' · '+voiceLabels[cfg.voiceLanguage]:name+' · 中文字幕';
 }
 function syncVoice(){
  if(!cfg.sfx||!cfg.voice)SkillAudio.stop();
  else if(sheetType==='feedback')SkillAudio.prepare(voiceSeats());
  else if(!$('prefs-audio').hidden)SkillAudio.prepare([voiceSeats()[0]]);
  sampleStatus();
 }
 function refreshMixer(){
  const slider=$('musicVolume');
  if(!slider)return;
  const active=cfg.sfx&&(cfg.music||cfg.ambience);
  slider.disabled=!active;
  slider.value=cfg.musicVolume;
  slider.style.setProperty('--volume',cfg.musicVolume+'%');
  $('musicLevel').textContent=cfg.musicVolume+'%';
  $('musicPanel').classList.toggle('quiet',!active||!cfg.musicVolume);
  $('musicTitle').textContent=!cfg.sfx?'游戏声音已关闭':cfg.music?'♪ '+RoomMusic.title():cfg.ambience?'仅环境音':'音乐与环境音已关闭';
 }
 $('sheet-body').addEventListener('input',event=>{
  if(event.target.id!=='musicVolume')return;
  cfg.musicVolume=event.target.valueAsNumber;
  refreshMixer();RoomMusic.sync();remember();
 });
 function refreshSwitches(){
  const descriptions={
   randomStart:cfg.randomStart?'首局随机决定庄家。':'首局由你坐庄。',
   sfx:'控制牌桌音效、配音、音乐和环境音。',
   music:'随场景换曲，立直时节奏加快。',
   ambience:'保留雨声、风声等场景细节。',
   banter:'开场、立直、技能被挡与结算时显示短对白，不播放语音。',
   winShow:motionEnabled()?'立直时特写，和牌后可点击跳过。':'开启牌桌动效后可使用。',
   voice:cfg.sfx?'关闭后保留字幕和技能音效。':'开启游戏声音后可播放配音。',
   cutins:motionEnabled()?'点击画面可跳过。关闭后改为牌桌横幅。':'开启牌桌动效后可播放全屏演出。',
   portraits:reducedMotion?.matches?'系统已启用减弱动态效果，立绘保持静止。':'呼吸、眨眼和对局反应。关闭可节省电量。',
   motion:reducedMotion?.matches?'系统已启用减弱动态效果，直接显示出牌结果和静态提示。':'显示四家出牌的手部动作、鸣牌动效和技能演出。关闭后直接显示结果。',
   haptics:canVibrate()?'选牌轻振，出牌、鸣牌与和牌各有节奏。':'当前浏览器未提供震动，牌桌保留视觉提示。'
  };
  for(const button of $('sheet-body').querySelectorAll('[data-switch]')){
   const key=button.dataset.switch;
   button.disabled=(key==='haptics'&&!canVibrate())||(['motion','portraits'].includes(key)&&!!reducedMotion?.matches)||
    (['cutins','winShow'].includes(key)&&!motionEnabled())||(['voice','music','ambience'].includes(key)&&!cfg.sfx);
   button.setAttribute('aria-checked',String(!button.disabled&&cfg[key]));
   $('pref-note-'+key).textContent=descriptions[key];
  }
  refreshMixer();
 }
 const soundRows=()=>settingRow('sfx')+settingRow('voice')+
  '<div class="option-row voice-setting"><div><strong>配音语言</strong><small id="voiceHint" aria-live="polite"></small></div>'+
  '<div class="voice-controls">'+voiceButtons()+
  '<button type="button" id="voiceSample" aria-describedby="voiceHint">试听</button></div></div>'+
  '<section id="musicPanel" aria-label="场景声音">'+
  '<header><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span id="musicTitle"></span></header>'+
  settingRow('music')+settingRow('ambience')+
  '<div class="mix-level"><label for="musicVolume">音乐与环境音量</label><input type="range" id="musicVolume" min="0" max="100" step="1"><output id="musicLevel" for="musicVolume"></output></div></section>';
 function panels(rules){
  const parts=[
   ['audio','声音','sound',soundRows()],
   ['effects','演出与反馈','bolt',['motion','cutins','winShow','banter','portraits','haptics'].map(settingRow).join('')]
  ];
  if(rules)parts.unshift(['rules','对局','sliders',rules]);
  return '<div class="pref-tabs" role="tablist" aria-label="设置分组">'+
    parts.map(([key,title,symbol],i)=>'<button type="button" role="tab" id="pref-tab-'+key+'" aria-selected="'+(!i)+
     '" tabindex="'+(i?-1:0)+'" data-pref-tab="'+key+'" aria-controls="prefs-'+key+'">'+icon(symbol)+title+'</button>').join('')+
    '</div><div id="pref-scroll"><div id="pref-room"'+(rules?' hidden':'')+'>'+Rooms.row()+'</div>'+
    parts.map(([key,,,content],i)=>'<div role="tabpanel" id="prefs-'+key+'" aria-labelledby="pref-tab-'+key+'"'+
      (i?' hidden':'')+'>'+content+'</div>').join('')+'</div>';
 }
 function showTab(button){
  if(button.getAttribute('aria-selected')==='true')return;
  const tab=button.dataset.prefTab;
  for(const item of $('sheet-body').querySelectorAll('[data-pref-tab]')){
   item.setAttribute('aria-selected',String(item===button));
   item.tabIndex=item===button?0:-1;
   $(item.getAttribute('aria-controls')).hidden=item!==button;
  }
  $('pref-room').hidden=tab==='rules';
  $('pref-scroll').scrollTop=0;
  if(tab==='audio')syncVoice();else SkillAudio.stop();
  sound();
 }
 function showFeedback(opener){
  showSheet('牌桌反馈',panels()+'<div class="lineup-actions"><span>设置自动保存</span><button class="btn-gold" id="backToPause">返回暂停菜单</button></div>','feedback',opener);
  refreshSwitches();syncVoice();Rooms.refreshLabels();
  $('backToPause').onclick=closeSheet;
 }
 const choiceGroups=[
  {key:'mode',label:'赛制',attribute:'data-mode',choices:modes,notes:{
   single:'每人 25,000 点，只打一局。',east:'每人 25,000 点，从东一局打到东四局，可连庄。',
   team:'每校 100,000 点。四所学校各派五人，每人打一局。'}},
  {key:'skillMode',label:'角色技能',attribute:'data-skill-mode',choices:skillModes,notes:{
   standard:'四家均不使用主动或被动技能。',classic:'每名雀士每局有一次主动发动技能的机会。',
   super:'保留主动技能，并在满足条件时自动触发角色被动。'}},
  {key:'difficulty',label:'电脑难度',attribute:'data-difficulty',choices:difficulties,notes:{
   casual:'电脑偏好进攻，适合练习做牌。',advanced:'电脑兼顾牌效与防守，遇到立直会判断安全牌。',
   expert:'电脑会结合点差、巡目与副露威胁调整攻守。'}}
 ];
 function choicesRow({key,label,attribute,choices}){
  return '<div class="setup-group"><h3 id="'+key+'-title">'+label+'</h3>'+
   '<div class="mode-options" role="group" aria-labelledby="'+key+'-title" aria-describedby="'+key+'-note">'+
   Object.entries(choices).map(([value,name])=>'<button type="button" '+attribute+'="'+value+'">'+name+'</button>').join('')+
   '</div><p class="sheet-note" id="'+key+'-note"></p></div>';
 }
 function refreshSettings(){
  for(const {key,attribute,notes} of choiceGroups){
   for(const button of $('sheet-body').querySelectorAll('['+attribute+']')){
    button.setAttribute('aria-pressed',String(button.getAttribute(attribute)===cfg[key]));
   }
   $(key+'-note').textContent=notes[cfg[key]];
  }
  $('dealerOption').hidden=cfg.mode==='east';
  $('applySetup').textContent=cfg.mode==='team'?'配置校队':'前往选人';
  refreshSwitches();
 }
 function showSettings(opener){
  const rules=
   choicesRow(choiceGroups[0])+'<button type="button" id="cupSetup">全国大赛<span>独立赛程 · 进入赛场 ›</span></button><div id="dealerOption">'+settingRow('randomStart')+'</div>'+
   choiceGroups.slice(1).map(choicesRow).join('')+
   '<div class="seed-row"><label for="seed">牌山种子</label><input id="seed" type="text" maxlength="64" autocomplete="off" spellcheck="false" aria-describedby="seed-tip" placeholder="留空随机"><button type="button" id="clearSeed">清空</button></div>'+
   '<p class="sheet-note" id="seed-tip">同规则、同种子可重现起始牌山。后续摸牌受出牌和鸣牌等选择影响。</p>';
  showSheet('对局设置',panels(rules)+
   '<div class="lineup-actions"><span>'+(saved?'规则下局生效，声音立即生效。':'设置自动保存')+'</span><button class="btn-gold" id="applySetup"></button></div>','settings',opener);
  syncVoice();Rooms.refreshLabels();
  const seedInput=$('seed');
  seedInput.value=cfg.seed;
  seedInput.oninput=()=>{
   cfg.seed=cleanSeed(seedInput.value);remember();paintSeed();
  };
  $('clearSeed').onclick=()=>{seedInput.value='';seedInput.oninput();seedInput.focus()};
  refreshSettings();
  $('applySetup').onclick=()=>{sound();openDraft(0)};
  $('cupSetup').onclick=()=>CupEntry.open();
 }
 const entry=(heading,paragraph)=>'<div class="guide-entry"><strong>'+heading+'</strong><p>'+paragraph+'</p></div>';
 const group=(tiles)=>'<span class="guide-set">'+tiles.map(t=>'<span class="guide-tile">'+tileSVG(t)+'</span>').join('')+'</span>';
 function showRules(index=0,opener){
  guidePage=index;
  let body='';
  if(index===0){
   body=entry('怎样开局？','点「快速开局」直接上桌。想换人时，点大厅的任一席位。已有进度时可选「继续对局」，或从下方新局阵容另开一局。')
   +entry('每回合做什么？','摸一张，打一张。点手牌将它选中，再点一次，或点「出牌」确认。上家是左手边，下家是右手边。')
   +entry('怎样和牌？','基本牌形是四组面子加一对雀头。面子可以是同花色的三张连号，也可以是三张相同牌。和牌至少需要一役。')+'<div class="wait-row"><div class="guide-hand">'+[[0,1,2],[11,12,13],[24,25,26],[33,33,33],[31,31]].map(group).join('')+'</div></div><div class="rule-example">例：三组顺子、红中刻子、白板作雀头，以「役牌·中」和牌。</div>'
   +entry('先从立直入手','门前清听牌时，点「立直」再选宣言牌，可预览打出后听哪些牌。「未见」是扣除自己手牌和桌面公開牌后的枚数。确认宣言后支付 1,000 点供托，立直和牌时可翻里宝牌。')
   +entry('查看自己的听口','听牌后可展开手牌下方的「我的听口」，查看待牌、未见张数和振听原因。选中一张能打入听牌的牌，也能先预览再决定是否打出。')
   +entry('怎样参加全国大赛？','点大厅的「全国大赛」选择一所学校，排好五名队员。每轮四校各从十万点出发，打五局。预选赛前三、半决赛前二晋级，决赛争夺冠军。赛程与普通牌局分别保存。')
   +entry('终局怎样追分？','一局战、东四局和大将战，点左上角的点差，可查直击各家与自摸需要的点数。选中能打入听牌的舍牌后，还可逐张查看和牌后的顺位。')
   +entry('自摸与荣和','自己摸到和牌张选「自摸」。他人打出和牌张可选「荣和」，由放铳者付款。')
   +entry('操作设置','在牌桌或暂停菜单里可开启「自动和牌」或「不鸣牌」。不鸣牌时仍可荣和。关闭「自动理牌」后，出牌时可手动交换手牌位置。')
   +entry('键盘操作','用 ← → 选牌，Enter 确认，Esc 取消选择或暂停。R 立直，S 技能，W 和牌。P 跳过鸣牌，有荣和机会时此快捷键无效。')
   +entry('每日何切','每天三题。先选舍牌，提交后再看理由。第三题优先使用最近牌谱中的真实选择。错题可以重练，保留当天首次作答成绩。')
   +entry('羁绊与装扮','在「角色羁绊」选一位雀士，设为看板娘。点击大厅人物可以换一句问候。出战才会获得熟练度，解锁故事、装扮和专属称号。')
   +entry('复盘与重赛','打开「雀士生涯」查看熟练度、成就、役满纪念馆和历届赛果。大厅另有「个人战绩」和「役种图鉴」。用「牌谱复盘」回看牌局，或按原规则和种子重新挑战同一副起始牌山。不同选择会改变后续进程。');
  }else if(index===1){
   body=entry('吃、碰、杠','吃只可用上家的舍牌凑顺子。碰可用任一家舍牌凑刻子。四张同牌可杠，开杠后翻新宝牌指示牌，并摸一张岭上牌。')
   +entry('役与宝牌','本作支持食断。役牌刻子、断幺九、立直等可提供役。宝牌按指示牌的下一张计算，单靠宝牌无法和牌。')
   +entry('读牌河','点选手牌时，四家牌河里的同种牌会一起标出。点头像或牌河可逐张查看舍牌，并查阅该角色的公开技能状态。摸切是直接打出刚摸的牌，手切是打出原有手牌。')
   +entry('振听','如果自己打过当前任意一种待牌，所有待牌都只能自摸。见逃会进入临时振听；立直后见逃则持续到本局结束。')
   +entry('结算与流局','点数按番、符和亲子关系结算。每本场增加 300 点荣和支付或每家 100 点自摸支付。荒牌时，听牌者与未听者之间分配 3,000 点。')
   +entry('双倍与复合役满','国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。独立役满的倍数相加，例如大四喜加字一色共 3 倍役满。')
   +entry('赛制与起家','一局战和东风战每人 25,000 点。东风战由你起家，无南入，有击飞。一局战与团体战可选择随机起家。')
   +entry('团体战','选择四所不同的学校，每校 100,000 点。你依次操作本校的先锋、次锋、中坚、副将和大将，各打一局。每局轮庄，继承本校点数与桌上供托，无连庄或击飞，大将战结束后按学校排名。')
   +entry('本桌约定','四人 136 张，无赤五。多人荣和采用头跳，距舍牌者摸牌顺序最近者优先。支持流局满贯和四类途中流局。未采用包牌或切上满贯。');
  }else{
   const currentId=(!$('game').hidden&&typeof Table!=='undefined'&&Table.currentMatch?.players[0].character)||activeLineup()[0];
   body=entry('三种技能规则','标准模式关闭全部技能。经典模式中，每人每局可主动发动一次。超能力模式再加入被动效果，满足条件时自动触发，不消耗主动技能次数。')
    +entry('如何发动主动技能？','通常在自己摸牌后、立直前，点手牌区的技能按钮发动。部分技能也可在吃碰后、舍牌前使用。下方按学校列出主动技能和仅在超能力模式生效的被动效果。')
    +schools.map(school=>'<details class="guide-school" '+(school===lookup(currentId).school?'open':'')+'><summary>'+school+'</summary>'+CHARS.filter(c=>c.school===school).map(c=>entry(c.name+' · '+c.skill,c.desc+passiveDescription(c))).join('')+'</details>').join('');
  }
  showSheet('规则手册','<div class="sheet-tabs" role="tablist" aria-label="手册章节">'+['快速上手','牌桌规则','角色技能'].map((s,i)=>'<button class="sheet-tab" role="tab" id="guide-tab-'+i+'" data-rule="'+i+'" aria-controls="guide-panel" tabindex="'+(guidePage===i?0:-1)+'" aria-selected="'+(guidePage===i)+'">'+s+'</button>').join('')+'</div><div role="tabpanel" id="guide-panel" tabindex="0" aria-labelledby="guide-tab-'+guidePage+'">'+body+'</div>','rules',opener);
 }
 document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));$('sheet-close').innerHTML=icon('close');$('sheet-close').onclick=closeSheet;
 function updateDraftFilter(focusSelector){
  if(!draftMembers().some(c=>c.id===previewId))previewId=cfg.lineup[editSeat];
  renderDraft('',false,focusSelector);
 }
 function filterSearch(e){
  if(sheetType!=='draft'||e.target.id!=='draftSearch'||e.isComposing||draftQuery===e.target.value)return;
  draftQuery=e.target.value;
  updateDraftFilter();
 }
 $('sheet-body').addEventListener('input',filterSearch);
 $('sheet-body').addEventListener('compositionend',filterSearch);
 $('sheet-body').addEventListener('focusin',e=>{
  loadDraftThumb(e.target.closest('[data-pick]')?.querySelector('img[data-thumb]'));
  if(sheetType==='draft'&&!$('draftSchools').hidden&&!e.target.closest('#draftSchools,#draftSchoolToggle'))setSchoolMenu(false);
 });
 $('sheet-body').addEventListener('change',e=>{
  if(sheetType==='draft' && e.target.id==='draftStyle'){
   draftStyle=e.target.value;sound();updateDraftFilter('#draftStyle');
  }
  if(sheetType==='team'&&e.target.id==='teamSchool')chooseSchool(schools[Number(e.target.value)]);
 });
 $('overlay').addEventListener('click',e=>{
  if(e.target===$('overlay')){closeSheet();return}
  if(sheetType==='draft'&&!e.target.closest('#draftSchools,#draftSchoolToggle'))setSchoolMenu(false);
  const b=e.target.closest('button');if(!b)return;
  if(sheetType==='draft'){
   if(b.id==='draftSchoolToggle'){
    const open=$('draftSchools').hidden;
    setSchoolMenu(open);
    if(open)$('draftSchools').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    return;
   }
   if(b.id==='deal'){if(previewId===cfg.lineup[editSeat])requestStart();return}
   if(b.id==='shuffleTeam'){shuffleTeam();return}
   if(b.id==='assignPick'){assignPreview();return}
   if(b.id==='keepPick'){
    previewId=cfg.lineup[editSeat];sound();renderDraft('已保留原人选',true,'[data-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.pick){
    previewId=b.dataset.pick;sound();renderDraft('',true,'[data-pick="'+previewId+'"]');return;
   }
   if(b.dataset.seat!==undefined){
    editSeat=Number(b.dataset.seat);previewId=cfg.lineup[editSeat];
    sound();renderDraft('',false,'[data-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.school!==undefined){
    draftGroup=draftGroups.find(group=>group.key===b.dataset.school);
    setSchoolMenu(false);sound();updateDraftFilter('#draftSchoolToggle');return;
   }
   if(b.id==='clearDraftFilters'){
    draftGroup=draftGroups[0];draftStyle='';draftQuery='';sound();updateDraftFilter('#draftSearch');return;
   }
  }
  if(sheetType==='team'){
   if(b.id==='deal'){if(validTeams(cfg.teams))requestStart();return}
   if(b.dataset.teamSeat!==undefined){
    editSeat=Number(b.dataset.teamSeat);sound();renderTeams('','[data-team-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.teamMove!==undefined){moveMember(Number(b.dataset.role),Number(b.dataset.teamMove));return}
   if(b.id==='resetTeam'){
    cfg.teams[editSeat]=defaultTeam(schoolOf(cfg.teams[editSeat]));
    applyTeamEdit('已恢复本校默认出场顺序。','#resetTeam');return;
   }
  }
  if(sheetType==='rules'&&b.dataset.rule!==undefined){
   sound();showRules(Number(b.dataset.rule));$('sheet-body').querySelector('[aria-selected=true]')?.focus({preventScroll:true});
  }
  if(sheetType==='settings'){
   const group=choiceGroups.find(item=>b.hasAttribute(item.attribute));
   if(group){
    cfg[group.key]=b.getAttribute(group.attribute);cfg.skills=cfg.skillMode!=='standard';
    remember();summary();refreshSettings();sound();return;
   }
  }
  if(sheetType!=='settings'&&sheetType!=='feedback')return;
  if(b.dataset.prefTab){showTab(b);return;}
  if(b.dataset.voiceLang){
   if(b.dataset.voiceLang!==cfg.voiceLanguage){
    selectVoice(b.dataset.voiceLang,$('sheet-body'));syncVoice();
   }
   return;
  }
  if(b.id==='voiceSample'&&!b.disabled){
   SkillAudio.audition(voiceSeats()[0],sampleStatus);return;
  }
  if(b.dataset.switch&&!b.disabled){
   const key=b.dataset.switch;cfg[key]=!cfg[key];remember();
   if(key==='haptics'){if(cfg.haptics)feedback('selection');else stopVibration()}
   if(key==='motion'||key==='portraits')syncMotion();else refreshSwitches();
   if(key==='sfx')paintSound();
   if(['sfx','music','ambience'].includes(key))RoomMusic.sync();
   if(key==='sfx'||key==='voice')syncVoice();
   sound();
  }
 });
 document.addEventListener('keydown',e=>{
  if($('overlay').hidden||$('waitTable')?.open)return;
  if(e.isComposing||e.keyCode===229)return;
  if(e.target.matches?.('[data-pref-tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();
   const tabs=Array.from($('sheet-body').querySelectorAll('[data-pref-tab]'));
   const i=tabs.indexOf(e.target),n=tabs.length;
   const next=tabs[({Home:0,End:n-1,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n})[e.key]];
   showTab(next);next.focus({preventScroll:true});return;
  }
  if(sheetType==='rules'&&e.target.matches?.('[data-rule]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();
   const index=({Home:0,End:2,ArrowLeft:(guidePage+2)%3,ArrowRight:(guidePage+1)%3})[e.key];
   $('guide-tab-'+index).click();
   return;
  }
  if(e.key==='Escape'){
   e.preventDefault();
   if(sheetType==='draft'&&!$('draftSchools').hidden){setSchoolMenu(false);$('draftSchoolToggle').focus();return}
   if(sheetType==='draft'&&e.target.id==='draftSearch'&&draftQuery){draftQuery='';updateDraftFilter('#draftSearch');return}
   closeSheet();
  }
  if(e.key==='Tab'){
   const items=[...$('overlay').querySelectorAll('button:enabled,select:enabled,input:enabled,textarea:enabled,a[href],summary,[tabindex="0"]')]
    .filter(el=>el.tabIndex>=0&&el.getClientRects().length);
   const first=items[0],last=items.at(-1);
   if(e.shiftKey&&(document.activeElement===first||document.activeElement===document.querySelector('.app-sheet'))){
    e.preventDefault();last?.focus();
   }else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
  }
 });
 $('cards').onclick=e=>{const b=e.target.closest('[data-edit-seat]');if(b){sound();openDraft(Number(b.dataset.editSeat),b)}};
 $('rosterPlay').onclick=e=>{sound();openDraft(0,e.currentTarget)};
 $('play').onclick=()=>{if(saved){sound();enterTable(()=>Table.resume(saved))}else requestStart()};
 $('setup').onclick=e=>{sound();showSettings(e.currentTarget)};$('openGuide').onclick=e=>{sound();showRules(0,e.currentTarget)};
 for(const button of document.querySelectorAll('[data-records]')){
  button.onclick=()=>{
   sound();
   const open=()=>Records.open(button.dataset.records,button);
   if(['career','backup'].includes(button.dataset.records))enterTable(open);else open();
  };
 }
 $('toggleSound').onclick=()=>toggleSound();
 Club.wire();
 Rooms.start(cfg,remember);
 summary();
 return {goLobby,enterTable,paintHost,saveGame,clearSave,refreshMixer,sound,audioContext,toggleSound,voiceButtons,selectVoice,feedback,showFeedback,showRules,showSheet,closeSheet,
  startSeeded:options=>requestStart(options,true),validSave:valid,
  get savedGame(){return saved},get preferences(){return cfg},
  get motionEnabled(){return motionEnabled()},get storageOK(){return storageOK}};
})();
