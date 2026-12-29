// Room changes are cosmetic. They never consume the seeded game RNG.
const Rooms=(()=>{
 const rooms={
  sakura:  ['樱花社团室','春日窗边，花瓣随风落下。','#ffeec3','#368678','#114954'],
  clubroom:['黄昏放课后','夕阳穿过社团室，照亮细小的浮尘。','#ffc68f','#377975','#17404c'],
  rain:    ['雨夜教室','细雨落在玻璃上，远处是城市的灯火。','#b8d8ff','#296588','#163651'],
  lodge:   ['夏日合宿','山间旅馆的廊下，萤火忽明忽暗。','#ffdf91','#307658','#10453d'],
  snow:    ['冬日雪景','窗外的雪山，映着炉边暖色的微光。','#deedff','#47778d','#23445b'],
  arena:   ['全国大赛','看台灯光交汇，金色彩纸飘向赛场。','#f9e2ad','#485f93','#212e54']
 };
 const keys=Object.keys(rooms);
 const valid=id=>typeof id==='string'&&Object.hasOwn(rooms,id);
 const byHour=h=>h<5?'rain':h<8?'snow':h<15?'sakura':h<17?'lodge':h<20?'clubroom':'rain';
 function variant(exclude){
  const pool=keys.filter(id=>id!==exclude);
  return pool[Math.floor(Math.random()*pool.length)];
 }
 function initial(prefs){
  return {room:valid(prefs.room)?prefs.room:'sakura',
    roomMode:['clock','random'].includes(prefs.roomMode)?prefs.roomMode:'fixed'};
 }
 let config,save,current='',timer,token=0;
 const urls=new Map();
 function asset(id,small=false){
  if(!window.onlineArt){
   if(!urls.has(id))urls.set(id,portraitURL(embeddedArt[id]));
   return urls.get(id);
  }
  return 'assets/'+id+(small?'-mini.webp':'.avif');
 }
 function load(id,commit){
  const image=new Image();
  image.onload=()=>commit(image.src);
  image.onerror=()=>{
   image.onerror=null;
   if(window.onlineArt)image.src=asset(id,true);
  };
  image.src=asset(id);
 }
 function refreshLabels(){
  const label=rooms[current][0];
  const prefix=config.roomMode==='clock'?'随时间 · ':config.roomMode==='random'?'随机 · ':'';
  for(const el of document.querySelectorAll('[data-room-label]'))el.textContent=prefix+label;
  const open=document.getElementById('openRooms');
  open.title='切换场景 · '+prefix+label;
  open.setAttribute('aria-label',open.title);
 }
 function particles(){
  let html='';
  for(let i=0;i<22;i++){
   html+='<i style="--u:'+((9+71*i)%101)+'%;--v:'+((7+43*i)%94)+'%;--size:'+(1+i%4)+
    ';--lag:'+(-i*1.743)+'s;--tempo:'+(1+i%6*.14)+'"></i>';
  }
  return html;
 }
 function apply(){
  const id=config.roomMode==='clock'?byHour(new Date().getHours()):config.room;
  if(id!==current){
   const changed=!!current;
   current=id;
   const root=document.documentElement;
   root.dataset.room=id;
   if(changed&&typeof RoomMusic!=='undefined'){RoomMusic.sync();app.refreshMixer();}
   const [,,glint,light,deep]=rooms[id];
   root.style.setProperty('--room-glint',glint);
   root.style.setProperty('--felt-light',light);
   root.style.setProperty('--felt-deep',deep);
   const index=++token;
   load(id,url=>{
    if(token===index)root.style.setProperty('--clubroom','url("'+url+'")');
   });
  }
  refreshLabels();
  clearTimeout(timer);
  if(config.roomMode==='clock'&&!document.hidden){
   const next=new Date();
   next.setHours(next.getHours()+1,0,0,0);
   timer=setTimeout(apply,Math.max(1000,next.getTime()-Date.now()+100));
  }
 }
 function newMatch(){
  if(config.roomMode==='random'){config.room=variant(current);save();}
  apply();
 }
 const sceneIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9" r="1.65"/><path d="M3 17l6-5 3 3 4-5 5 6"/></svg>';
 function row(){
  return '<button type="button" class="room-row" data-open-room aria-haspopup="dialog">'+sceneIcon+
   '<strong>场景</strong><span data-room-label></span><i aria-hidden="true">›</i></button>';
 }
 function open(opener){
  if(document.getElementById('roomPicker'))return;
  let mode=config.roomMode,choice=current;
  const dlg=document.createElement('dialog');
  dlg.id='roomPicker';dlg.setAttribute('aria-labelledby','roomTitle');
  const one=s=>dlg.querySelector(s);
  dlg.innerHTML='<div class="room-poster"><img alt="" fetchpriority="high"><div class="room-air" aria-hidden="true">'+particles()+'</div>'+
   '<div class="room-caption" aria-live="polite"><strong></strong><p></p></div></div>'+
   '<button type="button" class="room-close" aria-label="关闭场景选择">×</button>'+
   '<div class="room-select"><div class="room-heading"><h2 id="roomTitle">选择场景</h2><span>大厅与牌桌同步</span></div>'+
   '<div class="room-options" role="group" aria-label="选择固定场景">'+keys.map(id=>'<button type="button" data-room-pick="'+id+'">'+
     '<img alt="" src="'+asset(id,true)+'"><span>'+rooms[id][0]+'</span><i aria-hidden="true">✓</i></button>').join('')+'</div>'+
   '<div class="room-modes" role="group" aria-label="自动切换方式">'+
   '<button type="button" data-room-mode="clock">跟随时间</button><button type="button" data-room-mode="random">随机换景</button>'+
   '<button type="button" class="btn-gold" data-apply-room>应用场景</button></div></div>';
  function render(){
   dlg.dataset.room=choice;
   const [title,note]=rooms[choice];
   one('.room-caption strong').textContent=title;
   one('.room-caption p').textContent=mode==='clock'?'按设备的当地时间切换场景。':mode==='random'?'每次新开对局时随机换景，续局保留当前场景。':note;
   one('.room-poster img').src=asset(choice,true);
   for(const b of dlg.querySelectorAll('[data-room-pick]')){
    b.setAttribute('aria-pressed',String(mode==='fixed'&&b.dataset.roomPick===choice));
    b.classList.toggle('room-preview',b.dataset.roomPick===choice);
   }
   for(const b of dlg.querySelectorAll('[data-room-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roomMode===mode));
  }
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(e.target===dlg&&e.target.getBoundingClientRect){
    const rect=dlg.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)dlg.close();
   }
   if(!b)return;
   if(b.classList.contains('room-close')){dlg.close();return;}
   if(b.hasAttribute('data-apply-room')){
    config.roomMode=mode;config.room=choice;
    save();apply();app.sound();dlg.close();return;
   }
   if(b.dataset.roomPick){choice=b.dataset.roomPick;mode='fixed';}
   if(b.dataset.roomMode){
    mode=b.dataset.roomMode;
    choice=mode==='clock'?byHour(new Date().getHours()):variant(choice);
   }
   render();app.sound();
  });
  dlg.addEventListener('close',()=>{
   dlg.remove();if(opener.isConnected)opener.focus({preventScroll:true});
  },{once:true});
  document.body.append(dlg);
  render();dlg.showModal();
 }
 function start(prefs,remember){
  config=prefs;save=remember;
  const openButton=document.getElementById('openRooms');
  openButton.innerHTML=sceneIcon+'<span>场景</span>';
  document.querySelectorAll('.room-air').forEach(layer=>{layer.innerHTML=particles();});
  document.addEventListener('click',e=>{
   const button=e.target.closest('[data-open-room]');
   if(button){SkillAudio.stop();app.sound();open(button);}
  });
  document.addEventListener('visibilitychange',apply);
  window.addEventListener('pageshow',apply);
  apply();
 }
 return {valid,initial,byHour,newMatch,refreshLabels,row,start,arenaImage:()=>new URL(asset('arena',true),document.baseURI).href};
})();
