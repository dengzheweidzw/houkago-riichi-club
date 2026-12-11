const CHARS=ROSTER.map(c=>({...c}));
const embeddedArt=/*__ART__*/;
function portraitURL(encoded){
 try {const raw=atob(encoded), bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))}
 catch{return 'data:image/webp;base64,'+encoded}
}
if(embeddedArt){
 CHARS.forEach(c=>{c.img=portraitURL(embeddedArt[c.id])});
 for(const scene of ['hero','clubroom']){
  document.documentElement.style.setProperty('--'+scene,'url("'+portraitURL(embeddedArt[scene])+'")');
 }
}
function characterPortrait(c, imageClass=''){
 const attributes=' class="'+imageClass+'" alt="" draggable="false"';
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
 const cfg={lineup:normalizeSeats(storedPrefs.lineup || (Array.isArray(saved?.players)?saved.players.map(p=>p?.character):null),storedPrefs.character),mode:storedPrefs.mode==='single'?'single':'east',randomStart:storedPrefs.randomStart!==false,skills:storedPrefs.skills!==false,sfx:storedPrefs.sfx===true,haptics:storedPrefs.haptics!==false,motion:storedPrefs.motion!==false};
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
  if(sheetType==='settings'||sheetType==='feedback')refreshSwitches();
 }
 syncMotion();
 if(reducedMotion?.addEventListener)reducedMotion.addEventListener('change',syncMotion);
 else reducedMotion?.addListener?.(syncMotion);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVibration()});
 window.addEventListener('pagehide',stopVibration);
 function valid(s){return s&&s.version===1&&['single','east'].includes(s.mode)&&['draw','discard','react','result'].includes(s.phase)&&s.players?.length===4&&Array.isArray(s.wall)&&s.players.every(p=>Array.isArray(p.hand)&&Array.isArray(p.calls)&&Array.isArray(p.river)&&CHARS.some(c=>c.id===p.character))}
 if(!valid(saved))saved=null;
 function remember(){try{localStorage.setItem(prefKey,JSON.stringify(cfg))}catch{}}
 function saveGame(s){if(s.phase==='over'){clearSave();return}saved=s;try{localStorage.setItem(saveKey,JSON.stringify(s));storageOK=true}catch{storageOK=false}}
 function clearSave(){saved=null;try{localStorage.removeItem(saveKey)}catch{}}
 function sound(kind='tap'){
  if(!cfg.sfx)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
   const t=audio.currentTime;
   const tone=(freq,end,delay,tail,wave,vol)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=wave;o.frequency.setValueAtTime(freq,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+tail);g.gain.setValueAtTime(.0001,t+delay);g.gain.exponentialRampToValueAtTime(vol,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+tail);o.connect(g).connect(audio.destination);o.start(t+delay);o.stop(t+delay+tail+.008)};
   if(kind==='win'||kind==='skill'){(kind==='win'?[523,659,784,1046]:[523,784]).forEach((f,i)=>tone(f,f,.06*i,.18,'sine',.075))}
   else if(kind==='discard'){tone(820,230,0,.047,'triangle',.13);tone(1020,650,.018,.035,'sine',.055)}
   else tone(490,670,0,.055,'sine',.06);
  }catch{}
 }
 function paintSound(){
  const b=$('toggleSound');
  b.innerHTML=icon(cfg.sfx?'sound':'mute');
  b.setAttribute('aria-pressed',String(cfg.sfx));b.setAttribute('aria-label',cfg.sfx?'关闭音效':'开启音效');b.title=b.getAttribute('aria-label');
 }
 function paintCards(){
  $('cards').innerHTML=cfg.lineup.map((id,i)=>{
   const c=lookup(id);
   return '<button class="pick seat-preview" data-edit-seat="'+i+'" style="--accent:'+c.color+'" aria-label="配置'+seatNames[i]+'的角色，目前是'+c.name+'">'+characterPortrait(c)+'<span class="pick-seat '+(!i?'is-me':'')+'">'+(i?'电脑 · '+seatNames[i]:'我的雀士')+'</span><span class="pick-copy"><span class="pick-name">'+c.name+'</span><span class="pick-skill">'+icon(c.icon)+c.skill+'</span></span></button>';
  }).join('');
  const c=lookup(cfg.lineup[0]),brief=$('skillBrief');
  brief.style.setProperty('--accent',c.color);
  brief.innerHTML='<span class="brief-icon">'+icon(c.icon)+'</span><div class="brief-body"><strong>'+c.name+' · '+c.skill+'</strong><span>'+c.desc+'</span></div><button class="brief-play" id="rosterPlay">配置四席 '+icon('arrow')+'</button>';
  $('rosterPlay').onclick=e=>openDraft(0,e.currentTarget);
 }
 function summary(){
  $('play').querySelector('span').textContent=saved?'继续对局':'准备对局';
  const mode=saved?saved.mode:cfg.mode;$('modeText').textContent=mode==='east'?'东风战':'一局战';
  paintSound();paintCards();
 }
 function goLobby(){
  $('lobby').hidden=false;$('lobby').classList.remove('hidden');$('game').hidden=true;$('game').classList.add('hidden');summary();window.scrollTo(0,0);
 }
 function fitDraftViewport(){
  const view=window.visualViewport, overlay=$('overlay');
  const keyboard=sheetType==='draft' && view && view.width<=600 && Math.abs(view.scale-1)<0.05 && window.innerHeight-view.height>100;
  overlay.classList.toggle('draft-keyboard',!!keyboard);
  if(keyboard){
   overlay.style.setProperty('--draft-height',view.height+'px');
   overlay.style.setProperty('--draft-top',view.offsetTop+'px');
  }
 }
 window.visualViewport?.addEventListener('resize',fitDraftViewport);
 window.visualViewport?.addEventListener('scroll',fitDraftViewport);
 function showSheet(title,body,type,opener){
  stopDraftObserver();
  if($('overlay').hidden)focusReturn=opener||document.activeElement;
  sheetType=type;document.querySelector('.app-sheet').classList.toggle('is-draft',type==='draft');$('sheet-title').textContent=title;$('sheet-body').innerHTML=body;
  if(!$('game').hidden&&!$('game').classList.contains('hidden'))$('game').inert=true;
  $('overlay').hidden=false;fitDraftViewport();document.querySelector('.app-sheet').focus({preventScroll:true});
 }
 function closeSheet(){
  stopDraftObserver();
  $('overlay').hidden=true;sheetType='';fitDraftViewport();$('game').inert=false;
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
   (!query||[c.name,c.skill,c.jp,c.rom].some(value=>value&&normalizeQuery(value).includes(query))));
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
  const schools=draftGroups.map(group=>'<button type="button" data-school="'+group.key+'" aria-pressed="false">'+
   (group.key==='0'?'全部学校':group.label)+'</button>').join('');
  const styles=playstyles.map(style=>'<option>'+style+'</option>').join('');
  $('sheet-body').innerHTML='<div class="draft-surface"><div class="draft-toolbar"><span>'+ (cfg.mode==='east'?'东风战':'一局战')+' · '+(cfg.skills?'技能开启':'通常规则')+'</span><button id="shuffleTeam">'+icon('shuffle')+' 随机三位对手</button></div>'+
   '<div class="draft-seats" id="draftSeats" aria-label="四个席位"></div><p class="draft-instruction">先选席位，再点头像查看技能，确认后入座。</p>'+
   '<div class="draft-filters"><label class="draft-search">'+icon('search')+'<input type="search" id="draftSearch" aria-label="搜索雀士姓名或技能" aria-controls="draftPool" placeholder="搜姓名或技能" autocomplete="off" spellcheck="false"></label>'+
   '<button type="button" id="draftSchoolToggle" aria-expanded="false" aria-controls="draftSchools"><span></span><i aria-hidden="true"></i></button>'+
   '<div class="draft-schools" id="draftSchools" role="group" aria-label="选择学校" hidden>'+schools+'</div>'+
   '<select id="draftStyle" aria-label="按打法筛选"><option value="">全部打法</option>'+styles+'</select>'+
   '<span id="draftCount" role="status"></span></div>'+
   '<div class="draft-scroller" id="draftPool" aria-label="雀士选择"></div><div class="draft-footer" id="draftFooter"></div></div>';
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
  $('draftPool').parentElement.classList.toggle('draft-one-school',draftGroup!==draftGroups[0]);
  const schoolLabel=draftGroup.key==='0'?'全部学校':draftGroup.label;
  $('draftSchoolToggle').firstElementChild.textContent=schoolLabel;
  $('draftSchoolToggle').setAttribute('aria-label','按学校筛选，当前'+schoolLabel);
  for(const button of $('draftSchools').querySelectorAll('[data-school]'))button.setAttribute('aria-pressed',String(button.dataset.school===draftGroup.key));
  if($('draftSearch').value!==draftQuery)$('draftSearch').value=draftQuery;
  $('draftStyle').value=draftStyle;
  const members=draftMembers();
  const count=members.length+' 位';
  if($('draftCount').textContent!==count)$('draftCount').textContent=count;
  const pool=members.map(ch=>{
   const seat=cfg.lineup.indexOf(ch.id);
   const image=window.onlineArt?'<img data-thumb="assets/'+ch.id+'-mini.webp" alt="" draggable="false">':characterPortrait(ch);
   return '<button class="draft-pick" data-pick="'+ch.id+'" aria-pressed="'+(c.id===ch.id)+'" '+(c.id===ch.id?'aria-describedby="draftSkillName draftSkillDesc" ':'')+'aria-label="预览'+ch.name+'，'+ch.playstyle+(seat<0?'':'，已在'+seatNames[seat]+'席')+'" style="--accent:'+ch.color+'">'+image+'<span class="draft-pick-name">'+ch.name+'</span>'+(seat<0?'':'<small>'+seatNames[seat]+'</small>')+'</button>';
  }).join('');
  $('draftPool').innerHTML=pool?'<div class="draft-grid">'+pool+'</div>':'<p class="draft-empty">没有匹配的雀士。<button type="button" id="clearDraftFilters">重置筛选</button></p>';
  const confirmLabel=occupied<0?'确认入座':'确认换位';
  const pendingNote=occupied<0?'将由'+c.name+'替换'+lookup(cfg.lineup[editSeat]).name:
   c.name+'在'+seatNames[occupied]+'席，确认后与'+lookup(cfg.lineup[editSeat]).name+'换位';
  $('draftFooter').innerHTML='<div class="draft-intel" aria-live="polite"><span class="draft-emblem" style="--accent:'+c.color+'">'+icon(c.icon)+'</span><div><small>'+(pending?'预览':'已入座')+' · '+c.school+' · '+c.playstyle+'</small><strong id="draftSkillName">'+c.name+' <i>/</i> '+c.skill+'</strong><p id="draftSkillDesc">'+c.desc+'</p></div></div>'+
   '<div class="draft-ready"><span role="status">'+(pending?pendingNote:message || (saved?'开新局会替换已保存的牌局。':'四席已就绪'))+'</span><div class="draft-actions">'+
   (pending?'<button id="keepPick">保留原人选</button><button id="assignPick">'+confirmLabel+'</button>':'')+
   '<button id="deal" class="btn-gold"'+(pending?' disabled':'')+'>'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div></div>';
  $('draftPool').scrollTop=top;
  watchDraftThumbs();
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function openDraft(seat=0,opener){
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
 function start(){
  closeSheet();sound('skill');Table.start(cfg.lineup.slice(),cfg.mode,cfg.skills,cfg.randomStart);
 }
 function requestStart(){
  if(!saved){start();return}
  showSheet('开始新对局','<div class="guide-entry"><p>当前四席为'+cfg.lineup.map(id=>lookup(id).name).join('、')+'。开局会替换之前的进度。</p></div><div class="sheet-row-buttons"><button class="btn-glass sheet-cta" id="keepGame">返回选人</button><button class="btn-gold sheet-cta" id="newGame">确认开局</button></div>','confirm');
  $('keepGame').onclick=()=>openDraft(editSeat);$('newGame').onclick=start;
 }
 const settingLabels={randomStart:'随机起家',skills:'角色技能',sfx:'牌桌音效',motion:'牌桌动效',haptics:'操作震动'};
 function settingRow(key){
  const label=settingLabels[key];
  return '<div class="option-row"><div><strong>'+label+'</strong><small id="pref-note-'+key+'"></small></div><button type="button" class="switch" role="switch" aria-label="'+label+'" aria-describedby="pref-note-'+key+'" data-switch="'+key+'"><span></span></button></div>';
 }
 function refreshSwitches(){
  const descriptions={
   randomStart:cfg.randomStart?'每次开新的一局战，随机决定由谁坐庄。':'每次开新的一局战，都由你坐庄。',
   skills:'每位雀士每局可主动发动一次。',
   sfx:'触牌、舍牌和技能提示音。',
   motion:reducedMotion?.matches?'系统已启用减弱动态效果，直接显示出牌结果和静态提示。':'显示四家出牌的手部动作、鸣牌动效和技能演出。关闭后直接显示结果。',
   haptics:canVibrate()?'选牌轻振，出牌、鸣牌与和牌各有节奏。':'当前浏览器未提供震动，牌桌保留视觉提示。'
  };
  for(const button of $('sheet-body').querySelectorAll('[data-switch]')){
   const key=button.dataset.switch;
   button.disabled=(key==='haptics'&&!canVibrate())||(key==='motion'&&!!reducedMotion?.matches);
   button.setAttribute('aria-checked',String(!button.disabled&&cfg[key]));
   $('pref-note-'+key).textContent=descriptions[key];
  }
 }
 function showFeedback(opener){
  showSheet('牌桌反馈',settingRow('motion')+settingRow('haptics')+settingRow('sfx')+'<button class="btn-gold sheet-cta" id="backToPause">返回暂停菜单</button>','feedback',opener);
  refreshSwitches();
  $('backToPause').onclick=closeSheet;
 }
 function showSettings(){
  const dealerOption=cfg.mode==='single'?settingRow('randomStart'):'';
  showSheet('对局设置','<h3 class="sheet-sub">赛制</h3><div class="mode-options">'+[['single','一局战','只打一局，适合随手练习'],['east','东风战','东一局至东四局，可连庄']].map(([k,l,d])=>'<button data-mode="'+k+'" aria-pressed="'+(cfg.mode===k)+'"><strong>'+l+'</strong><small>'+d+'</small></button>').join('')+'</div>'+dealerOption+settingRow('skills')+settingRow('sfx')+settingRow('motion')+settingRow('haptics')+'<div class="sheet-note">每人 25,000 点起。赛制、起家及技能设置在新对局生效。</div><button class="btn-gold sheet-cta" id="applySetup">前往赛前选人</button>','settings');
  refreshSwitches();
  $('applySetup').onclick=()=>{sound();openDraft(0)};
 }
 const entry=(heading,paragraph)=>'<div class="guide-entry"><strong>'+heading+'</strong><p>'+paragraph+'</p></div>';
 const group=(tiles)=>'<span class="guide-set">'+tiles.map(t=>'<span class="guide-tile">'+tileSVG(t)+'</span>').join('')+'</span>';
 function showRules(index=0){
  guidePage=index;
  let body='';
  if(index===0){
   body=entry('每回合做什么？','摸一张，打一张。点手牌将它选中，再点一次，或点「出牌」确认。上家是左手边，下家是右手边。')
   +entry('怎样和牌？','基本牌形是四组面子加一对雀头。面子可以是同花色的三张连号，也可以是三张相同牌。和牌至少需要一役。')+'<div class="wait-row"><div class="guide-hand">'+[[0,1,2],[11,12,13],[24,25,26],[33,33,33],[31,31]].map(group).join('')+'</div></div><div class="rule-example">例：三组顺子、红中刻子、白板作雀头，以「役牌·中」和牌。</div>'
   +entry('先从立直入手','门前清听牌时，点「立直」再选宣言牌，可预览打出后听哪些牌。「未见」是扣除自己手牌和桌面公開牌后的枚数。确认宣言后支付 1,000 点供托，立直和牌时可翻里宝牌。')
   +entry('查看自己的听口','听牌后可展开手牌下方的「我的听口」，查看待牌、未见张数和振听原因。选中一张能打入听牌的牌，也能先预览再决定是否打出。')
   +entry('自摸与荣和','自己摸到和牌张选「自摸」。他人打出和牌张可选「荣和」，由放铳者付款。');
  }else if(index===1){
   body=entry('吃、碰、杠','吃只可用上家的舍牌凑顺子。碰可用任一家舍牌凑刻子。四张同牌可杠，开杠后翻新宝牌指示牌，并摸一张岭上牌。')
   +entry('役与宝牌','本作支持食断。役牌刻子、断幺九、立直等可提供役。宝牌按指示牌的下一张计算，单靠宝牌无法和牌。')
   +entry('读牌河','点选手牌时，四家牌河里的同种牌会一起标出。点头像或牌河可逐张查看舍牌，并查阅该角色的公开技能状态。摸切是直接打出刚摸的牌，手切是打出原有手牌。')
   +entry('振听','如果自己打过当前任意一种待牌，所有待牌都只能自摸。见逃会进入临时振听；立直后见逃则持续到本局结束。')
   +entry('结算与流局','点数按番、符和亲子关系结算。每本场增加 300 点荣和支付或每家 100 点自摸支付。荒牌时，听牌者与未听者之间分配 3,000 点。')
   +entry('双倍与复合役满','国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。独立役满的倍数相加，例如大四喜加字一色共 3 倍役满。')
   +entry('本桌约定','四人 136 张，无赤五；多人荣和采用头跳，距舍牌者摸牌顺序最近者优先。东风战无南入，有击飞。支持流局满贯和四类途中流局。未采用包牌或切上满贯。');
  }else{
   body=entry('本作改编技能','技能根据角色的打牌特色改编。启用后每人每局各有一次机会。通常在自己摸牌后、立直前，点手牌区的技能按钮发动。部分技能也可在吃碰后、舍牌前使用，具体条件见下方说明。')+[...new Set(CHARS.map(c=>c.school))].map(school=>'<details class="guide-school" '+(school===lookup(cfg.lineup[0]).school?'open':'')+'><summary>'+school+'</summary>'+CHARS.filter(c=>c.school===school).map(c=>entry(c.name+' · '+c.skill,c.desc)).join('')+'</details>').join('');
  }
  showSheet('规则手册','<div class="sheet-tabs" role="tablist">'+['快速上手','牌桌规则','角色技能'].map((s,i)=>'<button class="sheet-tab" role="tab" data-rule="'+i+'" aria-selected="'+(guidePage===i)+'">'+s+'</button>').join('')+'</div>'+body,'rules');
 }
 $('rosterCount').textContent=CHARS.length;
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
  if(b.dataset.rule!==undefined){sound();showRules(Number(b.dataset.rule))}
  if(b.dataset.mode){cfg.mode=b.dataset.mode;remember();summary();showSettings();$('sheet-body').querySelector('[data-mode="'+cfg.mode+'"]')?.focus({preventScroll:true});sound()}
  if(b.dataset.switch&&!b.disabled){
   const key=b.dataset.switch;cfg[key]=!cfg[key];remember();
   if(key==='haptics'){if(cfg.haptics)feedback('selection');else stopVibration()}
   if(key==='motion')syncMotion();else refreshSwitches();
   if(key==='sfx')paintSound();
   sound();
  }
 });
 document.addEventListener('keydown',e=>{
  if($('overlay').hidden)return;
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){
   e.preventDefault();
   if(sheetType==='draft'&&!$('draftSchools').hidden){setSchoolMenu(false);$('draftSchoolToggle').focus();return}
   if(sheetType==='draft'&&e.target.id==='draftSearch'&&draftQuery){draftQuery='';updateDraftFilter('#draftSearch');return}
   closeSheet();
  }
  if(e.key==='Tab'){const focusables=[...$('overlay').querySelectorAll('button:enabled,select:enabled,input:enabled')].filter(el=>el.getClientRects().length),first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===document.querySelector('.app-sheet'))){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 $('cards').onclick=e=>{const b=e.target.closest('[data-edit-seat]');if(b){sound();openDraft(Number(b.dataset.editSeat),b)}};
 $('play').onclick=e=>{if(saved){sound();Table.resume(saved)}else{sound();openDraft(0,e.currentTarget)}};
 $('setup').onclick=()=>{sound();showSettings()};$('openGuide').onclick=()=>{sound();showRules()};
 $('toggleSound').onclick=()=>{cfg.sfx=!cfg.sfx;remember();paintSound();sound()};
 summary();return{goLobby,saveGame,clearSave,sound,feedback,showFeedback,showRules,get motionEnabled(){return motionEnabled()},get storageOK(){return storageOK}};
})();
