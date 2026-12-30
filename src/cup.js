// Tournament screens are bundled with the table. The ordinary lobby only
// needs a compact entry and a description of the saved round.
const Cup=(()=>{
  const get=id=>document.getElementById(id);
  const byId=new Map(CHARS.map(c=>[c.id,c]));
  const schoolOf=team=>byId.get(team[0]).school;
  const schools=Nationals.orders.map(schoolOf);
  const roles=['先锋','次锋','中坚','副将','大将'];
  const modes={standard:'标准',classic:'经典',super:'超能力'};
  const levels=['休闲','进阶','专家'];
  const goals=['每桌前三晋级','每桌前二晋级','首位夺冠'];
  const ranks=['第一','第二','第三','第四'];
  const teamFor=school=>Nationals.orders[schools.indexOf(school)].slice();
  const pts=n=>n.toLocaleString('zh-CN');
  const art=school=>SchoolArt({school});
  const tone=school=>'--team:'+art(school).color+';--shade:'+art(school).dark;
  const esc=v=>String(v).replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
  const trophy='<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M8 4h16v9a8 8 0 0 1-16 0ZM8 7H3q0 8 6 9M24 7h5q0 8-6 9M16 21v5M11 26h10M8 29h16"/><path d="m16 8 1.5 3 3.5.6-2.5 2.4.6 3.4-3.1-1.7-3.1 1.7.6-3.4-2.5-2.4 3.5-.6Z" fill="currentColor" stroke="none"/></svg>';
  const thumb=id=>window.onlineArt?'<img draggable="false" alt="" src="assets/'+id+'-mini.webp">':characterPortrait(byId.get(id));
  const badge=school=>'<span class="cup-crest" style="'+tone(school)+'">'+art(school).crest+'</span>';
  const btn=(action,label,kind='')=>'<button type="button" class="cup-btn '+kind+'" data-cup="'+action+'">'+label+'</button>';
  const cta=(action,label)=>btn(action,label+' <span aria-hidden="true">›</span>','cup-main');
  const foot=content=>'<div class="cup-actions">'+content+'</div>';
  const national=s=>s?.mode==='team'&&Number.isInteger(s.nationalStage);
  const seed=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,9);
  const difficulty=c=>modes[c.skillMode]+'规则 · '+levels[c.stage]+'对手';
  const rules='<details class="cup-rules"><summary>赛制与晋级规则</summary>'+
    '<p>十所学校参赛。你所在的四校和另一桌四校各取前三，另两校轮空。半决赛重新分成两桌，各取前二。决赛四校争冠。</p>'+
    '<p>每轮四校各从 100,000 点开始，随机起庄。五名队员依次各打一局，轮庄不连庄。校队点数、供托随交棒保留，负分不提前结束。同点按本轮起庄座次决定名次。</p>'+
    '<p>对手难度逐轮从休闲升至进阶、专家。另一桌按赛事种子模拟点数。每轮开赛前可调整顺序，开赛后锁定。夺冠可收藏校队纪念卡、称号和专属牌桌。</p></details>';
  let draft=null,selectedSchool;
  function screen(body,focus){
    const sheet=document.querySelector('.app-sheet'),scroll=sheet.scrollTop;
    const warning=CupSave.ok?'':'<p class="cup-notice" role="alert">赛事存档不可用，新进度可能仅在本次会话保留。请及时导出备份。</p>';
    app.showSheet('全国大赛',warning+body,'cup',get('nationalCup'));
    sheet.style.setProperty('--cup-arena','url("'+Rooms.arenaImage()+'")');
    if(focus){
      sheet.scrollTop=scroll;
      get('sheet-body').querySelector(focus)?.focus({preventScroll:true});
    }
  }
  function poster(team,kicker,title,text){
    const school=schoolOf(team);
    return '<header class="cup-banner" style="'+tone(school)+'"><div><small>'+kicker+'</small><h3>'+title+'</h3><p>'+text+'</p></div>'+
      '<div class="cup-banner-art">'+characterPortrait(byId.get(team[4]))+'</div></header>';
  }
  function path(c){
    return '<ol class="cup-path" aria-label="赛事进度">'+Nationals.names.map((name,i)=>{
      const completed=c?.history[i],active=i===(c?.stage??0);
      const place=completed?.main.findIndex(row=>row.school===schoolOf(c.team));
      return '<li class="'+(completed?'done':'')+'"'+(active?' aria-current="step"':'')+'><b>0'+(i+1)+'</b><span>'+name+
        '<small>'+(completed?ranks[place]+'位':goals[i])+'</small></span></li>';
    }).join('')+'</ol>';
  }
  function lineup(team,edit=false,index=-1){
    return '<ol class="cup-order'+(edit?' editable':'')+'" aria-label="校队出场顺序">'+team.map((id,i)=>{
      const c=byId.get(id);
      const move=dir=>'<button type="button" data-cup-move="'+dir+'" data-slot="'+i+'" aria-label="'+(dir<0?'上移':'下移')+c.name+'"'+
        (!team[i+dir]?' disabled':'')+'><svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(dir===1?'m5 8 5 5 5-5':'m5 12 5-5 5 5')+'"/></svg></button>';
      return '<li style="--accent:'+c.color+'"'+(i===index?' aria-current="step"':'')+'><em>'+roles[i]+'</em>'+
        '<button type="button" class="cup-member" data-gallery="'+id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'的立绘与技能">'+thumb(id)+
        '<span><b>'+c.name+'</b>'+(edit?'<small>'+(draft.skillMode==='standard'?PlayerStyles[id].label:c.skill)+'</small>':'')+'</span></button>'+
        (edit?move(-1)+move(1):'')+'</li>';
    }).join('')+'</ol>';
  }
  function edit(reorder=false){
    const c=CupSave.data.cup, prefs=app.preferences;
    draft={team:(c?.team||prefs.teams[0]).slice(),skillMode:c?.skillMode||prefs.skillMode,seed:reorder?c.seed:prefs.seed,reorder};
    editPage();
  }
  function editPage(focus){
    const d=draft,school=schoolOf(d.team),info=NationalStory.info(school);
    const selection=schools.map((s,i)=>'<button type="button" style="'+tone(s)+'" data-cup-school="'+i+
      '" aria-label="'+s+'" aria-pressed="'+(s===school)+'">'+art(s).crest+art(s).shortName+'</button>').join('');
    const setup='<h4>选择学校 <small>10 校</small></h4><div class="cup-schools" role="group" aria-label="参赛学校">'+selection+'</div>'+
      '<h4>角色技能</h4><div class="cup-modes" role="group" aria-label="技能规则">'+Object.entries(modes).map(([key,label])=>
        '<button data-cup-mode="'+key+'" aria-pressed="'+(key===d.skillMode)+'">'+label+'</button>').join('')+'</div>'+
      '<p class="cup-hint">'+({standard:'全程关闭主动与被动技能',classic:'每名队员可发动一次主动技能',super:'主动技能与被动特性同时生效'})[d.skillMode]+'</p>'+
      '<label class="cup-seed">赛事种子<input type="text" maxlength="64" value="'+esc(d.seed)+'" id="cupSeed" placeholder="留空随机抽签" spellcheck="false"></label>';
    const old=CupSave.data;
    const title=d.reorder?Nationals.names[old.cup.stage]+' · 调整出场顺序':'全国高中麻将大赛 · 报名';
    const order='<h4>出场顺序 <button data-cup="reset">恢复默认</button></h4>'+lineup(d.team,true);
    screen(poster(d.team,title,school,info.motto)+
      (d.reorder?order:'<div class="cup-columns"><div>'+setup+'</div><div>'+order+'</div></div>')+
      (d.reorder?'<p class="cup-hint">开赛后，本轮出场顺序将锁定。</p>':rules)+
      foot((old.cup?btn('home','返回赛程'):old.awards.length?btn('prizes','荣誉室'):'<span>普通牌局独立保存</span>')+
        (d.reorder?cta('reorder','保存顺序'):cta('register','报名抽签'))),focus);
  }
  function register(confirmed){
    const old=CupSave.data.cup;
    if(!draft.reorder&&old?.status==='ready'&&!confirmed){
      screen('<section class="cup-confirm"><h3>重新报名？</h3><p>'+schoolOf(old.team)+'仍在'+Nationals.names[old.stage]+'。重新报名会替换本届赛程和正在进行的比赛，保留冠军收藏与普通牌局。</p></section>'+
        foot(btn('home','保留本届')+cta('replace','确认重新报名')));
      return;
    }
    const c=draft.reorder?{...old,team:draft.team}:Nationals.create({...draft,seed:draft.seed.trim()||seed()});
    if(!CupSave.register(c))return;
    draft=null;CupEntry.update();hub();
  }
  function tableRows(rows,school,stage,live=false){
    return '<ol class="cup-list">'+rows.map(({school:name,score},i)=>
      '<li'+(school===name?' class="is-me"':'')+'><span>'+(i+1)+'</span>'+badge(name)+'<b>'+name+(school===name?' <small>我</small>':'')+'</b>'+
      '<strong>'+pts(score)+'</strong><em class="'+(i<3-stage?'in':'')+'">'+
      (stage===2?(i===0?(live?'领先':'冠军'):ranks[i]+'位'):(i<3-stage?(live?'线内':'晋级'):(live?'线外':'止步')))+'</em></li>').join('')+'</ol>';
  }
  const currentRows=s=>Game.rankOrder(s).map(i=>({school:Game.school(s,i),score:s.players[i].score}));
  function history(c){
    const school=schoolOf(c.team);
    return c.history.slice().reverse().map(row=>{
      const i=row.main.findIndex(r=>r.school===school);
      return '<details class="cup-rules"><summary>'+Nationals.names[row.stage]+'战报　'+ranks[i]+'位 · '+pts(row.main[i].score)+' 点</summary>'+
        '<p>'+NationalStory.ending(school,row.stage,i+1)+'</p>'+tableRows(row.main,school,row.stage)+
        (row.other.length?'<h4>另一桌 <small>模拟结果</small></h4>'+tableRows(row.other,school,row.stage):'')+'</details>';
    }).join('');
  }
  function fixture(c,s){
    const field=Nationals.field(c),teams=Nationals.options(c).teams,school=field.main[0],leg=s?.roundIndex||0;
    return '<h4>'+(s?'当前排名':'本桌对阵')+'<small>'+goals[c.stage]+'</small></h4>'+
      (s?tableRows(currentRows(s),school,c.stage,true):
       '<div class="cup-grid">'+field.main.map((name,i)=>'<div style="'+tone(name)+'">'+badge(name)+'<span><b>'+name+'</b>'+
          '<small>先锋 · '+byId.get(teams[i][0]).name+'</small></span></div>').join('')+'</div>')+
      '<details class="cup-rules"><summary>查看各校阵容'+(field.other.length?'与分组':'')+'</summary>'+
      field.main.map((name,i)=>'<p><b>'+name+'</b>　'+teams[i].map(id=>byId.get(id).name).join(' → ')+'</p>').join('')+
      (field.other.length?'<p><b>另一桌</b>　'+field.other.join('、')+'（模拟）</p>':'')+
      (field.byes.length?'<p><b>轮空直入半决赛</b>　'+field.byes.join('、')+'</p>':'')+'</details>'+
      '<h4>我的校队 '+(!s?'<button data-cup="arrange">调整顺序</button>':'<small>'+RoundInfo.stages[leg]+' · '+(s.phase==='result'?'结算中':'进行中')+'</small>')+'</h4>'+lineup(c.team,false,leg);
  }
  const story=(school,stage,rank)=>'<p class="cup-story">'+NationalStory.ending(school,stage,rank)+'</p>';
  const prizeText=school=>'称号「'+NationalStory.info(school).title+'」 · 专属牌桌「'+NationalStory.info(school).scene+'」';
  function hub(){
    draft=null;
    const {cup:c,game:s,awards}=CupSave.data;
    if(!c){edit();return}
    const school=schoolOf(c.team),ready=c.status==='ready',won=c.status==='champion';
    const result=c.history.at(-1),rank=result?.main.findIndex(row=>row.school===school)+1;
    const heading=ready?art(school).shortName+' · '+Nationals.names[c.stage]:won?'全国冠军':c.status==='placed'?'全国'+ranks[rank-1]+'名':'止步'+Nationals.names[c.stage];
    const top=poster(c.team,ready?school+' · '+difficulty(c):school+' · 全国大赛',heading,
      ready?NationalStory.intro(school,c.stage):NationalStory.ending(school,c.stage,rank));
    const round=ready?fixture(c,s):
      (won?'<div class="cup-prize-note">'+trophy+'<span>已解锁冠军纪念卡<br>'+prizeText(school)+'</span></div>':'')+
      '<h4>'+Nationals.names[c.stage]+'排名 <small>校队持点</small></h4>'+tableRows(result.main,school,c.stage);
    const action=ready?(s?'继续'+RoundInfo.stageName(s):'开始'+Nationals.names[c.stage]):'再战一届';
    const past=ready&&result&&!s?'<div class="cup-recap"><b>'+Nationals.names[result.stage]+' · '+ranks[rank-1]+'位晋级</b>'+story(school,result.stage,rank)+'</div>':'';
    screen(top+path(c)+past+round+history(c)+rules+
      '<div class="cup-meta"><small>赛事种子　'+esc(c.seed)+'</small><button data-cup="history">历届战报</button>'+(ready?'<button data-cup="new">重新报名</button>':'')+'</div>'+
      foot(btn('prizes','荣誉室 · '+awards.length+'/10')+cta(ready?'start':'new',action)));
  }
  function prizes(school,focus){
    const {awards,felt}=CupSave.data;
    const a=awards.find(x=>x.school===school)||awards[0];
    selectedSchool=a?.school;
    const index=schools.indexOf(selectedSchool);
    const card=!a?'<div class="cup-empty">'+trophy+'<h3>等待第一座奖杯</h3><p>带领一所学校夺得全国冠军，即可在这里收藏校队纪念卡、称号和专属牌桌。</p></div>':
      '<div class="cup-card" style="'+tone(a.school)+'"><div class="cup-photo">'+a.team.map(id=>'<span>'+characterPortrait(byId.get(id))+'</span>').join('')+'</div>'+
      '<div class="cup-medal">'+badge(a.school)+'<div><small>'+a.school+' · 全国冠军 × '+a.wins+'</small><h3>'+NationalStory.info(a.school).title+'</h3></div>'+
      '<div><b>'+pts(a.score)+' 点</b><small>'+new Date(a.at).toLocaleDateString('zh-CN')+'</small></div></div></div>'+
      '<h4>冠军牌桌 · '+NationalStory.info(a.school).scene+'<small>'+(felt===a.school?'使用中':'可启用')+'</small></h4>'+NationalFelt.preview(a.school)+
      '<p class="cup-hint">启用后所有对局都会使用这张桌布，场景和牌局规则保持不变。</p>';
    screen('<h4>冠军纪念卡 <small>'+awards.length+' / 10 所学校</small></h4>'+card+
      '<div class="cup-schools cup-collection">'+schools.map((name,i)=>{
        const owned=awards.some(x=>x.school===name);
        return '<button data-cup-award="'+i+'" aria-pressed="'+(index===i)+'" aria-label="'+name+(owned?'':' 尚未解锁')+'" style="'+tone(name)+'"'+(owned?'':' disabled')+'>'+art(name).crest+art(name).shortName+'</button>';
      }).join('')+'</div>'+foot(btn('home','返回赛程')+(a?cta('equip',felt===a.school?'恢复默认牌桌':'启用冠军牌桌'):'')),focus);
  }
  function play(){
    const {cup:c,game}=CupSave.data;
    if(c?.status!=='ready')return hub();
    app.closeSheet();
    if(game)Table.resume(game);
    else {
      Rooms.newMatch();
      const s=Game.start(Nationals.options(c));
      s.nationalStage=c.stage;
      Table.enterCup(s);
    }
  }
  function open(reward=false){
    if(reward){prizes(CupSave.data.awards[0]?.school);return}
    hub();
  }
  get('sheet-body').addEventListener('input',e=>{if(e.target.id==='cupSeed'&&draft)draft.seed=e.target.value});
  get('sheet-body').addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b||b.disabled||!b.closest('.is-cup')||b.hasAttribute('data-gallery'))return;
    const d=b.dataset;
    app.sound('tap');
    if(d.cupSchool!==undefined){
      draft.team=teamFor(schools[Number(d.cupSchool)]);
      editPage('[data-cup-school="'+d.cupSchool+'"]');return;
    }
    if(d.cupMode){draft.skillMode=d.cupMode;editPage('[data-cup-mode="'+d.cupMode+'"]');return;}
    if(d.cupMove){
      const i=Number(d.slot),j=i+Number(d.cupMove);
      if(!draft.team[j])return;
      [draft.team[i],draft.team[j]]=[draft.team[j],draft.team[i]];
      editPage('[data-slot="'+j+'"][data-cup-move="'+(draft.team[j+Number(d.cupMove)]?d.cupMove:-Number(d.cupMove))+'"]');return;
    }
    if(d.cupAward!==undefined){prizes(schools[Number(d.cupAward)],'[data-cup-award="'+d.cupAward+'"]');return;}
    switch(d.cup){
      case 'home': hub();break;
      case 'history':Records.open('career',get('nationalCup'),null,'events');break;
      case 'new': edit();break;
      case 'arrange':edit(true);break;
      case 'reset':draft.team=teamFor(schoolOf(draft.team));editPage('[data-cup="reset"]');break;
      case 'register':case 'reorder':register(false);break;
      case 'replace':register(true);break;
      case 'start':play();break;
      case 'prizes':prizes(CupSave.data.felt);break;
      case 'equip':CupSave.equip(CupSave.felt===selectedSchool?null:selectedSchool);prizes(selectedSchool,'[data-cup="equip"]');break;
    }
  });

  // At the table only use the public score order. A player on the cut
  // measures the margin against the first school currently missing out.
  function standing(s){
    const stage=s.nationalStage,order=Game.rankOrder(s);
    const cut=3-stage,rank=order.indexOf(0)+1,inside=rank<=cut;
    const rival=order[inside?cut:cut-1];
    const gap=Math.abs(s.players[0].score-s.players[rival].score);
    const caption=stage===2?(inside?'暂居首位':'追赶首位'):(inside?'晋级线内':'晋级线外');
    const diff=gap?(inside?'领先':'落后')+Game.school(s,rival)+' '+pts(gap)+' 点':'与'+Game.school(s,rival)+'同点，按起庄座次排位';
    return {stage,rank,caption,diff,inside};
  }
  function progress(s){
    if(!national(s)||s.result||s.roundIndex===4)return '';
    const {rank,stage}=standing(s);
    return '<button class="race-badge cup-badge" data-ui="bracket" aria-haspopup="dialog" aria-label="本轮排名和晋级条件">'+
      trophy+'暂列'+ranks[rank-1]+'<span class="race-place"> · '+goals[stage]+'</span><span aria-hidden="true">›</span></button>';
  }
  function standings(s){
    const {stage,rank,caption,diff}=standing(s);
    return '<h4>本桌排名 <small>'+goals[stage]+'</small></h4>'+tableRows(currentRows(s),Game.school(s,0),stage,true)+
      '<p class="cup-note">暂列'+ranks[rank-1]+'位，'+caption+'。'+diff+'。</p>'+
      '<h4>'+Game.school(s,0)+' <small>第 '+(s.roundIndex+1)+' / 5 棒</small></h4>'+
      '<div class="cup-batons">'+s.teams[0].map((id,i)=>'<span'+(i===s.roundIndex?' aria-current="step"':'')+'>'+thumb(id)+'<small>'+roles[i]+'</small><b>'+byId.get(id).name+'</b></span>').join('')+'</div>';
  }
  function relay(s){
    if(!national(s)||s.result.final)return '';
    const {rank,caption}=standing(s),idx=s.roundIndex+1,id=s.teams[0][idx];
    const gap=Math.max(...s.players.map(p=>p.score))-s.players[0].score;
    return '<div class="cup-relay">'+thumb(id)+'<div><b>'+roles[idx]+' · '+byId.get(id).name+'</b><small>暂列'+ranks[rank-1]+' · '+caption+'</small>'+
      (app.preferences.banter?'<p>'+NationalStory.relay(id,rank,gap)+'</p>':'')+'</div></div>';
  }
  function end(s){
    const {cup:c}=CupSave.data,school=Game.school(s,0),stage=s.nationalStage;
    const rank=Game.rankOrder(s).indexOf(0)+1,won=c.status==='champion',advance=c.status==='ready';
    const title=won?'全国冠军':advance?'晋级'+Nationals.names[c.stage]:stage===2?'全国'+ranks[rank-1]+'名':'止步'+Nationals.names[stage];
    const next=won?'查看纪念卡':advance?'前往'+Nationals.names[c.stage]:'查看战报';
    const message='<section class="cup-conclusion">'+story(school,stage,rank)+
      (won?'<div class="cup-prize-note">'+trophy+'<span>'+prizeText(school)+'</span></div>':'')+
      (!CupSave.ok?'<p class="cup-notice">进度仅在会话内保留，请导出备份。</p>':'')+'</section>';
    const button='<button class="m-btn m-play" data-ui="'+(won?'prizes':'cup')+'">'+next+'</button>';
    return {title,message,button};
  }
  return {open,national,progress,standings,relay,end};
})();
