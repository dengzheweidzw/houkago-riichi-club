// Depth layers are cut once from the displayed picture. CSS drives the resting pose.
// Only the small eye patch needs a drawing loop, for the duration of a blink.
(() => {
  if(!window.Path2D || !window.IntersectionObserver || !window.ResizeObserver) return;
  const root=document.documentElement, live=new Map();
  const pct=x=>x+'%';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layer(parent,cls,tag='span'){
    const node=document.createElement(tag);
    node.className='portrait-'+cls;
    parent.appendChild(node);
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
  function lid(ctx,eye,amount,leftEye,wink){
    const [x,y,x2,y2,up,down,skin,ink]=eye, span=x2-x, slope=(y2-y)/span;
    const pad=Math.max(2.25,span*.059), radius=span/2+pad;
    const upper=up+pad,lower=down+pad,crease=wink?-up*.39:down*.53;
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
    function paint(amount,wink=false){
      ctx.clearRect(left,top,width,height);
      if(amount<=0)return;
      ctx.globalAlpha=Math.min(1,amount*5);
      const near=eyes[0][2]-eyes[0][0] >= eyes.at(-1)[2]-eyes.at(-1)[0] ? 0 : 1;
      eyes.forEach((eye,i)=>{
        if(!wink||i===near)lid(ctx,eye,amount,i===0,wink);
      });
      // Punch holes in the lid layer to reveal bangs and spectacle rims.
      if(front){
        ctx.globalCompositeOperation='destination-out';
        ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fill(front);
        ctx.globalCompositeOperation='source-over';
      }
    }
    function animate(wink=false){
      clearTimeout(rec.timer);
      cancelAnimationFrame(rec.raf);
      const start=performance.now(),duration=wink?540:178+Math.random()*56;
      const close=wink ? .22 : .35,open=wink ? .69 : .56;
      function frame(now){
        const t=(now-start)/duration;
        if(t>=1){paint(0);schedule(2850+Math.random()*3850);return;}
        const k=clamp(t<close?t/close:t<open?1:(1-t)/(1-open),0,1);
        paint(k*k*(3-2*k),wink);
        rec.raf=requestAnimationFrame(frame);
      }
      rec.raf=requestAnimationFrame(frame);
    }
    function schedule(delay){
      rec.timer=setTimeout(animate,delay);
    }
    rec.wink=()=>animate(true);
    const scene=rec.holder.closest?.('#skillScene');
    if(scene)schedule(Number(scene.dataset.duration)*.29);
    else schedule(rec.holder.matches('.gallery-art,.hero-art,.m-skill-art')?900+Math.random()*750:1250+Math.random()*3300);
  }
  function pose(rec){
    const {img,holder}=rec,id=img.dataset.portrait,rig=PORTRAIT_RIGS[id];
    const w=rig.width||400,h=rig.height||400;
    const tiny=holder.matches('.m-avatar');
    const scale=tiny ? .3 : Math.min(1.6,img.naturalWidth/w);
    const stage=layer(holder,'stage');
    stage.setAttribute('aria-hidden','true');
    rec.stage=stage;
    const space=layer(stage,'space'), chest=layer(space,'breath');
    const direction=Math.random()>.5?1:-1, cycle=3.8+Math.random()*1.55;
    const cx=rig.eyes.length?(rig.eyes[0][0]+rig.eyes.at(-1)[2])/2:w/2;
    const cy=rig.eyes.length?Math.max(...rig.eyes.map(e=>(e[1]+e[3])/2)):h*.37;
    const headHeight=Math.min(h,Math.ceil(cy+h*.34));
    const vars={cycle:cycle+'s',offset:(-Math.random()*cycle)+'s',drift:pct(direction*(id==='hero' ? .085 : .16)),
      turn:(direction*.45)+'deg',incline:(direction*.46)+'deg','chest-x':pct(100*cx/w),'neck-x':pct(100*cx/w)};
    for(const [key,value] of Object.entries(vars))space.style.setProperty('--'+key,value);
    const body=canvas(chest,'body',w*scale,h*scale);
    cutout(body,img,rig.body,scale);
    let face=chest;
    if(!tiny){
      face=layer(chest,'head');
      setBox(face,0,0,100,headHeight*100/h);
      const head=canvas(face,'head-layer',w*scale,headHeight*scale);
      head.drawImage(body.canvas,0,0);
    }
    eyelids(rec,face,rig,w,tiny?h:headHeight,Math.max(scale,tiny ? .5 : 1));
    if(holder.matches('.gallery-art')){
      holder.setAttribute('role','button');
      holder.setAttribute('aria-label','轻触立绘互动');
      holder.tabIndex=0;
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
    fit(rec);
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
    if(rec.holder.matches('.m-avatar')){
      stage.style.transform=style.transform;
      stage.style.transformOrigin=style.transformOrigin;
    }
  }
  function stop(rec){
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
    if(rec.stage||rec.failed||!rec.visible||!img.isConnected||!img.naturalWidth||!img.clientWidth)return;
    try{pose(rec)}
    catch{stop(rec);rec.failed=true}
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
  const targets='.hero-art,.draft-cover,.seat-preview,.gallery-art,.m-spot,.m-skill-art,.m-result-portrait,.m-avatar,.skill-actor';
  // Table updates replace the board DOM. Reattach the same painted layers when
  // the seat's portrait has not changed, so a discard cannot interrupt a blink.
  function reuseSeat(img,holder){
    const kind=holder.matches('.m-avatar')?'.m-avatar':holder.matches('.m-spot')?'.m-spot':null;
    if(!kind)return;
    for(const [old,rec] of live){
      if(old.isConnected||!rec.stage||old.dataset.portrait!==img.dataset.portrait||!rec.holder.matches(kind))continue;
      visibility.unobserve(old);
      sizes.unobserve(old);
      live.delete(old);
      rec.img=img;
      rec.holder=holder;
      holder.appendChild(rec.stage);
      return rec;
    }
  }
  function refresh(){
    const allowed=!document.hidden&&root.dataset.portraits==='live';
    const gallery=document.querySelector('#skillScene[open]')||document.querySelector('#portraitGallery[open]');
    const scope=gallery||(!document.getElementById('overlay').hidden?document.querySelector('.is-draft #draftFooter'):
      document.getElementById('game').classList.contains('hidden')?document.getElementById('lobby'):
      document.querySelector('#game .m-dialog')||document.getElementById('game'));
    const wanted=new Set();
    if(allowed&&scope)for(const img of scope.querySelectorAll('img[data-portrait]')){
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
          [...item.addedNodes,...item.removedNodes].some(n=>n.id==='portraitGallery'||n.id==='skillScene')){
        refresh();break;
      }
    }
  });
  changes.observe(root,{attributes:true,attributeFilter:['data-portraits']});
  changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']});
  document.addEventListener('load',e=>{
    const rec=live.get(e.target);
    if(rec)rec.stage ? fit(rec) : start(rec);
  },true);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();
