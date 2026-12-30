// Loaded with the table pack so the lobby can still start without any
// portraits, galleries or tournament archives being opened.
const CareerUI=(()=>{
  const destinations={home:'总览',players:'熟练度',medals:'成就',hall:'役满馆',events:'全国赛'};
  const modes={standard:'标准',classic:'经典',super:'超能力'};
  const places=['—','冠军','亚军','季军','第四名','半决赛止步','预选赛止步'];
  const players=new Map(CHARS.map(c=>[c.id,c]));
  const bySchool=Nationals.orders.map(t=>players.get(t[0]).school);
  const byName=id=>players.get(id).name;
  const style=c=>'--accent:'+SchoolArt(c).color+';--shade:'+SchoolArt(c).dark;
  const tip=text=>'<p class="life-tip">'+text+'</p>';
  const crest=c=>'<i class="life-seal">'+SchoolArt(c).crest+'</i>';
  const img=c=>window.onlineArt?'<img alt="" loading="lazy" src="assets/'+c.id+'-mini.webp">':characterPortrait(c);
  const link=(key,label)=>'<button type="button" data-life="'+key+'">'+label+'</button>';
  const bar=(v,total)=>'<span class="life-bar"><i style="width:'+(v>=total?100:Math.max(0,Math.min(99,Math.floor(100*v/total))))+'%"></i></span>';
  const xpBar=t=>bar(t.xp-t.floor,t.next?t.next-t.floor:0);
  const xpText=t=>t.next?'再得 '+(t.next-t.xp)+' 经验升级':'熟练度已满';
  const head=(title,count='')=>'<div class="life-head"><h3>'+title+'</h3><span>'+count+'</span></div>';
  const badge='<svg viewBox="0 0 32 36" fill="none" aria-hidden="true"><path d="m9 22-2 12 9-5 9 5-2-12" stroke="currentColor" stroke-width="2"/><path d="M16 1 27 7v13l-11 6L5 20V7Z" fill="currentColor" opacity=".2"/><path d="M16 1 27 7v13l-11 6L5 20V7Z" stroke="currentColor" stroke-width="1.5"/><path d="m16 6 2 5 5 .6-4 3.5 1 5-4-2.7-4 2.7 1-5-4-3.5 5-.6Z" fill="currentColor"/></svg>';
  const empty=(title,copy)=>'<div class="life-empty">'+badge+'<strong>'+title+'</strong>'+tip(copy)+'</div>';
  const choose=(key,label,items,selected)=>'<select data-filter="'+key+'" aria-label="'+label+'">'+
    items.map((text,i)=>'<option value="'+i+'"'+(i===selected?' selected':'')+'>'+text+'</option>').join('')+'</select>';
  const schoolFilter=i=>choose('school','筛选学校',['全部学校',...bySchool],i);
  const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
  function mount(root,body,data,tools,initial){
    const {escape:esc,tile,points:num,medals,dateLabel:date,recent=[]}=tools;
    const c=data.career,earned=medals.filter(m=>m.earned).length;
    const groups=[...new Set(medals.map(m=>m.group))];
    const roster=CHARS.map(p=>({p,stats:data.roles[p.id],t:Mastery.level(data.roles[p.id])}))
      .sort((a,b)=>b.t.xp-a.t.xp);
    const used=roster.filter(r=>r.t.level>0).length;
    const totals=CupSave.archive(false).schools;
    const played=totals.reduce((n,r)=>n+r.played,0);
    const titles=CupSave.awards.reduce((n,r)=>n+r.wins,0);
    let view=initial||'home',page=0,school=0,filter=0,sort=0,archive;
    function paginate(items,n,render,none){
      if(!items.length)return none;
      const count=Math.ceil(items.length/n);
      const controls=count>1?'<div class="life-pages"><button data-step="-1"'+(!page?' disabled':'')+'>上一页</button>'+
        '<span aria-live="polite">'+(page+1)+' / '+count+'</span><button data-step="1"'+(page+1>=count?' disabled':'')+'>下一页</button></div>':'';
      return render(items.slice(page*n,page*n+n))+controls;
    }
    function home(){
      const {p,t}=used?roster[0]:roster.find(r=>r.p.id===app.preferences.lineup?.[0])||roster[0];
      const banner='<div class="life-hero" style="'+style(p)+'"><div>'+
        '<small>'+crest(p)+(used?'最高熟练度':'首局搭档')+' · '+p.school+'</small>'+
        '<strong>'+p.name+' <em>Lv.'+t.level+'</em></strong>'+
        '<div><b>'+t.title+'</b>　'+num(t.xp)+' 经验</div>'+xpBar(t)+
        '<small>'+xpText(t)+'</small></div><button data-gallery="'+p.id+'" aria-label="查看'+p.name+'立绘">'+characterPortrait(p)+'</button></div>';
      const box=(k,v,label)=>link(k,'<strong>'+v+'</strong><small>'+label+' ›</small>');
      const quick='<div class="life-quick">'+box('players',used+'<i> / 50</i>','已出场')+box('medals',earned+'<i> / '+medals.length+'</i>','成就')+
        box('hall',num(c.yakuman+c.counted),'役满和牌')+box('events',num(titles),'全国冠军')+'</div>';
      const info=(k,name,value,sub)=>{
        const at=['gain','quick','fastest','comeback'].includes(k)?c[k+'Info']:null;
        return '<div><dt>'+name+'</dt><dd>'+value+'</dd><small>'+ (at?byName(at.role)+' · '+date(at.at):sub)+'</small></div>';
      };
      const record=head('个人最佳',num(data.hands)+' 小局 · '+num(data.matches)+' 场完赛')+
        '<dl class="life-bests">'+info('best','最高和牌点',data.best?num(data.best):'—','不含本场和供托')+
        info('gain','单局最高净得',c.gain?'+'+num(c.gain):'—','按本局前后点差计算')+
        info('fastest','最快自摸',c.fastest?'第 '+c.fastest+' 摸':'—','按本人摸牌次数计算')+
        info('quick','最快和牌',c.quick?'第 '+c.quick+' 巡':'—','自家舍牌数加一')+
        info('bestRun','最长连和',c.bestRun?num(c.bestRun)+' 局':'—','连续和牌的小局数')+
        info('comeback','末局逆转点差',c.comeback?num(c.comeback):'—','末局追上首位并夺冠')+'</dl>'+
        '<div class="life-streak">自摸 '+num(c.tsumo)+' 次　荣和 '+num(c.ron)+' 次　最长连冠 '+num(data.longest)+' 场</div>';
      const next=medals.filter(m=>!m.earned&&!m.hidden).sort((a,b)=>b.value/b.target-a.value/a.target).slice(0,2);
      return banner+quick+record+(c.legacyHands?tip('已继承旧版 '+num(c.legacyHands)+' 小局战绩。净得、逆转、速度与连和等新纪录从更新后统计。'):'')+
        (next.length?head('下一枚勋章',link('medals','全部成就 ›'))+medalList(next):head(earned===medals.length?'全部成就已达成':'还剩 '+(medals.length-earned)+' 枚隐藏勋章',link('medals','查看勋章 ›')));
    }
    function characters(){
      const rows=roster.filter(({p})=>!school||p.school===bySchool[school-1]);
      if(sort===1)rows.sort((a,b)=>(b.stats?.hands||0)-(a.stats?.hands||0));
      if(sort===2)rows.sort((a,b)=>a.t.xp-b.t.xp);
      const render=items=>'<div class="life-roster">'+items.map(({p,stats:r,t})=>
        '<button data-gallery="'+p.id+'" data-level="'+t.level+'" style="'+style(p)+'">'+img(p)+'<span><b>'+p.name+' <em>Lv.'+t.level+' · '+t.title+'</em></b>'+
        '<small>'+SchoolArt(p).shortName+' · '+num(t.xp)+' 经验 · '+xpText(t)+'</small>'+xpBar(t)+
        '<small>'+(r?num(r.hands)+' 局 · 和牌 '+pct(r.wins,r.hands)+' · 技能生效 '+r.applied+'/'+r.activated:'尚未出场 · '+p.skill)+'</small></span></button>').join('')+'</div>';
      return head('雀士熟练度','出场 '+used+' / 50')+
        tip('每小局 +10 经验，和牌 +15，主动技能生效 +5。最高 10 级。点头像查看立绘和技能。')+
        '<div class="life-filters">'+schoolFilter(school)+choose('sort','排序方式',['熟练度从高到低','出场次数最多','熟练度从低到高'],sort)+'</div>'+
        paginate(rows,10,render,'');
    }
    function medalList(list){
      return '<div class="life-medals">'+list.map(m=>{
        const locked=m.hidden&&!m.earned;
        return '<article class="'+(m.earned?'earned':locked?'secret':'')+'">'+badge+'<div><b>'+
          (locked?'隐藏成就':m.title)+'<em>'+(m.earned?(m.hidden?'隐藏 · 已达成':'已达成'):locked?'？':num(m.value)+' / '+num(m.target))+'</em></b>'+
          '<small>'+(locked?'达成后揭晓条件':m.desc)+'</small>'+(!locked&&!m.earned?bar(m.value,m.target):'')+'</div></article>';
      }).join('')+'</div>';
    }
    function wall(){
      const list=medals.filter(m=>(!filter||m.group===groups[filter-1])&&[true,m.earned,!m.earned,m.hidden][sort]);
      const newly=medals.filter(m=>m.earned&&recent.includes(m.title));
      return (newly.length&&!sort&&!filter&&!page?head('本次解锁',newly.length+' 项')+medalList(newly):'')+head('成就手册',earned+' / '+medals.length+' 已达成')+bar(earned,medals.length)+
        '<div class="life-filters">'+choose('filter','成就分类',['全部分类',...groups],filter)+
        choose('sort','完成状态',['全部状态','已达成','未达成','隐藏成就'],sort)+'</div>'+
        paginate(list,10,medalList,tip('这组筛选下暂无成就。'));
    }
    function hall(){
      const rows=c.hall.filter(w=>[true,Career.units(w)===1,Career.units(w)>=2,Career.units(w)===0][filter]);
      const render=items=>items.map(w=>{
        const p=players.get(w.role);
        const hand=w.hand.map(tile).join('')+w.melds.map(g=>'<span class="rec-meld">'+g.map(tile).join('')+'</span>').join('');
        return '<article class="life-hand" style="'+style(p)+'"><header>'+img(p)+'<div><b>'+esc(w.limit)+(w.han&&w.limit==='累计役满'?' · '+w.han+' 番':'')+'</b>'+
          '<small>'+p.name+' · '+date(w.at)+'</small></div><strong>'+num(w.points)+' 点<small>'+(w.type==='tsumo'?'自摸':'荣和')+'</small></strong></header>'+
          '<div class="rec-tiles">'+hand+'<span class="rec-winning">'+tile(w.tile)+'</span></div>'+
          '<b>'+w.yaku.map(name=>'<span>'+esc(name)+'</span>').join(' · ')+'</b><small>'+esc(w.stage)+'</small></article>';
      }).join('');
      return head('役满纪念馆',data.topYakuman?'最高 '+data.topYakuman+' 倍役满':'和牌后自动收藏')+
        '<div class="life-filters"><span>役满 '+num(c.yakuman)+' 次 · 累计役满 '+num(c.counted)+' 次</span>'+
        choose('filter','役满类型',['全部牌型','单倍役满','双倍及以上','累计役满'],filter)+'</div>'+
        (c.legacyHands?tip('旧版仅补录图鉴中可确认的首次牌型。累计役满次数沿用原图鉴。'):'')+
        (c.hall.length?tip('粉框标出和牌张，复合役满只记一手。保留最近 '+Career.limit+' 手。'):'')+
        paginate(rows,5,render,empty('等待第一手'+['役满','单倍役满','双倍或复合役满','累计役满'][filter],'达成后会在这里留下和牌张、整手牌型、得分和出场雀士。'));
    }
    function eventCard({cup,at,teams}){
      const p=players.get(cup.team[0]),name=p.school,final=cup.history.at(-1).main;
      const rank=final.findIndex(r=>r.school===name);
      const title=places[cup.stage===2?rank+1:6-cup.stage];
      const table=rows=>'<ol>'+rows.map(r=>'<li'+(r.school===name?' class="mine"':'')+'>'+r.school+'<b>'+num(r.score)+'</b></li>').join('')+'</ol>';
      return '<details class="life-event" style="'+style(p)+'"><summary>'+crest(p)+'<span><b>'+name+'</b><small>'+(at?date(at):'旧存档 · 日期未知')+
        ' · '+modes[cup.skillMode]+'</small></span><span><strong>'+title+'</strong><small>'+num(final[rank].score)+' 点</small></span></summary>'+
        cup.history.map((r,i)=>'<section><b>'+Nationals.names[i]+' · 本桌第 '+(r.main.findIndex(t=>t.school===name)+1)+' 位</b>'+
          '<p>'+(teams[i]?teams[i].map(byName).join(' → '):'旧版未记录本轮阵容')+'</p>'+table(r.main)+
          (r.other.length?'<details><summary>另一桌 · 模拟赛果</summary>'+table(r.other)+'</details>':'')+'</section>').join('')+
        '<small>赛事种子　'+esc(cup.seed)+'</small></details>';
    }
    function events(){
      archive??=CupSave.archive();
      const rows=archive.entries.filter(e=>!school||players.get(e.cup.team[0]).school===bySchool[school-1]);
      const difference=totals.reduce((a,r)=>a+r.wins,0)!==titles;
      const table='<table><thead><tr><th>校队</th><th>完赛</th><th>决赛</th><th>夺冠</th><th>夺冠率</th><th>最佳</th></tr></thead><tbody>'+
        totals.map(r=>'<tr><th>'+SchoolArt(r).shortName+'</th><td>'+r.played+'</td><td>'+r.finals+'</td><td>'+r.wins+'</td><td>'+pct(r.wins,r.played)+'</td><td>'+
          places[r.best].replace('止步','')+'</td></tr>').join('')+'</tbody></table>';
      return head('全国大赛史',num(played)+' 届有记录 · '+num(titles)+' 次夺冠')+
        (difference?tip('夺冠总数含旧版奖杯。下表仅按有完整赛果的赛事计算。'):'')+
        '<details class="life-teams"><summary>各校战绩与夺冠率</summary>'+table+'</details>'+
        '<div class="life-filters"><b>历届战报</b>'+schoolFilter(school)+'</div>'+
        tip('每届结束后自动归档。保留最近 100 届详情，更早的成绩计入校队统计。')+
        paginate(rows,6,items=>items.map(eventCard).join(''),empty('还没有完赛记录','带领校队打完一届全国大赛，就能回看每轮阵容和两桌排名。'));
    }
    const pages={home,players:characters,medals:wall,hall,events};
    function render(focus){
      root.innerHTML='<div class="life-tabs" role="group" aria-label="生涯栏目">'+Object.keys(destinations).map(k=>
        '<button data-life="'+k+'" aria-pressed="'+(view===k)+'">'+destinations[k]+'</button>').join('')+'</div>'+pages[view]();
      body.scrollTop=0;
      if(focus)root.querySelector(focus)?.focus({preventScroll:true});
    }
    root.onclick=e=>{
      const b=e.target.closest('button');
      if(!b||b.disabled)return;
      if(b.dataset.life){
        view=b.dataset.life;
        page=school=sort=filter=0;
        render('[data-life="'+view+'"]');
      }else if(b.dataset.step){
        page+=Number(b.dataset.step);
        render('[data-life="'+view+'"]');
      }
    };
    root.onchange=e=>{
      const name=e.target.dataset.filter;
      if(!name)return;
      const value=Number(e.target.value);
      if(name==='school')school=value;
      if(name==='filter')filter=value;
      if(name==='sort')sort=value;
      page=0;
      render('[data-filter="'+name+'"]');
    };
    render();
  }
  return {mount};
})();
