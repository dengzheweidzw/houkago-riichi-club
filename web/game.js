window.onlineArt=true;
const ROSTER = [
  {id:'saki',playstyle:'摸牌强化',name:'宫永咲',jp:'宮永 咲',rom:'SAKI',skill:'岭上之花',school:'清澄高校',desc:'发动后，下次开杠时从剩余岭上牌中优先摸取可和牌或更有利的一张。',color:'#ffa2ac',icon:'flower'},
  {id:'nodoka',playstyle:'牌效进攻',name:'原村和',jp:'原村 和',rom:'NODOKA',skill:'数字演算',school:'清澄高校',desc:'分析手牌与明牌，指出推荐舍牌，并显示打出后的向听数和有效牌张数。',color:'#8addf1',icon:'scan'},
  {id:'yuuki',playstyle:'摸牌强化',name:'片冈优希',jp:'片岡 優希',rom:'YUUKI',skill:'东场速攻',school:'清澄高校',desc:'在自己的前三次舍牌前发动，下一次普通摸牌时从牌山顶三张中优先摸取有利牌。',color:'#ffcf75',icon:'bolt'},
  {id:'koromo',playstyle:'摸牌强化',name:'天江衣',jp:'天江 衣',rom:'KOROMO',skill:'海底月影',school:'龙门渕高校',desc:'牌山剩余 24 张以内时发动，下一次普通摸牌时从牌山顶至多四张中优先摸取有利牌。',color:'#c3a8fc',icon:'moon'},
  {id:'hisa',playstyle:'牌效进攻',name:'竹井久',jp:'竹井 久',rom:'HISA',skill:'恶待奇袭',school:'清澄高校',desc:'能打入听牌时，寻找尚有进张且剩余张数最少的待牌，显示对应的舍牌与待牌。',color:'#f193ad',icon:'flower'},
  {id:'mako',playstyle:'防守控场',name:'染谷真子',jp:'染谷 まこ',rom:'MAKO',skill:'牌谱追忆',school:'清澄高校',desc:'手中出现对手舍过的牌时，比较三家牌河，推荐对最多家属现物的舍牌。',color:'#82d7a8',icon:'scan'},
  {id:'mihoko',playstyle:'读牌情报',name:'福路美穗子',jp:'福路 美穂子',rom:'MIHOKO',skill:'开眼观局',school:'风越女子高校',desc:'观察领先对手手牌中最多的数牌花色及张数，建议避开该花色的高效率舍牌。',color:'#7ed3ef',icon:'scan'},
  {id:'kana',playstyle:'摸牌强化',name:'池田华菜',jp:'池田 華菜',rom:'KANA',skill:'逆境反击',school:'风越女子高校',desc:'点数处于末位（含并列）时发动。下次普通摸牌从山顶五张寻找最高打点的和牌，否则取较有利牌。',color:'#ffc486',icon:'bolt'},
  {id:'shizuno',playstyle:'防守控场',name:'高鸭稳乃',jp:'高鴨 穏乃',rom:'SHIZUNO',skill:'深山结界',school:'阿知贺女子学院',desc:'余牌不超过 56 张，且对手仍有技能可用或待生效时布下结界。抵消下一次对手发动的技能，或即将生效的对手摸牌技能。',color:'#8ad598',icon:'moon'},
  {id:'ako',playstyle:'牌效进攻',name:'新子憧',jp:'新子 憧',rom:'AKO',skill:'鸣牌连携',school:'阿知贺女子学院',desc:'已有吃、碰或明杠时，分析合法舍牌和食断、役牌、染手等进攻路线；若能打入有役听牌，列出待牌。',color:'#f5a4bb',icon:'bolt'},
  {id:'kuro',playstyle:'摸牌强化',name:'松实玄',jp:'松実 玄',rom:'KURO',skill:'龙之宝库',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶六张吸引当前宝牌。有多张时优先选择有利牌，没有宝牌则照常摸牌。',color:'#ffc467',icon:'flower'},
  {id:'yuu',playstyle:'摸牌强化',name:'松实宥',jp:'松実 宥',rom:'YUU',skill:'暖色之风',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶五张选取有利的暖牌。暖牌为万子、中、135679筒与1579索。没有暖牌时照常摸牌。',color:'#ffaf89',icon:'flower'},
  {id:'teru',playstyle:'读牌情报',name:'宫永照',jp:'宮永 照',rom:'TERU',skill:'照魔镜',school:'白糸台高校',desc:'照见三位对手此刻的向听数，找出最接近和牌的一家，获得针对其牌河的舍牌建议。',color:'#f4879f',icon:'scan'},
  {id:'sumire',playstyle:'防守控场',name:'弘世堇',jp:'弘世 菫',rom:'SUMIRE',skill:'精准瞄准',school:'白糸台高校',desc:'锁定点数刚好领先自己的对手，若无人领先则锁定分数最高的对手。列出手中对她的现物并推荐一张。',color:'#abaffb',icon:'scan'},
  {id:'toki',playstyle:'读牌情报',name:'园城寺怜',jp:'園城寺 怜',rom:'TOKI',skill:'一巡先见',school:'千里山女子高校',desc:'余牌至少四张时，预看无人鸣牌或改变牌山时自己下一巡的摸牌，并据此规划舍牌。',color:'#9ccdf2',icon:'moon'},
  {id:'ryuuka',playstyle:'读牌情报',name:'清水谷龙华',jp:'清水谷 竜華',rom:'RYUUKA',skill:'双巡读势',school:'千里山女子高校',desc:'预览此刻牌山顶两张，推演接下来两家将摸到的牌，在同向听下建议切出与它们关联较少的牌。',color:'#a7e3d7',icon:'scan'},
  {id:'touka',playstyle:'读牌情报',name:'龙门渕透华',jp:'龍門渕 透華',rom:'TOUKA',skill:'聚光舞台',school:'龙门渕高校',desc:'门前清时提前查看第一张里宝牌指示牌，并获得兼顾牌效与保留潜在里宝牌的舍牌建议。',color:'#ffce81',icon:'flower'},
  {id:'momoko',playstyle:'防守控场',name:'东横桃子',jp:'東横 桃子',rom:'MOMOKO',skill:'隐形步',school:'鹤贺学园',desc:'隐藏自己的下一张舍牌，使对手无法对它吃、碰或明杠。对手仍可正常荣和。',color:'#a7a9f2',icon:'moon'},
  {id:'yumi',playstyle:'防守控场',name:'加治木由美',jp:'加治木 ゆみ',rom:'YUMI',skill:'破局读听',school:'鹤贺学园',desc:'对手立直后，读出按摸牌顺序最近的立直者此刻全部待牌，并推荐手中避开这些待牌的舍牌。',color:'#94c8db',icon:'scan'},
  {id:'jun',playstyle:'防守控场',name:'井上纯',jp:'井上 純',rom:'JUN',skill:'流势逆转',school:'龙门渕高校',desc:'余牌至少两张时，将当前牌山顶的一张移至牌山底，改变此后摸牌顺序。王牌不受影响。',color:'#91d5b7',icon:'bolt'},
  {id:'komaki',playstyle:'摸牌强化',name:'神代小莳',jp:'神代 小蒔',rom:'KOMAKI',skill:'梦中神降',school:'永水女子高校',desc:'门前清且持有至少五种幺九牌时发动。下次普通摸牌，从山顶至多五张中寻找自己手牌里还没有的幺九牌；没有则照常摸牌。',color:'#f4a6aa',icon:'moon'},
  {id:'tomoe',playstyle:'防守控场',name:'狩宿巴',jp:'狩宿 巴',rom:'TOMOE',skill:'祓禊观河',school:'永水女子高校',desc:'对手有明副露时，查看明副露组数最多的一家，优先推荐对其安全的现物，并在同向听下避开其副露的主要花色。',color:'#95c9e1',icon:'scan'},
  {id:'haru',playstyle:'牌效进攻',name:'泷见春',jp:'滝見 春',rom:'HARU',skill:'黑糖成双',school:'永水女子高校',desc:'无副露或暗杠，且手牌里至少两种牌各有两张以上时发动。比较七对子向听和未见的配对进张，推荐舍牌并列出可配成对子的单张。',color:'#d0ab82',icon:'flower'},
  {id:'hatsumi',playstyle:'摸牌强化',name:'薄墨初美',jp:'薄墨 初美',rom:'HATSUMI',skill:'北席风祭',school:'永水女子高校',desc:'下次普通摸牌在山顶至多三张中寻找客风牌，北家扩大为六张。优先把手里的客风对子凑成刻子，其次把单张凑成对子；没有客风则照常摸牌。',color:'#b9a1e9',icon:'moon'},
  {id:'kasumi',playstyle:'摸牌强化',name:'石户霞',jp:'石戸 霞',rom:'KASUMI',skill:'一色结界',school:'永水女子高校',desc:'锁定当前手牌与副露中张数最多的数牌花色，并列按万、筒、索顺序。下次普通摸牌从山顶至多五张中优先摸取该花色的有利牌。',color:'#9bc8b5',icon:'flower'},
  {id:'arata',playstyle:'摸牌强化',name:'鹭森灼',jp:'鷺森 灼',rom:'ARATA',skill:'球道全中',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶至多五张寻找能与两张手牌新组成顺子或刻子的筒子。若有多张则优先有利牌，找不到时照常摸牌。',color:'#c9abd0',icon:'bolt'},
  {id:'sera',playstyle:'牌效进攻',name:'江口夕',jp:'江口 セーラ',rom:'SERA',skill:'火力全开',school:'千里山女子高校',desc:'能打入还有未见自摸和牌张的听牌时，比较各听口含明宝牌的最高自摸打点。打点相同时优先进张更多的听法，并提示舍牌振听。',color:'#edab75',icon:'bolt'},
  {id:'awai',playstyle:'防守控场',name:'大星淡',jp:'大星 淡',rom:'AWAI',skill:'星轨偏转',school:'白糸台高校',desc:'自己的前三次舍牌前，若山顶两张让下家的向听数不同，将对下家较不利的一张放到顶端并预看它。相同时保持原顺序；之后的鸣牌可能改变摸牌者。',color:'#efc978',icon:'moon'},
  {id:'suzu',playstyle:'摸牌强化',name:'上重漫',jp:'上重 漫',rom:'SUZU',skill:'热浪爆发',school:'姬松高校',desc:'自己已舍过四张牌时可发动。下次普通摸牌从山顶至多四张中优先选能降低向听数的牌；没有进张则照常摸牌。',color:'#ffa882',icon:'bolt'},
  {id:'yuuko',playstyle:'读牌情报',name:'真濑由子',jp:'真瀬 由子',rom:'YUUKO',skill:'役牌策应',school:'姬松高校',desc:'手中有役牌对子，且同种牌仍有未见张数时，列出可碰的役牌及未见枚数，并推荐保留役牌对子的舍牌。吃碰后也可发动。',color:'#e8a9a6',icon:'scan'},
  {id:'hiroe',playstyle:'牌效进攻',name:'爱宕洋榎',jp:'愛宕 洋榎',rom:'HIROE',skill:'浪速直取',school:'姬松高校',desc:'能打入通常有役、未振听且仍有未见荣和张的听牌时，推荐未见荣和张数最多的舍牌并列出听口。门前和副露手都可用。',color:'#fac26f',icon:'bolt'},
  {id:'kinue',playstyle:'摸牌强化',name:'爱宕绢惠',jp:'愛宕 絹恵',rom:'KINUE',skill:'补位接应',school:'姬松高校',desc:'手中有同花色的两张数牌，中间隔一张时可发动。下次普通摸牌从山顶至多四张中优先选能填入嵌张的有利牌；没有则照常摸牌。',color:'#92cdaa',icon:'flower'},
  {id:'kyouko',playstyle:'防守控场',name:'末原恭子',jp:'末原 恭子',rom:'KYOUKO',skill:'攻守算盘',school:'姬松高校',desc:'对手立直后，比较牌效舍牌与立直者本人牌河里的现物，显示两种打法的向听数和未见进张。有现物时优先推荐对更多立直者安全的一张。',color:'#91bbda',icon:'scan'},
  {id:'shiromi',playstyle:'牌效进攻',name:'小濑川白望',jp:'小瀬川 白望',rom:'SHIROMI',skill:'迷手择路',school:'宫守女子高校',desc:'手里有两种以上可打的牌时，比较牌效最好的两种舍牌，分别显示向听数和未见进张枚数。',color:'#a9c6d6',icon:'moon'},
  {id:'aislinn',playstyle:'摸牌强化',name:'爱丝琳·威夏尔特',jp:'エイスリン・ウィッシュアート',rom:'AISLINN',skill:'白板绘局',school:'宫守女子高校',desc:'门前清时可发动。下次普通摸牌，从山顶至多四张中优先摸取能与手里两张数牌组成顺子的一张。没有则照常摸牌。',color:'#f5d68c',icon:'flower'},
  {id:'kurumi',playstyle:'防守控场',name:'鹿仓胡桃',jp:'鹿倉 胡桃',rom:'KURUMI',skill:'直言截断',school:'宫守女子高校',desc:'下家已有舍牌或面子时，根据手牌和明牌找出下家一定无法吃的舍牌，有候选才可发动。吃碰后也可用，仍须提防碰、杠和荣和。',color:'#f2acac',icon:'bolt'},
  {id:'sae',playstyle:'防守控场',name:'臼泽塞',jp:'臼沢 塞',rom:'SAE',skill:'独眼封印',school:'宫守女子高校',desc:'优先锁定有摸牌技能待生效的对手，其次选还未立直、未用技能的对手。同条件按下家、对家、上家选取，仅抵消此人的下一次技能发动或摸牌技能生效。',color:'#b7b4e0',icon:'scan'},
  {id:'toyone',playstyle:'摸牌强化',name:'姊带丰音',jp:'姉帯 豊音',rom:'TOYONE',skill:'先负追立',school:'宫守女子高校',desc:'有对手立直后可发动。下次普通摸牌，从山顶至多四张中优先摸取能降低向听数的牌，有和牌优先。没有进张则照常摸牌。',color:'#a9a2dc',icon:'moon'},
  {id:'hajime',playstyle:'防守控场',name:'国广一',jp:'国広 一',rom:'HAJIME',skill:'掌中变奏',school:'龙门渕高校',desc:'活牌山至少剩两张时，查看并交换山顶和山底各一张牌。原来的山底牌会成为下一张普通摸牌。',color:'#e5a4d0',icon:'flower'},
  {id:'tomoki',playstyle:'读牌情报',name:'泽村智纪',jp:'沢村 智紀',rom:'TOMOKI',skill:'终端检索',school:'龙门渕高校',desc:'按向听数和进张枚数推荐舍牌，并列出打出后能推进手牌的每一种牌及其未见枚数。',color:'#9fbdde',icon:'scan'},
  {id:'takami',playstyle:'摸牌强化',name:'涩谷尧深',jp:'渋谷 尭深',rom:'TAKAMI',skill:'收获之时',school:'白糸台高校',desc:'自己已舍过三张牌时可发动。下次普通摸牌从山顶至多六张中寻找与自己前三张舍牌同种的牌，多种命中时优先有利牌。没有则照常摸牌。',color:'#d5b588',icon:'flower'},
  {id:'seiko',playstyle:'摸牌强化',name:'亦野诚子',jp:'亦野 誠子',rom:'SEIKO',skill:'垂钓连携',school:'白糸台高校',desc:'已有明副露时可发动，吃碰后也可用。下次普通摸牌时从山顶优先摸取有利牌。当时有一组明副露可看三张，两组可看四张，三组以上可看五张。',color:'#83cbd3',icon:'bolt'},
  {id:'izumi',playstyle:'摸牌强化',name:'二条泉',jp:'二条 泉',rom:'IZUMI',skill:'抢先一步',school:'千里山女子高校',desc:'在自己的前三次舍牌前可发动。下次普通摸牌时，从山顶至多四张中优先摸取能降低向听数的二至八数牌。没有则照常摸牌。',color:'#8ed0be',icon:'bolt'},
  {id:'hiroko',playstyle:'读牌情报',name:'船久保浩子',jp:'船久保 浩子',rom:'HIROKO',skill:'对手档案',school:'千里山女子高校',desc:'有对手已舍过三张牌时，统计舍牌最多那家的手切和摸切次数。有该家的现物就优先推荐，并在候选中比较牌效。',color:'#b9b2dc',icon:'scan'},
  {id:'miharu',playstyle:'防守控场',name:'吉留未春',jp:'吉留 未春',rom:'MIHARU',skill:'现物笔记',school:'风越女子高校',desc:'读领先对手的牌河，找出既能在手里留下该家现物、又兼顾牌效的舍牌，并列出留下的现物。',color:'#a6d3eb',icon:'scan'},
  {id:'sumiyo',playstyle:'摸牌强化',name:'深堀纯代',jp:'深堀 純代',rom:'SUMIYO',skill:'稳手留字',school:'风越女子高校',desc:'手里有单张字牌且同种牌仍有未见张数时可发动。下次普通摸牌从山顶至多四张中优先摸取能把单张字牌凑成对子的一张。没有则照常摸牌。',color:'#b8ce9b',icon:'flower'},
  {id:'seika',playstyle:'摸牌强化',name:'文堂星夏',jp:'文堂 星夏',rom:'SEIKA',skill:'逐级上攀',school:'风越女子高校',desc:'点数低于场上最高分时可发动。下次普通摸牌从山顶至多五张中寻找能把手中单张配成对子、同时降低向听数的牌。没有则照常摸牌。',color:'#ebba90',icon:'bolt'},
  {id:'satomi',playstyle:'防守控场',name:'蒲原智美',jp:'蒲原 智美',rom:'SATOMI',skill:'车窗巡游',school:'鹤贺学园',desc:'活牌山至少剩三张时，将山顶第一张移到第三位，再查看调整后的三张牌及其顺序。',color:'#e8aa98',icon:'flower'},
  {id:'kaori',playstyle:'摸牌强化',name:'妹尾佳织',jp:'妹尾 佳織',rom:'KAORI',skill:'新手奇运',school:'鹤贺学园',desc:'手牌无副露、无暗杠时可发动。下次普通摸牌先在山顶至多三张中找可和牌的一张，再找能将幺九牌对子凑成刻子的一张。都没有则照常摸牌。',color:'#edc792',icon:'flower'},
  {id:'mutsuki',playstyle:'摸牌强化',name:'津山睦月',jp:'津山 睦月',rom:'MUTSUKI',skill:'静候两面',school:'鹤贺学园',desc:'手里有两面搭子时可发动。下次普通摸牌从山顶至多四张中寻找能让两面搭子成顺的牌，例如手持三、四万可找二万或五万。没有则照常摸牌。',color:'#91b8d1',icon:'moon'}
];

const Rules = (() => {
  const orphans = [0, 8, 9, 17, 18, 26, 27, 28, 29, 30, 31, 32, 33];
  const green = new Set([19, 20, 21, 23, 25, 32]);
  const isEnd = t => t >= 27 || t % 9 === 0 || t % 9 === 8;
  const countsOf = tiles => {
    const counts = new Uint8Array(34);
    for (const t of tiles) counts[t]++;
    return counts;
  };
  const nextDora = t => t < 27 ? t - t % 9 + (t + 1) % 9 : t < 31 ? 27 + (t - 26) % 4 : 31 + (t - 30) % 3;

  // A suit profile records the nondominated ways to form melds, incomplete
  // groups and a head. Cache individual suits across turns and AI players.
  const powers = Array.from({length: 9}, (_, i) => 5 ** i);
  const suitMemo = new Map([[0, [0]]]), honorMemo = new Map([[0, [0]]]);
  function profile(c, offset, length, id) {
    const memo = length === 7 ? honorMemo : suitMemo;
    const cached = memo.get(id);
    if (cached) return cached;
    let i = 0;
    while (!c[offset + i]) i++;
    const t = offset + i, step = powers[i];
    const options = new Int8Array(10).fill(-1);
    function visit(used, cost, m, h, a) {
      for (const j of used) c[j]--;
      const sub = profile(c, offset, length, id - cost);
      for (const s of sub) {
        const melds = (s >> 4) + m, head = ((s >> 3) & 1) + h;
        if (melds > 4 || head > 1) continue;
        const key = head * 5 + melds;
        options[key] = Math.max(options[key], Math.min(4, (s & 7) + a));
      }
      for (const j of used) c[j]++;
    }
    visit([t], step, 0, 0, 0);
    if (c[t] >= 2) {
      visit([t, t], 2 * step, 0, 1, 0);
      visit([t, t], 2 * step, 0, 0, 1);
    }
    if (c[t] >= 3) visit([t, t, t], 3 * step, 1, 0, 0);
    if (length === 9) {
      if (i < 8 && c[t+1]) visit([t,t+1], 6 * step, 0, 0, 1);
      if (i < 7 && c[t+2]) {
        visit([t,t+2], 26 * step, 0, 0, 1);
        if (c[t+1]) visit([t,t+1,t+2], 31 * step, 1, 0, 0);
      }
    }
    const result = [];
    for (let h = 0; h <= 1; h++) {
      let best = -1;
      for (let m = 4; m >= 0; m--) {
        const a = options[h * 5 + m];
        if (a < 0 || 2 * m + a <= best) continue;
        result.push((m << 4) + (h << 3) + a);
        best = 2 * m + a;
      }
    }
    memo.set(id, result);
    return result;
  }
  function distance(c, open) {
    let types = 0, pairs = 0, orphanTypes = 0, orphanPair = 0;
    const profiles = [];
    for (let group = 0; group < 4; group++) {
      const off = group * 9, len = group === 3 ? 7 : 9;
      let id = 0;
      for (let i = 0; i < len; i++) {
        const n = c[off + i];
        id += n * powers[i];
        if (!n || open) continue;
        types++;
        if (n >= 2) pairs++;
        if (group === 3 || i === 0 || i === 8) {
          orphanTypes++;
          if (n >= 2) orphanPair = 1;
        }
      }
      profiles.push(profile(c, off, len, id));
    }
    let best = open ? 8 : Math.min(6 - pairs + Math.max(0, 7 - types), 13 - orphanTypes - orphanPair);
    function join(i, m, a, h) {
      if (i === 4) {
        best = Math.min(best, 8 - 2 * m - Math.min(a, 4 - m) - h);
        return;
      }
      for (const v of profiles[i]) {
        const head = h + ((v >> 3) & 1), melds = m + (v >> 4);
        if (head <= 1 && melds <= 4) join(i + 1, melds, a + (v & 7), head);
      }
    }
    join(0, open, 0, 0);
    return best;
  }
  function shanten(hand, calls = []) {
    const c = countsOf(hand), fixed = countsOf(calls.flatMap(m => m.tiles));
    return checkedDistance(c, fixed, calls.length, hand.length);
  }
  // Winning hands are enumerated independently of the incomplete-hand search.
  // Each assignment of the final tile to a concealed group may score differently.
  function shapes(c, needed, callback) {
    const groups = [];
    function take(start, pair) {
      while (start < 34 && !c[start]) start++;
      if (start === 34) {
        if (pair >= 0 && groups.length === needed) return callback(pair, groups);
        return false;
      }
      if (pair < 0 && c[start] >= 2) {
        c[start] -= 2;
        const stop = take(start, start);
        c[start] += 2;
        if (stop) return true;
      }
      if (groups.length >= needed) return false;
      if (c[start] >= 3) {
        c[start] -= 3;
        groups.push({t: start, seq: false});
        const stop = take(start, pair);
        groups.pop();
        c[start] += 3;
        if (stop) return true;
      }
      if (start < 27 && start % 9 < 7 && c[start+1] && c[start+2]) {
        c[start]--; c[start+1]--; c[start+2]--;
        groups.push({t: start, seq: true});
        const stop = take(start, pair);
        groups.pop();
        c[start]++; c[start+1]++; c[start+2]++;
        if (stop) return true;
      }
      return false;
    }
    return take(0, -1);
  }
  const sevenPairs = c => c.filter(n => n === 2).length === 7;
  const thirteen = c => orphans.every(i => c[i]) && orphans.some(i => c[i] === 2);
  function full(c, open) {
    return (!open && (sevenPairs(c) || thirteen(c))) || shapes(c, 4 - open, () => true);
  }
  // A candidate head can look one tile from complete while requiring a
  // fifth copy of a tile. Fixed melds also count toward the four-copy limit.
  function liveWait(c, fixed, open) {
    for (let t = 0; t < 34; t++) {
      if (c[t] + fixed[t] >= 4) continue;
      c[t]++;
      const done = full(c, open);
      c[t]--;
      if (done) return true;
    }
    return false;
  }
  function checkedDistance(c, fixed, open, length) {
    const d = distance(c, open);
    if (d !== 0 || !c.some((n,t) => n + fixed[t] === 4)) return d;
    if (length === 13 - open * 3) return liveWait(c, fixed, open) ? 0 : 1;
    if (length === 14 - open * 3) {
      for (let t = 0; t < 34; t++) {
        if (!c[t]) continue;
        c[t]--;
        const ready = liveWait(c, fixed, open);
        c[t]++;
        if (ready) return 0;
      }
      return 1;
    }
    return d;
  }
  function complete(hand, calls = []) {
    if (hand.length !== 14 - 3*calls.length) return false;
    const c = countsOf(hand);
    return !countsOf(hand.concat(calls.flatMap(m => m.tiles))).some(n=>n>4) && full(c, calls.length);
  }
  function waits(hand, calls = []) {
    if (hand.length !== 13 - 3*calls.length) return [];
    const c = countsOf(hand), own = countsOf(hand.concat(calls.flatMap(m => m.tiles))), out = [];
    for (let i = 0; i < 34; i++) {
      if (own[i] >= 4) continue;
      c[i]++;
      if (full(c, calls.length)) out.push(i);
      c[i]--;
    }
    return out;
  }
  function riichiKan(hand, calls = [], drawnTile) {
    if (hand.length !== 14 - 3*calls.length || hand.filter(t => t === drawnTile).length !== 4) return false;
    if (calls.some(m => m.type !== 'ankan')) return false;
    const pre = hand.slice();
    pre.splice(pre.indexOf(drawnTile),1);
    const remaining = hand.filter(t => t !== drawnTile);
    const upgraded = calls.concat({type:'ankan', tiles:[drawnTile, drawnTile, drawnTile, drawnTile]});
    const before = waits(pre,calls), after = waits(remaining,upgraded);
    if (!before.length || before.length !== after.length || before.some((t,i) => t !== after[i])) return false;
    return before.every(win => {
      const c = countsOf(pre.concat(win));
      return !shapes(c, 4-calls.length, (pair, groups) =>
        !groups.some(g => !g.seq && g.t === drawnTile));
    });
  }
  function hint(hand, calls = [], visibleCounts) {
    const c = countsOf(hand), owned = countsOf(hand.concat(calls.flatMap(m => m.tiles)));
    const seen = visibleCounts || owned, fixed = countsOf(calls.flatMap(m => m.tiles));
    let min = 10;
    const candidates = [];
    for (let i = 0; i < 34; i++) {
      if (!c[i]) continue;
      c[i]--;
      const s = checkedDistance(c, fixed, calls.length, hand.length - 1);
      c[i]++;
      if (s < min) { min = s; candidates.length = 0; }
      if (s === min) candidates.push(i);
    }
    let best = null, bestPriority = -Infinity;
    for (const tile of candidates) {
      c[tile]--;
      let ukeire = 0;
      const improves = [];
      for (let i = 0; i < 34; i++) {
        const available = 4 - Math.max(seen[i] || 0, owned[i]);
        if (available <= 0) continue;
        c[i]++;
        if (checkedDistance(c, fixed, calls.length, hand.length) < min) { ukeire += available; improves.push(i); }
        c[i]--;
      }
      c[tile]++;
      // Prefer cutting isolated honours and terminals on equivalent efficiency.
      const priority = (tile >= 27 ? 9 : Math.abs(4 - tile % 9)) - c[tile] * 1.5;
      if (!best || ukeire > best.ukeire || (ukeire === best.ukeire && priority > bestPriority)) {
        best = {tile, shanten: min, ukeire, improves};
        bestPriority = priority;
      }
    }
    return best;
  }

  function score(hand, calls = [], winTile, ctx = {}) {
    if (hand.length !== 14 - calls.length * 3 || !hand.includes(winTile)) return null;
    const c = countsOf(hand), tiles = hand.concat(calls.flatMap(m => m.tiles)), all = countsOf(tiles);
    if (all.some(n => n > 4)) return null;
    const closed = calls.every(m => m.type === 'ankan'), tsumo = !!ctx.tsumo;
    const seat = 27 + (ctx.seat ?? 0), round = 27 + (ctx.round ?? 0);
    const fixed = calls.map(m => ({t: Math.min(...m.tiles), seq: m.type === 'chi', quad: m.tiles.length === 4, open: m.type !== 'ankan'}));
    const suits = new Set(tiles.filter(t => t < 27).map(t => Math.floor(t / 9))).size;
    const honors = tiles.some(t => t >= 27);
    const allEnds = tiles.every(isEnd);
    // Already-settled hands may need their original one-yakuman rule to restore a label.
    const doubleYakuman = ctx.doubleYakuman !== false;
    let best = null, bestYakuman = null;
    function evaluate(pair, hidden, target, special) {
      const groups = hidden.concat(fixed), trips = groups.filter(g => !g.seq), seqs = groups.filter(g => g.seq);
      const trip = t => trips.some(g => g.t === t);
      const seq = t => seqs.some(g => g.t === t);
      const dragons = [31,32,33].filter(trip).length, winds = [27,28,29,30].filter(trip).length;
      const concealed = trips.filter(g => !g.open && (tsumo || g !== target)).length;
      const quads = trips.filter(g => g.quad).length;
      const value = (pair >= 31 ? 1 : 0) + (pair === seat ? 1 : 0) + (pair === round ? 1 : 0);
      const side = !!target && target.seq && winTile !== target.t+1 &&
        !(target.t % 9 === 0 && winTile === target.t+2) && !(target.t % 9 === 6 && winTile === target.t);
      const pinfu = !special && closed && seqs.length === 4 && value === 0 && side;
      const yaku = [], yakuman = [];
      const add = (name, han) => yaku.push([name, han]);
      const big = (name, units = 1) => yakuman.push([name, 13 * units]);
      if (ctx.firstWin === 'tenhou' && tsumo && closed) big('天和');
      if (ctx.firstWin === 'chiihou' && tsumo && closed) big('地和');
      if (special === 'kokushi') {
        if (doubleYakuman && all[winTile] === 2) big('国士无双十三面', 2);
        else big('国士无双');
      }
      if (tiles.every(t => t >= 27)) big('字一色');
      if (tiles.every(t => t < 27 && isEnd(t))) big('清老头');
      if (tiles.every(t => green.has(t))) big('绿一色');
      if (dragons === 3) big('大三元');
      if (winds === 4) big('大四喜', doubleYakuman ? 2 : 1);
      if (winds === 3 && pair >= 27 && pair < 31) big('小四喜');
      if (concealed === 4) {
        if (doubleYakuman && target === null) big('四暗刻单骑', 2);
        else big('四暗刻');
      }
      if (quads === 4) big('四杠子');
      if (!calls.length && suits === 1 && !honors) {
        const start = Math.floor(tiles[0]/9)*9;
        if (all[start] >= 3 && all[start+8] >= 3 && Array.from({length:7}, (_,i) => all[start+i+1]).every(Boolean)) {
          // Nine-sided wait: removing the winning tile leaves exactly 1112345678999.
          if (doubleYakuman && all[winTile] > (isEnd(winTile) ? 3 : 1)) big('纯正九莲宝灯', 2);
          else big('九莲宝灯');
        }
      }
      if (yakuman.length) {
        const han = yakuman.reduce((total, [, value]) => total + value, 0);
        const n = han / 13, base = 8000*n;
        if (!bestYakuman || base > bestYakuman.base)
          bestYakuman = {han, fu: 0, base, limit: n === 1 ? '役满' : n+'倍役满', yaku: yakuman};
        return;
      }
      if (closed && (ctx.riichi || ctx.doubleRiichi)) {
        add(ctx.doubleRiichi ? '两立直' : '立直', ctx.doubleRiichi ? 2 : 1);
        if (ctx.ippatsu) add('一发', 1);
      }
      if (tsumo && closed) add('门前清自摸和',1);
      if (ctx.chankan && !tsumo) add('抢杠',1);
      if (ctx.rinshan && tsumo) add('岭上开花',1);
      if (ctx.last && !ctx.rinshan && !ctx.chankan) add(tsumo ? '海底摸月' : '河底捞鱼',1);
      if (tiles.every(t => !isEnd(t))) add('断幺九',1);
      if (suits === 1) add(honors ? '混一色' : '清一色', (honors ? 3 : 6) - +!closed);
      if (allEnds) add('混老头',2);
      if (special === 'chiitoi') add('七对子',2);
      if (!special) {
        if (pinfu) add('平和',1);
        for (const [i,name] of [[31,'白'],[32,'发'],[33,'中']]) if (trip(i)) add('役牌·'+name,1);
        if (trip(seat)) add('自风牌',1);
        if (trip(round)) add('场风牌',1);
        if (closed) {
          const byTile = countsOf(seqs.map(g => g.t)), pairs = byTile.reduce((n,v) => n + (v>>1),0);
          if (pairs) add(pairs === 2 ? '二杯口' : '一杯口', pairs === 2 ? 3 : 1);
        }
        for (let i = 0; i < 7; i++) if (seq(i) && seq(i+9) && seq(i+18)) { add('三色同顺',closed ? 2 : 1); break; }
        for (const i of [0,9,18]) if (seq(i) && seq(i+3) && seq(i+6)) { add('一气通贯',closed ? 2 : 1); break; }
        for (let i = 0; i < 9; i++) if (trip(i) && trip(i+9) && trip(i+18)) { add('三色同刻',2); break; }
        if (trips.length === 4) add('对对和',2);
        if (concealed === 3) add('三暗刻',2);
        if (quads === 3) add('三杠子',2);
        if (dragons === 2 && pair >= 31) add('小三元',2);
        if (seqs.length && isEnd(pair) && trips.every(g => isEnd(g.t)) && seqs.every(g => [0,6].includes(g.t % 9)))
          add(honors ? '混全带幺九' : '纯全带幺九', (honors ? 2 : 3) - +!closed);
      }
      if (!yaku.length) return;
      for (const [list, name] of [[ctx.dora,'宝牌'],[closed && (ctx.riichi||ctx.doubleRiichi) && ctx.ura,'里宝牌']]) {
        const n = list ? list.reduce((v,i) => v + all[nextDora(i)],0) : 0;
        if (n) add(name,n);
      }
      const han = yaku.reduce((n,p) => n+p[1],0);
      let fu = 20;
      if (special === 'chiitoi') fu = 25;
      else if (!(pinfu && tsumo)) {
        if (tsumo) fu += 2;
        else if (closed) fu += 10;
        fu += 2*value;
        if (!target || (target.seq && !side)) fu += 2;
        for (const g of trips) {
          const hiddenTrip = !g.open && (tsumo || g !== target);
          fu += 2 * (hiddenTrip ? 2 : 1) * (g.quad ? 4 : 1) * (isEnd(g.t) ? 2 : 1);
        }
        fu = Math.max(30, Math.ceil(fu/10)*10);
      }
      let base = fu * 2 ** (han+2), limit = '';
      if (han >= 13) {base=8000;limit='累计役满';}
      else if (han >= 11) {base=6000;limit='三倍满';}
      else if (han >= 8) {base=4000;limit='倍满';}
      else if (han >= 6) {base=3000;limit='跳满';}
      else if (han >= 5 || base >= 2000) {base=2000;limit='满贯';}
      if (!best || base > best.base || (base === best.base && (han > best.han || (han === best.han && fu > best.fu))))
        best = {han, fu, base, limit, yaku};
    }
    if (!calls.length && thirteen(c)) evaluate(-1, [], null, 'kokushi');
    if (!calls.length && sevenPairs(c)) evaluate(-1, [], null, 'chiitoi');
    shapes(c, 4-calls.length, (pair, melds) => {
      if (winTile === pair) evaluate(pair, melds, null, '');
      for (const g of melds) if (winTile === g.t || (g.seq && winTile > g.t && winTile <= g.t + 2))
        evaluate(pair, melds, g, '');
      return false;
    });
    // A counted yakuman is capped at one yakuman, regardless of han or fu.
    return bestYakuman ?? best;
  }
  return {shanten, waits, complete, score, hint, nextDora, riichiKan};
})();

// Japanese mahjong faces. All ink is vector artwork, even the characters.
const tileSVG = (() => {
  const ink = '#132c44', blue = '#174f85', jade = '#08745d', red = '#b72c47';
  // Each glyph is written on a 24 × 24 em square. Paths share a flat-ended nib.
  const letters = [
    'M2 12.7 Q11 12.9 20.8 11.8 L22 12.1',
    'M5.3 6.9 Q12 7.1 18.4 6.4 M2.3 17.7 Q12 17.8 21.3 16.8',
    'M4.2 4.5 Q12 4.8 19 4 M6.5 11.6 Q12.6 11.6 17.8 11 M2.2 19.2 Q11.2 19.6 21.7 18.6',
    'M2.9 4.7 L3.5 19.5 M3.1 4.9 L20.9 4.5 L20.1 19.9 M3.6 18.9 L20 18.6 M9.5 5.6 Q9.7 11.2 6.3 14 M14.3 5.7 L14.2 11.4 Q14.2 13.7 18.4 12.8',
    'M3.6 4.4 Q11.8 4.7 20 3.9 M5.2 10 L17.3 9.4 L16.5 19 M11.1 5 L8.7 18.7 M2.2 19.6 Q11.1 19.9 21.6 19.1',
    'M10.1 2.9 Q12.1 4.9 13 6.5 M2.3 9 Q12.6 9.1 21.8 8.3 M8.8 12.4 Q6.9 16.8 3.5 20.2 M15.1 12.6 Q18.4 15.6 20.5 19.7',
    'M2.2 11.3 Q12.2 10.4 21.4 8.4 M9.3 3 L9.2 16.6 Q9 20.2 13.4 20.1 L18.1 19.9 Q20.2 19.8 20.8 16.2',
    'M8.5 5 Q8.1 13.7 2.9 19.5 M14.5 3.9 Q15.7 13.9 21.6 18.8',
    'M2.8 9.6 L16.6 8.5 L15.5 17.3 Q15.3 20.2 17.8 20.1 L20 19.9 Q21.6 19.6 21.8 16.4 M9.4 2.7 Q10.1 14.2 3.6 21.2',
    // 萬、東、南、西、北、發、中
    'M2.3 4.5 L21.6 4.1 M7.8 2 L8.4 6.3 M16.8 1.8 L16 6 M5.9 7.7 L6.2 14.8 M6 7.8 L18.1 7.4 L17.9 14.1 L6.2 14.2 M6.4 10.8 L17.7 10.5 M12.1 8.1 L11.9 18.9 M2.9 16.1 L3.1 21.8 M3.1 16.1 L20.8 15.8 L20.3 22 L18.2 21.4 M7.5 19.4 L15.5 18.9 M14.8 17.5 L16.4 20.2',
    'M2.4 4.8 L21.7 4.3 M5.1 7.4 L5.5 15.8 M5.5 7.7 L18.9 7.2 L18.3 15.2 L5.9 15.4 M5.9 11.5 L18.2 11.1 M12 2.2 L11.8 22 M10.8 15.5 Q7.6 18.9 2.5 20.7 M13.4 15.5 Q17.7 19.3 21.9 20',
    'M2.4 5.1 L21.3 4.6 M12.2 2 L11.9 8.7 M4.3 9 L4.5 22 M4.4 9.2 L19.6 8.8 L19.4 21.9 L17.1 21.3 M8.1 10.8 L9.6 12.8 M15.8 10.6 L14.4 12.8 M7.4 13.6 L16.5 13.2 M7.2 16.7 L16.6 16.3 M12.1 13.6 L11.9 20.6',
    'M2.1 4.2 L21.7 3.7 M4 8.8 L4.3 20.5 M4.3 8.8 L20 8.3 L19.6 20.2 M4.6 19.6 L19.5 19.3 M9.6 4.4 L9.5 9 Q9.6 13 6.8 15.5 M14.5 4.3 L14.3 13.1 Q14.2 15.3 17.5 14.8',
    'M3 8.5 L8.3 8.1 M9.1 3 L9 20.8 M2.1 17.6 L8.4 14.8 M14.4 3.1 L14.2 17.4 Q14.1 20.1 16.6 20.1 L19.1 20 Q21 19.8 21.4 16.5 M20.3 7.6 L15.2 11.4',
    'M3.2 3.4 L10.1 3.5 Q8.9 7.6 2.2 11 M3.3 6.5 L5.6 8.3 M13.1 2.4 Q15.4 7.3 21.8 9.7 M17.1 3.1 L15.4 5 M20.4 5 L18 7.2 M5 10.2 L10.2 10 L9.9 13.3 L5.1 13.5 L4.4 16.2 L10.2 15.9 Q10.1 22.1 6.8 21.8 L5.2 21.3 M13.5 10.5 L17.8 10.3 L17.7 12.7 Q17.6 13.8 20.2 13.4 M13.5 10.9 Q13.4 13.3 12.2 14.1 M12.4 15.7 L19.6 15.2 Q17.8 19.9 11.4 22 M13.2 16.5 Q16.7 20.3 21.6 21.6',
    'M3.5 6.8 L3.9 16.1 M3.7 7 L20.2 6.5 L19.7 15.3 L4.1 15.6 M12 2 L11.8 22'
  ];
  function glyph(i, x, y, w, h, color, weight) {
    return '<path transform="translate('+x+' '+y+') scale('+(w/24)+' '+(h/24)+')" d="'+letters[i]+'" fill="none" stroke="'+color+'" stroke-width="'+weight+'" stroke-linecap="square" stroke-linejoin="round"/>';
  }
  const positions = {
    2:[[20,14],[20,39]], 3:[[10,12],[20,27],[30,42]],
    4:[[10,16],[30,16],[10,38],[30,38]], 5:[[10,12],[30,12],[20,27],[10,42],[30,42]],
    6:[[11,10],[29,10],[11,27],[29,27],[11,44],[29,44]],
    7:[[8,7],[20,14],[32,21],[10,33],[30,33],[10,45],[30,45]],
    8:[[11,7],[29,7],[11,20],[29,20],[11,34],[29,34],[11,47],[29,47]],
    9:[[8,11],[20,11],[32,11],[8,27],[20,27],[32,27],[8,43],[20,43],[32,43]]
  };
  const pinColors = {2:[blue,jade],3:[blue,red,jade],4:[blue,jade,jade,blue],5:[blue,jade,red,jade,blue],
    6:[jade,jade,red,red,red,red],7:[jade,jade,jade,red,red,red,red],
    8:Array(8).fill(blue),9:[jade,jade,jade,red,red,red,blue,blue,blue]};
  function dot(x,y,r,color) {
    return '<g transform="translate('+x+' '+y+') scale('+r+')" fill="'+color+'"><circle r=".85" fill="none" stroke="'+color+'" stroke-width=".3"/><path d="M-.12-.29L-.19-.55Q0-.62.19-.55L.12-.29Q.23-.25.29-.12L.55-.19Q.62 0 .55.19L.29.12Q.23.25.12.29L.19.55Q0 .62-.19.55L-.12.29Q-.25.23-.29.12L-.55.19Q-.62 0-.55-.19L-.29-.12Q-.23-.25-.12-.29Z"/></g>';
  }
  function medallion() {
    let petals='';
    for(let i=0;i<8;i++) petals+='<path transform="rotate('+45*i+')" d="M-2.9-8.4Q-4-11.6 0-14Q4-11.6 2.9-8.4L0-6.4Z" fill="'+(i%2?jade:blue)+'"/>';
    return '<g transform="translate(20 27)"><circle r="16.9" fill="none" stroke="'+blue+'" stroke-width="2.3"/><circle r="14.8" fill="none" stroke="'+jade+'" stroke-width=".8"/>'+petals+'<circle r="6.7" fill="none" stroke="'+red+'" stroke-width="1.5"/><path d="M0-5.3L1.7-2.4L5-1.6L3 1.1L3.2 4.5L0 3.2L-3.2 4.5L-3 1.1L-5-1.6L-1.7-2.4Z" fill="'+red+'"/><circle r="1.6" fill="#fff5d8"/></g>';
  }
  function stick(x,y,height,color,angle=0) {
    const scale=height/16;
    return '<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+Math.min(1.5,scale*1.3)+' '+scale+')" fill="'+color+'"><path d="M-2-7.4Q0-8.4 2.1-7.4L1.6-1.4L2.3-.5L2.2.8L1.6 1.4L2.2 7.4Q.2 8.1-2.1 7.5L-1.6 1.3L-2.3.7L-2.2-.7L-1.6-1.3Z"/><path d="M-.7-5.7L0-6L-.3-2.1M-.5 2.8L-.1 2.5L-.1 6" stroke="#fff2cf" stroke-width=".5" fill="none"/></g>';
  }
  function bird() {
    return '<g stroke-linecap="round" stroke-linejoin="round"><path d="M7 44Q18 41 32 45" fill="none" stroke="'+ink+'" stroke-width="1.9"/><path d="M18.6 36L18.3 42.5L15.6 43.4M24.1 33.8L22.4 42.5L25.9 43.3" stroke="'+red+'" stroke-width="1.6" fill="none"/><path fill="'+blue+'" d="M6.1 43.7Q7.9 32 12.6 23.9Q9.8 26.3 7.5 27.1Q12.1 15.2 20.7 16Q20.3 11.8 23.2 8.5Q26.6 5.1 30.2 8.4Q32.3 10.1 31.4 13.7Q27 14.1 26.7 19.2Q31.9 27.4 26.5 33.4Q21.7 38.1 15.2 35.3L10 43.7L10.9 37.3Z"/><path fill="'+jade+'" d="M9.3 35.6Q11.8 24.7 18.6 19.6Q22.3 17.1 25.1 19.2Q22.1 27.5 14.1 32.3L16.8 27.4Z"/><path fill="#fff0cd" d="M14 27.1Q19 22.1 23 21.5Q19.1 24.7 14 27.1ZM24.1 17.4Q25.1 14.6 27.9 13.7Q25.7 16.4 25.9 19.3Z"/><path fill="'+red+'" d="M30.9 10.7L37.9 12.8L30.5 14.2ZM23.7 8.7Q22.7 6.4 20.3 5.3Q23.9 5 25.2 7.1Q25.2 5.5 24.2 3.7Q27.6 5.2 27.8 7.5Z"/><circle cx="28.2" cy="10.3" r="1.5" fill="#fff5df"/><circle cx="28.5" cy="10.4" r=".75" fill="'+ink+'"/></g>';
  }
  const souRows={2:[[1],[1]],3:[[1],[2]],4:[[2],[2]],5:[[2],[1],[2]],6:[[3],[3]],7:[[1],[3],[3]],9:[[3],[3],[3]]};
  function bamboo(n) {
    if(n===1)return bird();
    if(n===8) {
      let marks='';
      for(const y of [16,38])for(const [x,a] of [[7,17],[15,-17],[25,17],[33,-17]])marks+=stick(x,y,21,jade,a);
      return marks;
    }
    const rows=souRows[n],h=rows.length===2?18.5:13.3,ys=rows.length===2?[15,39]:[10,27,44];
    return rows.flatMap(([count],row)=>(count===1?[20]:count===2?[11,29]:[8,20,32]).map((x,i)=>stick(x,ys[row],h,
      (n===5&&row===1||n===7&&row===0||n===9&&i===1)?red:jade))).join('');
  }
  function draw(type) {
    if(type<9)return glyph(type,4,3,32,23,ink,2.7)+glyph(9,5,26,30,25,red,1.85);
    if(type<18){const n=type-8;
      return n===1?medallion():positions[n].map(([x,y],i)=>dot(x,y,n===2?8.8:n<6?6.6:n<8?5.5:5.1,pinColors[n][i])).join('');
    }
    if(type<27)return bamboo(type-17);
    if(type===31)return '<rect x="6.5" y="8" width="27" height="38" rx="2" fill="none" stroke="'+blue+'" stroke-width="2"/><rect x="9" y="10.5" width="22" height="33" rx="1" fill="none" stroke="'+blue+'" stroke-width=".6"/>';
    const i=type<31?type-17:type===32?14:15;
    return glyph(i,2,7,36,40,type===32?jade:type===33?red:ink,type===32?1.7:type===33?2.9:2.15);
  }
  const faces = Array.from({length:34},(_,type)=>'<svg xmlns="http://www.w3.org/2000/svg" class="tile-face" width="100%" height="100%" viewBox="0 0 40 54" aria-hidden="true" focusable="false">'+draw(type)+'</svg>');
  return type=>faces[type]||'';
})();

const Tactical = (() => {
  const honors = ['东','南','西','北','白','发','中'], suits = ['万','筒','索'];
  const tileName = t => t < 27 ? t%9+1+suits[t/9|0] : honors[t-27];
  const wind = (s,j) => honors[(4+j-s.dealer)%4]+'家';
  const unique = a => [...new Set(a)];
  const handWithout = (hand,tile) => {const h=hand.slice(); h.splice(h.indexOf(tile),1); return h;};
  const hasRiver = (p,tile) => p.river.some(d => d.tile===tile);
  const options = p => unique(p.hand).filter(t => !p.forbid?.includes(t));
  function opponents(s,i) {
    return [0,1,2,3].map(k => (s.dealer+k)%4).filter(j => j!==i);
  }
  function leader(s,i) {
    return opponents(s,i).sort((a,b) => s.players[b].score-s.players[a].score)[0];
  }
  function target(s,i) {
    const greater = opponents(s,i).filter(j => s.players[j].score>s.players[i].score);
    return greater.sort((a,b) => s.players[a].score-s.players[b].score)[0] ?? leader(s,i);
  }
  function seenCounts(s,i) {
    const seen = Array(34).fill(0);
    for (const t of s.players[i].hand) seen[t]++;
    for (const t of s.dora) seen[t]++;
    for (const p of s.players) {
      for (const d of p.river) if (!d.called) seen[d.tile]++;
      for (const c of p.calls) for (const t of c.tiles) seen[t]++;
    }
    return seen;
  }
  function choices(s,i) {
    const p=s.players[i], visible=seenCounts(s,i);
    return options(p).map(tile => {
      const h = handWithout(p.hand,tile), shanten=Rules.shanten(h,p.calls);
      let ukeire=0;
      const improving=[];
      for (let t=0;t<34;t++) {
        if(visible[t]<4 && Rules.shanten(h.concat(t),p.calls)<shanten){
          ukeire+=4-visible[t];improving.push(t);
        }
      }
      return {tile,h,shanten,ukeire,improving};
    });
  }
  function tenpaiChoices(s,i,tsumo=true) {
    const p=s.players[i], seen=seenCounts(s,i);
    if(Rules.shanten(p.hand,p.calls)>0) return [];
    const context={tsumo,seat:(i+4-s.dealer)%4,round:0,dora:s.dora};
    const result=[];
    for(const tile of options(p)){
      const h=handWithout(p.hand,tile);
      if(Rules.shanten(h,p.calls)!==0) continue;
      const waits=Rules.waits(h,p.calls), outs=[], highTiles=[];
      const furiten=waits.includes(tile)||p.river.some(d=>waits.includes(d.tile));
      if(!tsumo && (furiten||p.furiten||p.riichiFuriten))continue;
      let highest=0,remaining=0;
      for(const t of waits){
        if(seen[t]>=4)continue;
        const score=Rules.score(h.concat(t),p.calls,t,context);
        if(!score)continue;
        outs.push(t);remaining+=4-seen[t];
        if(score.base>highest){highest=score.base;highTiles.length=0;}
        if(score.base===highest)highTiles.push(t);
      }
      if(!outs.length)continue;
      result.push({tile,outs,furiten,remaining,seen,highest,highTiles});
    }
    return result;
  }
  function liveHonorPairs(s,i){
    const p=s.players[i],seen=seenCounts(s,i),ownWind=27+(i+4-s.dealer)%4;
    return unique([27,ownWind,31,32,33]).filter(t=>
      seen[t]<4 && p.hand.filter(tile=>tile===t).length===2);
  }
  // A chi needs two other tiles of a single suit. Count the current player's
  // concealed hand as known, along with every public discard, meld and indicator.
  function impossibleChi(tile,seen){
    if(tile>=27)return true;
    const suit=tile-tile%9;
    for(let low=Math.max(suit,tile-2);low<=Math.min(suit+6,tile);low++){
      if([low,low+1,low+2].every(t=>t===tile||seen[t]<4))return false;
    }
    return true;
  }
  function cannotChiDiscards(s,i){
    const p=s.players[i], next=s.players[(i+1)%4], legal=options(p);
    if(next.riichi||next.calls.length===4||!s.wall.length)return legal;
    const seen=seenCounts(s,i);
    return legal.filter(t=>impossibleChi(t,seen));
  }
  function skillReason(s,i) {
    const p=s.players[i];
    if(!p)return '席位不可用';
    if(p.riichi)return '立直后无法发动';
    if(p.drawn==null&&p.character!=='yuuko'&&p.character!=='kurumi')return '需在自己摸牌后发动';
    switch(p.character){
      case 'shiromi':return options(p).length>=2?'':'需有两种不同的合法舍牌';
      case 'tomoki':return '';
      case 'kurumi':{
        const next=s.players[(i+1)%4];
        if(!next.river.length&&!next.calls.length)return '等待下家舍牌或鸣牌';
        return cannotChiDiscards(s,i).length?'':'手中没有可确认下家无法吃的舍牌';
      }
      case 'hiroko':return opponents(s,i).some(j=>s.players[j].river.length>=3)?'':'等待一名对手舍满三张牌';
      case 'miharu':{
        const other=s.players[leader(s,i)];
        return options(p).some(t=>handWithout(p.hand,t).some(k=>hasRiver(other,k)))?'':'需能留下一张领先对手的现物';
      }
      case 'sera':
        if(!s.wall.length)return '牌山已空';
        // Both skills need a discard with at least one unseen winning draw.
      case 'hisa': return tenpaiChoices(s,i).length?'':'需能打入仍有自摸进张的听牌';
      case 'hiroe':return tenpaiChoices(s,i,false).length?'':'需能打入有未见荣和张的有役非振听听牌';
      case 'kyouko':return opponents(s,i).some(j=>s.players[j].riichi)?'':'等待对手立直';
      case 'yuuko':{
        const pairs=liveHonorPairs(s,i);
        return options(p).some(tile=>pairs.some(t=>t!==tile))?'':'需能保留一对仍有未见牌的役牌';
      }
      case 'tomoe': return opponents(s,i).some(j=>s.players[j].calls.some(m=>m.type!=='ankan'))?'':'等待对手吃、碰或明杠';
      case 'haru': {
        if(p.calls.length)return '手牌须无副露、无暗杠';
        const pairs=unique(p.hand).filter(t=>p.hand.indexOf(t)!==p.hand.lastIndexOf(t)).length;
        return pairs>=2?'':'现有 '+pairs+' 种对子，需至少 2 种';
      }
      case 'mako': return options(p).some(t=>opponents(s,i).some(j=>hasRiver(s.players[j],t)))?'':'需持有对手舍过的牌';
      case 'sumire': {
        const j=target(s,i);
        return options(p).some(t=>hasRiver(s.players[j],t))?'':'需持有'+wind(s,j)+'舍过的牌';
      }
      case 'mihoko': case 'teru': return '';
      case 'toki': return s.wall.length>=4?'':'余 '+s.wall.length+' 张，至少需 4 张';
      case 'ryuuka': return s.wall.length>=2?'':'余 '+s.wall.length+' 张，至少需 2 张';
      default: return '技能不可用';
    }
  }
  const can=(s,i)=>!skillReason(s,i);
  function cast(s,i) {
    const p=s.players[i], encode=(entry,intel)=>({intel,hint:{tile:entry.tile}});
    if(!can(s,i))return {intel:'当前无法发动。',hint:null};
    if(p.character==='hisa'){
      const e=tenpaiChoices(s,i).sort((a,b)=>a.remaining-b.remaining || +a.furiten-+b.furiten || a.outs.length-b.outs.length)[0];
      const out=e.outs.map(t=>tileName(t)+'×'+(4-e.seen[t])).join('、');
      return encode(e,'切'+tileName(e.tile)+'取窄听。待 '+out+'，可见余量 '+e.remaining+' 枚。'+(e.furiten?'此听振听，需自摸。':''));
    }
    if(p.character==='sera'){
      const e=tenpaiChoices(s,i).sort((a,b)=>b.highest-a.highest || b.remaining-a.remaining || +a.furiten-+b.furiten)[0];
      const payment=multiple=>100*Math.ceil(e.highest*multiple/100);
      const total=i===s.dealer?3*payment(2):payment(2)+2*payment(1);
      return encode(e,'切'+tileName(e.tile)+'，自摸'+e.highTiles.map(tileName).join('、')+'时打点最高，通常自摸合计 '+total+' 点（不计本场和供托）。可自摸的待牌共余 '+e.remaining+' 枚未见。'+(e.furiten?'此听振听，仅可自摸。':''));
    }
    if(p.character==='hiroe'){
      const entries=tenpaiChoices(s,i,false);
      entries.sort((a,b)=>b.remaining-a.remaining || b.outs.length-a.outs.length || b.highest-a.highest);
      const e=entries[0], waits=e.outs.map(t=>tileName(t)+'×'+(4-e.seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'。有役荣和听口为'+waits+'，共 '+e.remaining+' 枚未见；此听不振听。');
    }
    const rows=choices(s,i), others=opponents(s,i);
    const bestEfficiency=(a,b)=>a.shanten-b.shanten || b.ukeire-a.ukeire;
    if(p.character==='shiromi'){
      const [first,second]=rows.sort(bestEfficiency);
      const describe=e=>'切'+tileName(e.tile)+'：'+(e.shanten===0?'听牌':e.shanten+'向听')+'，进张 '+e.ukeire+' 枚未见';
      return encode(first,describe(first)+'。另一路可'+describe(second)+'。');
    }
    if(p.character==='tomoki'){
      const e=rows.sort(bestEfficiency)[0], seen=seenCounts(s,i);
      const list=e.improving.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'。'+(list?'有效牌有'+list+'，共 '+e.ukeire+' 枚未见。':'目前没有仍有未见张数的进张。'));
    }
    if(p.character==='kurumi'){
      const unclaimable=cannotChiDiscards(s,i);
      const e=rows.filter(row=>unclaimable.includes(row.tile)).sort(bestEfficiency)[0];
      return encode(e,'下家无法吃的舍牌为'+unclaimable.map(tileName).join('、')+'。推荐切'+tileName(e.tile)+'；碰、杠和荣和另按通常规则判定。');
    }
    if(p.character==='hiroko'){
      const j=others.sort((a,b)=>s.players[b].river.length-s.players[a].river.length)[0];
      const other=s.players[j], total=other.river.length;
      const tsumogiri=other.river.filter(d=>d.tsumogiri===true).length;
      const handCuts=other.river.filter(d=>d.tsumogiri===false).length, unknown=total-tsumogiri-handCuts;
      const safe=rows.filter(row=>hasRiver(other,row.tile)),e=(safe.length?safe:rows).sort(bestEfficiency)[0];
      return encode(e,wind(s,j)+'已舍 '+total+' 张，其中手切 '+handCuts+' 张、摸切 '+tsumogiri+' 张'+(unknown?'、来源未知 '+unknown+' 张':'')+'。推荐切'+tileName(e.tile)+(safe.length?'，是该家的现物。':'，手中没有该家的现物。'));
    }
    if(p.character==='miharu'){
      const j=leader(s,i),other=s.players[j];
      const reserves=e=>unique(e.h.filter(t=>hasRiver(other,t)));
      const e=rows.filter(row=>reserves(row).length).sort(bestEfficiency)[0];
      return encode(e,'推荐切'+tileName(e.tile)+'，手中保留'+reserves(e).map(tileName).join('、')+'，以后可对'+wind(s,j)+'打出现物。');
    }
    if(p.character==='kyouko'){
      const threats=others.filter(j=>s.players[j].riichi);
      for(const row of rows)row.safe=threats.filter(j=>hasRiver(s.players[j],row.tile));
      const attack=rows.sort(bestEfficiency)[0];
      const defense=rows.sort((a,b)=>b.safe.length-a.safe.length||bestEfficiency(a,b))[0];
      const summary=e=>'切'+tileName(e.tile)+'（'+(e.shanten===0?'听牌':e.shanten+'向听')+'，进张 '+e.ukeire+' 枚未见）';
      const guard=defense.safe.length?'防守可'+summary(defense)+'，是'+defense.safe.map(j=>wind(s,j)).join('、')+'的现物。':'手中没有立直家本人舍过的现物，保留进攻路线。';
      return encode(defense.safe.length?defense:attack,'进攻可'+summary(attack)+'。'+guard);
    }
    if(p.character==='yuuko'){
      const pairs=liveHonorPairs(s,i),seen=seenCounts(s,i);
      const kept=e=>pairs.filter(t=>t!==e.tile);
      const moves=rows.filter(e=>kept(e).length);
      moves.sort((a,b)=>bestEfficiency(a,b)||kept(b).length-kept(a).length);
      const e=moves[0], live=kept(e).map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'推荐切'+tileName(e.tile)+'，保留役牌对子。可碰成役牌刻子的未见牌为'+live+'。');
    }
    if(p.character==='tomoe'){
      const opponentsByCalls=[1,2,3].map(step=>{
        const seat=(i+step)%4;
        return {seat,melds:s.players[seat].calls.filter(m=>m.type!=='ankan')};
      }).sort((a,b)=>b.melds.length-a.melds.length);
      const {seat,melds}=opponentsByCalls[0], counts=[0,0,0];
      for(const m of melds)if(m.tiles[0]<27)counts[Math.floor(m.tiles[0]/9)]++;
      const high=Math.max(...counts), dominant=[0,1,2].filter(k=>high>0 && counts[k]===high);
      const inSuit=e=>dominant.includes(Math.floor(e.tile/9));
      const safe=e=>hasRiver(s.players[seat],e.tile);
      rows.sort((a,b)=>+safe(b)-+safe(a) || a.shanten-b.shanten || +inSuit(a)-+inSuit(b) || b.ukeire-a.ukeire);
      const e=rows[0],suitInfo=high?'，其中'+dominant.map(k=>suits[k]+'子').join('、')+'最多':'，均为字牌';
      return encode(e,wind(s,seat)+'已有 '+melds.length+' 组明副露'+suitInfo+'。建议切'+tileName(e.tile)+(safe(e)?'，是该家的现物。':'；手中没有该家的现物。'));
    }
    if(p.character==='haru'){
      const seen=seenCounts(s,i);
      for(const e of rows){
        const counts=Array(34).fill(0);
        for(const t of e.h)counts[t]++;
        const pairs=counts.filter(n=>n>=2).length, types=counts.filter(n=>n>0).length;
        e.pairDistance=6-pairs+Math.max(0,7-types);
        e.singles=counts.flatMap((n,t)=>n===1&&seen[t]<4?[t]:[]);
        e.pairOuts=e.singles.reduce((sum,t)=>sum+4-seen[t],0);
      }
      rows.sort((a,b)=>a.pairDistance-b.pairDistance || b.pairOuts-a.pairOuts || bestEfficiency(a,b));
      const e=rows[0], detail=e.singles.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
      return encode(e,'建议切'+tileName(e.tile)+'，七对子'+(e.pairDistance===0?'听牌':e.pairDistance+'向听')+'。'+(detail?'可配成对子的单张为'+detail+'，共 '+e.pairOuts+' 枚未见。':'现有单张没有尚未见到的配对牌。'));
    }
    if(p.character==='mako'){
      for(const e of rows)e.safe=others.filter(j=>hasRiver(s.players[j],e.tile));
      rows.sort((a,b)=>b.safe.length-a.safe.length || bestEfficiency(a,b));
      const e=rows[0];
      return encode(e,'牌河重现：'+tileName(e.tile)+'是'+e.safe.map(j=>wind(s,j)).join('、')+'的现物。推荐切出，对这 '+e.safe.length+' 家均安全。');
    }
    if(p.character==='mihoko'){
      const j=leader(s,i), counts=[0,0,0];
      for(const t of s.players[j].hand)if(t<27)counts[t/9|0]++;
      const n=Math.max(...counts), dominant=counts.flatMap((c,k)=>c===n&&n?[k]:[]);
      const inSuit=e=>dominant.includes(e.tile/9|0);
      rows.sort((a,b)=>a.shanten-b.shanten || +inSuit(a)-+inSuit(b) || b.ukeire-a.ukeire);
      const e=rows[0], info=n?'暗手以'+dominant.map(k=>suits[k]+'子').join('、')+'最多（'+n+' 张）':'暗手全为字牌';
      return encode(e,'领先对手'+wind(s,j)+info+'。推荐切'+tileName(e.tile)+'，'+(n&&!inSuit(e)?'避开其主花色。':'保留牌形效率。'));
    }
    if(p.character==='teru'){
      const reports=others.map(j=>({j,d:Rules.shanten(s.players[j].hand,s.players[j].calls)}));
      const min=Math.min(...reports.map(r=>r.d)), threats=reports.filter(r=>r.d===min);
      const safe=e=>threats.filter(r=>hasRiver(s.players[r.j],e.tile)).length;
      rows.sort((a,b)=>a.shanten-b.shanten || safe(b)-safe(a) || b.ukeire-a.ukeire);
      const e=rows[0], summary=reports.map(r=>wind(s,r.j)+(r.d<=0?'听牌':r.d+'向听')).join('、');
      const safeNames=threats.filter(r=>hasRiver(s.players[r.j],e.tile)).map(r=>wind(s,r.j)).join('、');
      return encode(e,summary+'。推荐切'+tileName(e.tile)+(safeNames?'，是'+safeNames+'的现物。':'，保持进张效率。'));
    }
    if(p.character==='sumire'){
      const j=target(s,i), safe=rows.filter(e=>hasRiver(s.players[j],e.tile)).sort(bestEfficiency);
      const e=safe[0], names=safe.map(x=>x.tile).sort((a,b)=>a-b).map(tileName).join('、');
      return encode(e,'锁定'+wind(s,j)+'。手中对其安全的现物为'+names+'。建议切'+tileName(e.tile)+'。');
    }
    if(p.character==='toki'){
      const next=s.wall[s.wall.length-4], seen=seenCounts(s,i);
      seen[next]++;
      for(const e of rows){
        const future=e.h.concat(next);
        const win=Rules.score(future,p.calls,next,{tsumo:true,round:0,seat:(i+4-s.dealer)%4,dora:s.dora});
        if(win){e.nextDistance=-1;e.nextOuts=win.base;}
        else{const h=Rules.hint(future,p.calls,seen);e.nextDistance=h.shanten;e.nextOuts=h.ukeire;}
      }
      rows.sort((a,b)=>a.nextDistance-b.nextDistance || b.nextOuts-a.nextOuts || bestEfficiency(a,b));
      const e=rows[0];
      return encode(e,'若无人鸣牌或改变摸牌，下一巡你会摸到'+tileName(next)+'。建议先切'+tileName(e.tile)+(e.nextDistance===-1?'，届时可自摸。':'。'));
    }
    const next=s.wall[s.wall.length-1], second=s.wall[s.wall.length-2];
    function connection(a,b){
      if(a===b)return 3;
      if(a>=27||b>=27||Math.floor(a/9)!==Math.floor(b/9))return 0;
      return Math.max(3-Math.abs(a-b),0);
    }
    const overlap=e=>connection(e.tile,next)+connection(e.tile,second);
    rows.sort((a,b)=>a.shanten-b.shanten || overlap(a)-overlap(b) || b.ukeire-a.ukeire);
    const e=rows[0];
    return encode(e,'未鸣牌或改变摸牌时，下家将摸'+tileName(next)+'、对家将摸'+tileName(second)+'。建议切'+tileName(e.tile)+'，兼顾向听数与两枚预测牌的关联。');
  }
  return {can,cast,skillReason};
})();

const Game = (() => {
  const cast = ROSTER.map(c=>c.id);
  const names = Object.fromEntries(ROSTER.map(c=>[c.id,c.name]));
  const titles = Object.fromEntries(ROSTER.map(c=>[c.id,c.skill]));
  const tactical = new Set(['hisa','mako','mihoko','teru','sumire','toki','ryuuka','tomoe','haru','sera','hiroe','kyouko','yuuko',
    'shiromi','kurumi','tomoki','hiroko','miharu']);
  const drawPowers = {saki:4,yuuki:3,koromo:4,kana:5,kuro:6,yuu:5,komaki:5,hatsumi:3,kasumi:5,arata:5,kinue:4,suzu:4,
    aislinn:4,toyone:4,takami:6,seiko:3,izumi:4,sumiyo:4,seika:5,kaori:3,mutsuki:4};
  const postCallSkills = new Set(['ako','yuuko','kurumi','seiko']);
  const warm = t=>t<9||[9,11,13,14,15,17,18,22,24,26,33].includes(t);
  function lineup(opts){
    const chosen=Array.isArray(opts.characters)?opts.characters:[opts.character];
    const roster=Array(4).fill(null),used=new Set();
    for(let i=0;i<4;i++)if(cast.includes(chosen[i])&&!used.has(chosen[i])){
      roster[i]=chosen[i];used.add(chosen[i]);
    }
    return roster.map((id,seat)=>{
      if(id)return id;
      const fallback=seat===0&&cast.includes(opts.character)&&!used.has(opts.character)?opts.character:cast.find(c=>!used.has(c));
      used.add(fallback);return fallback;
    });
  }
  const honors = ['东','南','西','北','白','发','中'];
  const terminal = t => t >= 27 || t % 9 === 0 || t % 9 === 8;
  const nameTile = t => t >= 27 ? honors[t-27] : (t%9+1)+['万','筒','索'][Math.floor(t/9)];
  const nextSeat = i => (i+1)%4;
  const seatWind = (s,i) => (i+4-s.dealer)%4;
  function rankOrder(s,scores=s.players.map(p=>p.score)){
    const first=s.initialDealer ?? 0;
    return [0,1,2,3].map(offset=>(first+offset)%4).sort((a,b)=>scores[b]-scores[a]);
  }
  const unique = a => [...new Set(a)];
  const sort = a => a.sort((x,y)=>x-y);
  const round100 = n => Math.ceil(n/100)*100;
  const count = arr => {const v = Array(34).fill(0); for(const t of arr) v[t]++; return v};
  const remove = (a,t) => {const i = a.indexOf(t); if(i<0) throw Error('缺少牌'); a.splice(i,1)};
  const minus = (a,tiles) => {const b=a.slice();for(const t of tiles)remove(b,t);return b};
  const closed = p => p.calls.every(c=>c.type==='ankan');
  const cache = new WeakMap();
  function memo(s,key,fn){
    let m=cache.get(s);
    if(!m){m=new Map();cache.set(s,m)}
    if(!m.has(key))m.set(key,fn());
    return m.get(key);
  }
  function note(s,str){s.log.push(str);if(s.log.length>70)s.log.shift()}
  function start(opts={}) {
    const roster=lineup(opts);
    const mode=opts.mode==='east'?'east':'single';
    const randomStart=mode==='single' && opts.randomStart===true;
    const initialDealer=randomStart?Math.floor(Math.random()*4):0;
    const s={version:1,mode,skills:opts.skills!==false,randomStart,initialDealer,
      dealer:initialDealer,roundIndex:0,honba:0,sticks:0,players:roster.map(character=>({character,score:25000})),roundHistory:[],log:[]};
    setup(s);return s;
  }
  function setup(s){
    cache.delete(s);
    s.handStartScores=s.players.map(p=>p.score);
    const deck=Array.from({length:136},(_,i)=>Math.floor(i/4));
    for(let i=135;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    const dead=deck.splice(-14);
    s.rinshan=dead.slice(0,4); s.ind=[];s.ura=[];
    for(let i=4;i<14;i+=2){s.ind.push(dead[i]);s.ura.push(dead[i+1])}
    s.dora=s.ind.slice(0,1);s.deadUsed=[];s.kans=[];s.interrupted=false;s.pending=null;
    s.lastDiscard=null;s.phase='draw';s.turn=s.dealer;s.result=null;s.log=[];
    for(const p of s.players){
      Object.assign(p,{hand:sort(deck.splice(-13)),calls:[],river:[],riichi:false,doubleRiichi:false,
        ippatsu:false,furiten:false,riichiFuriten:false,missedWait:null,skillUsed:false,armed:false,drawn:null,
        rinshanDraw:false,drawEffect:null,drawCount:0,hint:null,intel:null,veiled:false,ward:false,wardTarget:null,focusSuit:null,forbid:[]});
    }
    s.wall=deck;note(s,'东'+['一','二','三','四'][s.roundIndex]+'局开局 · '+names[s.players[s.dealer].character]+'坐庄');
  }
  function visible(s,i){
    const v=count(s.players[i].hand);
    for(const p of s.players){
      for(const d of p.river)if(!d.called)v[d.tile]++;
      for(const c of p.calls)for(const t of c.tiles)v[t]++;
    }
    for(const t of s.dora)v[t]++;
    return v;
  }
  function winScore(s,i,t,tsumo,{kanType=null,doubleYakuman=true}={}){
    const p=s.players[i];
    if(!tsumo&&(p.furiten||p.riichiFuriten))return null;
    const ctx={tsumo,doubleYakuman,riichi:p.riichi,doubleRiichi:p.doubleRiichi,ippatsu:p.ippatsu,
      seat:seatWind(s,i),round:0,rinshan:tsumo&&p.rinshanDraw,
      chankan:kanType==='kakan',last:!kanType&&!s.wall.length&&!(tsumo&&p.rinshanDraw),
      dora:s.dora,ura:p.riichi?s.ura.slice(0,s.dora.length):[],
      firstWin:tsumo&&!s.interrupted&&p.drawCount===1&&!p.river.length?(s.dealer===i?'tenhou':'chiihou'):null};
    const scoring=Rules.score(tsumo?p.hand:[...p.hand,t],p.calls,t,ctx);
    if(!scoring||kanType==='ankan'&&(!p.hand.every(terminal)||!terminal(t)||unique([...p.hand,t]).length!==13))return null;
    if(!tsumo&&p.river.length){
      const waits=Rules.waits(p.hand,p.calls);
      if(p.river.some(d=>waits.includes(d.tile)))return null;
    }
    return scoring;
  }
  function handShape(hand){
    const c=count(hand);let n=0;
    for(let t=0;t<34;t++)if(c[t]){
      if(c[t]===4)n+=8;else n+=[0,0,7,16][c[t]];
      if(t<27){if(t%9<8&&c[t+1])n+=6;if(t%9<7&&c[t+2])n+=2;if(t%9>=2&&t%9<=6)n+=0.35}
    }
    return n;
  }
  const fillsGap=(tile,counts)=>tile<27 && tile%9>0 && tile%9<8 && counts[tile-1]>0 && counts[tile+1]>0;
  // Valid open-ended blocks start at ranks 2 to 7 (23 through 78).
  function finishesRyanmen(tile,counts){
    if(tile>=27)return false;
    const rank=tile%9;
    return (rank<=5 && counts[tile+1]>0 && counts[tile+2]>0) ||
      (rank>=3 && counts[tile-1]>0 && counts[tile-2]>0);
  }
  function finishesSequence(tile,counts){
    if(tile>=27)return false;
    const rank=tile%9;
    return fillsGap(tile,counts) || (rank>=2 && counts[tile-1]>0 && counts[tile-2]>0) ||
      (rank<=6 && counts[tile+1]>0 && counts[tile+2]>0);
  }
  function drawPreference(s,i){
    const p=s.players[i],counts=count(p.hand);
    switch(p.character){
      case 'kuro':{
        const bonuses=s.dora.map(Rules.nextDora);
        return t=>bonuses.includes(t)?0:-1;
      }
      case 'yuu':return t=>warm(t)?0:-1;
      case 'komaki':return t=>terminal(t)&&!counts[t]?0:-1;
      case 'kasumi':return t=>Math.floor(t/9)===p.focusSuit?0:-1;
      case 'kinue':return t=>fillsGap(t,counts)?0:-1;
      case 'aislinn':return t=>finishesSequence(t,counts)?0:-1;
      case 'mutsuki':return t=>finishesRyanmen(t,counts)?0:-1;
      case 'sumiyo':return t=>t>=27&&counts[t]===1?0:-1;
      case 'takami':{
        const sown=p.river.slice(0,3).map(d=>d.tile);
        return t=>sown.includes(t)?0:-1;
      }
      case 'kaori':return t=>{
        const hand=p.hand.concat(t);
        if(Rules.shanten(hand,p.calls)<0 && Rules.score(hand,p.calls,t,{tsumo:true,seat:seatWind(s,i),round:0,
          riichi:p.riichi,last:s.wall.length===1,dora:s.dora}))return 1;
        return terminal(t)&&counts[t]===2?0:-1;
      };
      case 'suzu': case 'toyone': case 'izumi': case 'seika':{
        const before=Rules.shanten(p.hand,p.calls);
        return t=>{
          if(p.character==='izumi'&&terminal(t))return -1;
          if(p.character==='seika'&&counts[t]!==1)return -1;
          return Rules.shanten(p.hand.concat(t),p.calls)<before?0:-1;
        };
      }
      case 'hatsumi':{
        const seat=27+seatWind(s,i);
        return t=>{
          if(t<=27||t>30||t===seat)return -1;
          return counts[t]===2?2:counts[t]===1?1:0;
        };
      }
      case 'arata':return t=>t>=9&&t<=17&&(counts[t]>=2||finishesSequence(t,counts))?0:-1;
      default:return ()=>0;
    }
  }
  function usefulDraw(s,i,candidates,rinshan,preference){
    const p=s.players[i];
    let best=0,bestPriority=-1,bestVal=-Infinity;
    for(let k=0;k<candidates.length;k++){
      const t=candidates[k],priority=preference(t);
      if(priority<0||priority<bestPriority)continue;
      const h=[...p.hand,t],distance=Rules.shanten(h,p.calls);
      const win=distance<0&&Rules.score(h,p.calls,t,{tsumo:true,rinshan,riichi:p.riichi,seat:seatWind(s,i),round:0,last:!rinshan&&s.wall.length===1,dora:s.dora});
      const v=(win?10000+(p.character==='kana'?win.base:0):0)-distance*100+handShape(h);
      if(priority>bestPriority||v>bestVal){best=k;bestPriority=priority;bestVal=v}
    }
    return best;
  }
  function draw(s,i,rinshan=false){
    if(!s.wall.length){finishDraw(s);return}
    cache.delete(s);
    const p=s.players[i],pile=rinshan?s.rinshan:s.wall;
    let n=1;
    p.drawEffect=null;
    if(p.armed&&(p.character==='saki')===rinshan){
      p.armed=false;
      if(blocked(s,i))p.drawEffect='blocked';
      else{
        p.drawEffect='applied';
        n=drawPowers[p.character]||1;
        if(p.character==='hatsumi'&&seatWind(s,i)===3)n=6;
        if(p.character==='seiko')n=Math.min(5,2+p.calls.filter(m=>m.type!=='ankan').length);
        note(s,names[p.character]+'的「'+titles[p.character]+'」生效');
      }
    }
    const preference=p.drawEffect==='applied'?drawPreference(s,i):null;
    const offset=n===1?0:usefulDraw(s,i,pile.slice(-n).reverse(),rinshan,preference);
    const end=pile.length-1;
    [pile[end],pile[end-offset]]=[pile[end-offset],pile[end]];
    if(preference&&preference(pile[end])<0)p.drawEffect='ordinary';
    const tile=pile.pop();
    if(rinshan)s.deadUsed.push(s.wall.shift());
    sort(p.hand);p.hand.push(tile);p.drawn=tile;p.drawCount++;p.rinshanDraw=rinshan;
    p.furiten=false;p.forbid=[];p.hint=null;
    if(!p.ward&&!p.veiled)p.intel=null;
    s.turn=i;s.phase='discard';s.pending=null;
  }
  // An empty reason is the game's permission to activate. The table displays the same result.
  function skillReason(s,i){
    return memo(s,'skill-status'+i,()=>{
      const p=s.players[i],id=p.character,n=s.wall.length;
      if(!s.skills)return '本场未启用技能';
      if(s.result||s.phase==='over')return '本局已结束';
      if(p.ward)return p.wardTarget==null?'结界守护中':'封锁中 · '+names[s.players[p.wardTarget].character];
      if(p.veiled)return '已隐身 · 待舍牌';
      if(p.armed)return id==='saki'?'已发动 · 待开杠':'已发动 · 待摸牌';
      if(p.skillUsed){
        if(p.drawEffect && p.drawn!=null){
          const status={applied:'生效',ordinary:'照常摸牌',blocked:'被结界抵消'}[p.drawEffect];
          if(status)return status+' · 摸入'+nameTile(p.drawn);
        }
        return '本局已使用';
      }
      if(p.riichi)return '立直后无法发动';
      if(!n && (id in drawPowers||id==='shizuno'||id==='momoko'||id==='sae'))return '牌山已空';
      if(id==='koromo'&&n>24)return '余 '+n+' 张，降至 24 张可用';
      if(id==='shizuno'&&n>56)return '余 '+n+' 张，降至 56 张可用';
      if((id==='yuuki'||id==='awai'||id==='izumi')&&p.river.length>=3)return '已过前三次舍牌的发动时机';
      if(s.phase!=='discard'||s.turn!==i)return '等待自己的出牌回合';
      if(p.drawn==null&&!postCallSkills.has(id))return '需在自己摸牌后发动';
      if(tactical.has(id))return Tactical.skillReason(s,i);
      switch(id){
        case 'saki':return s.kans.length<4?'':'场上已有四杠';
        case 'kinue':{
          const counts=count(p.hand);
          return counts.some((_,tile)=>fillsGap(tile,counts))?'':'需持有同花色、相隔两点的数牌';
        }
        case 'suzu':return p.river.length>=4?'':'已舍 '+p.river.length+' 张，至少需 4 张';
        case 'aislinn':return closed(p)?'':'需保持门前清';
        case 'toyone':return s.players.some((o,j)=>j!==i&&o.riichi)?'':'等待对手立直';
        case 'sae':return sealTarget(s,i)!=null?'':'没有可封锁的对手技能';
        case 'hajime':return n>=2?'':'活牌山至少需 2 张';
        case 'satomi':return n>=3?'':'活牌山至少需 3 张';
        case 'takami':return p.river.length>=3?'':'需先舍出三张牌';
        case 'seiko':return closed(p)?'需先吃、碰或明杠':'';
        case 'sumiyo':{
          const counts=count(p.hand),seen=visible(s,i);
          return counts.some((n,t)=>t>=27&&n===1&&seen[t]<4)?'':'需持有仍有未见张数的单张字牌';
        }
        case 'seika':return s.players.some(o=>o.score>p.score)?'':'需有对手点数领先';
        case 'kaori':return p.calls.length?'需无副露、无暗杠':'';
        case 'mutsuki':{
          const counts=count(p.hand);
          return counts.some((_,t)=>finishesRyanmen(t,counts))?'':'需有 23 至 78 的同花连续搭子';
        }
        case 'kana':return s.players.every(o=>o.score>=p.score)?'':'需处于末位或并列末位';
        case 'shizuno':return s.players.some((o,j)=>j!==i&&(!o.skillUsed||o.armed))?'':'对手已无可抵消的技能';
        case 'ako':return closed(p)?'需先吃、碰或明杠':'';
        case 'touka':return closed(p)?'':'需保持门前清';
        case 'yumi':return s.players.some((o,j)=>j!==i&&o.riichi)?'':'等待对手立直';
        case 'jun':case 'awai':return n>=2?'':'余 '+n+' 张，至少需 2 张';
        case 'komaki': {
          if(!closed(p))return '需保持门前清';
          const kinds=unique(p.hand.filter(terminal)).length;
          return kinds>=5?'':'幺九牌有 '+kinds+' 种，需至少 5 种';
        }
        case 'kasumi':return p.hand.some(t=>t<27)||p.calls.some(m=>m.tiles.some(t=>t<27))?'':'手牌或副露中需有数牌';
        default:return '';
      }
    });
  }
  function sealTarget(s,i){
    const order=[1,2,3].map(k=>(i+k)%4);
    return order.find(j=>s.players[j].armed) ?? order.find(j=>!s.players[j].skillUsed&&!s.players[j].riichi);
  }
  function blocked(s,i){
    const defender=s.players.find(p=>p.ward&&p.wardTarget===i) ??
      s.players.find((p,j)=>j!==i&&p.ward&&p.wardTarget==null);
    if(!defender)return null;
    defender.ward=false;defender.wardTarget=null;
    const name=names[s.players[i].character],title=titles[s.players[i].character];
    defender.intel='「'+titles[defender.character]+'」抵消了'+name+'的「'+title+'」。';
    note(s,defender.intel);return defender;
  }
  function prefer(s,i,choices){
    const p=s.players[i];
    let best=null,value=-Infinity;
    for(const t of choices){
      const rest=minus(p.hand,[t]),v=-100*Rules.shanten(rest,p.calls)+handShape(rest);
      if(v>value){value=v;best=t}
    }
    return best;
  }
  function openAdvice(s,i){
    const p=s.players[i],visibleTiles=visible(s,i),melds=p.calls.flatMap(m=>m.tiles);
    const seat=seatWind(s,i),values=unique([27,27+seat,31,32,33]);
    const scoredValue=p.calls.some(m=>m.type!=='chi'&&values.includes(m.tiles[0]));
    let best=null,rank=-Infinity;
    for(const tile of unique(p.hand).filter(t=>!p.forbid.includes(t))){
      const rest=minus(p.hand,[tile]),counts=count(rest),distance=Rules.shanten(rest,p.calls);
      const routes=[];
      if(scoredValue||values.some(t=>counts[t]+4-visibleTiles[t]>=3)){
        const cost=scoredValue?0:Math.min(...values.filter(t=>counts[t]+4-visibleTiles[t]>=3).map(t=>Math.max(0,3-counts[t])));
        routes.push(['役牌',cost]);
      }
      if(melds.every(t=>!terminal(t)))routes.push(['断幺九',rest.filter(terminal).length]);
      for(let k=0;k<3;k++){
        const off=t=>t<27&&Math.floor(t/9)!==k;
        if(!melds.some(off))routes.push([['万','筒','索'][k]+'子染手',rest.filter(off).length]);
      }
      if(p.calls.every(m=>m.type!=='chi')){
        const trip=counts.filter(x=>x>=3).length,pairs=counts.filter(x=>x===2).length;
        routes.push(['对对和',Math.max(0,(4-p.calls.length-trip)*2+1-pairs)]);
      }
      routes.sort((a,b)=>a[1]-b[1]);
      const ctx={seat,round:0,tsumo:false},wins=distance===0?Rules.waits(rest,p.calls)
        .filter(t=>visibleTiles[t]<4&&Rules.score([...rest,t],p.calls,t,ctx)):[];
      const outs=wins.reduce((n,t)=>n+4-visibleTiles[t],0),route=routes[0];
      const val=-100*distance+(wins.length?65:0)+outs-4*(route?route[1]:12)+handShape(rest)*0.15;
      if(val>rank){rank=val;best={tile,wins,route}}
    }
    const {tile,wins,route}=best;
    const advice=wins.length?'按当前牌形可有役和的待牌为'+wins.map(nameTile).join('、')+'（荣和仍受振听限制）。'
      :route?'可往「'+route[0]+'」方向组牌。':'现有副露难以直接组成常见役，注意避免无役听牌。';
    return {intel:'建议打'+nameTile(tile)+'。'+advice,hint:{tile}};
  }
  function privateIntel(s,i){
    const p=s.players[i],id=p.character;
    if(tactical.has(id))return Tactical.cast(s,i);
    if(id==='ako')return openAdvice(s,i);
    if(id==='touka'){
      const indicator=s.ura[0],bonus=Rules.nextDora(indicator);
      const candidates=unique(p.hand),best=Math.min(...candidates.map(t=>Rules.shanten(minus(p.hand,[t]),p.calls)));
      const efficient=candidates.filter(t=>Rules.shanten(minus(p.hand,[t]),p.calls)===best);
      const keep=efficient.filter(t=>t!==bonus),tile=prefer(s,i,keep.length?keep:efficient);
      return {intel:'第一枚里宝牌指示是'+nameTile(indicator)+'，潜在里宝牌为'+nameTile(bonus)+'。建议打'+nameTile(tile)+'。',hint:{tile}};
    }
    const order=[1,2,3].map(k=>(i+k)%4);
    const j=order.find(j=>s.players[j].riichi),threat=s.players[j],waits=Rules.waits(threat.hand,threat.calls);
    const safe=unique(p.hand).filter(t=>!waits.includes(t)),tile=prefer(s,i,safe);
    return {intel:names[threat.character]+'的待牌：'+waits.map(nameTile).join('、')+'。'+(tile===null?'手中每种牌都在待牌内。':'建议打'+nameTile(tile)+'。'),hint:tile===null?null:{tile}};
  }
  function activate(s,i){
    const p=s.players[i],id=p.character;
    p.skillUsed=true;
    note(s,names[id]+'发动「'+titles[id]+'」');
    const defender=blocked(s,i);
    if(defender)p.intel='本次技能被「'+titles[defender.character]+'」抵消。';
    else if(id==='nodoka')p.hint=Rules.hint(p.hand,p.calls,visible(s,i));
    else if(tactical.has(id)||id==='touka'||id==='yumi'||id==='ako')Object.assign(p,privateIntel(s,i));
    else if(id==='shizuno'){p.ward=true;p.intel='深山结界已布下，等待下一次对手技能。'}
    else if(id==='sae'){
      p.wardTarget=sealTarget(s,i);p.ward=true;
      p.intel=names[id]+'锁定了'+names[s.players[p.wardTarget].character]+'，将抵消该对手下一次发动的技能或即将生效的摸牌技能。';
      note(s,p.intel);
    }
    else if(id==='momoko'){p.veiled=true;p.intel='隐形步已发动，下一张舍牌不会被吃、碰或明杠。'}
    else if(id==='jun'){s.wall.unshift(s.wall.pop());p.intel='原本位于山顶的牌已移到活牌山底。'}
    else if(id==='hajime'){
      const end=s.wall.length-1;
      [s.wall[0],s.wall[end]]=[s.wall[end],s.wall[0]];
      p.intel='交换了活牌山的首尾。现在山顶是'+nameTile(s.wall[end])+'，山底是'+nameTile(s.wall[0])+'。';
    }
    else if(id==='satomi'){
      const tile=s.wall.pop();
      s.wall.splice(s.wall.length-2,0,tile);
      p.intel='原山顶移至第三张。现在从山顶起依次为'+s.wall.slice(-3).reverse().map(nameTile).join('、')+'。';
    }
    else if(id==='awai'){
      const next=s.players[nextSeat(i)],end=s.wall.length-1;
      const distance=tile=>Rules.shanten(next.hand.concat(tile),next.calls);
      if(distance(s.wall[end])<distance(s.wall[end-1])){
        [s.wall[end],s.wall[end-1]]=[s.wall[end-1],s.wall[end]];
      }
      p.intel='星轨所见：当前山顶是'+nameTile(s.wall[end])+'。无人鸣牌或改变牌山时，下家将摸到它。';
    }
    else if(id==='kasumi'){
      const suits=[0,0,0];
      for(const tile of p.hand.concat(p.calls.flatMap(m=>m.tiles)))if(tile<27)suits[Math.floor(tile/9)]++;
      p.focusSuit=suits.indexOf(Math.max(...suits));p.armed=true;
      p.intel='一色结界已锁定'+['万','筒','索'][p.focusSuit]+'子，下次普通摸牌时生效。';
    }
    else p.armed=true;
    cache.delete(s);
  }
  function normalOptions(s,i){
    return memo(s,'own'+i,()=>{
      const p=s.players[i],a=[],drawn=p.drawn;
      if(drawn!==null&&winScore(s,i,drawn,true))a.push({type:'tsumo',tile:drawn});
      const legal=p.riichi?[drawn]:unique(sort(p.hand.slice())).filter(t=>!p.forbid.includes(t));
      for(const tile of legal)a.push(p.riichi?{type:'discard',tile,handIndex:p.hand.length-1}:{type:'discard',tile});
      if(!p.riichi&&closed(p)&&p.score>=1000&&s.wall.length>=4&&drawn!==null&&Rules.shanten(p.hand,p.calls)<=0)
        for(const tile of legal){const h=minus(p.hand,[tile]);if(Rules.shanten(h,p.calls)===0&&Rules.waits(h,p.calls).length)a.push({type:'riichi',tile})}
      if(s.kans.length<4&&s.wall.length&&drawn!==null){
        const c=count(p.hand);
        for(let t=0;t<34;t++)if(c[t]===4&&(!p.riichi||t===drawn&&Rules.riichiKan(p.hand,p.calls,drawn)))a.push({type:'ankan',tile:t});
        if(!p.riichi)for(const m of p.calls)if(m.type==='pon'&&c[m.tiles[0]])a.push({type:'kakan',tile:m.tiles[0]});
      }
      if(!p.river.length&&!s.interrupted&&drawn!==null&&unique(p.hand.filter(terminal)).length>=9)a.push({type:'kyuushu'});
      if(!skillReason(s,i))a.push({type:'skill'});
      return a;
    });
  }
  function discard(s,i,t,declare,handIndex){
    const p=s.players[i];
    const drawnIndex=p.drawn===null?-1:p.hand.length-1;
    // A tile-only decision (AI or auto-discard) uses the drawn copy when it matches.
    const index=handIndex??(drawnIndex>=0&&p.hand[drawnIndex]===t?drawnIndex:p.hand.indexOf(t));
    if(index<0||p.hand[index]!==t)throw Error('缺少牌');
    const tsumogiri=drawnIndex>=0&&index===drawnIndex;
    p.hand.splice(index,1);sort(p.hand);
    p.ippatsu=false;p.drawn=null;p.drawEffect=null;p.forbid=[];p.hint=null;p.rinshanDraw=false;
    p.river.push({tile:t,riichi:declare,called:false,tsumogiri});s.lastDiscard={seat:i,tile:t};
    note(s,names[p.character]+(declare?' 立直 · ':' ')+(tsumogiri?'摸切 ':'手切 ')+nameTile(t));
    s.pending={seat:i,tile:t,declare,veiled:!!p.veiled};p.veiled=false;s.phase='react';s.turn=i;cache.delete(s);
  }
  function forbidden(tile,group,type){
    const v=[tile];
    if(type==='chi'){
      if(tile===group[0]&&tile%9<6)v.push(tile+3);
      if(tile===group[2]&&tile%9>2)v.push(tile-3);
    }
    return v;
  }
  function takeList(group,tile){return minus(group,[tile])}
  function reactionOptions(s,i){
    return memo(s,'react'+i,()=>{
      const q=s.pending,p=s.players[i],a=[];
      if(!q||i===q.seat)return a;
      const t=q.tile;
      if(winScore(s,i,t,false,{kanType:q.kan}))a.push({type:'ron',tile:t});
      if(q.kan||q.veiled||p.riichi||!s.wall.length||isFourKanAbort(s))return a;
      const c=count(p.hand);
      function offer(type,tiles){
        const rest=minus(p.hand,takeList(tiles,t));
        if(type==='minkan'||rest.some(x=>!forbidden(t,tiles,type).includes(x)))a.push({type,tile:t,tiles});
      }
      if(c[t]>=2)offer('pon',[t,t,t]);
      if(c[t]===3&&s.kans.length<4)offer('minkan',[t,t,t,t]);
      if(nextSeat(q.seat)===i&&t<27)
        for(let low=Math.max(t-t%9,t-2);low<=Math.min(t,t-t%9+6);low++){
          const group=[low,low+1,low+2];
          if(group.every(n=>n===t||c[n]))offer('chi',group);
        }
      return a;
    });
  }
  function actions(s){
    if(s.phase==='result')return [{type:'next'}];
    if(s.phase==='discard'&&s.turn===0)return normalOptions(s,0);
    if(s.phase==='react'){
      const a=reactionOptions(s,0);if(a.length)return [...a,{type:'pass'}];
    }
    return [];
  }
  function breakFirst(s){s.interrupted=true;for(const p of s.players)p.ippatsu=false}
  function declareKan(s,i,action){
    s.pending={seat:i,tile:action.tile,kan:action.type};
    s.phase='react';cache.delete(s);
  }
  function applyKan(s,i,type,t){
    const p=s.players[i];
    if(type==='ankan'){
      p.hand=minus(p.hand,[t,t,t,t]);p.calls.push({type,tiles:[t,t,t,t],from:i,called:t});
    }else if(type==='kakan'){
      remove(p.hand,t);const m=p.calls.find(c=>c.type==='pon'&&c.tiles[0]===t);m.type=type;m.tiles.push(t);
    }
    breakFirst(s);s.kans.push(i);s.dora=s.ind.slice(0,s.kans.length+1);
    note(s,names[p.character]+({ankan:' 暗杠 ',kakan:' 加杠 ',minkan:' 明杠 '}[type])+nameTile(t));
    draw(s,i,true);
  }
  function applyMeld(s,i,action){
    const q=s.pending,p=s.players[i],d=s.players[q.seat].river;
    d[d.length-1].called=true;
    p.hand=minus(p.hand,takeList(action.tiles,q.tile));sort(p.hand);
    p.calls.push({type:action.type,tiles:action.tiles.slice(),from:q.seat,called:q.tile});
    p.furiten=false;p.drawn=null;p.hint=null;p.rinshanDraw=false;
    breakFirst(s);cache.delete(s);
    if(action.type==='minkan'){applyKan(s,i,'minkan',q.tile);return}
    p.forbid=forbidden(q.tile,action.tiles,action.type);
    s.phase='discard';s.turn=i;s.pending=null;
    note(s,names[p.character]+(action.type==='chi'?' 吃 ':' 碰 ')+nameTile(q.tile));
  }
  function isFourKanAbort(s){return s.kans.length===4&&new Set(s.kans).size>1}
  function recordRound(s){
    const r=s.result, scores=s.players.map(p=>p.score);
    if(!Array.isArray(s.roundHistory)){
      s.roundHistory=[];
      s.historyIncomplete=s.roundIndex>0||s.honba>0;
    }
    const last=s.roundHistory.at(-1);
    if(last&&last.roundIndex===s.roundIndex&&last.honba===s.honba)return;
    let delta=null;
    if(s.handStartScores?.length===4){
      delta=scores.map((score,i)=>score-s.handStartScores[i]);
    }else if(r.delta?.length===4&&s.players.every(p=>typeof p.riichi==='boolean')){
      // Older saves kept settlement transfers and the four accepted declarations.
      delta=r.delta.map((value,i)=>value-(s.players[i].riichi?1000:0));
    }
    const detail=r.type==='tsumo'&&Number.isInteger(r.tile)?nameTile(r.tile):r.detail;
    s.roundHistory.push({roundIndex:s.roundIndex,honba:s.honba,dealer:s.dealer,
      title:r.title,detail,scores,delta,sticks:s.sticks});
  }
  function settle(s,r,repeat){
    const p=s.players;
    r.repeat=repeat;r.final=s.mode==='single'||p.some(x=>x.score<0)||
      (s.roundIndex===3&&(!repeat||(r.type==='tsumo'||r.type==='ron'||r.type==='nagashi')&&rankOrder(s)[0]===s.dealer));
    // At the end of a match any deposits still on the table go to first place (initial seat breaks ties).
    if(r.final&&s.sticks){
      const lead=rankOrder(s)[0];
      const pot=1000*s.sticks;p[lead].score+=pot;r.delta[lead]+=pot;s.sticks=0;r.detail+=' · 供托 '+pot+' 点归首位';
    }
    s.phase='result';s.result=r;s.pending=null;cache.delete(s);
    recordRound(s);
    note(s,r.title+' · '+r.detail);
  }
  function winningPoints(s,winners,base,tsumo,from,deposit,payments){
    const delta=[0,0,0,0],honba=s.honba*(tsumo?100:300);
    for(const winner of winners){
      const dealer=winner===s.dealer;
      for(let payer=0;payer<4;payer++)if(payer!==winner&&(tsumo||payer===from)){
        const factor=tsumo?(dealer||s.dealer===payer?2:1):(dealer?6:4);
        const hand=round100(base*factor);
        delta[payer]-=hand+honba;delta[winner]+=hand+honba;
        if(payments)payments.push({from:payer,to:winner,hand,honba});
      }
    }
    delta[winners[0]]+=deposit;
    return delta;
  }
  function winDelta(s,i,base,tsumo,from){
    return winningPoints(s,[i],base,tsumo,from,s.sticks*1000);
  }
  function winSettlement(s,winners,base,tsumo,from,deposit){
    const breakdown={payments:[],deposit,recipient:winners[0]};
    const delta=winningPoints(s,winners,base,tsumo,from,deposit,breakdown.payments);
    return {delta,breakdown};
  }
  function paymentBreakdown(s,r){
    if(r.breakdown)return r.breakdown;
    // Older result saves include the four deltas. Their sum is the table's awarded deposit.
    if(r.winner==null||!r.scoring?.base||r.delta?.length!==4)return null;
    const deposit=r.delta.reduce((sum,n)=>sum+n,0);
    if(deposit<0||deposit%1000!==0)return null;
    const previous=winSettlement(s,r.winners||[r.winner],r.scoring.base,r.type!=='ron',r.from,deposit);
    return previous.delta.every((n,j)=>n===r.delta[j])?previous.breakdown:null;
  }
  function finishWin(s,i,t,tsumo,from,kan=null){
    const score=winScore(s,i,t,tsumo,{kanType:kan});
    if(!score)throw Error('不成立的和牌');
    const {delta,breakdown}=winSettlement(s,[i],score.base,tsumo,from,s.sticks*1000);
    s.sticks=0;delta.forEach((d,j)=>s.players[j].score+=d);
    const type=tsumo?'tsumo':'ron';
    settle(s,{type,winner:i,from:tsumo?null:from,tile:t,scoring:score,delta,breakdown,tenpai:[],
      title:names[s.players[i].character]+' · '+(tsumo?'自摸':'荣和'),detail:(tsumo?'自摸':names[s.players[from].character]+'放铳')+' · '+nameTile(t)},i===s.dealer);
  }
  function restoreWinScoring(s){
    const r=s.result;
    if(r?.scoring?.limit!=='累计役满'||(r.type!=='ron'&&r.type!=='tsumo'))return;
    // Repair the old label using the multipliers that determined the saved payments.
    const score=winScore(s,r.winner,r.tile,r.type==='tsumo',{doubleYakuman:false});
    if(score?.limit==='役满'&&score.base===r.scoring.base)r.scoring=score;
  }
  function finishNagashi(s){
    const eligible=s.players.map((p,i)=>i).filter(i=>{
      const p=s.players[i];
      return closed(p)&&p.river.length&&p.river.every(d=>terminal(d.tile)&&!d.called);
    }).sort((a,b)=>seatWind(s,a)-seatWind(s,b));
    if(!eligible.length)return false;
    const {delta,breakdown}=winSettlement(s,eligible,2000,true,null,s.sticks*1000);
    s.sticks=0;
    delta.forEach((d,i)=>s.players[i].score+=d);
    settle(s,{type:'nagashi',winner:eligible[0],winners:eligible,from:null,tile:null,
      scoring:{han:5,fu:0,yaku:[['流局满贯',5]],base:2000,limit:'满贯'},delta,breakdown,tenpai:[],
      title:'流局满贯',detail:eligible.map(i=>names[s.players[i].character]).join('、')+' · 全部弃牌均为未被鸣走的幺九牌'},eligible.includes(s.dealer));
    return true;
  }
  function finishDraw(s,abort=''){
    const tenpai=[],delta=[0,0,0,0];
    if(!abort){
      if(finishNagashi(s))return;
      s.players.forEach((p,i)=>{if(Rules.waits(p.hand,p.calls).length)tenpai.push(i)});
      if(tenpai.length&&tenpai.length<4){
        for(let i=0;i<4;i++)delta[i]=tenpai.includes(i)?3000/tenpai.length:-3000/(4-tenpai.length);
        delta.forEach((d,j)=>s.players[j].score+=d);
      }
    }
    settle(s,{type:abort?'abort':'draw',winner:null,from:null,tile:null,scoring:null,delta,tenpai,
      title:abort||'荒牌流局',detail:abort?'途中流局':tenpai.length?tenpai.map(i=>names[s.players[i].character]).join('、')+'听牌':'全员未听'},Boolean(abort)||tenpai.includes(s.dealer));
  }
  function chooseReact(s,i,a){
    const p=s.players[i],ron=a.find(x=>x.type==='ron');if(ron)return ron;
    if(!a.length)return null;
    const old=Rules.shanten(p.hand,p.calls);
    let selected=null,best=-Infinity;
    for(const op of a){
      const t=op.tile,rest=minus(p.hand,takeList(op.tiles,t)),calls=[...p.calls,op];
      const valued=v=>v>=31||v===27||v===27+seatWind(s,i);
      const hasValue=calls.some(c=>c.type!=='chi'&&valued(c.tiles[0]))||p.hand.some(v=>valued(v)&&p.hand.filter(n=>n===v).length>=3);
      const noTerminals=calls.every(c=>c.tiles.every(x=>!terminal(x)))&&rest.filter(terminal).length<=1;
      const suitSet=new Set(calls.flatMap(c=>c.tiles).filter(x=>x<27).map(x=>Math.floor(x/9)));
      const flush=suitSet.size<=1&&[0,1,2].some(k=>(!suitSet.size||suitSet.has(k))&&rest.filter(x=>x<27&&Math.floor(x/9)!==k).length<=1);
      if(!hasValue&&!noTerminals&&!flush)continue;
      const f=forbidden(t,op.tiles,op.type);
      const d=op.type==='minkan'?Rules.shanten(rest,calls):Math.min(...unique(rest).filter(x=>!f.includes(x)).map(x=>Rules.shanten(minus(rest,[x]),calls)));
      if(d>=old&&!(op.type==='minkan'&&d<=old))continue;
      const value=-10*d+(op.type==='minkan'?3:0)+(valued(t)?1:0);
      if(value>best){best=value;selected=op}
    }
    return selected;
  }
  function resolve(s,humanChoice){
    const q=s.pending,i=q.seat,p=s.players[i],choices=[];
    for(let k=1;k<=3;k++){
      const j=(i+k)%4,a=reactionOptions(s,j);
      const op=j===0?humanChoice:chooseReact(s,j,a);
      if(op&&op.type!=='pass')choices.push([j,op]);
      if(!op||op.type!=='ron'){
        // A skipped tile that completes the shape also causes temporary furiten when no yaku existed.
        const other=s.players[j];
        if(!q.kan&&!other.furiten&&!other.riichiFuriten&&Rules.shanten(other.hand,other.calls)===0&&Rules.waits(other.hand,other.calls).includes(q.tile)
           ||q.kan&&a.some(x=>x.type==='ron')){
          if(!other.furiten&&!other.riichiFuriten)other.missedWait=q.tile;
          other.furiten=true;if(other.riichi)other.riichiFuriten=true;
        }
      }
    }
    const win=choices.find(([,op])=>op.type==='ron');
    if(win){finishWin(s,win[0],q.tile,false,i,q.kan);return}
    if(q.kan){applyKan(s,i,q.kan,q.tile);return}
    if(q.declare){
      p.riichi=true;p.doubleRiichi=p.river.length===1&&!s.interrupted;p.ippatsu=true;p.score-=1000;s.sticks++;
      const sealer=s.players.find(o=>o.ward&&o.wardTarget===i);
      if(sealer&&!p.armed){
        sealer.ward=false;sealer.wardTarget=null;
        sealer.intel=names[p.character]+'已立直，无法再发动技能，封印解除。';
        note(s,sealer.intel);
      }
    }
    if(isFourKanAbort(s)){finishDraw(s,'四杠散了');return}
    const meld=choices.find(([,op])=>op.type==='pon'||op.type==='minkan')||choices.find(([,op])=>op.type==='chi');
    if(meld){applyMeld(s,meld[0],meld[1]);return}
    if(s.players.every(x=>x.riichi)){finishDraw(s,'四家立直');return}
    if(!s.interrupted&&q.tile>=27&&q.tile<=30&&s.players.every(x=>x.river.length===1&&x.river[0].tile===q.tile)){finishDraw(s,'四风连打');return}
    if(!s.wall.length){finishDraw(s);return}
    s.turn=nextSeat(i);s.phase='draw';s.pending=null;cache.delete(s);
  }
  function next(s){
    if(s.phase!=='result')return false;
    if(!Array.isArray(s.roundHistory))recordRound(s);
    if(s.result.final){s.phase='over';cache.delete(s);return true}
    if(s.result.type==='draw'||s.result.type==='abort'||s.result.repeat)s.honba++;else s.honba=0;
    if(!s.result.repeat){s.dealer=nextSeat(s.dealer);s.roundIndex++}
    setup(s);return true;
  }
  function execute(s,i,op,handIndex=op.handIndex){
    if(op.type==='skill')activate(s,i);
    else if(op.type==='tsumo')finishWin(s,i,op.tile,true,null);
    else if(op.type==='kyuushu')finishDraw(s,'九种九牌');
    else if(op.type==='ankan'||op.type==='kakan')declareKan(s,i,op);
    else discard(s,i,op.tile,op.type==='riichi',handIndex);
  }
  function act(s,requested){
    if(!requested)return false;
    const op=actions(s).find(a=>a.type===requested.type&&(requested.tile===undefined||a.tile===requested.tile)&&
      (!a.tiles||!requested.tiles||a.tiles.join()===requested.tiles.join()));
    if(!op)return false;
    const handIndex=requested.handIndex;
    if(handIndex!==undefined){
      if(op.type!=='discard'&&op.type!=='riichi')return false;
      if(!Number.isInteger(handIndex)||s.players[0].hand[handIndex]!==op.tile)return false;
      if(op.handIndex!==undefined&&op.handIndex!==handIndex)return false;
    }
    if(op.type==='next')return next(s);
    if(s.phase==='react')resolve(s,op);
    else execute(s,0,op,handIndex);
    return true;
  }
  const lastRound=s=>s.mode==='single'||s.roundIndex===3;
  function expensiveMelds(s,player){
    const open=player.calls.filter(m=>m.type!=='ankan');
    if(open.length<2)return false;
    const tiles=player.calls.flatMap(m=>m.tiles);
    const bonuses=s.dora.map(Rules.nextDora);
    const visibleDora=bonuses.reduce((sum,bonus)=>sum+tiles.filter(t=>t===bonus).length,0);
    const dragonSets=player.calls.filter(m=>m.type!=='chi'&&m.tiles[0]>=31).length;
    const suits=new Set(tiles.filter(t=>t<27).map(t=>Math.floor(t/9)));
    return visibleDora>=3||dragonSets>=2||(open.length>=3&&suits.size<=1);
  }
  function chooseDiscard(s,i,a){
    const p=s.players[i],base=a.filter(x=>x.type==='discard');
    if(p.riichi||base.length===1)return base[0].tile;
    if(p.hint&&base.some(op=>op.tile===p.hint.tile))return p.hint.tile;
    const final=lastRound(s);
    const threats=s.players.filter((other,j)=>j!==i&&(other.riichi||final&&expensiveMelds(s,other)));
    const protectLead=threats.length>0&&final&&rankOrder(s)[0]===i;
    const seen=visible(s,i);
    // The unrestricted attack uses the same visible-tile calculation as the efficiency hint.
    if(!threats.length&&!p.forbid.length)return Rules.hint(p.hand,p.calls,seen).tile;

    const candidates=base.map(({tile})=>{
      const rest=minus(p.hand,[tile]),distance=Rules.shanten(rest,p.calls);
      return {tile,rest,distance};
    });
    const closest=Math.min(...candidates.map(row=>row.distance));
    let best=-Infinity,bestShape=-Infinity,choice=base[0].tile;
    for(const {tile,rest,distance} of candidates){
      if(!threats.length&&distance>closest)continue;
      let outs=0;
      for(let draw=0;draw<34;draw++){
        if(seen[draw]<4&&Rules.shanten(rest.concat(draw),p.calls)<distance)outs+=4-seen[draw];
      }
      // Four more unseen improving tiles contribute one point against the defensive bonuses.
      let value=-100*distance+outs/4;
      if(threats.length&&(distance>0||protectLead)){
        const safety=protectLead?140:distance>=2?115:18;
        for(const opponent of threats)if(opponent.river.some(d=>d.tile===tile))value+=safety;
        if(tile>=27)value+=2*seen[tile];
      }
      const valueHonor=tile>=31||tile===27||tile===27+seatWind(s,i);
      const shape=handShape(rest)-(valueHonor&&rest.includes(tile)?3:0);
      if(value>best||value===best&&shape>bestShape){
        best=value;bestShape=shape;choice=tile;
      }
    }
    return choice;
  }
  function shouldRiichi(s,i,discardTile){
    if(!lastRound(s))return true;
    const p=s.players[i],hand=minus(p.hand,[discardTile]);
    const waits=Rules.waits(hand,p.calls),seen=visible(s,i);
    const permanentFuriten=waits.includes(discardTile)||p.river.some(d=>waits.includes(d.tile));
    const scores=s.players.map(player=>player.score),place=rankOrder(s,scores).indexOf(i);
    const afterDeposit=scores.slice();afterDeposit[i]-=1000;
    const risksPlace=rankOrder(s,afterDeposit).indexOf(i)>place;
    const context={seat:seatWind(s,i),round:0,dora:s.dora};
    let live=0,damaRonOuts=0,betterOutcomes=0,outcomes=0,damaCanClimb=false;
    // Each possible payment is projected from public scores. A successful declarer
    // recovers their own stick, so the net winning delta uses the existing pot.
    function placeAfterWin(base,tsumo,from){
      const delta=winDelta(s,i,base,tsumo,from);
      return rankOrder(s,scores.map((score,j)=>score+delta[j])).indexOf(i);
    }
    for(const tile of waits){
      const copies=4-seen[tile];
      if(copies<=0)continue;
      live+=copies;
      const complete=hand.concat(tile);
      for(const tsumo of [false,true]){
        if(!tsumo&&permanentFuriten)continue;
        const dama=Rules.score(complete,p.calls,tile,{...context,tsumo});
        if(!tsumo&&dama)damaRonOuts+=copies;
        const declared=Rules.score(complete,p.calls,tile,{...context,tsumo,riichi:true});
        if(!declared)continue;
        const payers=tsumo?[i]:[0,1,2,3].filter(j=>j!==i);
        for(const from of payers){
          const quietPlace=dama?placeAfterWin(dama.base,tsumo,from):place;
          if(quietPlace<place)damaCanClimb=true;
          if(placeAfterWin(declared.base,tsumo,from)<quietPlace)betterOutcomes+=copies;
          outcomes+=copies;
        }
      }
    }
    if(!live)return false;
    if(!permanentFuriten && !damaRonOuts)return true;
    // A placement lost to the deposit needs more than a single unlikely payer/wait.
    if(betterOutcomes && (!risksPlace||betterOutcomes*4>=outcomes))return true;
    if(!permanentFuriten && damaRonOuts*2<live && !risksPlace)return true;
    // Fourth with no ordinary route up can still gain from ippatsu or unknown ura.
    return place===3&&!damaCanClimb&&!permanentFuriten;
  }
  function step(s){
    if(s.phase==='draw'){draw(s,s.turn);return true}
    if(s.phase==='react'){
      if(reactionOptions(s,0).length)return false;
      resolve(s,null);return true;
    }
    if(s.phase!=='discard'||s.turn===0)return false;
    const i=s.turn,p=s.players[i],a=normalOptions(s,i);
    let op=a.find(x=>x.type==='tsumo')||a.find(x=>x.type==='kyuushu'&&Rules.shanten(p.hand,p.calls)>=3);
    const delay=['nodoka','teru','mihoko','jun','touka','momoko','ryuuka'].includes(p.character);
    if(!op&&a.some(x=>x.type==='skill')&&(!delay||p.river.length>=4||s.players.some(o=>o.riichi)))activate(s,i);
    if(!op)op=a.find(x=>x.type==='ankan'||x.type==='kakan');
    if(!op){
      const tile=chooseDiscard(s,i,a);
      const declaration=a.find(x=>x.type==='riichi'&&x.tile===tile);
      op=declaration&&shouldRiichi(s,i,tile)?declaration:a.find(x=>x.type==='discard'&&x.tile===tile);
    }
    execute(s,i,op);return true;
  }
  return {start,actions,act,step,next,seatWind,rankOrder,visible,skillReason,paymentBreakdown,restoreWinScoring};
})();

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
      discards:p.river.length,used:!!p.skillUsed,riichi:!!p.riichi,ward:!!p.ward,calls:p.calls.map(meld=>meld.type)
    }))};
  }

  function changes(before,state){
    const result=state.result;
    if(before.result)return [];
    if(result && wins.has(result.type))
      return [{kind:result.type,seat:result.winner,human:(result.winners||[result.winner]).includes(0)}];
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
      if(motion)node.appendChild(particles('victory'));
    }else if(motion && skill){
      const ribbon=element('div','fx-ribbon');
      const copy=element('div','fx-title');
      const speaker=element('span','fx-byline');
      speaker.append(element('span','',character.name),element('small','',blocked?'被'+blocked+'抵消':'技能发动'));
      copy.append(speaker,element('strong','',character.skill));
      ribbon.append(illustration(character),particles(family),copy);
      node.appendChild(ribbon);
    }else{
      const label=element('div','fx-tag');
      if(motion)label.appendChild(illustration(character));
      const copy=element('span','fx-tag-copy');
      copy.append(element('small','',character.name+(blocked?' · 被'+blocked+'抵消':'')),element('strong','',skill?character.skill:titles[kind]));
      label.appendChild(copy);
      node.appendChild(label);
    }
    active={node,victory,cue,impact:motion?impact(kind,victory):null};
    document.body.appendChild(node);
    layOut();
    timeout=setTimeout(showNext,victory?1020:skill?1280:770);
  }

  function present(before,state,speed){
    if(!document.hidden)DiscardFX.present(before,state,speed);
    const events=changes(before,state);
    if(!events.length || document.hidden)return;
    const spoken=[];
    for(const event of events){
      const character=CHARS.find(c=>c.id===state.players[event.seat].character)||CHARS[0];
      const {kind}=event;
      if(wins.has(kind))reset();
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
  return {snapshot,present,reset,refresh};
})();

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

const CHARS=ROSTER.map(c=>({...c}));
const embeddedArt=window.gameArt;
function portraitURL(encoded){
 try {const raw=atob(encoded), bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))}
 catch{return 'data:image/webp;base64,'+encoded}
}
if(embeddedArt){
 CHARS.forEach(c=>{c.img=portraitURL(embeddedArt[c.id])});
 for(const scene of ['hero','clubroom']){
  document.documentElement.style.setProperty('--'+scene,'url("'+portraitURL(embeddedArt[scene])+'")');
 }
}
function characterPortrait(c, imageClass=''){
 const attributes=' class="'+imageClass+'" alt="" draggable="false"';
 if(!window.onlineArt)return '<img'+attributes+' src="'+c.img+'">';
 const asset='assets/'+c.id;
 return '<picture class="character-art"><source type="image/avif" srcset="'+asset+'.avif"><img'+attributes+' src="'+asset+'-mini.webp"></picture>';
}
const app=(()=>{
 const $=id=>document.getElementById(id);
 const icons={
  search:'M16.5 16.5 21 21M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0',
  shuffle:'M3 7h3c4 0 8 10 12 10h3m-4-4 4 4-4 4M3 17h3c2 0 4-3 6-6m2-2c2-2 3-2 6-2m-3-4 4 4-4 4',
  book:'M3 5.5c3-1.2 6-.6 9 1.5 3-2.1 6-2.7 9-1.5V19c-3-1.2-6-.6-9 1.5-3-2.1-6-2.7-9-1.5ZM12 7v13',
  play:'M7 3.8 20 12 7 20.2Z',
  sliders:'M3 7h5m5 0h8M3 17h10m5 0h3M8 4v6m5-3h-5m5 7v6m0-3h5',
  sound:'M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m2.5-11a10 10 0 0 1 0 14',
  mute:'M3 9h4l5-4v14l-5-4H3ZM16 9l5 6m0-6-5 6',
  close:'M6 6l12 12M18 6 6 18',check:'m4 12 5 5 11-11',arrow:'M3 12h16m-6-6 6 6-6 6',
  flower:'M12 4c2-5 7-1 5 4 5-2 9 3 4 6l-4 1c2 6-3 9-6 4l-1-2c-3 5-9 2-7-2l3-3c-6-1-6-7-1-7l5 2Z',
  scan:'M4 8V4h4m8 0h4v4m0 8v4h-4m-8 0H4v-4m3-3 3-4 3 5 4-6',
  bolt:'M14 2 4 14h7l-1 8L21 9h-8Z',
  moon:'M19 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12ZM16 4v4m-2-2h4'
 };
 const icon=n=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24" fill="'+(n==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="'+(icons[n]||icons.flower)+'"/></svg>';
 const saveKey='saki.after.school.match.v1', prefKey='saki.after.school.preferences.v1';
 function read(key){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 const storedPrefs=read(prefKey)||{};
 const seatNames=['自己','下家','对家','上家'];
 const lookup=id=>CHARS.find(c=>c.id===id);
 let saved=read(saveKey), sheetType='', guidePage=0, focusReturn=null, audio=null, storageOK=true;
 const schools=[...new Set(CHARS.map(c=>c.school))];
 const draftGroups=[
  {key:'0',label:'全部 '+CHARS.length,members:CHARS},
  ...schools.map((school,i)=>({key:String(i+1),label:school,members:CHARS.filter(c=>c.school===school)}))
 ];
 const playstyles=[...new Set(CHARS.map(c=>c.playstyle))];
 let editSeat=0, draftGroup=draftGroups[0], draftStyle='', draftQuery='', previewId='';
 function normalizeSeats(list,lead){
  const ids=[], candidates=[...(Array.isArray(list)?list:[]),lead,'saki','nodoka','yuuki','koromo',...CHARS.map(c=>c.id)];
  for(const id of candidates)if(lookup(id)&&!ids.includes(id)){ids.push(id);if(ids.length===4)break}
  return ids;
 }
 const cfg={lineup:normalizeSeats(storedPrefs.lineup || (Array.isArray(saved?.players)?saved.players.map(p=>p?.character):null),storedPrefs.character),mode:storedPrefs.mode==='single'?'single':'east',randomStart:storedPrefs.randomStart!==false,skills:storedPrefs.skills!==false,sfx:storedPrefs.sfx===true,haptics:storedPrefs.haptics!==false,motion:storedPrefs.motion!==false};
 const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const motionEnabled=()=>cfg.motion&&!reducedMotion?.matches;
 const canVibrate=()=>typeof navigator.vibrate==='function';
 const pulses={
  selection:[8],discard:[18],chi:[12,24,16],pon:[14,24,20],meld:[12,24,18],
  kan:[15,24,15,28,24],riichi:[18,40,35],skill:[10,26,34],
  ron:[23,35,42],tsumo:[18,25,18,35,46],win:[23,35,42]
 };
 let vibratingUntil=0;
 function feedback(kind){
  const pulse=pulses[kind];
  if(!cfg.haptics||document.hidden||!canVibrate()||!pulse)return;
  try{
   if(navigator.vibrate(pulse)!==false)vibratingUntil=performance.now()+pulse.reduce((sum,ms)=>sum+ms,0);
  }catch{}
 }
 function stopVibration(){
  if(vibratingUntil>performance.now()&&canVibrate()){
   try{navigator.vibrate(0)}catch{}
  }
  vibratingUntil=0;
 }
 function syncMotion(){
  document.documentElement.dataset.motion=motionEnabled()?'full':'reduced';
  if(sheetType==='settings'||sheetType==='feedback')refreshSwitches();
 }
 syncMotion();
 if(reducedMotion?.addEventListener)reducedMotion.addEventListener('change',syncMotion);
 else reducedMotion?.addListener?.(syncMotion);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVibration()});
 window.addEventListener('pagehide',stopVibration);
 function valid(s){return s&&s.version===1&&['single','east'].includes(s.mode)&&['draw','discard','react','result'].includes(s.phase)&&s.players?.length===4&&Array.isArray(s.wall)&&s.players.every(p=>Array.isArray(p.hand)&&Array.isArray(p.calls)&&Array.isArray(p.river)&&CHARS.some(c=>c.id===p.character))}
 if(!valid(saved))saved=null;
 function remember(){try{localStorage.setItem(prefKey,JSON.stringify(cfg))}catch{}}
 function saveGame(s){if(s.phase==='over'){clearSave();return}saved=s;try{localStorage.setItem(saveKey,JSON.stringify(s));storageOK=true}catch{storageOK=false}}
 function clearSave(){saved=null;try{localStorage.removeItem(saveKey)}catch{}}
 function sound(kind='tap'){
  if(!cfg.sfx)return;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
   audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
   const t=audio.currentTime;
   const tone=(freq,end,delay,tail,wave,vol)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=wave;o.frequency.setValueAtTime(freq,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+tail);g.gain.setValueAtTime(.0001,t+delay);g.gain.exponentialRampToValueAtTime(vol,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+tail);o.connect(g).connect(audio.destination);o.start(t+delay);o.stop(t+delay+tail+.008)};
   if(kind==='win'||kind==='skill'){(kind==='win'?[523,659,784,1046]:[523,784]).forEach((f,i)=>tone(f,f,.06*i,.18,'sine',.075))}
   else if(kind==='discard'){tone(820,230,0,.047,'triangle',.13);tone(1020,650,.018,.035,'sine',.055)}
   else tone(490,670,0,.055,'sine',.06);
  }catch{}
 }
 function paintSound(){
  const b=$('toggleSound');
  b.innerHTML=icon(cfg.sfx?'sound':'mute');
  b.setAttribute('aria-pressed',String(cfg.sfx));b.setAttribute('aria-label',cfg.sfx?'关闭音效':'开启音效');b.title=b.getAttribute('aria-label');
 }
 function paintCards(){
  $('cards').innerHTML=cfg.lineup.map((id,i)=>{
   const c=lookup(id);
   return '<button class="pick seat-preview" data-edit-seat="'+i+'" style="--accent:'+c.color+'" aria-label="配置'+seatNames[i]+'的角色，目前是'+c.name+'">'+characterPortrait(c)+'<span class="pick-seat '+(!i?'is-me':'')+'">'+(i?'电脑 · '+seatNames[i]:'我的雀士')+'</span><span class="pick-copy"><span class="pick-name">'+c.name+'</span><span class="pick-skill">'+icon(c.icon)+c.skill+'</span></span></button>';
  }).join('');
  const c=lookup(cfg.lineup[0]),brief=$('skillBrief');
  brief.style.setProperty('--accent',c.color);
  brief.innerHTML='<span class="brief-icon">'+icon(c.icon)+'</span><div class="brief-body"><strong>'+c.name+' · '+c.skill+'</strong><span>'+c.desc+'</span></div><button class="brief-play" id="rosterPlay">配置四席 '+icon('arrow')+'</button>';
  $('rosterPlay').onclick=e=>openDraft(0,e.currentTarget);
 }
 function summary(){
  $('play').querySelector('span').textContent=saved?'继续对局':'准备对局';
  const mode=saved?saved.mode:cfg.mode;$('modeText').textContent=mode==='east'?'东风战':'一局战';
  paintSound();paintCards();
 }
 function goLobby(){
  $('lobby').hidden=false;$('lobby').classList.remove('hidden');$('game').hidden=true;$('game').classList.add('hidden');summary();window.scrollTo(0,0);
 }
 function fitDraftViewport(){
  const view=window.visualViewport, overlay=$('overlay');
  const keyboard=sheetType==='draft' && view && view.width<=600 && Math.abs(view.scale-1)<0.05 && window.innerHeight-view.height>100;
  overlay.classList.toggle('draft-keyboard',!!keyboard);
  if(keyboard){
   overlay.style.setProperty('--draft-height',view.height+'px');
   overlay.style.setProperty('--draft-top',view.offsetTop+'px');
  }
 }
 window.visualViewport?.addEventListener('resize',fitDraftViewport);
 window.visualViewport?.addEventListener('scroll',fitDraftViewport);
 function showSheet(title,body,type,opener){
  stopDraftObserver();
  if($('overlay').hidden)focusReturn=opener||document.activeElement;
  sheetType=type;document.querySelector('.app-sheet').classList.toggle('is-draft',type==='draft');$('sheet-title').textContent=title;$('sheet-body').innerHTML=body;
  if(!$('game').hidden&&!$('game').classList.contains('hidden'))$('game').inert=true;
  $('overlay').hidden=false;fitDraftViewport();document.querySelector('.app-sheet').focus({preventScroll:true});
 }
 function closeSheet(){
  stopDraftObserver();
  $('overlay').hidden=true;sheetType='';fitDraftViewport();$('game').inert=false;
  let opener=focusReturn;
  if(opener && !opener.isConnected){
   if(opener.dataset.ui)opener=$('game').querySelector('[data-ui="'+opener.dataset.ui+'"]');
   else if(opener.hasAttribute('data-edit-seat'))opener=$('cards').querySelector('[data-edit-seat="'+opener.dataset.editSeat+'"]');
   else if(opener.id)opener=$(opener.id);
  }
  if(opener&&opener.getClientRects().length)opener.focus({preventScroll:true});
  focusReturn=null;
 }
 function normalizeQuery(text){return text.normalize('NFKC').replace(/\s+/g,'').toLowerCase()}
 function draftMembers(){
  const query=normalizeQuery(draftQuery);
  return draftGroup.members.filter(c=>(!draftStyle||c.playstyle===draftStyle) &&
   (!query||[c.name,c.skill,c.jp,c.rom].some(value=>value&&normalizeQuery(value).includes(query))));
 }
 let draftObserver;
 function stopDraftObserver(){draftObserver?.disconnect();draftObserver=null}
 function loadDraftThumb(image){
  if(!image?.dataset.thumb)return;
  image.src=image.dataset.thumb;
  delete image.dataset.thumb;
  draftObserver?.unobserve(image);
 }
 function watchDraftThumbs(){
  if(!window.onlineArt)return;
  const pool=$('draftPool');
  if('IntersectionObserver' in window){
   stopDraftObserver();
   draftObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting)loadDraftThumb(entry.target);
   },{root:pool});
   for(const image of pool.querySelectorAll('img[data-thumb]'))draftObserver.observe(image);
  }else{
   const showVisible=()=>{
    const bounds=pool.getBoundingClientRect();
    for(const image of pool.querySelectorAll('img[data-thumb]')){
     const rect=image.getBoundingClientRect();
     if(rect.bottom>bounds.top && rect.top<bounds.bottom)loadDraftThumb(image);
    }
   };
   pool.onscroll=showVisible;
   showVisible();
  }
 }
 function mountDraft(){
  const schools=draftGroups.map(group=>'<button type="button" data-school="'+group.key+'" aria-pressed="false">'+
   (group.key==='0'?'全部学校':group.label)+'</button>').join('');
  const styles=playstyles.map(style=>'<option>'+style+'</option>').join('');
  $('sheet-body').innerHTML='<div class="draft-surface"><div class="draft-toolbar"><span>'+ (cfg.mode==='east'?'东风战':'一局战')+' · '+(cfg.skills?'技能开启':'通常规则')+'</span><button id="shuffleTeam">'+icon('shuffle')+' 随机三位对手</button></div>'+
   '<div class="draft-seats" id="draftSeats" aria-label="四个席位"></div><p class="draft-instruction">先选席位，再点头像查看技能，确认后入座。</p>'+
   '<div class="draft-filters"><label class="draft-search">'+icon('search')+'<input type="search" id="draftSearch" aria-label="搜索雀士姓名或技能" aria-controls="draftPool" placeholder="搜姓名或技能" autocomplete="off" spellcheck="false"></label>'+
   '<button type="button" id="draftSchoolToggle" aria-expanded="false" aria-controls="draftSchools"><span></span><i aria-hidden="true"></i></button>'+
   '<div class="draft-schools" id="draftSchools" role="group" aria-label="选择学校" hidden>'+schools+'</div>'+
   '<select id="draftStyle" aria-label="按打法筛选"><option value="">全部打法</option>'+styles+'</select>'+
   '<span id="draftCount" role="status"></span></div>'+
   '<div class="draft-scroller" id="draftPool" aria-label="雀士选择"></div><div class="draft-footer" id="draftFooter"></div></div>';
 }
 function setSchoolMenu(open){
  $('draftSchools').hidden=!open;
  $('draftSchoolToggle').setAttribute('aria-expanded',String(open));
 }
 function renderDraft(message='',preserveScroll=false,focusSelector=''){
  if(!$('draftPool'))mountDraft();
  const top=preserveScroll?$('draftPool').scrollTop:0;
  const c=lookup(previewId), pending=c.id!==cfg.lineup[editSeat];
  const occupied=cfg.lineup.indexOf(c.id);
  $('draftSeats').innerHTML=cfg.lineup.map((id,i)=>{
   const ch=lookup(id);
   return '<button class="draft-seat" data-seat="'+i+'" data-id="'+id+'" aria-pressed="'+(editSeat===i)+'" aria-label="选择'+seatNames[i]+'席位，当前'+ch.name+'" style="--accent:'+ch.color+'">'+characterPortrait(ch)+'<span><small>'+(i?'电脑 · '+seatNames[i]:'自己')+'</small><b>'+ch.name+'</b></span></button>';
  }).join('');
  $('draftPool').parentElement.classList.toggle('draft-one-school',draftGroup!==draftGroups[0]);
  const schoolLabel=draftGroup.key==='0'?'全部学校':draftGroup.label;
  $('draftSchoolToggle').firstElementChild.textContent=schoolLabel;
  $('draftSchoolToggle').setAttribute('aria-label','按学校筛选，当前'+schoolLabel);
  for(const button of $('draftSchools').querySelectorAll('[data-school]'))button.setAttribute('aria-pressed',String(button.dataset.school===draftGroup.key));
  if($('draftSearch').value!==draftQuery)$('draftSearch').value=draftQuery;
  $('draftStyle').value=draftStyle;
  const members=draftMembers();
  const count=members.length+' 位';
  if($('draftCount').textContent!==count)$('draftCount').textContent=count;
  const pool=members.map(ch=>{
   const seat=cfg.lineup.indexOf(ch.id);
   const image=window.onlineArt?'<img data-thumb="assets/'+ch.id+'-mini.webp" alt="" draggable="false">':characterPortrait(ch);
   return '<button class="draft-pick" data-pick="'+ch.id+'" aria-pressed="'+(c.id===ch.id)+'" '+(c.id===ch.id?'aria-describedby="draftSkillName draftSkillDesc" ':'')+'aria-label="预览'+ch.name+'，'+ch.playstyle+(seat<0?'':'，已在'+seatNames[seat]+'席')+'" style="--accent:'+ch.color+'">'+image+'<span class="draft-pick-name">'+ch.name+'</span>'+(seat<0?'':'<small>'+seatNames[seat]+'</small>')+'</button>';
  }).join('');
  $('draftPool').innerHTML=pool?'<div class="draft-grid">'+pool+'</div>':'<p class="draft-empty">没有匹配的雀士。<button type="button" id="clearDraftFilters">重置筛选</button></p>';
  const confirmLabel=occupied<0?'确认入座':'确认换位';
  const pendingNote=occupied<0?'将由'+c.name+'替换'+lookup(cfg.lineup[editSeat]).name:
   c.name+'在'+seatNames[occupied]+'席，确认后与'+lookup(cfg.lineup[editSeat]).name+'换位';
  $('draftFooter').innerHTML='<div class="draft-intel" aria-live="polite"><span class="draft-emblem" style="--accent:'+c.color+'">'+icon(c.icon)+'</span><div><small>'+(pending?'预览':'已入座')+' · '+c.school+' · '+c.playstyle+'</small><strong id="draftSkillName">'+c.name+' <i>/</i> '+c.skill+'</strong><p id="draftSkillDesc">'+c.desc+'</p></div></div>'+
   '<div class="draft-ready"><span role="status">'+(pending?pendingNote:message || (saved?'开新局会替换已保存的牌局。':'四席已就绪'))+'</span><div class="draft-actions">'+
   (pending?'<button id="keepPick">保留原人选</button><button id="assignPick">'+confirmLabel+'</button>':'')+
   '<button id="deal" class="btn-gold"'+(pending?' disabled':'')+'>'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div></div>';
  $('draftPool').scrollTop=top;
  watchDraftThumbs();
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function openDraft(seat=0,opener){
  editSeat=seat;draftGroup=draftGroups[0];draftStyle='';draftQuery='';previewId=cfg.lineup[seat];showSheet('赛前选人','', 'draft',opener);renderDraft();
 }
 function assignPreview(){
  const id=previewId;
  const dest=cfg.lineup.indexOf(id);
  if(dest===editSeat)return;
  if(dest>=0)[cfg.lineup[editSeat],cfg.lineup[dest]]=[id,cfg.lineup[editSeat]];
  else cfg.lineup[editSeat]=id;
  remember();paintCards();sound();
  renderDraft(dest>=0?seatNames[editSeat]+'与'+seatNames[dest]+'已交换角色':lookup(id).name+'已入座',true,'[data-seat="'+editSeat+'"]');
 }
 function shuffleTeam(){
  const self=cfg.lineup[0], pool=CHARS.map(c=>c.id).filter(id=>id!==self);
  for(let n=pool.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[pool[n],pool[j]]=[pool[j],pool[n]]}
  if(pool.slice(0,3).every((id,i)=>id===cfg.lineup[i+1]))[pool[0],pool[1]]=[pool[1],pool[0]];
  cfg.lineup=[self,...pool.slice(0,3)];previewId=cfg.lineup[editSeat];
  remember();paintCards();sound();renderDraft('已随机分配三位电脑对手',true,'#shuffleTeam');
 }
 function start(){
  closeSheet();sound('skill');Table.start(cfg.lineup.slice(),cfg.mode,cfg.skills,cfg.randomStart);
 }
 function requestStart(){
  if(!saved){start();return}
  showSheet('开始新对局','<div class="guide-entry"><p>当前四席为'+cfg.lineup.map(id=>lookup(id).name).join('、')+'。开局会替换之前的进度。</p></div><div class="sheet-row-buttons"><button class="btn-glass sheet-cta" id="keepGame">返回选人</button><button class="btn-gold sheet-cta" id="newGame">确认开局</button></div>','confirm');
  $('keepGame').onclick=()=>openDraft(editSeat);$('newGame').onclick=start;
 }
 const settingLabels={randomStart:'随机起家',skills:'角色技能',sfx:'牌桌音效',motion:'牌桌动效',haptics:'操作震动'};
 function settingRow(key){
  const label=settingLabels[key];
  return '<div class="option-row"><div><strong>'+label+'</strong><small id="pref-note-'+key+'"></small></div><button type="button" class="switch" role="switch" aria-label="'+label+'" aria-describedby="pref-note-'+key+'" data-switch="'+key+'"><span></span></button></div>';
 }
 function refreshSwitches(){
  const descriptions={
   randomStart:cfg.randomStart?'每次开新的一局战，随机决定由谁坐庄。':'每次开新的一局战，都由你坐庄。',
   skills:'每位雀士每局可主动发动一次。',
   sfx:'触牌、舍牌和技能提示音。',
   motion:reducedMotion?.matches?'系统已启用减弱动态效果，直接显示出牌结果和静态提示。':'显示四家出牌的手部动作、鸣牌动效和技能演出。关闭后直接显示结果。',
   haptics:canVibrate()?'选牌轻振，出牌、鸣牌与和牌各有节奏。':'当前浏览器未提供震动，牌桌保留视觉提示。'
  };
  for(const button of $('sheet-body').querySelectorAll('[data-switch]')){
   const key=button.dataset.switch;
   button.disabled=(key==='haptics'&&!canVibrate())||(key==='motion'&&!!reducedMotion?.matches);
   button.setAttribute('aria-checked',String(!button.disabled&&cfg[key]));
   $('pref-note-'+key).textContent=descriptions[key];
  }
 }
 function showFeedback(opener){
  showSheet('牌桌反馈',settingRow('motion')+settingRow('haptics')+settingRow('sfx')+'<button class="btn-gold sheet-cta" id="backToPause">返回暂停菜单</button>','feedback',opener);
  refreshSwitches();
  $('backToPause').onclick=closeSheet;
 }
 function showSettings(){
  const dealerOption=cfg.mode==='single'?settingRow('randomStart'):'';
  showSheet('对局设置','<h3 class="sheet-sub">赛制</h3><div class="mode-options">'+[['single','一局战','只打一局，适合随手练习'],['east','东风战','东一局至东四局，可连庄']].map(([k,l,d])=>'<button data-mode="'+k+'" aria-pressed="'+(cfg.mode===k)+'"><strong>'+l+'</strong><small>'+d+'</small></button>').join('')+'</div>'+dealerOption+settingRow('skills')+settingRow('sfx')+settingRow('motion')+settingRow('haptics')+'<div class="sheet-note">每人 25,000 点起。赛制、起家及技能设置在新对局生效。</div><button class="btn-gold sheet-cta" id="applySetup">前往赛前选人</button>','settings');
  refreshSwitches();
  $('applySetup').onclick=()=>{sound();openDraft(0)};
 }
 const entry=(heading,paragraph)=>'<div class="guide-entry"><strong>'+heading+'</strong><p>'+paragraph+'</p></div>';
 const group=(tiles)=>'<span class="guide-set">'+tiles.map(t=>'<span class="guide-tile">'+tileSVG(t)+'</span>').join('')+'</span>';
 function showRules(index=0){
  guidePage=index;
  let body='';
  if(index===0){
   body=entry('每回合做什么？','摸一张，打一张。点手牌将它选中，再点一次，或点「出牌」确认。上家是左手边，下家是右手边。')
   +entry('怎样和牌？','基本牌形是四组面子加一对雀头。面子可以是同花色的三张连号，也可以是三张相同牌。和牌至少需要一役。')+'<div class="wait-row"><div class="guide-hand">'+[[0,1,2],[11,12,13],[24,25,26],[33,33,33],[31,31]].map(group).join('')+'</div></div><div class="rule-example">例：三组顺子、红中刻子、白板作雀头，以「役牌·中」和牌。</div>'
   +entry('先从立直入手','门前清听牌时，点「立直」再选宣言牌，可预览打出后听哪些牌。「未见」是扣除自己手牌和桌面公開牌后的枚数。确认宣言后支付 1,000 点供托，立直和牌时可翻里宝牌。')
   +entry('查看自己的听口','听牌后可展开手牌下方的「我的听口」，查看待牌、未见张数和振听原因。选中一张能打入听牌的牌，也能先预览再决定是否打出。')
   +entry('自摸与荣和','自己摸到和牌张选「自摸」。他人打出和牌张可选「荣和」，由放铳者付款。');
  }else if(index===1){
   body=entry('吃、碰、杠','吃只可用上家的舍牌凑顺子。碰可用任一家舍牌凑刻子。四张同牌可杠，开杠后翻新宝牌指示牌，并摸一张岭上牌。')
   +entry('役与宝牌','本作支持食断。役牌刻子、断幺九、立直等可提供役。宝牌按指示牌的下一张计算，单靠宝牌无法和牌。')
   +entry('读牌河','点选手牌时，四家牌河里的同种牌会一起标出。点头像或牌河可逐张查看舍牌，并查阅该角色的公开技能状态。摸切是直接打出刚摸的牌，手切是打出原有手牌。')
   +entry('振听','如果自己打过当前任意一种待牌，所有待牌都只能自摸。见逃会进入临时振听；立直后见逃则持续到本局结束。')
   +entry('结算与流局','点数按番、符和亲子关系结算。每本场增加 300 点荣和支付或每家 100 点自摸支付。荒牌时，听牌者与未听者之间分配 3,000 点。')
   +entry('双倍与复合役满','国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。独立役满的倍数相加，例如大四喜加字一色共 3 倍役满。')
   +entry('本桌约定','四人 136 张，无赤五；多人荣和采用头跳，距舍牌者摸牌顺序最近者优先。东风战无南入，有击飞。支持流局满贯和四类途中流局。未采用包牌或切上满贯。');
  }else{
   body=entry('本作改编技能','技能根据角色的打牌特色改编。启用后每人每局各有一次机会。通常在自己摸牌后、立直前，点手牌区的技能按钮发动。部分技能也可在吃碰后、舍牌前使用，具体条件见下方说明。')+[...new Set(CHARS.map(c=>c.school))].map(school=>'<details class="guide-school" '+(school===lookup(cfg.lineup[0]).school?'open':'')+'><summary>'+school+'</summary>'+CHARS.filter(c=>c.school===school).map(c=>entry(c.name+' · '+c.skill,c.desc)).join('')+'</details>').join('');
  }
  showSheet('规则手册','<div class="sheet-tabs" role="tablist">'+['快速上手','牌桌规则','角色技能'].map((s,i)=>'<button class="sheet-tab" role="tab" data-rule="'+i+'" aria-selected="'+(guidePage===i)+'">'+s+'</button>').join('')+'</div>'+body,'rules');
 }
 $('rosterCount').textContent=CHARS.length;
 document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));$('sheet-close').innerHTML=icon('close');$('sheet-close').onclick=closeSheet;
 function updateDraftFilter(focusSelector){
  if(!draftMembers().some(c=>c.id===previewId))previewId=cfg.lineup[editSeat];
  renderDraft('',false,focusSelector);
 }
 function filterSearch(e){
  if(sheetType!=='draft'||e.target.id!=='draftSearch'||e.isComposing||draftQuery===e.target.value)return;
  draftQuery=e.target.value;
  updateDraftFilter();
 }
 $('sheet-body').addEventListener('input',filterSearch);
 $('sheet-body').addEventListener('compositionend',filterSearch);
 $('sheet-body').addEventListener('focusin',e=>{
  loadDraftThumb(e.target.closest('[data-pick]')?.querySelector('img[data-thumb]'));
  if(sheetType==='draft'&&!$('draftSchools').hidden&&!e.target.closest('#draftSchools,#draftSchoolToggle'))setSchoolMenu(false);
 });
 $('sheet-body').addEventListener('change',e=>{
  if(sheetType==='draft' && e.target.id==='draftStyle'){
   draftStyle=e.target.value;sound();updateDraftFilter('#draftStyle');
  }
 });
 $('overlay').addEventListener('click',e=>{
  if(e.target===$('overlay')){closeSheet();return}
  if(sheetType==='draft'&&!e.target.closest('#draftSchools,#draftSchoolToggle'))setSchoolMenu(false);
  const b=e.target.closest('button');if(!b)return;
  if(sheetType==='draft'){
   if(b.id==='draftSchoolToggle'){
    const open=$('draftSchools').hidden;
    setSchoolMenu(open);
    if(open)$('draftSchools').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    return;
   }
   if(b.id==='deal'){if(previewId===cfg.lineup[editSeat])requestStart();return}
   if(b.id==='shuffleTeam'){shuffleTeam();return}
   if(b.id==='assignPick'){assignPreview();return}
   if(b.id==='keepPick'){
    previewId=cfg.lineup[editSeat];sound();renderDraft('已保留原人选',true,'[data-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.pick){
    previewId=b.dataset.pick;sound();renderDraft('',true,'[data-pick="'+previewId+'"]');return;
   }
   if(b.dataset.seat!==undefined){
    editSeat=Number(b.dataset.seat);previewId=cfg.lineup[editSeat];
    sound();renderDraft('',false,'[data-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.school!==undefined){
    draftGroup=draftGroups.find(group=>group.key===b.dataset.school);
    setSchoolMenu(false);sound();updateDraftFilter('#draftSchoolToggle');return;
   }
   if(b.id==='clearDraftFilters'){
    draftGroup=draftGroups[0];draftStyle='';draftQuery='';sound();updateDraftFilter('#draftSearch');return;
   }
  }
  if(b.dataset.rule!==undefined){sound();showRules(Number(b.dataset.rule))}
  if(b.dataset.mode){cfg.mode=b.dataset.mode;remember();summary();showSettings();$('sheet-body').querySelector('[data-mode="'+cfg.mode+'"]')?.focus({preventScroll:true});sound()}
  if(b.dataset.switch&&!b.disabled){
   const key=b.dataset.switch;cfg[key]=!cfg[key];remember();
   if(key==='haptics'){if(cfg.haptics)feedback('selection');else stopVibration()}
   if(key==='motion')syncMotion();else refreshSwitches();
   if(key==='sfx')paintSound();
   sound();
  }
 });
 document.addEventListener('keydown',e=>{
  if($('overlay').hidden)return;
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){
   e.preventDefault();
   if(sheetType==='draft'&&!$('draftSchools').hidden){setSchoolMenu(false);$('draftSchoolToggle').focus();return}
   if(sheetType==='draft'&&e.target.id==='draftSearch'&&draftQuery){draftQuery='';updateDraftFilter('#draftSearch');return}
   closeSheet();
  }
  if(e.key==='Tab'){const focusables=[...$('overlay').querySelectorAll('button:enabled,select:enabled,input:enabled')].filter(el=>el.getClientRects().length),first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&(document.activeElement===first||document.activeElement===document.querySelector('.app-sheet'))){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 $('cards').onclick=e=>{const b=e.target.closest('[data-edit-seat]');if(b){sound();openDraft(Number(b.dataset.editSeat),b)}};
 $('play').onclick=e=>{if(saved){sound();Table.resume(saved)}else{sound();openDraft(0,e.currentTarget)}};
 $('setup').onclick=()=>{sound();showSettings()};$('openGuide').onclick=()=>{sound();showRules()};
 $('toggleSound').onclick=()=>{cfg.sfx=!cfg.sfx;remember();paintSound();sound()};
 summary();return{goLobby,saveGame,clearSave,sound,feedback,showFeedback,showRules,get motionEnabled(){return motionEnabled()},get storageOK(){return storageOK}};
})();
