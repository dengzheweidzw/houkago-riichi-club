// Recompute from lifetime counters only. No recent-game window, current streak,
// active squad or "latest victory" score may revoke a medal on the next deal.
const Mastery = (() => {
  const thresholds=[0,10,50,120,240,400,650,1000,1500,2200,3200];
  const titles=['未出场','初次同桌','社团新人','常驻队员','默契搭档','校队主力','王牌选手','赛场名将','全国强手','巅峰雀士','终身挚友'];
  function level(stats={}){
    const {hands=0,wins=0,applied=0}=stats;
    const xp=10*hands+15*wins+5*applied;
    let n=0;
    while(xp>=thresholds[n+1])n++;
    return {level:n,xp,floor:thresholds[n],next:thresholds[n+1]??null,title:titles[n]};
  }

  // A school challenge asks the player to win a hand with every member.
  // Store only the school and the title here so squad membership follows the roster.
  const schools=[
    ['清澄高校','社团日志'],['龙门渕高校','月下聚光灯'],['风越女子高校','迎风五人'],
    ['阿知贺女子学院','山顶重聚'],['白糸台高校','白糸台列阵'],['千里山女子高校','远望千里'],
    ['鹤贺学园','五人同车'],['永水女子高校','五色结绳'],['姬松高校','浪速合拍'],['宫守女子高校','画里有你']
  ];
  function achievements(data={},awards=[],archive={}){
    const {roles={},ranks=[0,0,0,0],career={},collection={}}=data;
    const roster=ROSTER.map(c=>({...roles[c.id],id:c.id,school:c.school,name:c.name,playstyle:c.playstyle,level:level(roles[c.id]).level}));
    const count=filter=>roster.filter(filter).length;
    const breadth=(field,filter)=>new Set(roster.filter(filter).map(c=>c[field])).size;
    const yaku=name=>collection[name]?.count||0;
    const medals=[];
    let group;
    const add=(id,title,desc,value=0,target=1,hidden=false)=>{
      medals.push({id,group,title,desc,value,target,earned:value>=target,hidden});
    };
    const set=(id,title,names,hidden=false)=>{
      const list=names.split('、');
      add(id,title,'分别达成'+names,list.filter(name=>yaku(name)>0).length,list.length,hidden);
    };
    group='牌桌足迹';
    add('sit','入部申请','完成第 1 小局',data.hands);
    add('practice','放学后的约定','累计完成 100 小局',data.hands,100);
    add('thousand','千局手记','累计完成 1,000 小局',data.hands,1000);
    add('finish','有始有终','完整打完 1 场比赛',data.matches);
    add('season','常驻牌桌','完整打完 50 场比赛',data.matches,50);
    add('first','登上首位','以第一名完赛',ranks[0]);
    add('podium','前二常客','累计 20 场名列前二',ranks[0]+ranks[1],20);
    add('gold','金牌常客','累计 30 场获得第一',ranks[0],30);
    add('triple','三连冠','连续 3 场获得第一',data.longest,3);
    add('streak','势不可挡','连续 5 场获得第一',data.longest,5,true);

    group='和牌纪录';
    add('win','初次和牌','第一次和牌',data.wins);
    add('century','百次和牌','累计和牌 100 次',data.wins,100);
    add('tsumo','手到牌来','累计自摸 10 次',career.tsumo,10);
    add('ron','正中听口','累计荣和 10 次',career.ron,10);
    add('eight','单局八千点','单次和牌达到 8,000 点',data.best,8000);
    add('sixteen','打点翻倍','单次和牌达到 16,000 点',data.best,16000);
    add('thirtytwo','一锤定音','单次和牌达到 32,000 点',data.best,32000);
    add('million','百万点纪念','累计和牌点数达到 1,000,000 点',data.points,1000000);
    add('comeback','终局翻盘','末局逆转至少 4,000 点差夺冠',career.comeback,4000);
    add('upset','奇迹逆转','末局逆转至少 12,000 点差夺冠',career.comeback,12000,true);

    group='役种研习';
    add('book','图鉴初成','点亮 10 种役',Object.keys(collection).length,10);
    add('library','博闻强记','点亮 30 种役',Object.keys(collection).length,30);
    set('basic','门前的功课','立直、平和、断幺九、门前清自摸和');
    set('dragons','三元齐聚','役牌·白、役牌·发、役牌·中');
    set('winds','八面来风','自风牌、场风牌');
    set('pairs','对子收藏家','七对子、对对和');
    set('straight','顺子练习曲','三色同顺、一气通贯、一杯口');
    set('flush','一色到底','混一色、清一色');
    set('terminals','两端相逢','混全带幺九、纯全带幺九、混老头');
    set('cups','举杯再会','一杯口、二杯口',true);

    group='和牌时机';
    add('declaration','千点宣言','累计宣言立直 10 次',data.riichi,10);
    add('open','鸣牌节奏','累计 10 小局有副露',data.called,10);
    add('fast','速攻开场','在自己的前 5 摸内自摸',Number(career.fastest>0&&career.fastest<=5));
    add('double-riichi','开局亮剑','达成两立直',yaku('两立直'));
    add('ippatsu','一击即中','达成一发',yaku('一发'));
    add('rinshan','杠后的花','达成岭上开花',yaku('岭上开花'));
    add('chankan','抢先一步','达成抢杠',yaku('抢杠'));
    add('last','最后一张','达成海底摸月或河底捞鱼',yaku('海底摸月')+yaku('河底捞鱼'));
    set('last-pair','水月相映','海底摸月、河底捞鱼',true);
    add('nagashi','独行牌河','达成流局满贯',yaku('流局满贯'),1,true);

    group='役满挑战';
    add('yakuman','役满达成','达成一次役满（不含累计役满）',Number(data.topYakuman>=1));
    add('double','复合或双倍','单次和牌达到 2 倍役满',data.topYakuman,2);
    add('counted','积少成多','达成累计役满',yaku('累计役满'));
    add('hat-trick','役满常客','累计达成 3 次役满（不含累计役满）',career.yakuman,3);
    add('kokushi','十三幺九','达成国士无双或国士无双十三面',yaku('国士无双')+yaku('国士无双十三面'));
    add('ankou','深藏不露','达成四暗刻或四暗刻单骑',yaku('四暗刻')+yaku('四暗刻单骑'));
    add('daisangen','三龙聚首','达成大三元',yaku('大三元'));
    add('honors','风云际会','达成小四喜、大四喜或字一色',yaku('小四喜')+yaku('大四喜')+yaku('字一色'));
    add('opening','天地之间','达成天和或地和',yaku('天和')+yaku('地和'),1,true);
    add('stack','三倍奇迹','单次和牌达到 3 倍役满',data.topYakuman,3,true);

    group='雀士默契';
    const played=c=>c.hands>0, won=c=>c.wins>0;
    const highest=Math.max(...roster.map(c=>c.level));
    add('rotation','换人上场','让 5 位不同雀士各打完至少一小局',count(played),5);
    add('campus','十校交流','每所学校至少有 1 人出场',breadth('school',played),10);
    add('complete','全员签到','50 位雀士全部出场',count(played),50);
    add('style','各有所长','四种打法各有至少 1 人和牌',breadth('playstyle',won),4);
    add('ensemble','十校开花','每所学校至少有 1 人和牌',breadth('school',won),10);
    add('partner','默契初成','任一雀士熟练度达到 4 级',highest,4);
    add('ace','信赖王牌','任一雀士熟练度达到 6 级',highest,6);
    add('bond','终身挚友','任一雀士熟练度达到 10 级',highest,10);
    add('quintet','五人主力','有 5 位雀士熟练度达到 5 级',count(c=>c.level>=5),5);
    add('all-won','五十人合影','50 位雀士都至少和牌 1 次',count(won),50,true);

    group='技能研习';
    const active=c=>c.applied>0;
    add('skill','第一次发动','首次发动主动技能',data.activated);
    add('applied','心想事成','主动技能生效 10 次',data.applied,10);
    add('skills','百炼成钢','主动技能生效 100 次',data.applied,100);
    add('specialist','拿手绝技','同一位雀士的主动技能生效 20 次',Math.max(...roster.map(c=>c.applied||0)),20);
    add('variety','四种解法','四种打法各有至少 1 人的主动技能生效',breadth('playstyle',active),4);
    add('clubs','校际切磋','十校各有至少 1 人的主动技能生效',breadth('school',active),10);
    const pair=(id,title,a,b,hidden=false)=>{
      const duo=roster.filter(c=>c.id===a||c.id===b);
      add(id,title,duo.map(c=>c.name).join('、')+'的主动技能各生效至少 1 次',duo.filter(active).length,2,hidden);
    };
    pair('sisters','姐妹同行','saki','teru');
    pair('warmth','温暖的宝库','kuro','yuu');
    pair('foresight','看见下一巡','toki','ryuuka');
    pair('seal','双重封印','shizuno','sae',true);

    group='校队集结';
    schools.forEach(([school,title],i)=>{
      const team=roster.filter(c=>c.school===school);
      add('school-'+i,title,school+'的 5 位雀士各和牌至少 1 次',team.filter(won).length,5);
    });

    group='校际赛事';
    const entries=archive.schools||[];
    // Older saves may preserve a trophy without the corresponding event.
    // A trophy proves a completed final, but may also be in the archive.
    const knownSchools=new Set([...entries.filter(s=>s.played>0),...awards].map(s=>s.school)).size;
    const championships=awards.reduce((sum,a)=>sum+a.wins,0);
    add('team','校际冠军','在团体战中获得第一',data.teamFirst);
    add('finish-cup','全国初行','完成一届全国大赛',Number(knownSchools>0));
    add('semis','突破预选','打进半决赛并完成本届比赛',Number(championships>0||entries.some(s=>s.best>0&&s.best<=5)));
    add('final','决赛舞台','完成全国大赛决赛',Number(championships>0||entries.some(s=>s.finals>0)));
    add('champion','全国冠军','在全国大赛中夺冠',championships);
    add('travel','十校征程','带领 10 所学校各打完至少一届全国大赛',knownSchools,10);
    add('repeat','重返巅峰','同一所学校累计 2 次全国夺冠',Math.max(0,...awards.map(a=>a.wins)),2);
    add('five-cups','五冠荣光','累计获得 5 次全国冠军',championships,5);
    add('diverse','群星闪耀','带领 3 所不同学校夺得全国冠军',awards.length,3);
    add('all-cups','十校制霸','带领全部 10 所学校夺得全国冠军',awards.length,10,true);
    return medals;
  }
  return {level,achievements,xpFor:n=>thresholds[n]};
})();
