// Keep the draw, live match and ordinary save independent. The event poster,
// stories, championship finishes and tournament UI load with the table.
const CupEntry=(()=>{
  const entry=document.getElementById('nationalCup');
  function update(){
    const {cup,game,awards}=CupSave.data;
    const playing=cup?.status==='ready',won=cup?.status==='champion';
    const school=cup?RoundInfo.schools[cup.team[0]]:'';
    const progress=game?' · '+RoundInfo.stageName(game):'';
    const status=playing?Nationals.names[cup.stage]+progress:won?'全国冠军':cup?'赛程结束':'';
    document.getElementById('cupDescription').textContent=cup?SchoolArt({school}).shortName+' · '+status:'十校角逐 · 五人接力';
    document.getElementById('cupAction').textContent=playing?(game?'继续比赛':'前往赛场'):cup?'查看战报':'选择校队';
    entry.dataset.status=cup?.status||'new';
    entry.querySelectorAll('.cup-entry-steps i').forEach((node,i)=>{
      node.classList.toggle('current',cup?.stage===i);
      node.classList.toggle('passed',!!cup&&i<cup.history.length&&(i<cup.stage||won));
    });
    entry.title=awards.length?'已获得 '+awards.length+' 所学校的冠军纪念卡':'预选赛、半决赛、决赛';
  }
  function open(){
    app.sound('tap');
    app.enterTable(()=>Cup.open());
  }
  entry.onclick=open;
  update();
  return {update,open};
})();
