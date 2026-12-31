// Only selections persist. The player's results and individual mastery decide ownership.
const Wardrobe=(()=>{
  const labels={back:'牌背',frame:'头像框',stick:'立直棒',title:'称号'};
  const categories=Object.keys(labels);
  const placement={back:'暗手、暗杠和宝牌指示区',frame:'大厅首席卡片和牌桌上的自己',stick:'供托区和立直演出',title:'大厅称号栏'};
  // A common palette and emblem are used both at table scale and on the sample tray.
  const themes={
    default:['原装','不佩戴','#ffdf9b','#efaf57','#985628'],
    celadon:['青瓷','青瓷听雨','#e9fff0','#65dfcb','#106578'],
    ice:['初雪','初雪初和','#f7fcff','#8ec9ff','#4053ad'],
    sakura:['花信','花开有信','#ffefd6','#ff91ae','#a72c63'],
    star:['星河','星河同行','#ffebaf','#ab99ff','#39318c'],
    laurel:['月桂','全国之巅','#fff4b6','#ffc253','#855528'],
    yakuman:['绯羽','云上役满','#fff1a4','#fc624f','#740e32']
  };
  const rewardLevel={frame:2,stick:4,back:6,title:6};
  const roleIds=new Set(ROSTER.map(p=>'bond:'+p.id));

  function valid(gear){
    return gear===null||!!gear&&typeof gear==='object'&&!Array.isArray(gear)&&
      Object.keys(gear).length===categories.length&&categories.every(k=>
        Object.hasOwn(gear,k)&&typeof gear[k]==='string'&&
        (Object.hasOwn(themes,gear[k])||k==='title'&&roleIds.has(gear[k])));
  }
  function collection(){
    const data=Records.snapshot(), levels=new Map(ROSTER.map(c=>[c.id,Mastery.level(data.roles[c.id]).level]));
    const max=Math.max(...levels.values()), cups=CupSave.awards.length;
    const rows=[];
    for(const k of categories){
      const need=rewardLevel[k];
      const requirements={
        default:[true,'初始装扮'],celadon:[true,'入部礼物'],
        ice:[data.wins>0,'首次和牌'],
        sakura:[max>=need,'任一雀士达到 Lv.'+need+' · 当前 Lv.'+max],
        star:[max>=8,'任一雀士达到 Lv.8 · 当前 Lv.'+max],
        laurel:[cups>0,'全国大赛夺冠'],
        yakuman:[data.topYakuman>0||data.career?.counted>0||data.career?.yakuman>0,'达成役满或累计役满']
      };
      for(const [id,[name,title]] of Object.entries(themes)){
        const [owned,hint]=requirements[id];
        rows.push({k,id,name:k==='title'?title:name,theme:id,owned,hint});
      }
    }
    for(const c of ROSTER){
      const lv=levels.get(c.id);
      rows.push({k:'title',id:'bond:'+c.id,name:Letters.get(c.id).keepsake,theme:'star',role:c,
        owned:lv>=10,hint:c.name+'达到 Lv.10 · 当前 Lv.'+lv});
    }
    return rows;
  }
  function count(rows=collection()){
    return {owned:rows.filter(r=>r.owned).length,total:rows.length};
  }
  function equipped(rows){
    const gear=Club.read().gear;
    return Object.fromEntries(categories.map(k=>[k,rows.find(r=>r.k===k&&r.id===gear?.[k]&&r.owned)?.id||'default']));
  }

  // Motifs stay legible on the 12px indicator tiles. Scale the same lines up in the gallery.
  const radial=(n,d)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 20 20)" d="'+d+'"/>').join('');
  const motifs={
    default:'<path d="M20 3 34 20 20 37 6 20Z" fill="none" stroke="currentColor" stroke-width="3"/>',
    celadon:'<path d="M3 24q9-22 20-8Q34 26 38 13q0 18-16 10Q11 15 3 24ZM3 30q8-11 18-4 9 6 15 0-6 11-16 5-8-5-17-1ZM11 11q7-10 16-1-8-4-16 1Z"/>',
    ice:radial(6,'M19 20V14L13 8L15 6L19 10V2H21V10L25 6L27 8L21 14V20Z'),
    sakura:radial(5,'M20 17Q11 12 15 4L20 6L25 4Q29 12 20 17Z')+'<circle cx="20" cy="20" r="2"/>',
    star:'<path d="M4 23Q16 21 18 5 20 21 32 23 20 25 18 39 16 25 4 23ZM25 10Q31 9 32 2 33 9 39 10 33 11 32 18 31 11 25 10ZM3 8 6 4 9 8 6 12Z"/>',
    laurel:'<path d="M4 11 14 19 20 5 26 19 36 11 32 27 8 27ZM9 30H31V34H9Z"/><circle cx="4" cy="8" r="2"/><circle cx="36" cy="8" r="2"/>',
    yakuman:'<path d="M3 36 21 14 6 27Q6 7 35 3L31 14 23 18 29 18Q23 29 13 29L10 28 6 37Z"/>'
  };
  function emblem(id,ink){
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="'+ink+'" color="'+ink+'">'+motifs[id]+'</svg>';
    return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
  }
  function paint(theme){
    const [,,light,mid,dark]=themes[theme];
    const icon=emblem(theme,light);
    return {
      tile:icon+' center / 75% auto no-repeat,linear-gradient(146deg,'+mid+','+dark+' 78%)',
      bar:'radial-gradient(circle closest-side,#db1340 50%,#fff8d4 63% 76%,transparent 82%),'+
        'linear-gradient(90deg,'+dark+' 4%,transparent 4% 8%,'+dark+' 8% 10%,transparent 10% 90%,'+dark+' 90% 92%,transparent 92% 96%,'+dark+' 96%),'+
        'linear-gradient('+light+','+mid+' 45%,'+mid+' 66%,'+dark+')',
      icon,light,mid,dark
    };
  }
  function apply(rows=collection()){
    const gear=equipped(rows), root=document.documentElement;
    for(const k of ['back','stick','frame']){
      const id=gear[k], brush=paint(id);
      if(id==='default')delete root.dataset['gear'+k];
      else root.dataset['gear'+k]=id;
      for(const part of {back:['tile','light','mid','dark'],stick:['bar','mid'],frame:['light','mid','dark','icon']}[k]){
        const prop='--gear-'+k+'-'+part;
        if(id==='default')root.style.removeProperty(prop);
        else root.style.setProperty(prop,brush[part]);
      }
    }
    const title=document.getElementById('clubTitle');
    if(title)title.textContent=gear.title==='default'?'':rows.find(r=>r.k==='title'&&r.id===gear.title).name;
    return gear;
  }
  function sample(item,big=false){
    const {theme,k,role,name}=item;
    const [,,light,mid,dark]=themes[theme];
    const mark=role?SchoolArt(role).crest:'<svg aria-hidden="true" viewBox="0 0 40 40" fill="currentColor">'+motifs[theme]+'</svg>';
    const style='--wd-light:'+light+';--wd-mid:'+(role?SchoolArt(role).color:mid)+';--wd-dark:'+(role?SchoolArt(role).dark:dark);
    let html;
    if(k==='back'){
      html='<i>'+mark+'</i>';
      if(big)html=html.repeat(3);
    }else if(k==='stick'){
      html='<i style="background:'+paint(theme).bar+'"></i>';
    }else if(k==='frame'){
      const lead=document.querySelector('#cards .seat-preview:first-child [data-portrait]')?.dataset.portrait;
      const face=CHARS.find(c=>c.id===(lead||app.preferences.lineup[0]))||CHARS[0];
      html='<i>'+characterPortrait(face)+mark+'</i>';
    }else{
      html='<i>'+mark+(big?name:'')+'</i>';
    }
    return '<div aria-hidden="true" class="wd-sample wd-'+k+'" data-theme="'+theme+'" style="'+style+'">'+html+'</div>';
  }
  function open(opener,category='back',key){
    const rows=collection(), total=count(rows);
    let gear=equipped(rows), k=Object.hasOwn(labels,category)?category:'back', available=false, unsaved=false;
    const byCategory=()=>rows.filter(r=>r.k===k);
    const select=id=>byCategory().find(r=>r.id===id)||byCategory().find(r=>r.id===gear[k]);
    let item=select(key);
    const tabs=categories.map(cat=>'<button data-gear-tab="'+cat+'">'+labels[cat]+'</button>').join('');
    app.showSheet('装扮收藏',
      '<div id="wardrobe"><nav aria-label="装扮分类">'+tabs+'</nav>'+
      '<div class="wd-layout"><div id="wd-preview"></div>'+
      '<div class="wd-rack"><div class="wd-counter"><span></span><button data-gear-owned>仅看已获得</button></div>'+
      '<div id="wd-list" role="group" aria-label="选择装扮预览"></div></div></div>'+
      '<div class="wd-footer"><span>已收藏 <strong>'+total.owned+'</strong> / '+total.total+'</span>'+
      '<button data-gear-reset>恢复本类默认</button></div></div>','wardrobe',opener);
    const root=document.getElementById('wardrobe'), list=root.querySelector('#wd-list');
    function preview(){
      const active=item.id===gear[k];
      const msg=!item.owned?'尚未解锁':active?'已装备':'装备'+labels[k];
      root.querySelector('#wd-preview').innerHTML=
        '<div class="wd-stage">'+sample(item,true)+'</div><div class="wd-caption" aria-live="polite">'+
        '<b>'+item.name+(k==='title'?'':' · '+labels[k])+'</b>'+
        '<span>'+item.hint+'</span><small>'+(unsaved?'当前仅在本次会话生效':placement[k])+'</small></div>'+
        '<button class="btn-gold" data-gear-equip'+(active||!item.owned?' disabled':'')+'>'+msg+'</button>';
      root.querySelector('[data-gear-reset]').disabled=gear[k]==='default';
      for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.gearPick===item.id));
    }
    function render(focusSelection=false){
      for(const tab of root.querySelectorAll('[data-gear-tab]'))tab.setAttribute('aria-pressed',String(tab.dataset.gearTab===k));
      root.querySelector('[data-gear-owned]').setAttribute('aria-pressed',String(available));
      const all=byCategory(), sub=count(all);
      root.querySelector('.wd-counter span').textContent=labels[k]+'　'+sub.owned+' / '+sub.total;
      const shown=all.filter(r=>!available||r.owned);
      list.scrollTop=0;
      list.innerHTML=shown.map(r=>{
        const note=gear[k]===r.id?'使用中':!r.owned?'未获得':'已获得';
        return '<button type="button" data-gear-pick="'+r.id+'" data-use="'+(gear[k]===r.id)+'" data-owned="'+r.owned+'">'+
          sample(r)+'<b>'+r.name+'</b><small>'+(r.role?r.role.name+'<br>':'')+note+'</small></button>';
      }).join('');
      preview();
      const selected=list.querySelector('[aria-pressed=true]');
      if(focusSelection)selected.focus({preventScroll:true});
      selected.scrollIntoView({block:'nearest'});
    }
    function equip(id){
      const candidate=select(id);
      if(!candidate.owned)return;
      item=candidate;
      unsaved=!Club.set({gear:{...gear,[k]:candidate.id}});
      gear=apply(rows);
      render(true);
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(b.dataset.gearTab){
        k=b.dataset.gearTab;item=select(gear[k]);render();
      }else if(b.hasAttribute('data-gear-owned')){
        available=!available;
        if(available&&!item.owned)item=select(gear[k]);
        render();
      }else if(b.dataset.gearPick){
        item=select(b.dataset.gearPick);preview();
      }else if(b.hasAttribute('data-gear-equip'))equip(item.id);
      else if(b.hasAttribute('data-gear-reset'))equip('default');
    };
    render();
  }
  return {open,apply,count,valid,collection};
})();
