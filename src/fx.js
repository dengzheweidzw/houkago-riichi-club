/* Animate the actual river tile. A redraw reattaches the hand at its elapsed time. */
const DiscardFX = (() => {
  let cue=null, contactTimer=0, endTimer=0;

  function clear(){
    clearTimeout(contactTimer);
    clearTimeout(endTimer);
    if(cue?.target){
      cue.target.classList.remove('discard-moving');
      cue.hand.remove();
    }
    cue=null;
  }
  function refresh(){
    if(!cue)return;
    const elapsed=performance.now()-cue.start;
    const target=document.querySelector(cue.selector);
    if(!target || elapsed>=cue.duration || !app.motionEnabled || document.hidden){clear();return;}
    if(target===cue.target)return;
    const rect=target.getBoundingClientRect();
    if(!rect.width||!rect.height){clear();return;}
    const unit=Math.min(rect.width,rect.height);
    const reach=unit*(cue.tsumogiri?2.2:3.5);
    const [x,y]=[[.26,1],[1,.06],[-.18,-1],[-1,.08]][cue.seat];
    const dx=cue.seat===0 && Number.isFinite(cue.originX)
      ? Math.max(-reach*.75,Math.min(reach*.75,(cue.originX-rect.left-rect.width/2)*.42)) : x*reach;
    target.style.setProperty('--discard-x',dx+'px');
    target.style.setProperty('--discard-y',(y*reach)+'px');
    target.style.setProperty('--discard-ms',cue.duration+'ms');
    target.style.setProperty('--discard-delay',-elapsed+'ms');
    const hand=document.createElement('span');
    hand.className='discard-fx';
    hand.dataset.seat=String(cue.seat);
    hand.dataset.riverIndex=String(cue.index);
    hand.setAttribute('aria-hidden','true');
    target.classList.add('discard-moving');
    target.appendChild(hand);
    cue.target=target;
    cue.hand=hand;
  }
  function present(before,state,speed){
    const last=state.lastDiscard;
    if(!last || state.result)return;
    const {seat}=last, river=state.players[seat].river;
    if(river.length!==before.players[seat].discards+1)return;
    const index=river.length-1, entry=river[index];
    if(entry.called || entry.tile!==last.tile)return;
    clear();
    const contact=()=>{
      app.sound('discard');
      if(seat===0)app.feedback('discard');
    };
    if(app.motionEnabled){
      const duration=Math.round((entry.tsumogiri ? 365 : 440) * (speed===2 ? .60 : 1));
      cue={seat,index,tsumogiri:entry.tsumogiri,originX:before.originX,duration,start:performance.now(),
        selector:'.m-river[data-inspect="'+seat+'"] .m-last-cut[data-river-index="'+index+'"]'};
      refresh();
      if(cue){
        contactTimer=setTimeout(contact,duration*.43);
        endTimer=setTimeout(clear,duration);
        return;
      }
    }
    contact();
  }
  return {present,refresh,clear};
})();

/* Present public table events once, after the engine resolves them. */
const TableFX = (() => {
  const titles = {chi:'吃',pon:'碰',ankan:'暗杠',minkan:'明杠',kakan:'加杠',
    riichi:'立直',ron:'荣和',tsumo:'自摸',nagashi:'流局满贯'};
  const families = {awai:'stars',touka:'stars',yuu:'wind',hatsumi:'wind',jun:'wind',
    shizuno:'seal',komaki:'seal',kasumi:'seal',
    aislinn:'whiteboard',sae:'monocle',toyone:'stars'};
  const wins = new Set(['ron','tsumo','nagashi']);
  function winTier(result){
    const base=result?.scoring?.base||0;
    if(base>=8000)return 5;
    if(base>=6000)return 4;
    if(base>=4000)return 3;
    if(base>=3000)return 2;
    return base>=2000?1:0;
  }
  const inbox = [];
  let active = null, timeout = 0;
  const announce = document.createElement('div');
  announce.className = 'fx-sr';
  announce.setAttribute('role','status');
  announce.setAttribute('aria-atomic','true');
  document.body.appendChild(announce);

  function snapshot(state,sourceTile){
    const source=sourceTile && app.motionEnabled ? sourceTile.getBoundingClientRect() : null;
    return {originX:source?source.left+source.width/2:null,result:!!state.result,players:state.players.map(p=>({
      discards:p.river.length,draws:p.drawCount,used:!!p.skillUsed,skillStatus:p.skillStatus,riichi:!!p.riichi,ward:!!p.ward,calls:p.calls.map(meld=>meld.type)
    }))};
  }

  function changes(before,state){
    const result=state.result;
    if(before.result)return [];
    if(result && wins.has(result.type))
      return [{kind:result.type,seat:result.winner,tier:winTier(result),human:(result.winners||[result.winner]).includes(0)}];
    const events=[];
    state.players.forEach((p,seat)=>{
      const prev=before.players[seat];
      if(!prev.used && p.skillUsed){
        const defender=before.players.findIndex((other,i)=>i!==seat && other.ward && !state.players[i].ward);
        const blocked=defender<0?'':(CHARS.find(c=>c.id===state.players[defender].character)?.skill||'结界');
        events.push({kind:'skill',seat,blocked});
      }
      if(!prev.riichi && p.riichi)events.push({kind:'riichi',seat});
      // A promoted kan replaces a pon at the same index.
      p.calls.forEach((meld,index)=>{
        if(meld.type!==prev.calls[index])events.push({kind:meld.type,seat});
      });
    });
    return events;
  }

  function element(tag,cls,text){
    const el=document.createElement(tag);
    el.className=cls;
    if(text)el.textContent=text;
    return el;
  }

  function particles(family){
    const scene=element('span','fx-particles fx-'+family);
    scene.appendChild(element('i','fx-emblem'));
    for(let i=0;i<6;i++)scene.appendChild(element('i','fx-bit'));
    return scene;
  }

  function illustration(character){
    const frame=element('span','fx-portrait');
    frame.innerHTML=characterPortrait(character);
    return frame;
  }

  function layOut(){
    if(!active)return;
    const {node,victory}=active;
    const target=document.querySelector(victory?'#game .m-result-heading':'#game .m-table');
    if(!target){node.hidden=true;return;}
    const rect=target.getBoundingClientRect();
    if(!rect.width || !rect.height){node.hidden=true;return;}
    if(victory){
      node.hidden=false;
      node.style.width=rect.width+'px';
      node.style.height=rect.height+'px';
      node.style.left=rect.left+rect.width/2+'px';
      node.style.top=rect.top+rect.height/2+'px';
      return;
    }
    const view=window.visualViewport;
    const top=Math.max(rect.top+5,view?.offsetTop||0);
    const bottom=Math.min(rect.bottom-5,(view?.offsetTop||0)+(view?.height||window.innerHeight));
    node.style.setProperty('--fx-width',Math.min(rect.width*.88,545)+'px');
    node.style.left=rect.left+rect.width/2+'px';
    node.hidden=false;
    node.hidden=bottom-top<node.offsetHeight;
    if(node.hidden)return;
    const half=node.offsetHeight/2;
    node.style.top=(bottom-top<2*half?(top+bottom)/2:
      Math.max(top+half,Math.min(bottom-half,rect.top+rect.height*.49)))+'px';
  }

  function clear(){
    clearTimeout(timeout);
    timeout=0;
    if(active){
      active.impact?.cancel();
      active.node.remove();
    }
    active=null;
  }
  function reset(){
    inbox.length=0;
    clear();
    SkillScene.cancel();
    SkillAudio.stop();
    DiscardFX.clear();
    announce.textContent='';
  }
  function impact(kind,victory){
    if(!victory && !['riichi','minkan','ankan','kakan'].includes(kind))return null;
    const target=document.querySelector(victory?'#game .m-result-portrait':'#game .m-compass');
    if(!target?.animate)return null;
    const distance=kind==='riichi'?2:3;
    return target.animate([
      {transform:'translate(0,0)'},
      {transform:'translate('+distance+'px,-1px)',offset:.22},
      {transform:'translate(-2px,1px)',offset:.52},
      {transform:'translate(1px,0)',offset:.75},
      {transform:'translate(0,0)'}
    ],{duration:145,easing:'ease-out'});
  }
  function showNext(){
    clear();
    if(document.hidden){reset();return;}
    // At double speed, retain cues that are still relevant to the current turn.
    while(inbox.length && performance.now()-inbox[0].time>2300)inbox.shift();
    const cue=inbox.shift();
    if(!cue)return;
    const {kind,seat,character,blocked}=cue;
    const victory=wins.has(kind), skill=kind==='skill', motion=app.motionEnabled;
    const node=element('div','fx-host');
    node.setAttribute('aria-hidden','true');
    node.dataset.tableFx='';
    node.dataset.kind=kind;
    node.dataset.seat=String(seat);
    node.dataset.motion=motion?'full':'reduced';
    node.dataset.form=victory?'victory':skill?'skill':'call';
    if(blocked)node.dataset.blocked='true';
    node.style.setProperty('--fx-color',character.color);
    const family=families[character.id]||character.icon;
    node.dataset.family=family;
    if(victory){
      // The current result heading already contains the name, type and winning tile.
      node.dataset.tier=String(cue.tier);
      if(motion){
        node.appendChild(particles('victory'));
        if(cue.tier>=3)node.appendChild(particles('victory fx-echo'));
      }
    }else if(motion && skill){
      const ribbon=element('div','fx-ribbon');
      const copy=element('div','fx-title');
      const speaker=element('span','fx-byline');
      speaker.append(element('span','',character.name),element('small','',blocked?'被'+blocked+'抵消':'技能发动'));
      copy.append(speaker,element('strong','',character.skill),element('span','fx-quote',SKILL_LINES[character.id].line));
      ribbon.append(illustration(character),particles(family),copy);
      node.appendChild(ribbon);
    }else{
      const label=element('div','fx-tag');
      if(motion)label.appendChild(illustration(character));
      const copy=element('span','fx-tag-copy');
      copy.append(element('small','',character.name+(blocked?' · 被'+blocked+'抵消':'')),element('strong','',skill?character.skill:titles[kind]));
      if(skill)copy.appendChild(element('span','fx-quote',SKILL_LINES[character.id].line));
      label.appendChild(copy);
      node.appendChild(label);
    }
    active={node,victory,cue,impact:motion?impact(kind,victory):null};
    document.body.appendChild(node);
    layOut();
    timeout=setTimeout(showNext,victory?1020+cue.tier*80:skill?1650:770);
  }

  function present(before,state,speed,resume){
    const events=changes(before,state);
    const skill=events.find(cue=>cue.kind==='skill');
    // One CPU decision can include a skill, discard and riichi. Play them in
    // order without advancing the game or consuming any response opportunity.
    const finish=()=>{
      presentBoard(before,state,speed,events);
      resume();
    };
    if(!document.hidden && !state.result && skill){
      const c=CHARS.find(c=>c.id===state.players[skill.seat].character);
      if(c && app.motionEnabled && app.preferences.cutins){
        reset();
        events.splice(events.indexOf(skill),1);
        if(skill.seat===0)app.feedback('skill');
        SkillScene.play(c,{speed,blocked:skill.blocked,onEnd:finish});
        return;
      }
      if(c)SkillAudio.play(c,{speed,blocked:skill.blocked});
    }
    finish();
  }
  function presentBoard(before,state,speed,events){
    if(!document.hidden)DiscardFX.present(before,state,speed);
    const p=state.players[0];
    if(!document.hidden&&app.motionEnabled&&p.drawn!=null&&p.drawCount!==before.players[0].draws){
      const tile=document.querySelector('#game .m-handtile.m-drawn');
      tile?.animate?.([
        {transform:'translateY(-5px)',filter:'brightness(1.25)'},
        {transform:'translateY(0)',filter:'brightness(1)'}
      ],{duration:300,easing:'ease-out'});
    }
    if(!events.length || document.hidden)return;
    const spoken=[];
    for(const event of events){
      const character=CHARS.find(c=>c.id===state.players[event.seat].character)||CHARS[0];
      const {kind}=event;
      if(wins.has(kind)){
        reset();
        if(event.human)app.sound('win',event.tier);
      }
      if(event.human??(event.seat===0))app.feedback(kind==='nagashi'?'win':
        ['ankan','minkan','kakan'].includes(kind)?'kan':kind);
      // An accepted fourth riichi can end the hand immediately in an abortive draw.
      if(state.result && !wins.has(kind))continue;
      if(!wins.has(kind))spoken.push(character.name+(kind==='skill'?'发动'+character.skill:titles[kind])+(event.blocked?'，被'+event.blocked+'抵消':''));
      inbox.push({...event,character,time:performance.now()});
    }
    if(spoken.length)announce.textContent=spoken.join('。');
    if(!active)showNext();
  }

  function refresh(modal,phase){
    if(modal || phase==='over' || (phase==='result' && !active?.victory))reset();
    else {DiscardFX.refresh();layOut();}
  }
  window.addEventListener('resize',layOut,{passive:true});
  document.addEventListener('scroll',layOut,{capture:true,passive:true});
  window.visualViewport?.addEventListener('resize',layOut,{passive:true});
  new MutationObserver(()=>{
    if(!app.motionEnabled)DiscardFX.clear();
    if(active?.node.dataset.motion==='full' && !app.motionEnabled){
      inbox.unshift({...active.cue,time:performance.now()});
      showNext();
    }
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {snapshot,present,reset,refresh,winTier};
})();
