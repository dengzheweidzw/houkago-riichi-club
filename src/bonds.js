// Bond rewards use existing lifetime stats, including records from earlier releases.
// They never consume game randomness or modify the four seats.
const Bonds=(()=>{
  const el=id=>document.getElementById(id);
  const actors=new Map(CHARS.map(p=>[p.id,p]));
  const schools=[...new Set(CHARS.map(p=>p.school))];
  const host=()=>actors.get(el('heroProfile').dataset.gallery);
  const timeLine=h=>h<5?'还没睡呀？陪你打完这局就休息吧。':h<11?'早上好，第一局想坐哪边？':
    h<14?'午休时间，来道何切热热手？':h<18?'放学了！社团室的门还开着。':'晚上好，今天想挑战哪支队伍？';
  const scenery={
    sakura:'窗边那张桌子又落了一片花瓣。',clubroom:'夕阳照到西家了，我去拉一下窗帘。',
    rain:'你听，雨声跟洗牌声有点像。',lodge:'刚才那一点绿光，是萤火虫吗？',
    snow:'外面下雪了，先来暖暖手。',arena:'看台上好热闹。一起去抽签吧！'
  };
  function lines(p,level,data,time,room){
    const letter=Letters.get(p.id);
    const result=data.recent.find(row=>row.characters[0]===p.id);
    const hint=result?.net>0?'上一局净赚了 '+result.net.toLocaleString('en-US')+' 点呢。':
      result?.net<0?'刚才那一局，想一起看看牌谱吗？':'有空的话，来做一道何切吧。';
    return [level>=3?letter.close:letter.greet,scenery[room],timeLine(time),hint,
      ...(level>=3?[letter.greet]:[]),...(level>=9?['我们已经一起打过 '+data.roles[p.id].hands+' 局啦。']:[])].filter(Boolean);
  }
  let index=0;
  function greet(person,advance=false){
    const prefs=Club.read(),data=Records.snapshot(),t=Mastery.level(data.roles[person.id]);
    const messages=lines(person,t.level,data,new Date().getHours(),document.documentElement.dataset.room);
    const box=el('hostNote'),button=el('greetHost');
    index=advance&&!box.hidden?(index+1)%messages.length:0;
    box.hidden=prefs.quiet;
    el('hostLine').textContent=messages[index];
    button.setAttribute('aria-label','与'+person.name+'互动'+(box.hidden?'，恢复问候':''));
    el('clubBonds').textContent=prefs.pin?'看板娘 · Lv.'+t.level:'更换看板娘';
  }
  function next(){
    if(el('hostNote').hidden)Club.set({quiet:false});
    greet(host(),true);
    document.querySelector('.hero-art').dispatchEvent(new Event('portrait-tap'));
  }
  function quiet(){
    Club.set({quiet:true});
    greet(host());
    el('greetHost').focus({preventScroll:true});
  }
  const gear={
    2:['花信头像框','frame','sakura'],4:['花信立直棒','stick','sakura'],
    6:['花信牌背与称号','back','sakura'],8:['星河套装','back','star']
  };
  function reward(level,id){
    if(level===10)return '称号 · '+Letters.get(id).keepsake;
    if(gear[level])return gear[level][0];
    return {1:'羁绊故事 · 上篇',3:'专属问候',5:'羁绊故事 · 下篇',7:'同行纪念卡',9:'对局纪念问候'}[level];
  }
  function open(opener,initial,initialPart=0){
    const data=Records.snapshot(),level=p=>Mastery.level(data.roles[p.id]);
    const hi=Math.max(...CHARS.map(p=>level(p).level));
    let person=actors.get(initial)||host(),pool=CHARS,part=initialPart,turn=0;
    app.showSheet('角色羁绊',
      '<div id="bonds"><nav aria-label="选择雀士"><select id="bondSchool" aria-label="筛选学校"><option value="">全部学校</option>'+
      schools.map(s=>'<option>'+s+'</option>').join('')+'</select>'+
      '<button data-bond-step="-1" aria-label="上一位">‹</button><select id="bondRole" aria-label="选择雀士"></select>'+
      '<button data-bond-step="1" aria-label="下一位">›</button></nav>'+
      '<div id="bondCover"></div><div id="bondTabs"></div><div id="bondContent"></div>'+
      '<p class="bond-note">每出场一小局获得 10 经验，和牌再加 15，主动技能生效再加 5。设为看板娘只改变大厅展示。</p></div>',
      'bonds',opener);
    const root=el('bonds'),selector=el('bondRole');
    function list(){
      selector.innerHTML=pool.map(p=>'<option value="'+p.id+'">'+p.name+' · Lv.'+level(p).level+'</option>').join('');
    }
    function page(){
      const p=person,t=level(p),letter=Letters.get(p.id),r=data.roles[p.id];
      const tabs=['上篇','下篇','纪念卡','解锁一览'];
      const need=[1,5,7,0][part];
      el('bondTabs').innerHTML=tabs.map((label,i)=>'<button data-bond-tab="'+i+'" aria-pressed="'+(i===part)+'">'+label+'</button>').join('');
      const content=el('bondContent');
      if(part===3){
        content.innerHTML='<div class="bond-milestones">'+Array.from({length:10},(_,i)=>{
          const n=i+1,shared=gear[n],outfit=shared||n===10,has=(shared?hi:t.level)>=n;
          const tag=outfit?'button':'div';
          return '<'+tag+(outfit?' data-bond-gear="'+n+'"':'')+' class="'+(has?'active':'')+'"><small>Lv.'+n+'</small><b>'+
            reward(n,p.id)+'</b><span>'+(has?'已获得':shared?'任一雀士':'未解锁')+(outfit?' ›':'')+'</span></'+tag+'>';
        }).join('')+'</div><p class="bond-note">花信、星河装扮全员共用。故事、纪念卡和 10 级称号由每位雀士单独解锁。</p>';
      }else if(t.level<need){
        content.innerHTML='<div class="bond-letter sealed"><small>来自'+p.name+'的'+(part===2?'纪念卡':'信笺')+'</small>'+
          '<b>Lv.'+need+' 开启'+(part===2?'纪念卡':'故事'+tabs[part])+'</b><span>还需 '+(Mastery.xpFor(need)-t.xp)+' 经验</span></div>';
      }else if(part===2){
        content.innerHTML='<div class="bond-souvenir"><div><small>同行纪念卡 · '+p.school+'</small><h3>'+letter.keepsake+'</h3>'+
          '<b>'+p.name+'　Lv.'+t.level+'</b><span>出场 '+r.hands+' 局　和牌 '+r.wins+' 次</span>'+
          '<span>「'+p.skill+'」生效 '+r.applied+' 次</span></div><div>'+characterPortrait(p)+'</div></div>'+
          '<button data-bond-gear="10" class="bond-prize">'+(t.level===10?'前往佩戴专属称号':'预览 10 级称号')+'　›</button>';
      }else{
        content.innerHTML='<article class="bond-paper"><header>'+SchoolArt(p).crest+letter.keepsake+'　·　'+tabs[part]+'</header><p>'+
          letter[part===0?'chapter1':'chapter2']+'</p></article>';
      }
    }
    function render(){
      const p=person,s=SchoolArt(p),t=level(p),isPin=Club.pin()===p.id;
      selector.value=p.id;
      root.style.setProperty('--bond-ink',s.color);
      root.style.setProperty('--bond-night',s.dark);
      const pct=t.next?100*(t.xp-t.floor)/(t.next-t.floor):100;
      const goal=t.next?'再得 '+(t.next-t.xp)+' 经验 · '+(gear[t.level+1]&&hi>t.level?'升至 Lv.'+(t.level+1):reward(t.level+1,p.id)):'已满级 · '+Letters.get(p.id).keepsake;
      el('bondCover').innerHTML='<div class="bond-hero"><div class="bond-person"><small>'+s.crest+p.school+'</small>'+
        '<h3>'+p.name+' <em>Lv.'+t.level+'</em></h3><p>'+t.title+'　'+t.xp+' 经验</p>'+
        '<div class="bond-progress"><i style="width:'+pct+'%"></i></div><small>'+goal+'</small></div>'+
        '<button type="button" class="bond-photo" data-gallery="'+p.id+'" aria-label="查看'+p.name+'立绘与技能">'+characterPortrait(p)+'</button></div>'+
        '<div class="bond-buttons"><button data-bond-pin class="'+(isPin?'btn-glass':'btn-gold')+'">'+(isPin?'恢复跟随阵容':'设为看板娘')+'</button>'+
        '<button data-bond-talk class="btn-glass">互动问候</button></div><div id="bondNotice" role="status"></div>';
      notice();
      page();
    }
    function notice(text){
      const id=Club.pin();
      el('bondNotice').textContent=text||(id?'当前看板娘 · '+actors.get(id).name:'当前看板娘跟随出战阵容');
    }
    function select(p){
      turn=0;
      person=p;part=0;render();
      el('sheet-body').scrollTop=0;
    }
    el('bondSchool').onchange=e=>{
      pool=CHARS.filter(p=>!e.target.value||p.school===e.target.value);
      list();select(pool.includes(person)?person:pool[0]);
    };
    selector.onchange=()=>select(actors.get(selector.value));
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.dataset.gallery)return;
      app.sound();
      const d=b.dataset;
      if(d.bondStep){
        select(pool[(pool.indexOf(person)+Number(d.bondStep)+pool.length)%pool.length]);
      }else if(d.bondTab){
        part=Number(d.bondTab);page();
        el('bondTabs').children[part].focus({preventScroll:true});
      }else if(d.bondGear){
        const [_,category,key]=gear[d.bondGear]||['','title','bond:'+person.id];
        Wardrobe.open(opener,category,key);
      }else if(b.hasAttribute('data-bond-pin')){
        const pin=Club.pin()===person.id?null:person.id;
        const saved=Club.set({pin,quiet:false});
        app.paintHost();
        render();
        notice((pin?'已设为看板娘 · '+person.name:'已恢复跟随阵容')+(saved?'':' · 仅本次有效'));
        root.querySelector('[data-bond-pin]').focus({preventScroll:true});
      }else if(b.hasAttribute('data-bond-talk')){
        const msgs=lines(person,level(person).level,data,new Date().getHours(),document.documentElement.dataset.room);
        notice('「'+msgs[turn++%msgs.length]+'」');
      }
    };
    list();render();
    if(initialPart)el('bondTabs').scrollIntoView({block:'nearest'});
  }
  return {greet,next,quiet,open,reward};
})();
