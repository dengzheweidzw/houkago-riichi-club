// Start with the original art, then enhance a single visible portrait each frame.
// Only the small eye patch needs a drawing loop, for the duration of a blink.
(() => {
  if(!window.Path2D || !window.IntersectionObserver || !window.ResizeObserver) return;
  const root=document.documentElement, live=new Map(), pending=new Set();
  let mountFrame=null;
  const pct=x=>x+'%';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layer(parent,cls,tag='span'){
    const node=document.createElement(tag);
    node.className='portrait-'+cls;
    parent?.appendChild(node);
    return node;
  }
  function setBox(node,x,y,w,h){
    Object.assign(node.style,{left:pct(x),top:pct(y),width:pct(w),height:pct(h)});
  }
  function canvas(parent,name,w,h){
    const el=layer(parent,name,'canvas');
    el.width=Math.ceil(w);
    el.height=Math.ceil(h);
    const ctx=el.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    return ctx;
  }
  function cutout(ctx,source,path,scale){
    // A soft edge keeps fine hairs at the silhouette from creating a visible seam.
    ctx.save();
    ctx.scale(scale,scale);
    if('filter' in ctx)ctx.filter='blur('+Math.max(.6,scale*1.35)+'px)';
    ctx.fill(new Path2D(path),'evenodd');
    ctx.restore();
    ctx.globalCompositeOperation='source-in';
    ctx.drawImage(source,0,0,ctx.canvas.width,ctx.canvas.width*(source.naturalHeight||source.height)/(source.naturalWidth||source.width));
    ctx.globalCompositeOperation='source-over';
  }
  // A curved lid sweeps down over the iris. The lower lid rises slightly as the
  // lashes meet. Coordinates follow each individual eye's canthus-to-canthus line.
  function lid(ctx,eye,amount,leftEye,smile){
    const [x,y,x2,y2,up,down,skin,ink]=eye, span=x2-x, slope=(y2-y)/span;
    const pad=Math.max(2.25,span*.059), radius=span/2+pad;
    const upper=up+pad,lower=down+pad,crease=smile?-up*.39:down*.53;
    ctx.save();
    ctx.translate(x+span/2,(y+y2)/2);
    ctx.transform(1,slope,0,1,0,0);
    const edge=-upper+(upper+crease)*amount;
    const base=lower-(lower-crease)*amount;
    // The skin follows a rounded outline, including the original ink at both corners.
    const shape=t=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),2.9)));
    const trace=(depth,start)=>{
      for(let i=0;i<=24;i++){
        const t=(start?1:-1)*(i/12-1);
        const xx=t*radius, yy=depth*shape(t);
        if(i===0&&start)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
      }
    };
    ctx.fillStyle=skin;
    ctx.shadowColor=skin;ctx.shadowBlur=1.8;
    ctx.beginPath();trace(-upper,true);trace(edge,false);ctx.fill();
    ctx.beginPath();trace(lower,true);trace(base,false);ctx.fill();
    ctx.shadowBlur=0;
    // Slight warm shadow on the lid and a single tapered dark lash line.
    ctx.scale(leftEye?1:-1,1);
    ctx.beginPath();
    ctx.moveTo(-span*.42,edge*.5-up*.45);
    ctx.quadraticCurveTo(0,edge*.66-up*.79,span*.38,edge*.43-up*.44);
    ctx.quadraticCurveTo(0,edge*.66-up*.57,-span*.42,edge*.5-up*.45);
    ctx.fillStyle='rgba(157,66,58,.13)';ctx.fill();
    const thickness=clamp(span*.083,1.45,5.6);
    ctx.fillStyle=ink;ctx.beginPath();
    const a=-.51*span,b=span*.46;
    ctx.moveTo(a,-thickness*.9);
    ctx.bezierCurveTo(-.29*span,edge*1.29-thickness,.25*span,edge*1.32-thickness,b,0);
    ctx.bezierCurveTo(.24*span,edge*1.39,-.34*span,edge*1.42+thickness*.73,a,-thickness*.9);
    ctx.fill();
    ctx.beginPath();ctx.moveTo(-span*.48,edge*.27);
    ctx.lineTo(-span*.58,edge*.24-thickness*.45);
    ctx.lineTo(-span*.32,edge*.66+thickness*.4);
    ctx.fill();
    ctx.restore();
  }
  function eyelids(rec,host,rig,w,headHeight,scale){
    const {eyes}=rig;
    if(!eyes.length)return;
    const left=Math.floor(Math.min(...eyes.map(e=>e[0]))-13);
    const top=Math.floor(Math.min(...eyes.map(e=>Math.min(e[1],e[3])-e[4]))-12);
    const width=Math.ceil(Math.max(...eyes.map(e=>e[2]))+13-left);
    const height=Math.ceil(Math.max(...eyes.map(e=>Math.max(e[1],e[3])+e[5]))+12-top);
    const ctx=canvas(host,'eyes',width*scale,height*scale);
    setBox(ctx.canvas,100*left/w,100*top/headHeight,100*width/w,100*height/headHeight);
    const front=rig.front?new Path2D(rig.front):null;
    ctx.scale(ctx.canvas.width/width,ctx.canvas.height/height);
    ctx.translate(-left,-top);
    function paint(amount,expression){
      ctx.clearRect(left,top,width,height);
      if(amount<=0)return;
      ctx.globalAlpha=Math.min(1,amount*5);
      const near=eyes[0][2]-eyes[0][0] >= eyes.at(-1)[2]-eyes.at(-1)[0] ? 0 : 1;
      eyes.forEach((eye,i)=>{
        if(expression!=='wink'||i===near)lid(ctx,eye,amount,i===0,expression==='wink'||expression==='smile');
      });
      // Punch holes in the lid layer to reveal bangs and spectacle rims.
      if(front){
        ctx.globalCompositeOperation='destination-out';
        ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fill(front);
        ctx.globalCompositeOperation='source-over';
      }
    }
    function animate(expression='blink'){
      clearTimeout(rec.timer);
      cancelAnimationFrame(rec.raf);
      const start=performance.now();
      const [duration,close,open]=expression==='wink'?[540,.22,.69]:
        expression==='smile'?[460,.25,.61]:expression==='focus'?[320,.29,.68]:expression==='down'?[720,.21,.73]:
        [178+Math.random()*56,.35,.56];
      function frame(now){
        const t=(now-start)/duration;
        if(t>=1){paint(0);schedule(2850+Math.random()*3850);return;}
        const k=clamp(t<close?t/close:t<open?1:(1-t)/(1-open),0,1);
        paint(k*k*(3-2*k),expression);
        rec.raf=requestAnimationFrame(frame);
      }
      rec.raf=requestAnimationFrame(frame);
    }
    function schedule(delay,expression){
      rec.timer=setTimeout(()=>animate(expression),delay);
    }
    rec.wink=()=>animate('wink');
    const {holder,img}=rec;
    const scene=holder.closest?.('#skillScene');
    const kind=scene?'skill':holder.matches('.fx-portrait')?'riichi':holder.dataset?.reaction;
    if(holder.dataset?.expression && root.dataset.motion==='full'){
      schedule(185,holder.dataset.expression);
    }else if(kind && root.dataset.motion==='full'){
      const {delay,expression}=reaction(img.dataset.portrait,kind,Number(scene?.dataset.duration));
      schedule(delay,expression);
    }else schedule(holder.matches('.gallery-art,.hero-art,.m-skill-art')?900+Math.random()*750:1250+Math.random()*3300);
  }
  // Use only the public event and its actor. A draw or discard never inspects
  // the contents of the hand, its value, waits or AI evaluation.
  function reaction(id,kind,duration){
    const playful=['yuuki','koromo','kana','shizuno','ako','hatsumi','sera','awai','suzu','hiroe','hajime','seiko'].includes(id);
    const calm=['nodoka','mako','teru','sumire','toki','yumi','haru','kyouko','shiromi','sae','tomoki','hiroko','mutsuki'].includes(id);
    if(kind==='riichi')return {expression:'focus',delay:80};
    if(kind==='win')return {expression:playful?'wink':calm?'focus':'smile',delay:playful?150:240};
    return {expression:playful?'wink':calm?'focus':'blink',delay:(duration||1800)*(playful ? .19 : calm ? .12 : .26)};
  }
  function pose(rec){
    const {img,holder}=rec,id=img.dataset.portrait,rig=PORTRAIT_RIGS[id];
    const w=rig.width||400,h=rig.height||400;
    // The source picture on cards already supplies the entire body. A snug
    // transparent patch over the eyes avoids duplicating hundreds of thousands
    // of pixels and running two perpetual animations on every card.
    const compact=holder.matches('.seat-preview,.m-spot,.talk-face,.m-result-portrait,.fx-portrait');
    const size=Math.max(img.clientWidth,img.clientHeight*w/h);
    const density=Math.min(window.devicePixelRatio||1,compact?1.4:2);
    const scale=Math.min(1.6,img.naturalWidth/w,Math.ceil(size*density)/w);
    const stage=layer(null,'stage');
    stage.setAttribute('aria-hidden','true');
    rec.stage=stage;
    const space=layer(stage,'space');
    fit(rec);
    if(compact){
      eyelids(rec,space,rig,w,h,Math.min(1,scale));
      holder.appendChild(stage);
      return;
    }
    const chest=layer(space,'breath');
    // Keep each character's resting tempo consistent when switching screens.
    const rhythm=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))%157,0);
    const direction=rhythm%2?1:-1, cycle=3.8+rhythm/100;
    const cx=rig.eyes.length?(rig.eyes[0][0]+rig.eyes.at(-1)[2])/2:w/2;
    const cy=rig.eyes.length?Math.max(...rig.eyes.map(e=>(e[1]+e[3])/2)):h*.37;
    const headHeight=Math.min(h,Math.ceil(cy+h*.34));
    const vars={cycle:cycle+'s',offset:(-Math.random()*cycle)+'s',drift:pct(direction*(id==='hero' ? .085 : .16)),
      turn:(direction*.45)+'deg',incline:(direction*.46)+'deg','chest-x':pct(100*cx/w),'neck-x':pct(100*cx/w)};
    for(const [key,value] of Object.entries(vars))space.style.setProperty('--'+key,value);
    const body=canvas(chest,'body',w*scale,h*scale);
    cutout(body,img,rig.body,scale);
    const face=layer(chest,'head');
    setBox(face,0,0,100,headHeight*100/h);
    const head=canvas(face,'head-layer',w*scale,headHeight*scale);
    head.drawImage(body.canvas,0,0);
    eyelids(rec,face,rig,w,headHeight,Math.max(scale,1));
    if(holder.matches('.gallery-art')||holder.matches('.hero-art')){
      if(holder.matches('.gallery-art')){
        holder.setAttribute('role','button');
        holder.setAttribute('aria-label','轻触立绘互动');
        holder.tabIndex=0;
      }
      rec.respond=()=>{
        if(rec.lastTap&&performance.now()-rec.lastTap<690)return;
        rec.lastTap=performance.now();
        rec.wink?.();
        // A short settling motion for the head, including naturally closed eyes.
        face.animate?.([
          {translate:'0 0',rotate:'0deg'},
          {translate:'0 .64%',rotate:direction*.78+'deg',offset:.32},
          {translate:'0 -.17%',rotate:direction*-.14+'deg',offset:.74},
          {translate:'0 0',rotate:'0deg'}
        ],{duration:690,easing:'ease-in-out'});
      };
      holder.addEventListener('portrait-tap',rec.respond);
    }
    if(rig.fringe){
      const locks=canvas(face,'strands',w*scale,headHeight*scale);
      cutout(locks,body.canvas,rig.fringe,scale);
    }
    if(id==='hero'){
      for(const [i,x] of [28,48,62,92,102].entries()){
        const petal=layer(stage,'petal');
        petal.style.setProperty('--origin',pct(x));
        petal.style.setProperty('--flight',(7.3+i*.91)+'s');
        petal.style.setProperty('--delay',(-i*3.79-.4)+'s');
      }
    }
    holder.appendChild(stage);
  }
  // Match object-fit: cover and the exact responsive crop of the original picture.
  function fit(rec){
    const {img,stage}=rec;
    if(!stage||!img.naturalWidth||!img.naturalHeight)return;
    const style=getComputedStyle(img),[px,py]=style.objectPosition.split(' ').map(parseFloat);
    const w=img.clientWidth,h=img.clientHeight;
    const ratio=img.naturalWidth/img.naturalHeight;
    const width=Math.max(w,h*ratio),height=width/ratio;
    const space=stage.firstChild;
    Object.assign(space.style,{width:width+'px',height:height+'px',
      left:(w-width)*px/100+'px',top:(h-height)*py/100+'px'});
  }
  function stop(rec){
    if(pending.delete(rec)&&!pending.size){
      cancelAnimationFrame(mountFrame);
      mountFrame=null;
    }
    clearTimeout(rec.timer);
    cancelAnimationFrame(rec.raf);
    if(rec.respond){
      rec.holder.removeEventListener('portrait-tap',rec.respond);
      for(const key of ['aria-label','role','tabindex'])rec.holder.removeAttribute(key);
      rec.respond=null;
    }
    rec.wink=null;
    rec.stage?.remove();
    rec.stage=null;
  }
  function start(rec){
    const {img}=rec;
    if(rec.stage||rec.failed||!rec.visible||!img.isConnected||!img.naturalWidth)return;
    pending.add(rec);
    if(mountFrame===null)mountFrame=requestAnimationFrame(mountNext);
  }
  function mountNext(){
    mountFrame=null;
    const rec=pending.values().next().value;
    if(!rec)return;
    pending.delete(rec);
    if(!document.hidden&&root.dataset.portraits==='live'&&rec.visible&&rec.img.isConnected&&rec.img.clientWidth){
      try{pose(rec)}
      catch{stop(rec);rec.failed=true}
    }
    if(pending.size)mountFrame=requestAnimationFrame(mountNext);
  }
  const visibility=new IntersectionObserver(entries=>{
    for(const item of entries){
      const rec=live.get(item.target);
      if(!rec)continue;
      rec.visible=item.isIntersecting;
      if(rec.visible)start(rec);else stop(rec);
    }
  });
  const sizes=new ResizeObserver(entries=>{
    for(const entry of entries){
      const rec=live.get(entry.target);
      if(!rec)continue;
      if(!entry.contentRect.width)stop(rec);
      else if(rec.stage)fit(rec);
      else start(rec);
    }
  });
  const targets='.hero-art,.draft-cover,.seat-preview,.gallery-art,.m-spot,.talk-face,.m-skill-art,.m-result-portrait,.skill-actor,#winShow [data-reaction],.fx-host[data-kind=riichi] .fx-portrait';
  // A redraw does not interrupt the blink of the current discard's actor.
  function reuseSeat(img,holder){
    const selector=holder.matches('.talk-face')?'.talk-face':'.m-spot';
    if(!holder.matches(selector))return;
    for(const [old,rec] of live){
      if(old.isConnected||!rec.stage||old.dataset.portrait!==img.dataset.portrait||!rec.holder.matches(selector))continue;
      if(selector==='.talk-face' && rec.holder.dataset.cue!==holder.dataset.cue)continue;
      visibility.unobserve(old);
      sizes.unobserve(old);
      live.delete(old);
      rec.img=img;
      rec.holder=holder;
      holder.appendChild(rec.stage);
      return rec;
    }
  }
  let hasDraw=false;
  function drawCue(game,active){
    // Tiny seat badges never allocate a canvas. One nod on an actual draw,
    // even if the rack is rebuilt while the player is choosing a discard.
    const drawn=!game.classList.contains('hidden')&&!!game.querySelector('.m-handtile.m-drawn');
    if(drawn&&!hasDraw&&active&&root.dataset.motion==='full'){
      game.querySelector('.m-human .m-avatar')?.animate?.([
        {translate:'0 0'},{translate:'0 1px',offset:.28},
        {translate:'0 -1px',offset:.64},{translate:'0 0'}
      ],{duration:330,easing:'ease-in-out'});
    }
    hasDraw=drawn;
  }
  function refresh(){
    const allowed=!document.hidden&&root.dataset.portraits==='live';
    const game=document.getElementById('game');
    const gallery=document.querySelector('#skillScene[open]')||document.querySelector('#winShow')||document.querySelector('#portraitGallery[open]');
    const scope=gallery||(!document.getElementById('overlay').hidden?document.querySelector('.is-draft #draftFooter'):
      game.classList.contains('hidden')?document.getElementById('lobby'):
      game.querySelector('.m-dialog')||game);
    drawCue(game,allowed&&scope===game);
    const wanted=new Set();
    const images=allowed&&scope?[...scope.querySelectorAll('img[data-portrait]')]:[];
    if(allowed&&scope===game){
      const riichi=document.querySelector('#game[data-riichi-cue]~.fx-host[data-kind=riichi] .fx-portrait img[data-portrait]');
      if(riichi)images.unshift(riichi);
    }
    for(const img of images){
      const holder=img.closest(targets);
      if(!holder||!PORTRAIT_RIGS[img.dataset.portrait])continue;
      wanted.add(img);
      if(!live.has(img)){
        const rec=reuseSeat(img,holder)||{holder,img};
        live.set(img,rec);
        visibility.observe(img);sizes.observe(img);
      }
    }
    for(const [img,rec] of live){
      if(wanted.has(img))continue;
      visibility.unobserve(img);sizes.unobserve(img);stop(rec);live.delete(img);
    }
  }
  // Observe only screen changes. Discard highlights, animations and log updates
  // must not restart breathing or force layout on every frame.
  const changes=new MutationObserver(list=>{
    for(const item of list){
      if(item.type==='attributes'||item.target===document.getElementById('game')||
          item.target.id==='draftFooter'||item.target===document.getElementById('cards')||item.target.matches?.('.gallery-art')||
          // Pinning a lobby host can replace the image without redrawing the seats.
          (item.target.matches?.('.hero-art')&&[...item.addedNodes].some(n=>n.matches?.('picture,img[data-portrait]')))||
          [...item.addedNodes,...item.removedNodes].some(n=>n.id==='portraitGallery'||n.id==='skillScene'||n.id==='winShow'||n.dataset?.kind==='riichi')){
        refresh();break;
      }
    }
  });
  changes.observe(root,{attributes:true,attributeFilter:['data-portraits','data-motion']});
  changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']});
  document.addEventListener('load',e=>{
    const rec=live.get(e.target);
    if(rec)rec.stage ? fit(rec) : start(rec);
  },true);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
