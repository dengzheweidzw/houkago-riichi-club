const Table = (() => {
  const winds = ['东','南','西','北'];
  const rounds = ['一','二','三','四'];
  const honors = ['东','南','西','北','白','发','中'];
  const labels = {chi:'吃',pon:'碰',minkan:'明杠',ankan:'暗杠',kakan:'加杠',kyuushu:'九种九牌',tsumo:'自摸',ron:'荣和',pass:'跳过'};
  const paths = {
    back:'m14 5-7 7 7 7',play:'m9 5 10 7-10 7Z',pause:'M8 5v14m8-14v14',
    log:'M6 6h12M6 12h12M6 18h8',fast:'m4 6 6 6-6 6m9-12 6 6-6 6',
    skill:'m14 2-9 12h6l-2 8 10-14h-7Z',dora:'m12 2 8 10-8 10-8-10Z',
    flag:'M5 21V4m0 1c5-6 9 6 15 0l-2 8c-4 4-9-5-13-1',close:'m6 6 12 12m0-12L6 18',
    help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.01',feedback:'M3 8h3l3-5 3 18 3-12 2 5h4',
    crown:'m3 7 4 3 5-6 5 6 4-3-2 11H5Z',seat:'M3 17h18M6 14v-2a6 6 0 0 1 12 0v2'
  };
  const icon = (name,size=18) => '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const esc = value => String(value ?? '').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
  const char = id => CHARS.find(c=>c.id===id) || CHARS[0];
  const name = tile => tile >= 27 ? honors[tile-27] : (tile%9+1)+['万','筒','索'][Math.floor(tile/9)];
  const signed = n => (n>0?'+':'')+n.toLocaleString('en-US');
  const points = n => Number(n).toLocaleString('en-US');
  const root = () => document.getElementById('game');
  const faceCache = [];
  const face = t => faceCache[t] || (faceCache[t] = tileSVG(t));
  const small = (t,extra='') => '<span class="m-tile m-small '+extra+'" title="'+name(t)+'">'+face(t)+'</span>';
  const roundName = () => '东'+(rounds[state.roundIndex]||'四')+'局';
  const sound = kind => { if (app.sound) app.sound(kind); };
  let state=null, timer=0, active=false, modal='', selected=-1, declaring=false, speed=1, actions=[];
  let dialogOpener='',waitsOpen=false;
  function stopClock(){ clearTimeout(timer); timer=0; }
  function save(){ if(state && state.phase!=='over') app.saveGame(state); }
  function setActive(view){
    active=view;
    root().classList.toggle('hidden',!view);
    root().hidden=!view;
    const lobby=document.getElementById('lobby');
    if(lobby){lobby.classList.toggle('hidden',view);lobby.hidden=view;}
  }
  function enter(s){
    stopClock(); TableFX.reset(); waitsOpen=false; state=s; modal=''; selected=-1; declaring=false; setActive(true); save(); render();
    window.scrollTo(0,0);
  }
  function start(lineup,mode='single',skills=true,randomStart=false){
    const roster=Array.isArray(lineup)?{characters:lineup}:{character:lineup};
    enter(Game.start({...roster,mode,skills,randomStart}));
  }
  function resume(s){
    if(s?.players?.length===4){
      Game.restoreWinScoring(s);
      enter(s);
    }
  }
  function leave(){
    stopClock(); TableFX.reset(); if(state?.phase==='over') app.clearSave(); else save();
    document.getElementById('table-announce').textContent='';
    setActive(false); modal=''; app.goLobby();
  }
  function imageOf(c){
    return characterPortrait(c,'m-face');
  }
  function sealed(i){
    return !state.result && state.players.some(p=>p.ward && p.wardTarget===i);
  }
  function badge(i){
    const p=state.players[i], c=char(p.character), seat=['自己','下家','对家','上家'][i];
    const current=i===state.turn&&!state.result;
    const marked=sealed(i);
    return '<button type="button" class="m-badge '+(current?'m-current':'')+'" data-inspect="'+i+'" title="查看'+esc(c.name)+'的牌河" aria-label="'+seat+'，'+esc(c.name)+'，'+points(p.score)+' 点'+(marked?'，已被臼泽塞锁定':'')+(p.riichi?'，已立直':'')+(current?'，当前回合':'')+'。查看牌河与副露" style="--mc:'+c.color+'">'+
      '<span class="m-avatar">'+imageOf(c)+'</span><span class="m-btext"><b>'+esc(c.name)+'</b><span>'+points(p.score)+'</span></span>'+
      '<span class="m-board-position"><span class="m-wind '+(i===state.dealer?'m-dealer':'')+'">'+winds[Game.seatWind(state,i)]+'</span><small class="'+(marked?'m-sealed':p.riichi?'m-declared':'')+'">'+(marked?(p.riichi?'立直·封':'封印'):p.riichi?'立直':seat)+'</small></span></button>';
  }
  function river(i){
    const player=state.players[i], pile=player.river, last=state.lastDiscard;
    const selectedTile=state.players[0].hand[selected];
    let matches=0;
    const rows=[];
    for(let j=0;j<pile.length;j+=6){
      const faces=pile.slice(j,j+6).map((d,k)=>{
        const latest=!d.called && last && last.seat===i && j+k===pile.length-1;
        const sameTile=d.tile===selectedTile;
        if(sameTile)matches++;
        const origin=d.tsumogiri===true?'摸切':d.tsumogiri===false?'手切':'';
        const cut=[name(d.tile),origin,d.riichi?'立直':'',d.called?'被鸣':''].filter(Boolean).join(' · ');
        return '<span class="m-discard '+(d.riichi?'m-sideways ':'')+(d.called?'m-taken ':'')+(sameTile?'m-hand-match ':'')+(latest?'m-last-cut':'')+'" data-river-index="'+(j+k)+'" title="'+cut+'">'+small(d.tile)+'</span>';
      }).join('');
      rows.push('<span class="m-river-row">'+faces+'</span>');
    }
    const marker=player.riichi?'<span class="m-riichi-mark" aria-hidden="true">立直</span>':'';
    const matchSummary=selectedTile==null?'':'，其中'+name(selectedTile)+' '+matches+' 张';
    return '<button type="button" class="m-river" data-inspect="'+i+'" aria-label="放大'+esc(char(player.character).name)+'的牌河'+(player.riichi?'，已立直':'')+'，共 '+pile.length+' 张'+matchSummary+'" title="放大牌河">'+marker+rows.join('')+'</button>';
  }
  function renderMeld(seat,meld,detail=false){
    const type=meld.type, tiles=meld.tiles.slice();
    const hasSource=Number.isInteger(meld.from)&&meld.from>=0&&meld.from<4&&meld.from!==seat;
    const from=hasSource?meld.from:type==='chi'?(seat+3)%4:null;
    const relative=from===null?0:(from-seat+4)%4;
    const open=type!=='ankan';
    const caption=(labels[type]||type)+(open&&relative?' · 来自'+winds[Game.seatWind(state,from)]+'家（'+['','下家','对家','上家'][relative]+'）':'');
    const called=type==='chi'?meld.called:tiles[0];
    const index=tiles.indexOf(called);
    let sideways=-1;
    // Read each group from the caller's seat. Keep legacy groups with unknown provenance upright.
    if(open&&relative&&index!==-1){
      if(type==='kakan')tiles.pop();
      tiles.splice(index,1);
      sideways=relative===3?0:relative===2?1:tiles.length;
      tiles.splice(sideways,0,called);
    }
    const faces=tiles.map((t,j)=>{
      if(!open&&(j===0||j===tiles.length-1))return '<span class="m-tile m-small m-back"></span>';
      if(j!==sideways)return small(t);
      const turned='<span class="m-meld-layer">'+small(t)+'</span>';
      return '<span class="m-meld-called">'+(type==='kakan'?turned:'')+turned+'</span>';
    }).join('');
    const title=caption+'，'+meld.tiles.map(name).join('、')+(sideways>=0?'，鸣入'+name(called):'');
    const group='<span class="m-meld" role="img" aria-label="'+esc(title)+'" title="'+esc(title)+'">'+faces+'</span>';
    return detail?'<div class="m-check-meld"><span>'+esc(caption)+'</span>'+group+'</div>':group;
  }
  function calls(i,compact){
    const melds=state.players[i].calls;
    if(!melds.length)return '';
    return '<span class="m-melds '+(compact?'m-meldcompact':'')+'">'+melds.map(m=>renderMeld(i,m)).join('')+'</span>';
  }
  function opponent(i,dir){
    const p=state.players[i];
    const backs='<div class="m-concealed" aria-label="暗手 '+p.hand.length+' 张">'+p.hand.map((t,j)=>
      '<i'+(p.drawn!==null && j===p.hand.length-1?' class="m-separated"':'')+'></i>').join('')+'</div>';
    return '<section class="m-opp m-'+dir+'">'+badge(i)+'<div class="m-board-hand">'+backs+calls(i,true)+'</div>'+river(i)+'</section>';
  }
  function core(){
    return '<div class="m-core"><div class="m-compass">'+[0,1,2,3].map(i=>
      '<i class="m-comp-'+i+(i===state.turn&&!state.result?' m-on':'')+'" aria-hidden="true">'+winds[Game.seatWind(state,i)]+'</i>').join('')+
      '<strong>'+roundName()+'</strong><span>余 <b>'+state.wall.length+'</b> 枚</span></div></div>';
  }
  function stage(){
    const reserve='<i class="m-unturned" aria-hidden="true"></i>'.repeat(Math.max(0,5-state.dora.length));
    return '<section class="m-table" aria-label="四人麻将牌桌"><div class="m-felt">'+
      '<div class="m-dora"><span>'+icon('dora',13)+' 宝牌指示</span><div>'+state.dora.map(t=>small(t)).join('')+reserve+'</div></div>'+
      '<div class="m-bets"><span><i class="m-stick m-honba"></i> 本场 <b>'+state.honba+'</b></span><span><i class="m-stick m-kyou"></i> 供托 <b>'+state.sticks+'</b></span></div>'+
      opponent(2,'north')+opponent(3,'west')+core()+opponent(1,'east')+
      '<section class="m-selfriver">'+river(0)+'<span class="m-home-seat '+(state.turn===0&&!state.result?'m-home-turn':'')+'"><b>'+winds[Game.seatWind(state,0)]+'</b> 我的牌河'+(state.players[0].riichi?' <i>立直</i>':'')+'</span></section></div></section>';
  }
  function actionLabel(a){
    if(a.type==='chi')return '吃 '+a.tiles.map(t=>t%9+1).join('')+['万','筒','索'][Math.floor(a.tiles[0]/9)];
    if(['ankan','kakan'].includes(a.type)) return labels[a.type]+' '+name(a.tile);
    return labels[a.type]||a.type;
  }
  function actionButton(i,a,warnPass){
    const label=actionLabel(a);
    if(a.type==='chi'){
      const sequence=a.tiles.map(t=>small(t,t===a.tile?'m-chi-called':'')).join('');
      return '<button type="button" class="m-btn m-call m-chi-option" data-act="'+i+'" aria-label="'+
        esc(label+'，鸣'+name(a.tile))+'"><span>'+esc(label)+'</span>'+
        '<span class="m-chi-tiles" aria-hidden="true">'+sequence+'</span></button>';
    }
    const style=['ron','tsumo'].includes(a.type)?'m-hot':a.type==='pass'?'m-quiet':'m-call';
    const description=a.type==='pass'&&warnPass?' aria-describedby="m-pass-note"':'';
    return '<button type="button" class="m-btn '+style+'" data-act="'+i+'"'+description+'>'+esc(label)+'</button>';
  }
  function skillText(){
    const reason=Game.skillReason(state,0);
    if(sealed(0) && (!reason || state.players[0].armed))return '已被臼泽塞锁定 · 技能将被抵消';
    return reason||'可发动';
  }
  function skillInfo(){
    const c=char(state.players[0].character);
    return dialog('<div class="m-modalhead"><h2>'+esc(c.skill)+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<p class="m-kicker">'+esc(c.name)+' · '+esc(c.school)+'</p><p class="m-skill-desc">'+esc(c.desc)+'</p>'+
      '<p class="m-skill-state">'+icon('skill',16)+' '+esc(skillText())+'</p>','m-skill-info-sheet');
  }
  function waitShape(player, index=-1){
    let hand=player.hand;
    const discard=index>=0?hand[index]:null;
    if(index>=0)hand=hand.filter((_,j)=>j!==index);
    else if(player.drawn!=null)hand=hand.slice(0,-1);
    const tiles=hand.length+3*player.calls.length===13 && Rules.shanten(hand,player.calls)===0 ?
      Rules.waits(hand,player.calls) : [];
    const riverHits=[...new Set(player.river.map(d=>d.tile).filter(tile=>tiles.includes(tile)))];
    return {hand,discard,tiles,riverHits,furiten:player.riichiFuriten||player.furiten||
      riverHits.length>0||tiles.includes(discard)};
  }
  function furitenReasons(player,shape){
    const lines=[];
    if(shape.riverHits.length)lines.push('自己打过待牌'+shape.riverHits.map(name).join('、')+'，整手振听。');
    if(shape.tiles.includes(shape.discard))lines.push('要打出的'+name(shape.discard)+'也是待牌，打出后整手振听。');
    const missed=Number.isInteger(player.missedWait)?name(player.missedWait):'待牌';
    if(player.riichiFuriten)lines.push('立直后放过'+missed+'，本局余下时间均不能荣和。');
    else if(player.furiten)lines.push('本巡放过'+missed+'，临时振听，自己再次摸牌或鸣牌后解除。');
    return lines.map(line=>'<p class="m-wait-reason">'+line+'</p>').join('');
  }
  function waitDetails(player,shape,withRiichi){
    const visible=Game.visible(state,0);
    const ctx={riichi:player.riichi||withRiichi,seat:Game.seatWind(state,0),round:0};
    let total=0,situational=false;
    const items=shape.tiles.map(tile=>{
      const count=Math.max(0,4-visible[tile]);
      total+=count;
      let status='';
      if(!withRiichi){
        const full=[...shape.hand,tile];
        const ron=!!Rules.score(full,player.calls,tile,ctx);
        const tsumo=!!Rules.score(full,player.calls,tile,{...ctx,tsumo:true});
        const actual=shape.discard===null && actions.find(a=>a.tile===tile && (a.type==='ron'||a.type==='tsumo'));
        if(actual)status=actual.type==='ron'?'此刻可荣和':'此刻可自摸';
        else if(ron && !shape.furiten)status=tsumo?'荣和／自摸':'可荣和';
        else if(tsumo)status=!ron&&!shape.furiten?'自摸有役 · 荣和通常无役':'可自摸';
        else status=ron?'振听':'通常无役';
        if(!ron||!tsumo)situational=true;
      }
      return '<li class="'+(count?'':'m-wait-exhausted')+'"><span aria-hidden="true">'+small(tile)+'</span>'+
        '<span>'+name(tile)+'</span><b>×'+count+'</b>'+(status?'<small class="m-wait-method">'+status+'</small>':'')+'</li>';
    }).join('');
    const totalLabel='<span class="'+(total?'m-wait-total':'m-wait-total m-wait-none')+'" title="按你的手牌、牌河、副露和已翻开的宝牌指示牌计算">未见 '+total+' 枚</span>';
    const warning=shape.furiten?'<b class="m-wait-warning">'+(withRiichi?'振听 · 仅可自摸':'振听 · 不能荣和')+'</b>':'';
    const rows='<ul class="m-wait-list" aria-label="待牌与未见枚数">'+items+'</ul>'+furitenReasons(player,shape)+
      (situational?'<p class="m-wait-note">通常无役的和法，需要海底、河底或抢杠等额外条件。</p>':'');
    return {totalLabel,warning,rows};
  }
  function riichiPreview(player,shape){
    const {totalLabel,warning,rows}=waitDetails(player,shape,true);
    return '<div id="m-riichi-preview" class="m-wait-preview" role="status" aria-atomic="true">'+
      '<div class="m-wait-heading"><strong>打'+name(shape.discard)+'后听牌</strong>'+totalLabel+warning+'</div>'+rows+'</div>';
  }
  function waitsPanel(player,shape,current){
    if(state.result||declaring||(!shape.tiles.length&&!current.tiles.length&&!waitsOpen))return '';
    const lastDraw=player.drawn!=null&&shape.discard===null;
    let caption;
    if(shape.discard!==null)caption='打'+name(shape.discard)+'后'+(shape.tiles.length?'听牌':'未听牌');
    else if(shape.tiles.length)caption=lastDraw?'摸牌前的听口':'已听牌';
    else caption=player.hand.length+3*player.calls.length===14?'选牌后查看':'当前未听牌';
    const toggle='<button type="button" class="m-waits-toggle" data-ui="waits" aria-controls="m-waits-detail" aria-expanded="'+waitsOpen+'">'+
      '<strong>我的听口</strong><span>'+caption+'</span><i aria-hidden="true"></i></button>';
    let body='';
    if(waitsOpen&&shape.tiles.length){
      const {totalLabel,warning,rows}=waitDetails(player,shape,false);
      body='<div class="m-wait-heading">'+totalLabel+warning+'</div>'+rows+
        '<p class="m-wait-note">未见枚数已扣除自己的手牌和桌面可见牌。</p>';
    }
    if(waitsOpen&&!body)body='<p class="m-wait-note">'+(shape.discard!==null?'这张舍牌打出后还没有待牌。':
      '手牌摸切或鸣牌后，这里会更新听口。')+'</p>';
    return '<div class="m-waits-panel">'+toggle+'<div id="m-waits-detail"'+(waitsOpen?'':' hidden')+'>'+body+'</div></div>';
  }
  function handPanel(){
    const p=state.players[0], c=char(p.character), hasDiscard=actions.some(a=>a.type==='discard');
    const riichi=actions.some(a=>a.type==='riichi'), sk=actions.findIndex(a=>a.type==='skill');
    const allowed=actions.filter(a=>a.type===(declaring?'riichi':'discard'));
    const legalAt=index=>allowed.some(a=>a.tile===p.hand[index] && (a.handIndex===undefined || a.handIndex===index));
    const chosen=selected>=0 && legalAt(selected);
    const currentWaits=waitShape(p);
    const shownWaits=chosen?waitShape(p,selected):currentWaits;
    const preview=declaring && chosen ? riichiPreview(p,shownWaits) : '';
    const skillDisabled = sk<0;
    const reacting=state.phase==='react' && actions.length>0 && !!state.pending;
    const warnPass=reacting && actions.some(a=>a.type==='ron');
    const restricted=hasDiscard ? (p.forbid||[]).filter(t=>p.hand.includes(t)) : [];
    let passNote='';
    if(warnPass){
      const effect=p.riichi?'立直后跳过荣和，本局余下只能自摸。':'跳过荣和将临时振听，到自己下次摸牌或鸣牌时解除。';
      passNote='<p id="m-pass-note" class="m-choice-note">'+effect+'</p>';
    }
    let guide='';
    if(declaring)guide=chosen?'确认宣言牌':'点选宣言牌查看听口';
    else if(reacting){
      const q=state.pending;
      guide='<span aria-hidden="true">'+small(q.tile)+'</span><span>'+
        esc(char(state.players[q.seat].character).name)+(q.kan?' 杠 ':' 打出 ')+'<strong>'+name(q.tile)+'</strong></span>';
    }
    else if(restricted.length){
      const call=p.calls.at(-1);
      const source=call&&Number.isInteger(call.called)?labels[call.type]+name(call.called)+'后，':'';
      guide='<span id="m-kuikae-note">'+source+'受食替限制，本巡不能打'+restricted.map(name).join('、')+'。</span>';
    }
    else if(actions.some(a=>a.type==='tsumo'))guide='可以自摸和牌';
    else if(hasDiscard && chosen)guide=(p.drawn!==null && selected===p.hand.length-1?'摸切':'手切')+' · 再点一次可打出';
    else if(hasDiscard)guide=p.drawn===null?'选择要打出的手牌':'摸入 <strong>'+name(p.drawn)+'</strong> · 选择舍牌';
    else if(state.phase==='result'||state.phase==='over')guide='本局结束';
    else guide=esc(char(state.players[state.turn].character).name)+' 的回合';
    let hint='';
    if(p.intel){
      hint='<div class="m-hint m-intel">'+icon('skill',13)+'<span>'+esc(p.intel)+'</span></div>';
    }else if(p.hint && typeof p.hint.tile==='number' && hasDiscard && typeof p.hint.shanten==='number' && typeof p.hint.ukeire==='number'){
      const h=p.hint;
      hint='<div class="m-hint">'+icon('skill',13)+' 建议打 '+name(h.tile)+' · '+(h.shanten===0?'听牌':h.shanten+' 向听')+' · 有效牌 '+h.ukeire+' 枚</div>';
    }
    const decisionButtons=declaring?'':actions.map((a,i)=>['riichi','discard','skill','next'].includes(a.type)?'':actionButton(i,a,warnPass)).join('');
    const riichiButton=riichi?'<button type="button" class="m-btn m-riichi '+(declaring?'m-choosing':'')+'" data-ui="riichi" aria-pressed="'+declaring+'">'+(declaring?'取消立直':'立直')+'</button>':'';
    const discardButton=hasDiscard?'<button type="button" class="m-btn m-play" data-ui="discard" '+(preview?'aria-describedby="m-riichi-preview" ':'')+(!chosen?'disabled':'')+'>'+(declaring?'宣言立直':chosen?'打出 '+name(p.hand[selected]):'出牌')+'</button>':'';
    return '<section class="m-rack'+(reacting?' m-rack-reacting':'')+'" aria-label="我的手牌与操作"><div class="m-rackhead"><button type="button" class="m-human" data-inspect="0" aria-label="查看我的牌河与副露" title="查看我的牌河" style="--mc:'+c.color+'">'+
      '<span class="m-avatar">'+imageOf(c)+'</span><b>'+esc(c.name)+'</b><span class="m-wind '+(state.dealer===0?'m-dealer':'')+'">'+winds[Game.seatWind(state,0)]+'</span>'+
      '<strong>'+points(p.score)+'</strong>'+(p.riichi?'<em>立直</em>':'')+(currentWaits.furiten?'<em class="m-furiten" title="振听期间仅可自摸">振听</em>':'')+'</button>'+
      '<div class="m-skill-tools"><button type="button" class="m-skill '+((p.armed||p.ward||p.veiled)?'m-armed':'')+'" data-act="'+sk+'" '+(skillDisabled?'disabled':'')+' aria-describedby="m-skill-why" title="'+esc(c.desc)+'">'+icon('skill',15)+'<span>'+esc(c.skill)+'</span></button>'+
      '<button type="button" class="m-skill-info" data-ui="skill-info" aria-label="查看'+esc(c.skill)+'的技能说明" title="技能说明">?</button>'+
      '<small id="m-skill-why" class="m-skill-why">'+esc(skillText())+'</small></div></div>'+
      '<div class="m-hand" role="group" aria-label="手牌">'+p.hand.map((t,j)=>{
        const legal=legalAt(j), drawn=p.drawn!==null && j===p.hand.length-1;
        const skillDraw=drawn && p.drawEffect==='applied';
        const kuikae=restricted.includes(t);
        return '<button type="button" class="m-tile m-handtile '+(j===selected?'m-selected ':'')+(drawn?'m-drawn ':'')+
          (skillDraw?'m-skill-drawn ':'')+(declaring&&!legal?'m-dim ':'')+(kuikae?'m-kuikae ':'')+(p.hint && p.hint.tile===t && hasDiscard?'m-suggest':'')+'" data-hand="'+j+'" aria-label="'+name(t)+(kuikae?'，食替，本巡禁打':'')+(skillDraw?'，'+esc(c.skill)+'摸牌':drawn?'，摸牌':'')+'" aria-pressed="'+(j===selected)+'" '+(kuikae?'aria-describedby="m-kuikae-note" ':'')+(legal?'':'disabled')+'>'+face(t)+
          (kuikae?'<span class="m-forbid-mark" aria-hidden="true">禁</span>':'')+
          (drawn?'<span class="m-draw-mark" aria-hidden="true">'+(skillDraw?'技摸':'摸')+'</span>':'')+'</button>';
      }).join('')+calls(0,false)+'</div>'+
      '<div class="m-decision'+(preview?' m-decision-preview':'')+'">'+preview+'<div class="m-command">'+
      (preview?'':'<span class="m-guide '+(actions.length?'m-yourturn':'')+'" role="status"><i></i><span>'+guide+'</span></span>')+
      '<div class="m-buttons">'+decisionButtons+(preview?discardButton+riichiButton:riichiButton+discardButton)+'</div></div>'+passNote+'</div>'+hint+waitsPanel(p,shownWaits,currentWaits)+'</section>';
  }
  function scores(delta,ranked){
    const seats=ranked?Game.rankOrder(state):[0,1,2,3];
    return '<div class="m-score-sheet"><div class="m-score-columns" aria-hidden="true"><span>'+(ranked?'顺位':'席位')+'</span>'+(delta?'<span>结算变动</span>':'')+'<span>持点</span></div><div class="m-scores">'+seats.map((i,j)=>{
      const p=state.players[i], c=char(p.character), change=delta?delta[i]:0;
      return '<div class="'+(i===0?'m-you':'')+'">'+(ranked?'<small>'+String(j+1).padStart(2,'0')+'</small>':'')+
        '<span class="m-wind">'+winds[Game.seatWind(state,i)]+'</span><b>'+esc(c.name)+(i===0?' <i>你</i>':'')+'</b>'+
        (delta?'<em class="'+(change<0?'m-loss':change>0?'m-gain':'')+'">'+signed(change)+'</em>':'')+'<strong>'+points(p.score)+'</strong></div>';
    }).join('')+'</div></div>';
  }
  function dialog(content,className=''){
    const name=modal==='pause'?'aria-label="对局暂停，'+roundName()+'"':'aria-labelledby="table-dialog-title"';
    return '<div class="m-curtain"><div class="m-dialog '+className+'" role="dialog" aria-modal="true" tabindex="-1" '+name+'>'+content+'</div></div>';
  }
  function resultIndicators(label,tiles){
    return '<div class="m-indicators"><strong>'+label+'</strong><div>'+tiles.map(t=>{
      const target=name(Rules.nextDora(t));
      return '<span class="m-indicator-pair" role="img" aria-label="'+label+'：'+name(t)+'，对应宝牌：'+target+'">'+
        small(t)+'<i aria-hidden="true">→</i><b>'+target+'</b></span>';
    }).join('')+'</div></div>';
  }
  function paymentDetail(r){
    const breakdown=Game.paymentBreakdown(state,r);
    if(!breakdown)return '';
    const winners=r.winners||[r.winner],multiple=winners.length>1;
    const label={ron:'荣和',tsumo:'自摸',nagashi:'流局满贯'}[r.type];
    let summary='';
    const groups=winners.map(winner=>{
      const received=breakdown.payments.filter(row=>row.to===winner);
      const hand=received.reduce((sum,row)=>sum+row.hand,0);
      const honba=received.reduce((sum,row)=>sum+row.honba,0);
      const deposit=breakdown.recipient===winner?breakdown.deposit:0;
      const formula='<p class="m-payment-summary"><span>'+label+' '+points(hand)+'</span>'+
        '<span>＋ 本场 '+points(honba)+'</span><span>＋ 供托 '+points(deposit)+'</span></p>';
      if(!multiple)summary=formula;
      const rows=received.map(({from,hand,honba})=>{
        const payer=state.players[from];
        const math=honba?points(hand)+' ＋ 本场 '+points(honba)+' ＝ ':'';
        return '<li><span>'+winds[Game.seatWind(state,from)]+'家 · '+esc(char(payer.character).name)+'</span>'+
          '<span>'+math+'<b>'+points(hand+honba)+' 点</b></span></li>';
      }).join('');
      const title=multiple?'<h3>'+esc(char(state.players[winner].character).name)+'收取</h3>'+formula:'';
      return title+'<ul>'+rows+'</ul>';
    }).join('');
    return '<section class="m-payment-breakdown" aria-label="得点明细">'+summary+
      '<details class="m-payment-detail"><summary>'+(multiple?'各家互付明细':'查看各家支付')+'</summary>'+
      groups+'</details></section>';
  }
  function scoredHand(r){
    const p=state.players[r.winner], d=r.scoring;
    const nagashi=r.type==='nagashi', yakuman=/^(?:\d+倍)?役满$/.test(d.limit);
    let tiles;
    if(nagashi){
      const winners=r.winners?.length?r.winners:[r.winner];
      tiles=winners.map(i=>{
        const player=state.players[i];
        return (winners.length>1?'<strong>'+esc(char(player.character).name)+'</strong>':'')+
          '<div class="m-winhand">'+player.river.map(discard=>small(discard.tile)).join('')+'</div>';
      }).join('');
    }else{
      const before=p.hand.slice();
      if(r.type==='tsumo')before.splice(before.lastIndexOf(r.tile),1);
      tiles='<div class="m-winhand">'+before.map(t=>small(t)).join('')+calls(r.winner,false)+
        '<span class="m-wintile" role="img" aria-label="和牌张：'+name(r.tile)+'" title="和牌张 · '+name(r.tile)+'">'+small(r.tile)+'</span></div>';
    }
    const limit=d.limit?'<strong>'+esc(d.limit)+'</strong>':'';
    const total=limit+(yakuman?'':'<span>'+d.han+' 番'+(d.fu?' · '+d.fu+' 符':'')+'</span>');
    const gain=(r.winners?.length||1)===1?'<div class="m-result-gain"><span>结算得点</span><b>'+signed(r.delta[r.winner])+'</b></div>':'';
    const indicators=nagashi?'':resultIndicators('宝牌指示',state.dora)+
      (p.riichi?resultIndicators('里宝指示',state.ura.slice(0,state.dora.length)):'');
    const yaku=d.yaku.map(([name,han])=>{
      let value=han+'番';
      if(yakuman)value=han===13?'役满':(han/13)+'倍役满';
      return '<span>'+esc(name)+' <b>'+value+'</b></span>';
    }).join('');
    return '<div class="m-result-stats">'+gain+'<p class="m-scoretotal">'+total+'</p></div>'+paymentDetail(r)+
      '<div class="m-result-hand" aria-label="'+(nagashi?'流局满贯牌河':'和牌手牌')+'">'+tiles+'</div><div class="m-yaku">'+yaku+'</div>'+indicators;
  }
  function resultHeading(kicker,title,detail,character){
    const portrait=character?'<span class="m-result-portrait">'+imageOf(char(character))+'</span>':'';
    return '<div class="m-result-heading">'+portrait+'<div><div class="m-kicker">'+kicker+'</div>'+
      '<h2>'+esc(title)+'</h2><p class="m-detail">'+esc(detail)+'</p></div></div>';
  }
  function matchRecap(){
    const history=state.roundHistory||[];
    const hands=history.map(hand=>{
      const round='东'+rounds[hand.roundIndex]+'局';
      const own=hand.delta?'你 '+signed(hand.delta[0]):'';
      const rows=hand.scores.map((score,i)=>{
        const player=char(state.players[i].character);
        const change=hand.delta?.[i];
        return '<tr><th scope="row">'+winds[(i+4-hand.dealer)%4]+'家 · '+esc(player.name)+(i===0?'（你）':'')+'</th>'+
          '<td>'+ (change==null?'—':signed(change))+'</td><td>'+points(score)+'</td></tr>';
      }).join('');
      const endPot=1000*hand.sticks;
      const startPot=hand.delta?endPot+hand.delta.reduce((sum,n)=>sum+n,0):null;
      const pot=startPot!==null && (startPot||endPot)?'<p>桌上供托　局首 '+points(startPot)+' 点 → 局末 '+points(endPot)+' 点</p>':'';
      return '<details class="m-recap-hand"><summary><span><strong>'+round+' · '+hand.honba+' 本场</strong>'+
        '<b>'+esc(own)+'</b></span><span>'+esc(hand.title)+' · '+esc(hand.detail)+'</span></summary>'+
        '<table aria-label="'+round+' '+hand.honba+' 本场点数"><thead><tr><th scope="col">雀士</th><th scope="col">本局净变动</th><th scope="col">局末持点</th></tr></thead>'+
        '<tbody>'+rows+'</tbody></table>'+pot+(hand.delta?'':'<p>这局旧存档仅能还原局末持点。</p>')+'</details>';
    }).join('');
    const legacy=state.historyIncomplete?'<p>旧存档中更早的对局未记录。</p>':'';
    return '<section class="m-recap"><h3>逐局回顾</h3><p>展开查看四家得失。本局净变动包含本局投入的立直棒。</p>'+legacy+hands+'</section>';
  }
  function results(){
    if(state.phase==='over'){
      const rank=Game.rankOrder(state).indexOf(0)+1;
      const me=state.players[0];
      return dialog(resultHeading(icon('crown',16)+' 终场顺位','第'+['一','二','三','四'][rank-1]+'位',
        char(me.character).name+' · '+points(me.score)+' 点',me.character)+scores(null,true)+matchRecap()+
        '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">回到大厅</button><button class="m-btn m-play" data-ui="replay">再来一场</button></div>','m-result');
    }
    const r=state.result; if(!r)return '';
    const scored=r.scoring && r.winner!=null?scoredHand(r):'';
    const character=r.winner!=null&&(r.winners?.length||1)===1?state.players[r.winner].character:null;
    return dialog(resultHeading(icon('flag',15)+' '+roundName()+' · '+state.honba+' 本场',r.title,r.detail,character)+scored+scores(r.delta,false)+
      '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">'+(app.storageOK===false?'返回大厅':'保存退出')+'</button><button class="m-btn m-play" data-ui="next">'+(r.final?'查看最终顺位':'进入下一局')+'</button></div>','m-result');
  }
  function inspectSeat(i){
    const p=state.players[i],c=char(p.character);
    const skillStatus=state.skills?(p.skillUsed?'本局已发动':'本局未发动'):'本桌关闭';
    const tabs=state.players.map((player,j)=>{
      const seat=char(player.character);
      return '<button class="m-insp-tab" data-inspect="'+j+'" aria-pressed="'+(i===j)+'"><span class="m-insp-portrait">'+imageOf(seat)+'</span>'+
        '<span><small>'+winds[Game.seatWind(state,j)]+'家</small><b>'+esc(seat.name)+'</b></span></button>';
    }).join('');
    const grid=p.river.map((d,j)=>{
      const origin=d.tsumogiri===true?'摸切':d.tsumogiri===false?'手切':'';
      const flags=[d.riichi?'立直':'',d.called?'被鸣':''].filter(Boolean);
      const description=['第'+(j+1)+'张',name(d.tile),origin||'出牌方式未记录',...flags].join('，');
      return '<span class="m-check-tile" role="img" aria-label="'+description+'" title="'+description+'">'+
        small(d.tile,(d.riichi?'m-standing ':'')+(d.called?'m-taken':''))+
        '<small class="m-cut-meta"><span>'+(j+1)+'</span><b class="m-cut-origin" data-origin="'+origin+'">'+(origin||'—')+'</b></small>'+
        (flags.length?'<small class="m-cut-flags">'+flags.join('·')+'</small>':'')+'</span>';
    }).join('');
    const legacy=p.river.some(d=>typeof d.tsumogiri!=='boolean');
    const melds=p.calls.map(m=>renderMeld(i,m,true)).join('');
    return dialog('<div class="m-modalhead"><h2>牌河与副露</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-insp-tabs">'+tabs+'</div>'+
      '<details class="m-seat-skill"><summary>'+icon('skill',15)+'<strong>'+esc(c.skill)+'</strong><small>'+skillStatus+'</small></summary>'+
      '<p>'+esc(c.desc)+'</p></details>'+
      (sealed(i)?'<p class="m-skill-state">臼泽塞已锁定'+esc(c.name)+'。下次发动技能或摸牌技能生效时，将被抵消。</p>':'')+
      '<h3 class="m-insp-h">'+esc(c.name)+'的牌河 <small>'+p.river.length+' 张</small></h3>'+
      (grid?'<div class="m-check-grid">'+grid+'</div>':'<p class="m-empty">还没有舍牌</p>')+
      (legacy?'<p class="m-cut-legacy">— 表示该张牌的出牌方式未记录。</p>':'')+
      '<h3 class="m-insp-h">副露与暗杠 <small>'+p.calls.length+' 组</small></h3>'+(melds||'<p class="m-empty">暂无鸣牌或暗杠</p>'),'m-inspect');
  }
  function panel(){
    if(modal==='skill-info')return skillInfo();
    if(modal.startsWith('river'))return inspectSeat(Number(modal.slice(5)));
    if(modal==='log') return dialog('<div class="m-modalhead"><h2>对局记录</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-kicker">'+roundName()+' · '+state.honba+' 本场</div><ol class="m-history">'+state.log.slice().reverse().map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol>','m-log');
    if(modal==='pause')return dialog('<div class="m-kicker">'+icon('pause',14)+' 对局暂停</div><h2>'+roundName()+'</h2><div class="m-pause-round">'+state.honba+' 本场<span>·</span>余牌 '+state.wall.length+' 枚</div>'+
      '<p class="m-detail">'+(app.storageOK===false?'进度仅在本次会话内保留。':'牌局进度已自动保存。')+'</p><div class="m-menubtns">'+
      '<button class="m-btn m-play" data-ui="close">'+icon('play',15)+' 继续对局</button>'+
      '<button class="m-btn" data-ui="feedback">'+icon('feedback',15)+' 牌桌反馈</button>'+
      '<button class="m-btn" data-ui="rules">'+icon('help',15)+' 对局规则</button>'+
      '<button class="m-btn m-quiet" data-ui="lobby">'+icon('back',15)+(app.storageOK===false?' 返回大厅':' 保存并返回大厅')+'</button></div>','m-pause');
    if(state.phase==='result'||state.phase==='over')return results();
    return '';
  }
  function focusSelector(button){
    if(!button || !root().contains(button) || !button.matches('button'))return '';
    for(const key of ['hand','ui','inspect']){
      if(button.hasAttribute('data-'+key)){
        return 'button.'+button.classList[0]+'[data-'+key+'="'+button.dataset[key]+'"]';
      }
    }
    return '';
  }
  function tableHeader(){
    const mode=state.mode==='east'?'东风战':'一局战';
    const myDecision=actions.length>0 && !['result','over'].includes(state.phase);
    let status;
    if(state.phase==='result'||state.phase==='over')status='本局结束';
    else if(state.phase==='react')status=myDecision?'等你应答':'等待应答';
    else if(state.turn===0)status=state.phase==='draw'?'你摸牌':state.players[0].riichi&&actions.every(a=>a.type==='discard')?'自动摸切':'你的回合';
    else status=['','下家','对家','上家'][state.turn]+(state.phase==='draw'?'摸牌':'行动中');
    return '<header class="m-header"><div class="m-heading"><span class="m-logo" aria-hidden="true">'+face(33)+'</span>'+
      '<div><strong>雀一下</strong><small>'+mode+' <i></i><span'+(myDecision?' class="m-turn-now"':'')+'>'+status+'</span></small></div></div>'+
      '<div class="m-tools"><button class="m-speed" data-ui="speed" title="切换电脑速度" aria-label="电脑速度 '+speed+' 倍，点击切换">'+icon('fast',16)+'<span>'+speed+'×</span></button>'+
      '<button class="m-iconbtn" data-ui="log" aria-label="对局记录" title="对局记录">'+icon('log')+'</button>'+
      '<button class="m-iconbtn" data-ui="pause" aria-label="暂停菜单" title="暂停菜单">'+icon('pause')+'</button></div></header>';
  }
  function tableRail(){
    const kan=state.phase==='react' && state.pending?.kan?state.pending:null;
    const play=kan || state.lastDiscard;
    const seat=play?play.seat:state.dealer;
    const player=state.players[seat], actor=char(player.character);
    const discard=play&&!kan?player.river.at(-1):null;
    const title=kan?'杠牌宣言':play?'最近舍牌':'本局庄家';
    const marks=[winds[Game.seatWind(state,seat)]+'家'];
    if(kan)marks.push(labels[kan.kan]||'杠');
    else if(discard){
      if(typeof discard.tsumogiri==='boolean')marks.push(discard.tsumogiri?'摸切':'手切');
      if(discard.riichi)marks.push('立直宣言');
      if(discard.called)marks.push('已被鸣走');
    }else marks.push(points(player.score)+' 点');
    const subject=play?name(play.tile):actor.name;
    const caption=play?actor.name+' · '+marks.join(' · '):marks.join(' · ');
    const my=state.players[0], c=char(my.character);
    const status=skillText();
    const entries=state.log.slice(-5).reverse().map(line=>'<li>'+esc(line)+'</li>').join('');
    return '<aside class="m-live" aria-label="牌桌动态">'+
      '<button class="m-spot'+(play?'':' m-opening')+'" style="--spot-color:'+actor.color+'" type="button" data-inspect="'+seat+'" title="查看'+esc(actor.name)+'的牌河" aria-label="'+esc(title+'，'+subject+'，'+caption+'，查看牌河')+'">'+characterPortrait(actor,'m-spot-portrait')+
      '<span class="m-spot-caption"><span class="m-spot-label">'+title+'</span>'+
      '<span class="m-spot-main">'+(play?small(play.tile):'')+'<span><strong>'+esc(subject)+'</strong><span>'+esc(caption)+'</span></span></span></span></button>'+
      '<section class="m-feed"><div class="m-feed-head"><h2>本局记录</h2><button class="m-feed-open" data-ui="log" aria-label="查看完整对局记录">查看全部 <span aria-hidden="true">›</span></button></div>'+
      '<ol>'+entries+'</ol></section>'+
      '<section class="m-ability-note" style="--spot-color:'+c.color+'"><div class="m-ability-head"><span>'+icon('skill',15)+' 我的技能</span><small>'+esc(status)+'</small></div>'+
      '<h2>'+esc(c.skill)+'</h2><p>'+esc(c.desc)+'</p></section></aside>';
  }
  function announceDecision(){
    const region=document.getElementById('table-announce');
    let notice='';
    if(!modal && state.phase==='react' && actions.length){
      const q=state.pending;
      notice=char(state.players[q.seat].character).name+(q.kan?'宣告杠牌':'打出')+name(q.tile)+'。可以'+actions.map(actionLabel).join('、')+'。';
    }else if(!modal && state.phase==='discard' && state.turn===0 && !state.players[0].riichi){
      const p=state.players[0];
      notice='你的回合。'+(p.drawn==null?'请选择舍牌。':'摸入'+name(p.drawn)+'。')+
        (actions.some(a=>a.type==='tsumo')?'可以自摸。':'');
    }
    if(region.textContent!==notice)region.textContent=notice;
  }
  function render(){
    if(!active||!state)return;
    const previousDialog=root().querySelector('.m-dialog');
    const previouslyFocused=focusSelector(document.activeElement);
    stopClock(); actions=Game.actions(state)||[];
    root().innerHTML='<div class="m-shell'+(declaring?' m-declaring':'')+'">'+tableHeader()+stage()+handPanel()+tableRail()+panel()+'</div>';
    const currentDialog=root().querySelector('.m-dialog');
    let target=null;
    if(currentDialog){
      currentDialog.querySelector('h2').id='table-dialog-title';
      if(previousDialog && previouslyFocused)target=currentDialog.querySelector(previouslyFocused);
      target ||= currentDialog;
    }else if(previousDialog){
      target=dialogOpener && root().querySelector(dialogOpener);
      target ||= root().querySelector('button[data-hand]:enabled') || root().querySelector('.m-tools button');
      dialogOpener='';
    }else if(previouslyFocused){
      target=root().querySelector(previouslyFocused+':enabled');
    }
    if(target && !document.hidden && !document.querySelector('#overlay:not([hidden])'))target.focus({preventScroll:true});
    announceDecision();
    TableFX.refresh(modal,state.phase);
    schedule();
  }
  function schedule(){
    if(modal||document.hidden||!active||['result','over'].includes(state.phase))return;
    const autoRiichi=state.players[0].riichi && state.phase==='discard' && state.turn===0 &&
      actions.length && actions.every(a=>a.type==='discard');
    if(actions.length && !autoRiichi)return;
    const wait=state.phase==='draw'?225:state.phase==='react'?340:550;
    timer=setTimeout(()=>{
      if(!active||modal||document.hidden)return;
      const before=TableFX.snapshot(state,autoRiichi && root().querySelector('.m-handtile.m-drawn'));
      const ok=autoRiichi? Game.act(state,actions[0]) : Game.step(state);
      if(ok===false)return;
      resetChoice();save();render();
      TableFX.present(before,state,speed);
    },Math.round(wait/speed));
  }
  function resetChoice(){selected=-1; declaring=false;}
  function act(action){
    if(!action)return;
    const discarding=action.type==='discard'||action.type==='riichi';
    const source=discarding&&Number.isInteger(action.handIndex)&&root().querySelector('[data-hand="'+action.handIndex+'"]');
    const before=TableFX.snapshot(state,source);
    if(Game.act(state,action)===false){render();return;}
    if(!discarding)sound(action.type==='skill'?'skill':state.result?.winner===0?'win':'tap');
    resetChoice(); save(); render();
    TableFX.present(before,state,speed);
  }
  function discardSelected(){
    const tile=state.players[0].hand[selected];
    const op=actions.find(a=>a.type===(declaring?'riichi':'discard')&&a.tile===tile);
    if(op)act({...op,handIndex:selected});
  }
  function revealDecision(){
    if(!window.matchMedia('(max-width:520px), (max-width:940px) and (max-height:500px) and (orientation:landscape)').matches)return;
    const confirm=root().querySelector('[data-ui="discard"]:enabled');
    if(!confirm)return;
    const viewport=window.visualViewport;
    const height=viewport?viewport.height:window.innerHeight;
    const bottom=(viewport?.offsetTop||0)+height;
    const preview=confirm.closest('.m-decision-preview')?.getBoundingClientRect();
    const bounds=preview && preview.height+12<=height?preview:confirm.getBoundingClientRect();
    const overflow=bounds.bottom-bottom;
    if(overflow>0)window.scrollBy(0,Math.ceil(overflow)+6);
  }
  function onClick(e){
    const b=e.target.closest('button');if(!active||!b||!root().contains(b)||b.disabled)return;
    if(!modal && (b.hasAttribute('data-inspect')||['log','pause','skill-info'].includes(b.dataset.ui)))dialogOpener=focusSelector(b);
    if(b.hasAttribute('data-inspect')){modal='river'+b.dataset.inspect;sound('tap');render();return;}
    if(b.hasAttribute('data-hand')){
      const j=Number(b.dataset.hand);
      if(selected===j){discardSelected();}
      else {selected=j; app.feedback('selection');sound('tap');render();revealDecision();} return;
    }
    if(b.hasAttribute('data-act')){act(actions[Number(b.dataset.act)]);return;}
    switch(b.dataset.ui){
      case 'discard':discardSelected();return;
      case 'waits':waitsOpen=!waitsOpen;break;
      case 'riichi':declaring=!declaring;selected=-1;break;
      case 'pause':modal='pause';save();break;
      case 'skill-info':modal='skill-info';break;
      case 'log':modal='log';break;
      case 'close':modal='';break;
      case 'speed':speed=speed===1?2:1;break;
      case 'rules':app.showRules();return;
      case 'feedback':app.showFeedback(b);return;
      case 'lobby':leave();return;
      case 'next':waitsOpen=false;TableFX.reset();Game.next(state);resetChoice();save();break;
      case 'replay':start(state.players.map(p=>p.character),state.mode,state.skills,state.randomStart);return;
      default:return;
    }
    sound('tap');render();
  }
  document.addEventListener('click',onClick);
  document.addEventListener('keydown',e=>{
    if(!active||e.defaultPrevented||document.querySelector('#overlay:not([hidden])'))return;
    if(e.key==='Escape' && modal){e.preventDefault();modal='';render();}
    else if((e.key==='Tab'||e.code==='Tab') && (modal||state.phase==='result'||state.phase==='over')){
      const items=[...root().querySelectorAll('.m-dialog button:enabled, .m-dialog summary')].filter(el=>el.getClientRects().length);
      if(!items.length)return;
      const focused=document.activeElement;
      if(!items.includes(focused)||(!e.shiftKey&&focused===items[items.length-1])||(e.shiftKey&&focused===items[0])){
        e.preventDefault();items[e.shiftKey?items.length-1:0].focus();
      }
    }
  });
  document.addEventListener('visibilitychange',()=>{if(!active)return;if(document.hidden){stopClock();TableFX.reset();save();}else render();});
  window.addEventListener('pagehide',()=>{TableFX.reset();if(active && state?.phase!=='over')save();});
  return {start,resume,pauseToLobby:leave};
})();
