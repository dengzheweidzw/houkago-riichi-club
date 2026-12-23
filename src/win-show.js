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
