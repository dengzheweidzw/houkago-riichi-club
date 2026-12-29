// The two views only read public events and the local player's hand. Nothing
// here advances the engine, consumes its RNG or enters a replay/save.
function tableSituation({char,esc,icon,name,points,small,signed}) {
  const rankName=n=>'第'+['一','二','三','四'][n-1]+'位';
  const who=(s,i)=>char(s.players[i].character);
  let spoken=[],current=[],cue=0,greeting=false;
  const enabled=()=>app.preferences.banter!==false;
  function speak(lines,opening=false) {
    greeting=opening;
    current=lines.filter(Boolean).map(line=>({...line,cue:++cue}));
    spoken.push(...current);
  }
  function begin(s,resume=false) {
    spoken=[];current=[];
    if(!resume && enabled() && !s.result)speak(Banter.opening(s),true);
  }
  function update(before,s) {
    if(!enabled()||s.result){current=[];return;}
    if(!before)return;
    const previous=before.players;
    // Keep the line on screen through CPU draws and animations, until the
    // next human discard. Only accepted riichi declarations get a reply.
    if(previous[0].discards<s.players[0].river.length||
       (greeting&&s.players.some(p=>p.river.length>2)))current=[];
    const lines=[];
    s.players.forEach((p,i)=>{
      if(p.skillStatus==='blocked'&&previous[i].skillStatus!=='blocked'){
        const defender=previous.findIndex((q,j)=>q.ward&&!s.players[j].ward);
        lines.push(Banter.react(s,'blocked',i,defender));
      }
      if(p.riichi&&!previous[i].riichi){
        const speaker=i===0?Game.rankOrder(s).find(j=>j!==0):0;
        lines.push(Banter.react(s,'riichi',speaker,i));
      }
    });
    if(lines.length)speak(lines);
  }
  function card(s,line) {
    if(!line)return '';
    const c=who(s,line.seat);
    return '<div class="talk-line" style="--speaker:'+c.color+'">'+
      '<span class="talk-face" data-expression="'+line.expression+'" data-cue="'+(line.cue||line.expression)+'">'+characterPortrait(c)+'</span>'+
      '<span class="talk-text"><b>'+esc(c.name)+'</b><span>'+esc(line.text)+'</span></span></div>';
  }
  function chat(s) {
    return enabled() && !s.result && current.length?'<div class="talk-stream'+(greeting?' talk-opener':'')+'">'+current.map(line=>card(s,line)).join('')+'</div>':'';
  }
  function history(s) {
    if(!enabled()||!spoken.length)return '';
    return '<details class="talk-history"><summary>本局对话 · '+spoken.length+'</summary>'+
      spoken.map(q=>'<p><b>'+esc(who(s,q.seat).name)+'</b> '+esc(q.text)+'</p>').join('')+'</details>';
  }
  function result(s) {
    if(!enabled())return '';
    const r=s.result;
    if(s.phase==='over'){
      const first=Game.rankOrder(s)[0],start=s.handStartScores;
      const passed=start?.length===4 && start[first]<Math.max(...start);
      return card(s,Banter.react(s,passed?'comeback':'champion',first));
    }
    return r?.type==='ron'?card(s,Banter.react(s,'dealIn',r.from,r.winner)):'';
  }

  function raceTitle(s) {
    if(s.mode==='team'&&Number.isInteger(s.nationalStage))
      return ['预选赛 · 前三晋级','半决赛 · 前二晋级','决赛 · 争冠'][s.nationalStage]||'终局点数';
    return '终局点数';
  }
  function badge(s) {
    if(!Targets.available(s))return '';
    const {gap,rank,goal}=Targets.summary(s);
    const status=goal>1
      ?(gap?'晋级线 '+(rank<=goal?'+':'−')+points(gap):rank<=goal?'同点线内':'同点线外')
      :(gap?(rank===1?'领先 ':'距首位 ')+points(gap):rank===1?'同点领先':'同点追分');
    return '<button class="race-badge" data-ui="targets" aria-haspopup="dialog" aria-label="'+raceTitle(s)+'，'+rankName(rank)+'，'+status+'">'+
      icon('crown',16)+'<span class="race-place">'+rankName(rank)+' · </span>'+status+'<span aria-hidden="true">›</span></button>';
  }
  const link=s=>Targets.available(s)?'<button class="race-link" data-ui="targets" aria-haspopup="dialog">试算顺位 ›</button>':'';
  const place=(r,goal)=>'<span class="race-place-chip'+(r.rank<=goal?' achieved':'')+'">'+rankName(r.rank)+(r.final?'':' *')+'</span>';
  function value(r) {
    if(r.from!==null)return points(r.hand);
    const shares=r.share.filter(x=>x>0).sort((a,b)=>a-b);
    return shares[0]===shares[2]?points(shares[0])+' 全':points(shares[0])+' / '+points(shares[2]);
  }
  function route(s,r,i,plan,leading) {
    const title=i===0?'自摸':(leading?'':'直击 ')+esc(who(s,i).name);
    const unavailable=leading&&plan.goal>1?'常规档位内仍可晋级':'常规档位内无法达成';
    return '<div class="race-route"><span>'+title+'</span>'+
      (r?'<span><b>'+value(r)+'</b><small>'+esc(r.label)+'</small></span>'+
         '<span>'+signed(r.gain)+'</span>'+place(r,plan.goal):'<small>'+unavailable+'</small>')+'</div>';
  }
  function waits(s,shape,offer,declare,goal) {
    if(!shape.tiles.length)return '<p class="race-note">'+(shape.discard!=null?'打出'+name(shape.discard)+'后还未听牌。':'选中能打入听牌的舍牌后，可以逐张试算顺位。')+'</p>';
    const rows=Targets.waits(s,shape,declare);
    const abort=declare&&s.players.slice(1).every(p=>p.riichi);
    const caption=shape.discard!=null?'打'+name(shape.discard)+'后':s.players[0].drawn!=null?'摸牌前的听口':'当前听口';
    const modes=offer?'<div class="race-options" role="group" aria-label="试算方式">'+['默听','立直'].map((label,n)=>
      '<button class="race-option" data-estimate="'+n+'" aria-pressed="'+(!!n===declare)+'">'+label+'</button>').join('')+'</div>':'';
    const cell=r=>r?'<span>'+place(r,goal)+'<b>'+signed(r.gain)+'</b></span>':'<span class="race-na">—</span>';
    return '<section class="race-hand"><div class="race-subtitle"><h3>'+caption+' · 顺位试算</h3>'+modes+'</div>'+
      (abort?'<p class="race-alert">若宣言被接受且没有人鸣牌，将因四家立直而流局。</p>':
        shape.furiten?'<p class="race-alert">振听中，只能自摸。</p>':'')+
      '<div class="race-grid" role="table" aria-label="各待牌和牌后的顺位与净得点">'+
      '<div class="race-wait race-head" role="row">'+['待牌','自摸','下家放铳','对家放铳','上家放铳'].map(k=>'<span role="columnheader">'+k+'</span>').join('')+'</div>'+
      rows.map(row=>'<div class="race-wait" role="row"><span role="rowheader" aria-label="'+name(row.tile)+'，未见'+row.count+'枚">'+small(row.tile)+'<small>未见 '+row.count+'</small></span>'+
        [row.tsumo,...row.ron].map(r=>'<div role="cell">'+cell(r)+'</div>').join('')+'</div>').join('')+'</div>'+
      '<p class="race-note">绿色表示达到目标，数值为净得点。“—” 表示该方式暂不可和。试算不改变出牌，不计里宝牌，也不预加偶发役。</p></section>';
  }
  function panel(s,goal,shape,offer,declare) {
    const plan=Targets.plan(s,goal),leading=plan.rank<=plan.goal;
    const cut=Targets.defaultGoal(s),qualifying=cut>1&&cut===plan.goal;
    const rival=(qualifying?rankName(plan.order.indexOf(plan.seat)+1)+' ':'')+esc(who(s,plan.seat).name);
    const title=qualifying?(leading?'守住晋级席位':'追至晋级线'):leading?'守住首位':'追至'+rankName(plan.goal);
    const goals=[1,2,3].filter(n=>n===1||n===cut||(n<plan.rank&&(cut===1||n<cut)));
    const tabs=goals.length<2?'':'<div class="race-options" role="group" aria-label="目标顺位">'+goals.map(n=>
      '<button class="race-option" data-goal="'+n+'" aria-pressed="'+(n===plan.goal)+'">'+(n===cut&&cut>1?'晋级线':rankName(n))+'</button>').join('')+'</div>';
    const targets=leading?plan.risk:plan.ron;
    const head=['和牌方式','最低点数','净得','顺位'];
    if(leading)head.splice(0,3,'放铳对象',qualifying?'出局门槛':'掉位门槛','净失');
    const routeTable='<div class="race-grid"><div class="race-route race-head">'+head.map(h=>'<span>'+h+'</span>').join('')+'</div>'+
      targets.map((r,i)=>route(s,r,i+1,plan,leading)).join('')+(leading?'':route(s,plan.tsumo,0,plan,false))+'</div>';
    const gap=plan.gap?(leading?'领先 ':'落后 ')+rival+' '+points(plan.gap)+(qualifying?'&nbsp;':' ')+'点':'与 '+rival+' 同点';
    return '<div class="m-modalhead"><h2>'+raceTitle(s)+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<section class="race-summary"><div class="race-subtitle"><h3>'+icon('crown',18)+title+'</h3>'+tabs+'</div>'+
      '<p>你在'+rankName(plan.rank)+' · '+gap+'</p>'+
      '<small>'+Game.stageName(s)+' · '+s.honba+' 本场 · 供托 '+points(s.sticks*1000)+' 点 · 同点时'+(plan.tieWins?'你优先':'对方优先')+'</small></section>'+
      (shape.tiles.length?waits(s,shape,offer,declare,plan.goal):'')+
      '<h3 class="race-label">'+(leading?(qualifying?'放铳后跌出晋级区的最低点数':'放铳后失去首位的最低点数'):'达到目标所需的最低点数')+'</h3>'+
      routeTable+'<p class="race-note">按常规计分档位估算，不限当前牌形。'+(leading?'按单家荣和计算。':'自摸列出每家支付点数，闲家在前。')+
      '和牌点数不含本场，净变动和顺位已计本场与供托。'+(s.mode==='east'?'星号表示连庄，顺位暂定。':'')+'</p>'+
      (!shape.tiles.length?waits(s,shape,offer,declare,plan.goal):'');
  }
  return {begin,update,chat,history,result,badge,link,panel};
}
