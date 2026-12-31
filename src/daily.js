// A daily paper is frozen on first open. Only the player's own hand and
// public information are copied, so replay pruning cannot change a question.
const Daily=(()=>{
  const seats=['自己','下家','对家','上家'];
  const limit=30;
  const schoolHands=[
    '234456m34567p346s','2468m223456p4578s','12234m4567p45678s','123357m34567p445s',
    '25567m4678p22267s','23456m34556p2378s','34456m456p456678s','11134m46678p3355s',
    '12345m33379p2346s','122456m23445p668s','1234556m56789p34s','123355m233457p79s',
    '2357m113456p2346s','222345m23456p788s','1223345m34456p22s','1368m56789p23345s',
    '12567m44556p2345s','33456m55667p2388s','13579m123455p124s','111235m344p22446s',
    '22346m45667p3444s','123445m45667p356s','122234m22344p567s','77m345667p235789s',
    '11234m11234p1236s','334456m12345p678s','2346678m34456p66s'
  ];
  function today(){
    const t=new Date();
    return [t.getFullYear(),String(t.getMonth()+1).padStart(2,'0'),String(t.getDate()).padStart(2,'0')].join('-');
  }
  function counts(f){
    const seen=Array(34).fill(0);
    f.hand.concat(f.dora).forEach(t=>seen[t]++);
    for(const calls of f.melds)for(const call of calls)for(const t of call.tiles)seen[t]++;
    for(const river of f.rivers)for(const d of river)if(!d.called)seen[d.tile]++;
    return seen;
  }
  const legal=f=>[...new Set(f.hand)].filter(t=>!f.forbid.includes(t));
  const safe=(f,t,seat)=>f.rivers[seat].some(d=>d.tile===t);
  function usable(f){
    return Records.validFrame(f)&&!f.locked&&!f.riichi[0]&&!f.forbid.includes(f.tile)&&
      f.turn===f.rivers[0].length+1&&legal(f).length>1&&counts(f).every(n=>n<=4)&&!Rules.complete(f.hand,f.melds[0]);
  }
  // Explicit lexicographic objective, not a prediction of expected points.
  // All tile types tied on every criterion receive full credit.
  function grade({frame:f,target}){
    const seen=counts(f),calls=f.melds[0];
    const rows=legal(f).map(tile=>{
      const rest=f.hand.slice();
      rest.splice(rest.indexOf(tile),1);
      const sh=Rules.shanten(rest,calls),useful=[];
      let outs=0;
      for(let t=0;t<34;t++){
        if(seen[t]===4||Rules.shanten(rest.concat(t),calls)>=sh)continue;
        useful.push([t,4-seen[t]]);
        outs+=4-seen[t];
      }
      const furiten=sh===0&&Rules.waits(rest,calls).some(t=>t===tile||safe(f,t,0));
      return {tile,sh,outs,useful,furiten,guard:!!target&&safe(f,tile,target)};
    });
    const compare=(a,b)=>b.guard-a.guard||a.sh-b.sh||b.outs-a.outs;
    rows.sort(compare);
    const best=rows.filter(r=>compare(r,rows[0])===0).map(r=>r.tile);
    return {rows,best};
  }
  const question=(frame,target,personal)=>({frame,target,personal,answer:null,right:false});
  function personalQuestion(recent,day){
    const frames=recent.flatMap(r=>r.frames).filter(usable);
    for(let i=0;i<frames.length;i++){
      const f=frames[(i+day)%frames.length];
      const target=f.riichi.findIndex((ready,s)=>ready&&legal(f).filter(t=>safe(f,t,s)).length>=2);
      const q=question(f,Math.max(0,target),true);
      if(grade(q).best.length<legal(f).length)return q;
    }
  }
  function lesson(day,slot){
    // Rotate suits and mirror numbers independently of the match RNG.
    const n=day+slot*8;
    const pattern=schoolHands[n%schoolHands.length];
    const hand=[...pattern.matchAll(/(\d+)([mps])/g)].flatMap(([,digits,s])=>{
      const suit=('mps'.indexOf(s)+Math.floor(n/schoolHands.length))%3;
      return [...digits].map(d=>suit*9+(Math.floor(n/(schoolHands.length*3))%2?9-d:d-1));
    }).sort((a,b)=>a-b);
    const target=slot===1?1+(day%3):0;
    const f={kind:'discard',turn:1,hand,tile:hand[0],index:0,forbid:[],riichi:Array(4).fill(false),
      melds:[[],[],[],[]],dora:[],rivers:[[],[],[],[]]};
    const pool=Array.from({length:136},(_,i)=>Math.floor(i/4));
    const take=t=>pool.splice(pool.indexOf(t),1)[0];
    hand.forEach(take);
    let seed=n+1;
    function randomIndex(length){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      return seed%length;
    }
    const draw=()=>pool.splice(randomIndex(pool.length),1)[0];
    f.dora.push(draw());
    if(target){
      // Include a tempting second genbutsu so defense still tests tile efficiency.
      const choices=grade(question(f,0,false)).rows.filter(r=>pool.includes(r.tile));
      const river=f.rivers[target];
      river.push({tile:take(choices[1].tile)},{tile:take(choices.at(-1).tile)});
      f.riichi[target]=true;
    }
    const turns=target?7:slot===2?5:0;
    for(const river of f.rivers)while(river.length<turns)river.push({tile:draw()});
    if(target){
      const river=f.rivers[target];
      for(let i=river.length-1;i>0;i--){
        const j=randomIndex(i+1);
        [river[i],river[j]]=[river[j],river[i]];
      }
      river.at(-1).riichi=true;
    }
    f.turn=turns+1;
    return question(f,target,false);
  }
  function paper(date,recent,mistakes=[]){
    const day=Math.abs(Math.floor(Date.parse(date)/86400000));
    return {date,questions:[lesson(day,0),lesson(day,1),personalQuestion(recent,day)||lesson(day,2)],mistakes};
  }
  function validQuestion(q){
    if(!q||typeof q.personal!=='boolean'||typeof q.right!=='boolean'||!usable(q.frame)||
       !Number.isInteger(q.target)||q.target<0||q.target>3)return false;
    if(q.target&&(!q.frame.riichi[q.target]||!legal(q.frame).some(t=>safe(q.frame,t,q.target))))return false;
    return q.answer===null?!q.right:legal(q.frame).includes(q.answer);
  }
  function valid(data){
    if(data===null)return true;
    return !!data&&typeof data.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(data.date)&&
      Number.isFinite(Date.parse(data.date))&&new Date(data.date).toISOString().slice(0,10)===data.date&&
      Array.isArray(data.questions)&&data.questions.length===3&&data.questions.every(validQuestion)&&
      Array.isArray(data.mistakes)&&data.mistakes.length<=limit&&data.mistakes.every(q=>validQuestion(q)&&q.answer!==null&&!q.right);
  }
  function summary(data,date=today()){
    const questions=data?.date===date?data.questions:[];
    return {done:questions.filter(q=>q.answer!==null).length,correct:questions.filter(q=>q.right).length,
      wrong:data?.mistakes?.length||0};
  }
  const same=(a,b)=>a.target===b.target&&JSON.stringify(a.frame)===JSON.stringify(b.frame);
  function submit(data,q,answer,retry){
    if(!retry&&q.answer!==null||!legal(q.frame).includes(answer))return;
    const right=grade(q).best.includes(answer);
    const result={...q,answer,right};
    if(!retry)Object.assign(q,result);
    data.mistakes=data.mistakes.filter(m=>!same(m,q));
    if(!right)data.mistakes.unshift({...result});
    if(data.mistakes.length>limit)data.mistakes.length=limit;
    return result;
  }

  const name=t=>Records.tileName(t);
  const face=t=>Records.tile(t);
  const label=q=>q.target?'现物防守':'进张比较';
  const correct=q=>q.answer===null?'未答':q.right?'答对':'答错';
  function riverHTML(f,seat){
    const tiles=f.rivers[seat].map(d=>'<span class="'+(d.called?'is-called ':'')+(d.riichi?'is-riichi':'')+'">'+face(d.tile)+'</span>').join('');
    const calls=f.melds[seat].map(m=>'<span class="dq-call">'+m.tiles.map(face).join('')+'</span>').join('');
    return '<div class="dq-river"><b>'+seats[seat]+(f.riichi[seat]?' · 立直':'')+'</b><div>'+(tiles||'暂无舍牌')+'</div>'+
      (calls?'<div>副露与杠'+calls+'</div>':'')+'</div>';
  }
  function puzzle(q,selected){
    const {frame:f,target}=q;
    const targetName=seats[target];
    const title=target?targetName+'立直，打哪张现物？':'打哪张牌，进张最多？';
    const hint=target?'只选'+targetName+'打过的牌。向听数越低越好，同向听再比未见进张。':
      '先让向听数尽可能低，同向听时选未见进张最多的打法。';
    const ready=q.answer!==null;
    const tiles=f.hand.slice().sort((a,b)=>a-b).map(t=>{
      const blocked=f.forbid.includes(t),on=t===selected;
      return '<button type="button" data-dq-tile="'+t+'" aria-label="'+(blocked?'禁打':'打')+name(t)+'" aria-pressed="'+on+'" '+
        (blocked||ready?'disabled':'')+(blocked?' class="dq-block"':'')+'>'+face(t)+'</button>';
    }).join('');
    const own=f.melds[0].map(m=>'<span class="dq-call">'+m.tiles.map(face).join('')+'</span>').join('');
    return '<section class="dq-problem"><div class="dq-tags"><span>'+(q.personal?'我的牌谱':'社团练习')+' · 第 '+f.turn+' 巡</span>'+
      '<span>宝牌指示 '+f.dora.map(face).join('')+'</span></div><h3>'+title+'</h3><p>'+hint+'</p>'+
      (target?riverHTML(f,target):'')+(own?'<div class="dq-own">副露与杠 '+own+'</div>':'')+
      '<div class="dq-hand">'+tiles+'</div>'+
      (f.forbid.length?'<p>暗色牌受食替限制，本巡不能打出。</p>':'')+
      (!ready?'<div class="dq-actions"><span aria-live="polite" data-dq-selection>点手牌选择</span><button type="button" data-dq-submit disabled>确认舍牌</button></div>':'')+
      '</section>';
  }
  function publicInfo(q){
    const f=q.frame;
    if(!f.rivers.some(r=>r.length)&&!f.melds.some(r=>r.length))return '';
    return '<details class="dq-public"><summary>查看四家牌河与副露</summary>'+
      seats.map((_,s)=>riverHTML(f,s)).join('')+
      '<p>粉框表示立直宣言牌，淡色表示已被鸣走。</p></details>';
  }
  function explanation(q){
    const {rows,best}=grade(q);
    const chosen=rows.find(r=>r.tile===q.answer),lead=rows[0];
    const gen=q.target?seats[q.target]+'的现物':'';
    const reason=q.right?'符合本题目标':gen&&!chosen.guard?'所选牌不在'+seats[q.target]+'的牌河中':
      chosen.sh>lead.sh?'可少 '+(chosen.sh-lead.sh)+' 向听':'同向听可多 '+(lead.outs-chosen.outs)+' 枚进张';
    function line(r){
      return '<div class="dq-comparison">'+face(r.tile)+'<span>打'+name(r.tile)+'</span><span>'+(r.sh?r.sh+' 向听':'听牌')+
        ' · '+r.outs+' 枚'+(r.furiten?' · 振听':'')+(gen&&r.guard?' · 现物':'')+'</span></div>';
    }
    const top=rows.filter(r=>r.tile===q.answer||best.includes(r.tile)||q.personal&&r.tile===q.frame.tile);
    const useful=r=>'<p>'+ (r.useful.map(([t,n])=>name(t)+'×'+n).join('　')||'未见进张为 0')+'</p>';
    return '<section class="dq-solution" aria-live="polite"><strong class="'+(q.right?'dq-ok':'dq-miss')+'">'+
      (q.right?'答对了':'再想一想')+' · '+reason+'</strong><p>参考舍牌　<b>'+best.map(name).join('、')+'</b>'+
      (best.length>1?'（任选其一）':'')+'</p><p>本次选择　'+name(q.answer)+(q.personal?'　实战打出　'+name(q.frame.tile):'')+'</p>'+
      top.map(r=>line(r)+useful(r)).join('')+
      '<details><summary>比较全部 '+rows.length+' 种舍牌</summary>'+rows.map(line).join('')+'</details>'+
      '<p>进张按手牌与公开牌计算，未见牌可能在对手手里。只比较牌形'+(gen?'与'+gen:'')+'，不计役种、打点或振听。</p></section>';
  }
  function open(opener){
    const saved=Club.read().daily;
    const date=today(),previous=valid(saved)?saved:null,resume=previous?.date===date;
    const data=resume?previous:paper(date,Records.snapshot().recent,previous?.mistakes);
    let persisted=!Club.unsaved,index=0,retry=null,selected=null,book=false;
    function store(){persisted=Club.set({daily:data})}
    if(!resume)store();
    const pending=()=>data.questions.findIndex(q=>q.answer===null);
    index=Math.max(0,pending());
    app.showSheet('每日何切','<div id="daily"></div>','daily',opener);
    const root=document.getElementById('daily');
    const sheet=root.closest('.app-sheet');
    function render(){
      const {done,correct:score,wrong}=summary(data,date);
      const banner='<header><span>'+date.slice(5).replace('-',' / ')+'　'+(done?'首答正确 '+score+' / '+done:'今日三题')+'</span>'+
        '<button type="button" data-dq-wrong>'+(book||retry?'返回今日':'错题本 · '+wrong)+'</button></header>';
      const nav='<nav aria-label="今日三题">'+data.questions.map((q,i)=>
        '<button type="button" data-dq-question="'+i+'" aria-pressed="'+(i===index)+'"><b>0'+(i+1)+'　'+correct(q)+'</b>'+
        '<span>'+(q.personal?'我的牌谱':i===2?'综合练习':label(q))+'</span></button>').join('')+'</nav>';
      const tips='<footer>每天三题，按本地日期更新，当天首次打开后固定。第三题优先取自最近 30 小局。答错可到错题本重练。</footer>';
      const warning=persisted?'':'<p role="alert">浏览器无法保存，离开前请导出备份。</p>';
      if(book){
        root.innerHTML=banner+warning+'<p>保留最近 '+limit+' 道错题，答对自动移出。重练不改变当日首答成绩。</p>'+
          (wrong?data.mistakes.map((q,i)=>
            '<button type="button" class="dq-retry" data-dq-retry="'+i+'"><span>'+label(q)+' · '+(q.personal?'我的牌谱':'社团练习')+
            '</span><span>重练 ›</span><span>'+q.frame.hand.slice().sort((a,b)=>a-b).map(face).join('')+'</span></button>').join(''):
            '<p class="dq-blank">错题本是空的</p>');
      }else{
        const q=retry||data.questions[index];
        selected=q.answer;
        const solved=q.answer!==null;
        const result=solved?explanation(q):'';
        const next=retry?'返回错题本':pending()>=0?'下一题':wrong?'去重练错题':'完成练习';
        const bottom=solved?'<div class="dq-actions"><span>'+(retry?(q.right?'已移出错题本':'已保留此题'):
          done===3?'今日完成 · 答对 '+score+' 题':'已完成 '+done+' / 3 题')+'</span><button type="button" data-dq-next>'+next+'</button></div>':'';
        root.innerHTML=banner+warning+(retry?'':nav)+puzzle(q,selected)+publicInfo(q)+result+bottom+(retry?'':tips);
      }
      sheet.scrollTop=0;
    }
    function select(tile){
      selected=tile;
      for(const b of root.querySelectorAll('[data-dq-tile]'))b.setAttribute('aria-pressed',String(Number(b.dataset.dqTile)===tile));
      root.querySelector('[data-dq-selection]').textContent='打 '+name(tile);
      root.querySelector('[data-dq-submit]').disabled=false;
    }
    root.onclick=event=>{
      const b=event.target.closest('button');
      if(!b||b.disabled)return;
      const a=b.dataset;
      if('dqTile' in a){select(Number(a.dqTile));return}
      if('dqWrong' in a){book=!(book||retry);retry=null}
      if('dqQuestion' in a)index=Number(a.dqQuestion);
      if('dqRetry' in a){retry={...data.mistakes[Number(a.dqRetry)],answer:null,right:false};book=false}
      if('dqNext' in a){
        if(retry||pending()<0&&data.mistakes.length){book=true;retry=null}
        else if(pending()>=0)index=pending();
        else {app.closeSheet();return}
      }
      if('dqSubmit' in a){
        // Don't overwrite the next day's paper, or another tab's answers.
        if(today()!==date||JSON.stringify(data)!==JSON.stringify(Club.read().daily)){
          open(opener);
          document.getElementById('daily').insertAdjacentHTML('afterbegin','<p role="status">题目或进度已更新，请重新选择。</p>');
          return;
        }
        const result=submit(data,retry||data.questions[index],selected,!!retry);
        if(!result)return;
        if(retry)retry=result;
        store();
      }
      render();
      if('dqSubmit' in a){
        const solution=root.querySelector('.dq-solution'),next=root.querySelector('[data-dq-next]');
        const short=next.getBoundingClientRect().bottom-solution.getBoundingClientRect().top>sheet.clientHeight-76;
        (short?solution:next).scrollIntoView({block:short?'start':'nearest'});
        next.focus({preventScroll:true});
      }else if('dqQuestion' in a){
        root.querySelector('[data-dq-question][aria-pressed="true"]').focus({preventScroll:true});
      }
    };
    render();
  }
  return {open,valid,summary};
})();
