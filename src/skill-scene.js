// A single stage is shared by live play and the gallery. It never mutates the hand.
const SkillScene=(()=>{
  const themes={...SkillMagic,...SkillNature};
  const colors={
    bloom:['#4a132c','#ff7d9a'],tide:['#102856','#6cdfff'],frost:['#24426d','#9ee9ff'],
    flame:['#5f171b','#ff9857'],thunder:['#502248','#ffcf60'],gust:['#0d4246','#87f5d0'],
    time:['#35205c','#d0a3ff'],vision:['#082d51','#5cfaff'],fortune:['#542f0a','#ffd05d'],
    ward:['#551321','#ff6966'],orbit:['#221545','#aa9aff'],ink:['#172730','#a2e2ed']
  };
  let current=null;
  function compose(c,blocked,duration,preview){
    const {theme,line,ja}=SKILL_LINES[c.id];
    const reading=preview&&app.preferences.voiceLanguage==='ja'?'<span class="sc-reading" lang="ja">'+ja+'</span>':'';
    const [base,glow]=colors[theme], el=document.createElement('dialog');
    el.id='skillScene';
    el.setAttribute('aria-labelledby','skillHeadline');
    el.setAttribute('aria-describedby','skillDialogue');
    el.dataset.theme=theme;
    el.dataset.duration=duration;
    el.dataset.motion=app.motionEnabled?'full':'still';
    const values={base,glow,accent:c.color,length:duration+'ms'};
    for(const [k,v] of Object.entries(values))el.style.setProperty('--sc-'+k,v);
    el.innerHTML='<div class="sc-stage">'+
      '<canvas class="sc-horizon" aria-hidden="true"></canvas>'+
      '<div class="sc-focus"><div class="skill-actor">'+characterPortrait(c)+'</div></div>'+
      '<div class="sc-glass"></div><div class="sc-ray"></div><div class="sc-flare"></div>'+
      '<div class="sc-dust" aria-hidden="true"></div>'+
      '<div class="sc-bounds" aria-hidden="true"></div>'+
      '<div class="sc-wordmark">'+
        '<div class="sc-cast"><span>'+c.school+'</span><b>'+c.name+'</b></div>'+
        '<h2 id="skillHeadline" aria-label="'+c.skill+'">'+Array.from(c.skill,(letter,i)=>
          '<span aria-hidden="true" style="--i:'+i+'">'+letter+'</span>').join('')+'</h2>'+
        '<div class="sc-rule" aria-hidden="true"><i></i><i></i><i></i></div>'+
        '<p id="skillDialogue">「'+line+'」'+reading+'</p>'+
        (blocked?'<p class="sc-blocked">被「'+blocked+'」抵消</p>':'')+
      '</div>'+
      '<div class="sc-tag">'+(preview?'技能预览':'技能发动')+'</div>'+
      '<button type="button" class="sc-skip" autofocus>跳过 <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M2 2L9 8 2 14M11 2L18 8 11 14" stroke="currentColor" stroke-width="2.5" fill="none"/></svg></button>'+
      '<div class="sc-time"></div></div>';
    const dust=el.querySelector('.sc-dust');
    for(let i=0;i<21;i++){
      const part=document.createElement('i');
      part.style.cssText='--x:'+((i*47+12)%101)+'%;--y:'+((i*31+21)%102)+'%;--sz:'+(i%4+1)+'px;--delay:'+(-i*.053*duration)+'ms';
      dust.append(part);
    }
    const img=el.querySelector('img');
    img.addEventListener('error',()=>{
      const avif=el.querySelector('source');
      if(avif)avif.remove();
      else img.hidden=true;
    });
    return el;
  }
  function paint(scene,c){
    const {el}=scene;
    const canvas=el.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const theme=SKILL_LINES[c.id].theme;
    const f={ctx,accent:c.color,seed:ROSTER.findIndex(p=>p.id===c.id)+1};
    function fit(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1280000/Math.max(1,w*h)));
      canvas.width=Math.max(1,Math.ceil(w*scale));
      canvas.height=Math.max(1,Math.ceil(h*scale));
      ctx.setTransform(scale,0,0,scale,0,0);
      const tall=h>w*1.12;
      Object.assign(f,{w,h,tall,r:Math.min(w,h)*.42,x:w*(tall ? .44 : .32),y:h*(tall ? .67 : .41)});
    }
    function draw(t){
      f.t=t;
      ctx.clearRect(0,0,f.w,f.h);
      ctx.save();
      try{themes[theme](f);}finally{ctx.restore();}
    }
    fit();
    const start=performance.now();
    let last=-Infinity;
    function animate(now){
      if(scene!==current)return;
      if(now-last>=31){
        last=now;
        draw(Math.max(0,Math.min(1,(now-start)/scene.duration)));
      }
      scene.raf=requestAnimationFrame(animate);
    }
    scene.resize=()=>{fit();if(el.dataset.motion==='still')draw(.48);};
    window.addEventListener('resize',scene.resize);
    if(el.dataset.motion==='still')draw(.48);
    else animate(start);
  }
  function finish(scene,advance){
    if(!scene || current!==scene)return;
    current=null;
    clearTimeout(scene.timeout);
    cancelAnimationFrame(scene.raf);
    if(scene.resize)window.removeEventListener('resize',scene.resize);
    if(scene.el?.open)scene.el.close();
    scene.el?.remove();
    SkillAudio.stop();
    if(advance)scene.onEnd?.();
  }
  function cancel(){finish(current,false)}
  function play(c,{speed=1,blocked='',preview=false,onEnd}={}){
    if(current)return;
    const duration=preview?2680:speed===2?1700:2240;
    const scene=current={onEnd,duration};
    const start=performance.now();
    const skip=()=>finish(scene,true);
    // Even if effects are unavailable, the next action must always run once.
    scene.timeout=setTimeout(skip,duration);
    try{
      const el=scene.el=compose(c,blocked,duration,preview);
      el.addEventListener('click',e=>{e.stopPropagation();skip();});
      el.addEventListener('cancel',e=>{e.preventDefault();skip();});
      el.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(['Escape',' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)skip();}
      });
      document.body.appendChild(el);
      el.showModal();
      // Let a long line finish at its own pace. A missing or cancelled clip
      // never holds the table, and a manual skip always releases it at once.
      function hold(remaining){
        const total=Math.ceil(performance.now()-start+remaining);
        if(current!==scene||total<=scene.duration)return;
        scene.duration=total;
        el.dataset.duration=total;
        el.style.setProperty('--sc-length',total+'ms');
        clearTimeout(scene.timeout);
        scene.timeout=setTimeout(skip,remaining);
      }
      SkillAudio.play(c,{speed,blocked,duration,hold});
      paint(scene,c);
    }catch{
      if(!scene.el?.open)skip();
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  window.addEventListener('pagehide',cancel);
  new MutationObserver(()=>{
    if(current&&!app.motionEnabled&&current.el?.dataset.motion==='full')finish(current,true);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {play,cancel,get active(){return !!current;}};
})();
