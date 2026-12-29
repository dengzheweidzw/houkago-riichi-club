// All projections use public points, the player's own tiles and revealed tiles.
// Never read an opponent's hand, unknown indicators or a tile in the wall.
const Targets=(()=>{
  const others=[1,2,3];
  const available=s=>!s.result && s.phase!=='over' && s.phase!=='result' &&
    (s.mode==='single'||(s.mode==='east'&&s.roundIndex===3)||(s.mode==='team'&&s.roundIndex===4));

  const defaultGoal=s=>s.mode==='team'&&Number.isInteger(s.nationalStage)?([3,2,1][s.nationalStage]||1):1;

  function summary(s,goal=defaultGoal(s)){
    const order=Game.rankOrder(s), rank=order.indexOf(0)+1;
    // A qualifying team measures its cushion against the first eliminated
    // team. A team outside the cut needs to catch the last qualifier.
    if(goal!==defaultGoal(s))goal=Math.min(Math.max(1,rank-1),Number.isInteger(goal)&&goal>0?goal:1);
    const seat=order[rank<=goal?goal:goal-1];
    const gap=Math.abs(s.players[seat].score-s.players[0].score);
    const ties=Game.rankOrder(s,[0,0,0,0]);
    return {rank,goal,seat,gap,tieWins:ties.indexOf(0)<ties.indexOf(seat),order};
  }

  // Base-point ladder for a generic hand, not a prediction of the current
  // hand. 20-fu pinfu tsumo and 25-fu pairs have the same base as 40/50 fu
  // at one fewer han. Keep the most common example for each price.
  function ladder(tsumo,declared){
    const rows=new Map();
    for(let han=1;han<=4;han++){
      for(let fu=30;fu<=110;fu+=10){
        const base=fu*2**(han+2);
        if(base>=2000)break;
        // A 30-fu closed ron also scores pinfu. A 110-fu tsumo needs
        // multiple yaku and cannot be made with a closed hand.
        if(declared&&han<declared+Number(tsumo||fu===30))continue;
        if(tsumo&&fu===110&&(declared||han===1))continue;
        rows.set(base,{base,han,fu,label:han+'番'+fu+'符'});
      }
    }
    const limits=[
      {base:2000,label:'满贯'},{base:3000,label:'跳满'},
      {base:4000,label:'倍满'},{base:6000,label:'三倍满'}
    ];
    // Four winds, four concealed triplets on a single wait, all honours
    // and four kans can stack to six units under this table's rules.
    for(let n=1;n<=6;n++)limits.push({base:8000*n,label:(n===1?'':n+'倍')+'役满'});
    return [...rows.values()].sort((a,b)=>a.base-b.base).concat(limits);
  }
  const prices=[0,1,2].map(n=>[ladder(false,n),ladder(true,n)]);

  function project(s,winner,from,score){
    const tsumo=from===null;
    // Current scores already reflect accepted deposits. A future declaration
    // by the winner costs 1,000 and returns it, so it cancels out here.
    const delta=Game.winDelta(s,winner,score.base,tsumo,from);
    const scores=s.players.map((p,i)=>p.score+delta[i]);
    const order=Game.rankOrder(s,scores);
    const final=s.mode!=='east'||scores.some(n=>n<0)||winner!==s.dealer||order[0]===winner;
    const hand=delta[winner]-300*s.honba-1000*s.sticks;
    const share=delta.map((d,i)=>i===winner||d===0?0:-d-s.honba*(tsumo?100:300));
    const label=score.label||score.limit||score.han+'番'+score.fu+'符';
    // rank and gain are always from the local player's perspective, even
    // when estimating the risk of dealing into another player's hand.
    return {winner,from,hand,share,label,gain:delta[0],rank:order.indexOf(0)+1,delta,final};
  }

  function plan(s,goal){
    const status=summary(s,goal);
    function minimum(winner,from){
      const p=s.players[winner],declared=p.doubleRiichi?2:p.riichi?1:0;
      for(const score of prices[declared][Number(from===null)]){
        // For a nondealer, even two concealed terminal kans, a ron
        // triplet and a value pair stop at 100 fu. Reaching 110 needs
        // another concealed triplet (two han) or three kans (two han).
        if(score.fu===110&&winner!==s.dealer&&(declared||score.han===1))continue;
        const row=project(s,winner,from,score);
        if(winner===0?row.rank<=status.goal:row.rank>status.goal)return row;
      }
      return null;
    }
    return {...status,ron:others.map(seat=>minimum(0,seat)),tsumo:minimum(0,null),
      risk:status.rank<=status.goal?others.map(seat=>minimum(seat,0)):[]};
  }

  // shape is the same post-discard (or pre-draw) hand as the wait panel.
  // Ura is never known in advance. Situational yaku are only counted when
  // the win is already available, never in hypothetical future draws.
  function waits(s,shape,withRiichi=false){
    const p=s.players[0],declaration=withRiichi&&!p.riichi;
    if(!shape?.tiles.length)return [];
    if(declaration&&(shape.discard==null||p.score<1000||p.drawn==null||s.wall.length<4||
       p.calls.some(m=>m.type!=='ankan')||p.forbid.includes(shape.discard)))return [];
    const seen=Game.visible(s,0);
    const ctx={seat:Game.seatWind(s,0),round:0,dora:s.dora,riichi:p.riichi||declaration,
      doubleRiichi:p.doubleRiichi||(declaration&&!p.river.length&&!s.interrupted)};
    const pending=s.phase==='react'&&s.pending?.seat!==0?s.pending:null;
    // A kan in the robbing window has been announced but not yet put in calls.
    if(pending?.kan)seen[pending.tile]+=pending.kan==='ankan'?4:1;
    const furiten=shape.furiten||p.furiten||p.riichiFuriten||
      shape.tiles.includes(shape.discard)||p.river.some(d=>shape.tiles.includes(d.tile));
    const fourthKan=s.kans.length===4&&new Set(s.kans).size>1;
    const fourReady=declaration&&others.every(seat=>s.players[seat].riichi);
    const future=s.wall.length>0&&!fourthKan&&!fourReady;
    return shape.tiles.map(tile=>{
      const count=Math.max(0,4-seen[tile]);
      const full=shape.hand.concat(tile);
      const draw=shape.discard==null&&p.drawn===tile&&s.phase==='discard'&&s.turn===0;
      const offered=pending?.tile===tile;
      const live=future&&count>0;
      const tsumoCtx=draw?{
        ...ctx,tsumo:true,ippatsu:p.ippatsu,rinshan:p.rinshanDraw,last:!s.wall.length&&!p.rinshanDraw,
        firstWin:!s.interrupted&&p.drawCount===1&&!p.river.length?(s.dealer===0?'tenhou':'chiihou'):null
      }:{...ctx,tsumo:true};
      const tsumoScore=(live||draw)&&Rules.score(full,p.calls,tile,tsumoCtx);
      const ronScore=!furiten&&live&&Rules.score(full,p.calls,tile,ctx);
      // A last visible copy can still be won right now, even if the usual
      // hand would have no yaku. Only that payer gets situational yaku.
      const ron=others.map(seat=>{
        let score=ronScore;
        if(offered&&!furiten&&seat===pending.seat){
          score=Rules.score(full,p.calls,tile,{...ctx,ippatsu:p.ippatsu,
            chankan:pending.kan==='kakan',last:!pending.kan&&!s.wall.length});
          if(pending.kan==='ankan'&&!score?.yaku.some(([name])=>name.startsWith('国士无双')))score=null;
        }
        return score?project(s,0,seat,score):null;
      });
      return {tile,count,ron,tsumo:tsumoScore?project(s,0,null,tsumoScore):null};
    });
  }
  return {available,defaultGoal,summary,plan,waits};
})();
