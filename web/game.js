window.onlineArt=true;
// A single in-flight promise covers both the gallery preview and the game.
// CSS keeps its cascade position even if the lobby finished loading first.
const TablePack = (() => {
  const assets = new Map(), failed = new Set();
  function request(href, script) {
    if (assets.has(href)) return assets.get(href);
    const task = new Promise((resolve, reject) => {
      // Some HTTP caches remember a 404 across retries. Bypass just that
      // response while keeping the original versioned key for healthy files.
      const source = failed.has(href) ? href + '&retry=' + Date.now() : href;
      const node = document.createElement(script ? 'script' : 'link');
      node.onload = () => resolve();
      node.onerror = () => {
        node.remove();
        failed.add(href);
        assets.delete(href);
        reject(new Error('Missing ' + href));
      };
      if (script) {
        node.src = source;
        document.head.append(node);
      } else {
        node.rel = 'stylesheet';
        node.href = source;
        document.head.insertBefore(node, document.getElementById('lobbyStyle'));
      }
    });
    assets.set(href, task);
    return task;
  }
  let ready = false;
  function load() {
    return Promise.all([request('web/table.css?v=ba85a4c90f5fc707', false), request('web/table.js?v=249d7b6fbd876036', true)]).then(() => {
      if (typeof Table === 'undefined' || typeof SkillScene === 'undefined') throw new Error('Incomplete bundle');
      ready = true;
    });
  }
  function open(run) {
    if (ready) return run();
    if (document.getElementById('waitTable')) return;
    const modal = document.createElement('dialog');
    modal.id = 'waitTable';
    modal.setAttribute('aria-label', '进入牌桌');
    modal.innerHTML = '<p role="status">正在准备牌桌…</p><button class="btn-glass">取消</button> <button class="btn-gold" hidden>重试</button>';
    const [cancel,retry] = modal.querySelectorAll('button');
    cancel.onclick = () => modal.close();
    modal.onclose = () => modal.remove();
    document.body.append(modal);
    modal.showModal();
    function proceed() {
      retry.hidden = true;
      modal.querySelector('p').textContent = '正在准备牌桌…';
      load().then(() => {
        if (!modal.open) return;
        modal.close();
        run();
      }, () => {
        modal.querySelector('p').textContent = '牌桌未加载成功，请检查网络';
        retry.hidden = false;
      });
    }
    retry.onclick = proceed;
    proceed();
  }
  // Let the lobby paint before spending bandwidth on table effects and logic.
  requestAnimationFrame(() => setTimeout(() => load().catch(() => {}), 0));
  return {open,load};
})();

const ROSTER = [
  {id:'saki',playstyle:'摸牌强化',name:'宫永咲',jp:'宮永 咲',rom:'SAKI',skill:'岭上之花',school:'清澄高校',desc:'发动后，下次开杠时从剩余岭上牌中优先摸取可和牌或更有利的一张。',passive:'每次开杠补牌优选前两张岭上牌。每第 4 摸也有机会把暗刻补成四张。',color:'#ffa2ac',icon:'flower'},
  {id:'nodoka',playstyle:'牌效进攻',name:'原村和',jp:'原村 和',rom:'NODOKA',skill:'数字演算',school:'清澄高校',desc:'分析手牌与明牌，指出推荐舍牌，并显示打出后的向听数和有效牌张数。',passive:'自己出牌时持续显示手牌向听数。',color:'#8addf1',icon:'scan'},
  {id:'yuuki',playstyle:'摸牌强化',name:'片冈优希',jp:'片岡 優希',rom:'YUUKI',skill:'东场速攻',school:'清澄高校',desc:'在自己的前三次舍牌前发动，下一次普通摸牌时从牌山顶三张中优先摸取有利牌。',passive:'第 1、3 摸优先从山顶两张中找进张。',color:'#ffcf75',icon:'bolt'},
  {id:'koromo',playstyle:'摸牌强化',name:'天江衣',jp:'天江 衣',rom:'KOROMO',skill:'海底月影',school:'龙门渕高校',desc:'牌山剩余 24 张以内时发动，下一次普通摸牌时从牌山顶至多四张中优先摸取有利牌。',passive:'余牌 24 张以内每第 3 摸、12 张以内每第 2 摸优选山顶两张。',color:'#c3a8fc',icon:'moon'},
  {id:'hisa',playstyle:'牌效进攻',name:'竹井久',jp:'竹井 久',rom:'HISA',skill:'恶待奇袭',school:'清澄高校',desc:'比较窄听与宽听。按提示打成仅余 1 至 3 张未见的窄听时，下次普通摸牌从山顶三张中找自摸牌。',passive:'自摸待牌仅余 1 至 3 张未见时，每第 3 摸从山顶两张中找和牌。',color:'#f193ad',icon:'flower'},
  {id:'mako',playstyle:'防守控场',name:'染谷真子',jp:'染谷 まこ',rom:'MAKO',skill:'牌谱追忆',school:'清澄高校',desc:'手中出现对手舍过的牌时，比较三家牌河，推荐对最多家属现物的舍牌。',passive:'每第 3 摸提示对最多家安全的现物。',color:'#82d7a8',icon:'scan'},
  {id:'mihoko',playstyle:'读牌情报',name:'福路美穗子',jp:'福路 美穂子',rom:'MIHOKO',skill:'开眼观局',school:'风越女子高校',desc:'观察领先对手手牌中最多的数牌花色及张数，建议避开该花色的高效率舍牌。',passive:'每第 5 摸侦察领先对手的主要花色。',color:'#7ed3ef',icon:'scan'},
  {id:'kana',playstyle:'摸牌强化',name:'池田华菜',jp:'池田 華菜',rom:'KANA',skill:'逆境反击',school:'风越女子高校',desc:'处于末位且至少有一人领先时发动，允许并列末位。下次普通摸牌从山顶五张寻找最高打点的和牌，否则取较有利牌。',passive:'落后首位至少 8,000 点时，每第 4 摸优选山顶两张。',color:'#ffc486',icon:'bolt'},
  {id:'shizuno',playstyle:'防守控场',name:'高鸭稳乃',jp:'高鴨 穏乃',rom:'SHIZUNO',skill:'深山结界',school:'阿知贺女子学院',desc:'余牌不超过 56 张，且对手仍有技能可用或待生效时布下结界。抵消下一次对手发动的技能，或即将生效的对手摸牌技能。',passive:'每次摸牌后识别已蓄势、等待摸牌技能生效的对手。',color:'#8ad598',icon:'moon'},
  {id:'ako',playstyle:'牌效进攻',name:'新子憧',jp:'新子 憧',rom:'AKO',skill:'鸣牌连携',school:'阿知贺女子学院',desc:'已有吃、碰或明杠时，分析合法舍牌和食断、役牌、染手等进攻路线；若能打入有役听牌，列出待牌。',passive:'吃、碰后立即分析副露的做役路线。',color:'#f5a4bb',icon:'bolt'},
  {id:'kuro',playstyle:'摸牌强化',name:'松实玄',jp:'松実 玄',rom:'KURO',skill:'龙之宝库',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶六张吸引当前宝牌。有多张时优先选择有利牌，没有宝牌则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和明宝牌余张。',passive:'每第 3 摸从山顶两张中寻找明宝牌。',color:'#ffc467',icon:'flower'},
  {id:'yuu',playstyle:'摸牌强化',name:'松实宥',jp:'松実 宥',rom:'YUU',skill:'暖色之风',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶五张选取有利的暖牌。暖牌为万子、中、135679筒与1579索。没有暖牌时照常摸牌。',passive:'每第 4 摸从山顶两张中优选暖牌。',color:'#ffaf89',icon:'flower'},
  {id:'teru',playstyle:'读牌情报',name:'宫永照',jp:'宮永 照',rom:'TERU',skill:'照魔镜',school:'白糸台高校',desc:'照见三位对手此刻的向听数，找出最接近和牌的一家，获得针对其牌河的舍牌建议。',passive:'上局和牌后，开局首摸优选山顶两张。连和两局后再多看一张。',color:'#f4879f',icon:'scan'},
  {id:'sumire',playstyle:'防守控场',name:'弘世堇',jp:'弘世 菫',rom:'SUMIRE',skill:'精准瞄准',school:'白糸台高校',desc:'锁定点数刚好领先自己的对手，若无人领先则锁定分数最高的对手。列出手中对她的现物并推荐一张。',passive:'每第 4 摸查找最接近的领先对手的现物，无人领先时查得分最高的对手。',color:'#abaffb',icon:'scan'},
  {id:'toki',playstyle:'读牌情报',name:'园城寺怜',jp:'園城寺 怜',rom:'TOKI',skill:'一巡先见',school:'千里山女子高校',desc:'余牌至少四张时，预看无人鸣牌或改变牌山时自己下一巡的摸牌，并据此规划舍牌。',passive:'每第 5 摸预看下一巡的预计摸牌，鸣牌与改动牌山会影响结果。',color:'#9ccdf2',icon:'moon'},
  {id:'ryuuka',playstyle:'读牌情报',name:'清水谷龙华',jp:'清水谷 竜華',rom:'RYUUKA',skill:'双巡读势',school:'千里山女子高校',desc:'预览此刻牌山顶两张，推演接下来两家将摸到的牌，在同向听下建议切出与它们关联较少的牌。',passive:'每第 6 摸预看下家与对家的预计摸牌。',color:'#a7e3d7',icon:'scan'},
  {id:'touka',playstyle:'读牌情报',name:'龙门渕透华',jp:'龍門渕 透華',rom:'TOUKA',skill:'聚光舞台',school:'龙门渕高校',desc:'门前清时提前查看第一张里宝牌指示牌，并获得兼顾牌效与保留潜在里宝牌的舍牌建议。',passive:'每次门前摸牌后提示手牌中已有的明宝牌张数。',color:'#ffce81',icon:'flower'},
  {id:'momoko',playstyle:'防守控场',name:'东横桃子',jp:'東横 桃子',rom:'MOMOKO',skill:'隐形步',school:'鹤贺学园',desc:'隐藏自己的下一张舍牌，使对手无法对它吃、碰或明杠。对手仍可正常荣和。',passive:'第 6 摸后的舍牌自动隐身一次，仍可被荣和。',color:'#a7a9f2',icon:'moon'},
  {id:'yumi',playstyle:'防守控场',name:'加治木由美',jp:'加治木 ゆみ',rom:'YUMI',skill:'破局读听',school:'鹤贺学园',desc:'对手立直后，读出按摸牌顺序最近的立直者此刻全部待牌，并推荐手中避开这些待牌的舍牌。',passive:'有对手立直后，每第 3 摸提示手中对其安全的现物。',color:'#94c8db',icon:'scan'},
  {id:'jun',playstyle:'防守控场',name:'井上纯',jp:'井上 純',rom:'JUN',skill:'流势逆转',school:'龙门渕高校',desc:'余牌至少两张时，先查看山顶牌，再决定保留原位或将它移至活牌山底。',passive:'每第 4 摸预看下家预计摸到的牌。',color:'#91d5b7',icon:'bolt'},
  {id:'komaki',playstyle:'摸牌强化',name:'神代小莳',jp:'神代 小蒔',rom:'KOMAKI',skill:'梦中神降',school:'永水女子高校',desc:'门前清且持有至少五种幺九牌时发动。下次普通摸牌，从山顶至多五张中寻找自己手牌里还没有的幺九牌；没有则照常摸牌。',passive:'门前每第 3 摸从山顶两张中补齐缺少的幺九牌。',color:'#f4a6aa',icon:'moon'},
  {id:'tomoe',playstyle:'防守控场',name:'狩宿巴',jp:'狩宿 巴',rom:'TOMOE',skill:'祓禊观河',school:'永水女子高校',desc:'对手有明副露时，查看明副露组数最多的一家，优先推荐对其安全的现物，并在同向听下避开其副露的主要花色。',passive:'每第 3 摸追踪明副露最多对手的主花色及现物。',color:'#95c9e1',icon:'scan'},
  {id:'haru',playstyle:'牌效进攻',name:'泷见春',jp:'滝見 春',rom:'HARU',skill:'黑糖成双',school:'永水女子高校',desc:'无副露或暗杠，且手牌里至少两种牌各有两张以上时发动。比较七对子向听和未见的配对进张，推荐舍牌并列出可配成对子的单张。',passive:'未副露、未开杠时，每第 4 摸从山顶两张中优先配对。',color:'#d0ab82',icon:'flower'},
  {id:'hatsumi',playstyle:'摸牌强化',name:'薄墨初美',jp:'薄墨 初美',rom:'HATSUMI',skill:'北席风祭',school:'永水女子高校',desc:'下次普通摸牌在山顶至多三张中寻找客风牌，北家扩大为六张。优先把手里的客风对子凑成刻子，其次把单张凑成对子；没有客风则照常摸牌。',passive:'每第 3 摸从山顶两张中寻找客风。坐北时改为每第 2 摸。',color:'#b9a1e9',icon:'moon'},
  {id:'kasumi',playstyle:'摸牌强化',name:'石户霞',jp:'石戸 霞',rom:'KASUMI',skill:'一色结界',school:'永水女子高校',desc:'锁定当前手牌与副露中张数最多的数牌花色，并列按万、筒、索顺序。下次普通摸牌从山顶至多五张中优先摸取该花色的有利牌。',passive:'每第 4 摸从山顶两张中优选自己当前最多的数牌花色。',color:'#9bc8b5',icon:'flower'},
  {id:'arata',playstyle:'摸牌强化',name:'鹭森灼',jp:'鷺森 灼',rom:'ARATA',skill:'球道全中',school:'阿知贺女子学院',desc:'下次普通摸牌从山顶至多五张寻找能与两张手牌新组成顺子或刻子的筒子。若有多张则优先有利牌，找不到时照常摸牌。',passive:'每第 3 摸从山顶两张中找能成顺或成刻的筒子。',color:'#c9abd0',icon:'bolt'},
  {id:'sera',playstyle:'牌效进攻',name:'江口夕',jp:'江口 セーラ',rom:'SERA',skill:'火力全开',school:'千里山女子高校',desc:'能打入还有未见自摸和牌张的听牌时，比较各听口含明宝牌的最高自摸打点。打点相同时优先进张更多的听法，并提示舍牌振听。',passive:'每第 3 摸可听牌时，试算自摸得点最高的听法。',color:'#edab75',icon:'bolt'},
  {id:'awai',playstyle:'防守控场',name:'大星淡',jp:'大星 淡',rom:'AWAI',skill:'星轨偏转',school:'白糸台高校',desc:'自己的前三次舍牌前，若山顶两张让下家的向听数不同，将对下家较不利的一张放到顶端并预看它。相同时保持原顺序；之后的鸣牌可能改变摸牌者。',passive:'前 3 摸后提示山顶牌是否为明宝牌。',color:'#efc978',icon:'moon'},
  {id:'suzu',playstyle:'摸牌强化',name:'上重漫',jp:'上重 漫',rom:'SUZU',skill:'热浪爆发',school:'姬松高校',desc:'自己已舍过四张牌时可发动。下次普通摸牌从山顶至多四张中优先选能降低向听数的牌；没有进张则照常摸牌。',passive:'第 6、10、14 摸从山顶两张中找进张。',color:'#ffa882',icon:'bolt'},
  {id:'yuuko',playstyle:'读牌情报',name:'真濑由子',jp:'真瀬 由子',rom:'YUUKO',skill:'役牌策应',school:'姬松高校',desc:'手中有役牌对子，且同种牌仍有未见张数时，列出可碰的役牌及未见枚数，并推荐保留役牌对子的舍牌。吃碰后也可发动。',passive:'每第 3 摸提示仍有未见张数的役牌对子及保留方案。',color:'#e8a9a6',icon:'scan'},
  {id:'hiroe',playstyle:'牌效进攻',name:'爱宕洋榎',jp:'愛宕 洋榎',rom:'HIROE',skill:'浪速直取',school:'姬松高校',desc:'能打入通常有役、未振听且仍有未见荣和张的听牌时，推荐未见荣和张数最多的舍牌并列出听口。门前和副露手都可用。',passive:'每第 4 摸可听牌时，列出可荣和张数最多的有役听法。',color:'#fac26f',icon:'bolt'},
  {id:'kinue',playstyle:'摸牌强化',name:'爱宕绢惠',jp:'愛宕 絹恵',rom:'KINUE',skill:'补位接应',school:'姬松高校',desc:'手中有同花色的两张数牌，中间隔一张时可发动。下次普通摸牌从山顶至多四张中优先选能填入嵌张的有利牌；没有则照常摸牌。',passive:'每第 3 摸从山顶两张中找能补全嵌张的牌。',color:'#92cdaa',icon:'flower'},
  {id:'kyouko',playstyle:'防守控场',name:'末原恭子',jp:'末原 恭子',rom:'KYOUKO',skill:'攻守算盘',school:'姬松高校',desc:'对手立直后，比较牌效舍牌与立直者本人牌河里的现物，显示两种打法的向听数和未见进张。有现物时优先推荐对更多立直者安全的一张。',passive:'每第 4 摸遇到立直时对比进攻与防守两种舍牌。',color:'#91bbda',icon:'scan'},
  {id:'shiromi',playstyle:'牌效进攻',name:'小濑川白望',jp:'小瀬川 白望',rom:'SHIROMI',skill:'迷手择路',school:'宫守女子高校',desc:'手里有两种以上可打的牌时，比较牌效最好的两种舍牌，分别显示向听数和未见进张枚数。',passive:'每第 5 摸比较前两种牌效路线。',color:'#a9c6d6',icon:'moon'},
  {id:'aislinn',playstyle:'摸牌强化',name:'爱丝琳·威夏尔特',jp:'エイスリン・ウィッシュアート',rom:'AISLINN',skill:'白板绘局',school:'宫守女子高校',desc:'门前清时可发动。下次普通摸牌，从山顶至多四张中优先摸取能与手里两张数牌组成顺子的一张。没有则照常摸牌。',passive:'门前每第 4 摸从山顶两张中寻找能成顺的数牌。',color:'#f5d68c',icon:'flower'},
  {id:'kurumi',playstyle:'防守控场',name:'鹿仓胡桃',jp:'鹿倉 胡桃',rom:'KURUMI',skill:'直言截断',school:'宫守女子高校',desc:'下家已有舍牌或面子时，根据手牌和明牌找出下家一定无法吃的舍牌，有候选才可发动。吃碰后也可用，仍须提防碰、杠和荣和。',passive:'吃碰后列出一张下家无法吃的合法舍牌。',color:'#f2acac',icon:'bolt'},
  {id:'sae',playstyle:'防守控场',name:'臼泽塞',jp:'臼沢 塞',rom:'SAE',skill:'独眼封印',school:'宫守女子高校',desc:'优先锁定有摸牌技能待生效的对手，其次选还未立直、未用技能的对手。同条件按下家、对家、上家选取，仅抵消此人的下一次技能发动或摸牌技能生效。',passive:'每次摸牌后提示封印优先锁定的目标。',color:'#b7b4e0',icon:'scan'},
  {id:'toyone',playstyle:'摸牌强化',name:'姊带丰音',jp:'姉帯 豊音',rom:'TOYONE',skill:'先负追立',school:'宫守女子高校',desc:'有对手立直后可发动。下次普通摸牌，从山顶至多四张中优先摸取能降低向听数的牌，有和牌优先。没有进张则照常摸牌。',passive:'对手立直后，每第 3 摸从山顶两张中找进张。',color:'#a9a2dc',icon:'moon'},
  {id:'hajime',playstyle:'防守控场',name:'国广一',jp:'国広 一',rom:'HAJIME',skill:'掌中变奏',school:'龙门渕高校',desc:'活牌山至少剩两张时，查看并交换山顶和山底各一张牌。原来的山底牌会成为下一张普通摸牌。',passive:'每第 5 摸预看当前活牌山底。',color:'#e5a4d0',icon:'flower'},
  {id:'tomoki',playstyle:'读牌情报',name:'泽村智纪',jp:'沢村 智紀',rom:'TOMOKI',skill:'终端检索',school:'龙门渕高校',desc:'按向听数和进张枚数推荐舍牌，并列出打出后能推进手牌的每一种牌及其未见枚数。',passive:'每第 4 摸汇总牌效最优舍牌的全部有效牌。',color:'#9fbdde',icon:'scan'},
  {id:'takami',playstyle:'摸牌强化',name:'涩谷尧深',jp:'渋谷 尭深',rom:'TAKAMI',skill:'收获之时',school:'白糸台高校',desc:'自己已舍过三张牌时可发动。下次普通摸牌从山顶至多六张中寻找与自己前三张舍牌同种的牌，多种命中时优先有利牌。没有则照常摸牌。',passive:'第 6、9、12、15 摸从山顶两张中找自己前三张舍牌的同种牌。',color:'#d5b588',icon:'flower'},
  {id:'seiko',playstyle:'摸牌强化',name:'亦野诚子',jp:'亦野 誠子',rom:'SEIKO',skill:'垂钓连携',school:'白糸台高校',desc:'已有明副露时可发动，吃碰后也可用。下次普通摸牌时从山顶优先摸取有利牌。当时有一组明副露可看三张，两组可看四张，三组以上可看五张。',passive:'有明副露时每第 4 摸优选山顶两张。',color:'#83cbd3',icon:'bolt'},
  {id:'izumi',playstyle:'摸牌强化',name:'二条泉',jp:'二条 泉',rom:'IZUMI',skill:'抢先一步',school:'千里山女子高校',desc:'在自己的前三次舍牌前可发动。下次普通摸牌时，从山顶至多四张中优先摸取能降低向听数的二至八数牌。没有则照常摸牌。',passive:'第 2、4 摸从山顶两张中寻找能推进手牌的中张。',color:'#8ed0be',icon:'bolt'},
  {id:'hiroko',playstyle:'读牌情报',name:'船久保浩子',jp:'船久保 浩子',rom:'HIROKO',skill:'对手档案',school:'千里山女子高校',desc:'有对手已舍过三张牌时，统计舍牌最多那家的手切和摸切次数。有该家的现物就优先推荐，并在候选中比较牌效。',passive:'每第 4 摸统计舍牌最多对手的手切和摸切。',color:'#b9b2dc',icon:'scan'},
  {id:'miharu',playstyle:'防守控场',name:'吉留未春',jp:'吉留 未春',rom:'MIHARU',skill:'现物笔记',school:'风越女子高校',desc:'读领先对手的牌河，找出既能在手里留下该家现物、又兼顾牌效的舍牌，并列出留下的现物。',passive:'每第 3 摸提示可留给领先对手的现物。',color:'#a6d3eb',icon:'scan'},
  {id:'sumiyo',playstyle:'摸牌强化',name:'深堀纯代',jp:'深堀 純代',rom:'SUMIYO',skill:'稳手留字',school:'风越女子高校',desc:'手里有单张字牌且同种牌仍有未见张数时可发动。下次普通摸牌从山顶至多四张中优先摸取能把单张字牌凑成对子的一张。没有则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和可配对的字牌余张。',passive:'每第 3 摸从山顶两张中寻找能补成字牌对子的牌。',color:'#b8ce9b',icon:'flower'},
  {id:'seika',playstyle:'摸牌强化',name:'文堂星夏',jp:'文堂 星夏',rom:'SEIKA',skill:'逐级上攀',school:'风越女子高校',desc:'点数低于场上最高分时可发动。下次普通摸牌从山顶至多五张中寻找能把手中单张配成对子、同时降低向听数的牌。没有则照常摸牌。',passive:'分数落后首位时，每第 3 摸从山顶两张中挑可推进手牌的对子。',color:'#ebba90',icon:'bolt'},
  {id:'satomi',playstyle:'防守控场',name:'蒲原智美',jp:'蒲原 智美',rom:'SATOMI',skill:'车窗巡游',school:'鹤贺学园',desc:'活牌山至少剩三张时，将山顶第一张移到第三位，再查看调整后的三张牌及其顺序。',passive:'每第 5 摸预看当前牌山第三张牌。',color:'#e8aa98',icon:'flower'},
  {id:'kaori',playstyle:'摸牌强化',name:'妹尾佳织',jp:'妹尾 佳織',rom:'KAORI',skill:'新手奇运',school:'鹤贺学园',desc:'手牌无副露、无暗杠时可发动。下次普通摸牌先在山顶至多三张中找可和牌的一张，再找能将幺九牌对子凑成刻子的一张。都没有则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和可补刻的幺九牌余张。',passive:'无副露、无暗杠时每第 4 摸从山顶两张中找和牌或幺九刻子。',color:'#edc792',icon:'flower'},
  {id:'mutsuki',playstyle:'摸牌强化',name:'津山睦月',jp:'津山 睦月',rom:'MUTSUKI',skill:'静候两面',school:'鹤贺学园',desc:'手里有两面搭子时可发动。下次普通摸牌从山顶至多四张中寻找能让两面搭子成顺的牌，例如手持三、四万可找二万或五万。没有则照常摸牌。',passive:'每第 4 摸从山顶两张中找能补全两面搭子的牌。',color:'#91b8d1',icon:'moon'}
];

// Shared with the lobby so a saved match can be described before loading the table.
const RoundInfo=(()=>{
  const schools=Object.fromEntries(ROSTER.map(c=>[c.id,c.school]));
  const stages=['先锋战','次锋战','中坚战','副将战','大将战'];
  const stageName=s=>s.mode==='team'?stages[s.roundIndex]:'东'+['一','二','三','四'][s.roundIndex]+'局';
  const school=(s,i)=>schools[s.players[i].character];
  return {schools,stages,stageName,school};
})();

// An event stores just its draw, roster and the completed standings. The live
// table is a regular five-hand team game, kept separately by the caller.
const Nationals=(()=>{
  const names=Object.freeze(['预选赛','半决赛','决赛']);
  const levels=['casual','advanced','expert'];
  const orders=Object.freeze([
    ['yuuki','mako','hisa','nodoka','saki'],['jun','tomoki','hajime','touka','koromo'],
    ['mihoko','miharu','seika','sumiyo','kana'],['kuro','yuu','ako','arata','shizuno'],
    ['teru','takami','sumire','seiko','awai'],['toki','izumi','sera','hiroko','ryuuka'],
    ['mutsuki','kaori','satomi','momoko','yumi'],['komaki','tomoe','haru','hatsumi','kasumi'],
    ['suzu','yuuko','hiroe','kinue','kyouko'],['shiromi','aislinn','kurumi','sae','toyone']
  ].map(Object.freeze));
  const schools=new Map(ROSTER.map(c=>[c.id,c.school]));
  const home=c=>schools.get(c.team[0]);
  const rosters=new Map(orders.map(ids=>[schools.get(ids[0]),ids]));
  const size=(array,n)=>Array.isArray(array)&&array.length===n;
  const points=n=>Number.isInteger(n)&&Math.abs(n)<=2000000&&n%100===0;

  // Private streams keep drawing lots and projecting the other court separate
  // from the live wall. The first draw of a game seed also yields the starting
  // dealer, so the lobby can verify ties before the table bundle has loaded.
  function hash(text){
    let h=2166136261;
    for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
    return h>>>0;
  }
  function stream(text){
    let h=hash(text);
    return limit=>{
      h=(h+0x6d2b79f5)>>>0;
      let n=Math.imul(h^(h>>>15),h|1);
      n^=n+Math.imul(n^(n>>>7),n|61);
      return Math.floor(((n^(n>>>14))>>>0)*limit/4294967296);
    };
  }
  const gameSeed=c=>'cup-'+(c.stage+1)+'-'+hash(c.seed).toString(36);
  function create({team,seed,skillMode}){
    const c={team:team?.slice(),seed,skillMode,stage:0,status:'ready',history:[]};
    if(!valid(c))throw Error('请检查校队阵容、牌山种子和技能模式。');
    return c;
  }
  function field(c){
    const school=home(c);
    if(c.stage===0){
      const rest=[...rosters.keys()].filter(s=>s!==school);
      const draw=stream('draw|'+c.seed);
      for(let i=rest.length-1;i>0;i--){
        const j=draw(i+1);
        [rest[i],rest[j]]=[rest[j],rest[i]];
      }
      return {main:[school,...rest.slice(0,3)],other:rest.slice(3,7),byes:rest.slice(7)};
    }
    const last=c.history[c.stage-1];
    const a=last.main.map(r=>r.school),b=last.other.map(r=>r.school);
    let main,other;
    if(c.stage===1){
      // Split the two winners and the two byes, crossing over second places.
      const [x,y]=field({...c,stage:0}).byes;
      main=[a[0],b[1],a[2],x];
      other=[b[0],a[1],b[2],y];
      if(!main.includes(school))[main,other]=[other,main];
    }else{
      main=[a[0],b[1],b[0],a[1]];
      other=[];
    }
    const i=main.indexOf(school);
    return {main:main.slice(i).concat(main.slice(0,i)),other,byes:[]};
  }
  function options(c){
    if(c.status!=='ready')throw Error('本届全国大赛已结束。');
    return {mode:'team',randomStart:true,skillMode:c.skillMode,difficulty:levels[c.stage],seed:gameSeed(c),
      teams:field(c).main.map((school,i)=>(i===0?c.team:rosters.get(school)).slice())};
  }

  // Off-screen standings only. Each leg transfers a standard payment between
  // two schools or splits it across the table. No hidden live cards are used.
  function simulate(c,other){
    if(!other.length)return [];
    const pick=stream('other|'+c.stage+'|'+c.seed),first=pick(4);
    const scores=other.map(()=>100000);
    for(let leg=0;leg<5;leg++){
      if(pick(6)===0)continue;
      const dealer=(first+leg)%4,winner=pick(4);
      const base=[240,480,800,960,1280,1920,2000,2000,3000,4000][pick(10)];
      const tsumo=pick(3)===0,from=(winner+1+pick(3))%4;
      for(let i=0;i<4;i++){
        if(i===winner||!tsumo&&i!==from)continue;
        const factor=tsumo?(winner===dealer||i===dealer?2:1):(winner===dealer?6:4);
        const payment=Math.ceil(base*factor/100)*100;
        scores[i]-=payment;
        scores[winner]+=payment;
      }
    }
    return [0,1,2,3].map(i=>(i+first)%4).sort((a,b)=>scores[b]-scores[a])
      .map(i=>({school:other[i],score:scores[i]}));
  }
  function outcome(c,main){
    const place=main.findIndex(r=>r.school===home(c))+1;
    if(c.stage===2)return place===1?'champion':'placed';
    return place<=3-c.stage?'ready':'eliminated';
  }
  function valid(c){
    if(!size(c?.team,5)||!rosters.get(home(c))?.every(id=>c.team.includes(id))||
       typeof c.seed!=='string'||!c.seed.trim()||c.seed.length>64||
       !['standard','classic','super'].includes(c.skillMode)||![0,1,2].includes(c.stage)||
       !size(c.history,c.stage+Number(c.status!=='ready')))return false;
    // Reconstruct each draw using only previously verified tables. An
    // eliminated school cannot reappear and simulated scores cannot change.
    let status='ready';
    for(let stage=0;stage<c.history.length;stage++){
      const result=c.history[stage],cup={...c,stage};
      if(status!=='ready'||result?.stage!==stage||!size(result.main,4))return false;
      const {main,other}=field(cup);
      const first=stream(gameSeed(cup))(4);
      let total=0,last=Infinity,priority=-1;
      for(const row of result.main){
        if(!rosters.has(row?.school))return false;
        const seat=main.indexOf(row.school);
        const tie=(seat-first+4)%4;
        if(seat<0||!points(row.score)||row.score>last||row.score===last&&tie<=priority)return false;
        main[seat]=null;
        total+=row.score;
        last=row.score;priority=tie;
      }
      const projected=simulate(cup,other);
      if(total!==400000||!size(result.other,other.length)||projected.some((row,i)=>
        row.school!==result.other[i]?.school||row.score!==result.other[i]?.score))return false;
      status=outcome(cup,result.main);
    }
    return c.status===status;
  }
  function matches(c,s){
    if(!valid(c)||c.status!=='ready'||s?.mode!=='team'||!size(s.teams,4)||!size(s.players,4)||
       (s.nationalStage!==undefined&&s.nationalStage!==c.stage)||
       !['draw','discard','react','result','over'].includes(s.phase)||
       ![0,1,2,3,4].includes(s.roundIndex)||!Number.isInteger(s.sticks)||s.sticks<0||s.sticks>20||
       s.randomStart!==true||s.initialDealer!==stream(gameSeed(c))(4)||
       s.dealer!==(s.initialDealer+s.roundIndex)%4||s.honba!==0||
       s.skillMode!==c.skillMode||s.skills!==(c.skillMode!=='standard')||
       s.difficulty!==levels[c.stage]||s.seed!==gameSeed(c))return false;
    if(s.phase==='over'&&s.roundIndex!==4)return false;
    if(s.phase==='result'||s.phase==='over'){
      if(s.result?.final!==(s.roundIndex===4)||s.result.final&&s.sticks!==0)return false;
    }else if(s.result!=null)return false;
    const teams=options(c).teams;
    let total=s.sticks*1000;
    for(let i=0;i<4;i++){
      const p=s.players[i];
      if(!size(s.teams[i],5)||teams[i].some((id,j)=>s.teams[i][j]!==id)||
         p?.character!==teams[i][s.roundIndex]||!points(p.score))return false;
      total+=p.score;
    }
    return total===400000;
  }
  function finish(c,s){
    if(s?.phase!=='over'||!matches(c,s))throw Error('这场比赛尚未结束或不属于本届赛程。');
    const {main,other}=field(c);
    const ranked=Game.rankOrder(s).map(i=>({school:main[i],score:s.players[i].score}));
    const status=outcome(c,ranked);
    const history=c.history.map(row=>({stage:row.stage,main:row.main.map(r=>({...r})),other:row.other.map(r=>({...r}))}));
    history.push({stage:c.stage,main:ranked,other:simulate(c,other)});
    return {...c,team:c.team.slice(),history,status,stage:c.stage+Number(status==='ready')};
  }
  return {names,orders,create,field,options,finish,valid,matches};
})();

// Public tendencies, shared by the roster and the CPU. No private tiles, saves
// or extra RNG. Higher guard means more defensive, higher value favours points.
// Each axis is a small preference, not a separate power or a forced action.
const PlayerStyles = (() => {
  const style = (label, description, riichi, call, guard, value) =>
    Object.freeze({label, description, riichi, call, guard, value});
  return Object.freeze({
    // 清澄
    saki:    style('留刻求杠','同向听时保留暗刻，有利才开杠。窄听遇到立直会留后路。', 0,-1, 0,1),
    nodoka:  style('进张优先','优先向听数和未见进张，听口宽时更愿意立直。', 0, 0, 0,0),
    yuuki:   style('开局抢攻','前几巡积极抢立直，能靠吃碰提速时很少犹豫。', 2, 2,-1,0),
    mako:    style('读河留安','牌效接近时留多家现物，遭遇立直更愿意默听。',-1, 0, 2,0),
    hisa:    style('窄听奇袭','听口接近时偏爱幺九窄听，即使待牌少也敢立直。', 1,-1, 0,1),
    // 龙门渕
    koromo:  style('末巡强攻','重视高打点，余牌降到二十四张后更敢冒险。', 1,-1,-1,2),
    touka:   style('华丽门清','保留门清和宝牌，优先考虑高打点立直。', 2,-2, 0,2),
    jun:     style('鸣牌变速','偏好通过吃碰加速，遇到先制立直时收敛。', 0, 2, 1,0),
    hajime:  style('灵活转守','鸣牌积极，听牌前遇到威胁会优先打现物。',-1, 1, 2,1),
    tomoki:  style('精算进张','优先进张枚数，牌效接近时偏好进张种类多的牌形。', 0,-1, 1,0),
    // 风越
    mihoko:  style('稳守读局','早巡少鸣牌，先留安全牌。有役时倾向默听避险。',-2,-1, 2,1),
    miharu:  style('预留退路','优先保留领先对手的现物，危险时更愿意转守。',-1,-1, 2,0),
    seika:   style('落后追分','落后时积极追立，牌效接近时偏爱保留对子。', 0, 0, 1,1),
    sumiyo:  style('稳留字牌','优先保留有机会成刻的字牌对子，听窄时谨慎立直。',-1, 1, 1,0),
    kana:    style('逆境豪攻','重视和牌打点，落后八千点后更敢追立。', 1, 0,-1,2),
    // 阿知贺
    shizuno: style('深山持久','前半局遇到立直稳守，临近流局时敢守住听牌。',-1, 1, 1,0),
    ako:     style('吃碰快和','积极鸣牌缩短向听，偏爱能尽快荣和的听口。', 0, 2, 0,0),
    kuro:    style('珍藏宝牌','牌效接近时尽量保住宝牌，已有高打点就倾向默听。',-1, 0, 0,1),
    yuu:     style('暖色筑牌','同向听时偏爱保留暖牌，和牌已有役时谨慎追立。',-1, 0, 1,1),
    arata:   style('筒子成型','偏好保留相互衔接的筒子，鸣牌有利就加速。', 0, 1, 0,1),
    // 白糸台
    teru:    style('连和施压','优先快速听牌，坐庄或刚和过牌时更愿意抢立直。', 1, 1, 0,1),
    takami:  style('静待收获','前几巡重视门清，后半局倾向追求更高打点。',-1,-2, 0,2),
    sumire:  style('盯防上位','牌效接近时留上一顺位对手的现物，受压时更谨慎。', 0, 0, 2,1),
    seiko:   style('副露连携','倾向尽早开门，吃碰后积极继续鸣牌提速。',-1, 2,-1,0),
    awai:    style('先制施压','倾向保留门清，早巡好形会主动立直施压。', 2,-1,-1,1),
    // 千里山
    toki:    style('择机默听','偏好保留门清，窄听有役时倾向默听等待变化。',-2,-1, 1,0),
    izumi:   style('中张快攻','同向听下优先留中张，开局愿意吃碰提速。', 1, 2, 0,0),
    sera:    style('打点为先','兼顾待牌张数与高打点，为了提升火力敢于追立。', 2, 0,-1,2),
    hiroko:  style('观察牌河','留意舍牌最多的对手，优先留下对她安全的牌。', 0, 0, 2,0),
    ryuuka:  style('沉着进攻','倾向保留门清和打点，面对追击会给自己留退路。', 0,-1, 1,1),
    // 鹤贺
    mutsuki: style('两面优先','优先保留两面搭子，听口宽时倾向主动立直。', 1,-1, 1,0),
    kaori:   style('幺九成刻','喜欢留有机会成刻的幺九对子，门清听牌敢立直。', 1,-1,-1,0),
    satomi:  style('轻快鸣牌','开局愿意吃碰，门清听牌遇到立直则偏向默听。',-1, 2, 0,1),
    momoko:  style('隐身默听','手牌有役时倾向默听，牌效接近时预留现物。',-2, 0, 1,0),
    yumi:    style('追踪立直','面对立直更重视现物，保留门清以便及时转守。', 0,-1, 2,1),
    // 永水
    komaki:  style('幺九聚集','门清时幺九种类多就优先保留，尽量避免过早副露。', 0,-2, 0,1),
    tomoe:   style('防守副露','主动防备高打点副露，遇到威胁倾向默听。',-1, 0, 2,1),
    haru:    style('七对路线','对子较多就尽量保持门清，同向听时少拆对子。',-1,-2, 1,1),
    hatsumi: style('风牌成组','优先留有机会成组的客风，坐北时更加明显。', 1, 1, 0,1),
    kasumi:  style('染手取势','数牌集中时偏爱保留主花色，听牌时看重打点。', 0, 1, 0,2),
    // 姬松
    suzu:    style('中盘加速','前几巡保留门清，中盘开始更愿意立直进攻。', 1,-1,-1,1),
    yuuko:   style('役牌快碰','留住仍能碰出的役牌对子，用副露缩短向听。',-1, 2, 1,0),
    hiroe:   style('直击优先','优先能荣和的宽听，有役时倾向默听直击。',-2, 1, 0,1),
    kinue:   style('稳步补形','愿意鸣牌补齐牌形，面对立直会更重视安全。', 0, 1, 1,0),
    kyouko:  style('攻守切换','重视对多家安全的现物，已有打点时少冒险。',-1, 0, 2,1),
    // 宫守
    shiromi: style('进退两便','优先保留多种进张，听牌遇到威胁不急着立直。',-1,-1, 1,0),
    aislinn: style('门清顺子','同向听时保留相连数牌，偏爱门清好形立直。', 1,-2, 0,0),
    kurumi:  style('截断下家','同等牌效时少给下家吃牌机会，愿意主动副露。', 0, 1, 1,0),
    sae:     style('牵制攻势','有副露威胁时提早防备，保留现物避免放铳。',-1,-1, 2,1),
    toyone:  style('追立应战','平时耐心保留门清，有人先立直时尤其喜欢追立。', 0,-2, 0,1)
  });
})();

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

// Extensions live in the ordinary records backup. Reuse a distinct first-winning
// hand from the old yaku book once, even if several entries were lit by it.
const Career=(()=>{
  const limit=500;
  const numbers=['legacyHands','tsumo','ron','yakuman','counted','fastest','gain','comeback','run','bestRun','quick'];
  const units=w=>w.limit==='累计役满'?0:w.limit==='役满'?1:
    typeof w.limit==='string'&&/^[1-9]\d*倍役满$/.test(w.limit)?parseInt(w.limit,10):null;
  const roster=new Set(ROSTER.map(r=>r.id));
  const nat=n=>Number.isSafeInteger(n)&&n>=0;
  const stamp=n=>nat(n)&&n<=8640000000000000;
  const tiles=a=>Array.isArray(a)&&a.length<=14&&a.every(t=>nat(t)&&t<34);
  const str=(s,length)=>typeof s==='string'&&s.length<=length;
  function valid(c){
    if(!c||!numbers.every(k=>nat(c[k]))||!str(c.ordinary,512)||!str(c.cup,512)||c.run>c.bestRun||
       !Array.isArray(c.hall)||c.hall.length>limit||c.hall.length>c.yakuman+c.counted)return false;
    for(const key of ['gain','fastest','comeback','quick']){
      const info=c[key+'Info'];
      if(!c[key]){
        if(info!==null)return false;
      }else if(!info||!roster.has(info.role)||!stamp(info.at)||!str(info.stage,120))return false;
    }
    let counted=0;
    for(const w of c.hall){
      if(!w||!stamp(w.at)||!roster.has(w.role)||!['tsumo','ron'].includes(w.type)||!nat(w.points)||
        !str(w.stage,120)||!str(w.limit,24)||units(w)===null||units(w)>100||!nat(w.han)||!tiles(w.hand)||
        !nat(w.tile)||w.tile>=34||!Array.isArray(w.melds)||w.melds.length>4||
        w.melds.some(m=>!tiles(m)||m.length<3||m.length>4)||w.hand.length+3*w.melds.length!==13||
        !Array.isArray(w.yaku)||!w.yaku.length||w.yaku.length>40||!w.yaku.every(n=>str(n,48)))return false;
      if(!units(w))counted++;
    }
    return counted<=c.counted&&c.hall.length-counted<=c.yakuman;
  }
  function ensure(data){
    if(data.career)return data.career;
    const c={...Object.fromEntries(numbers.map(k=>[k,0])),legacyHands:data.hands,
      gainInfo:null,fastestInfo:null,comebackInfo:null,quickInfo:null,ordinary:'',cup:'',hall:[]};
    // The old book has no reliable totals for stacked hands. Only count
    // distinct, verifiable examples. Never guess the round or a missing score.
    const seen=new Set();
    for(const {first:w} of Object.values(data.collection)){
      if(units(w)===null)continue;
      const card={at:w.at,role:w.role,points:w.points,type:w.type,hand:w.hand,melds:w.melds,tile:w.tile,
        yaku:w.yaku,limit:w.limit,stage:'旧版图鉴',han:0};
      const key=JSON.stringify(card);
      if(seen.has(key))continue;
      seen.add(key);
      const candidate={...c,hall:[card],yakuman:1,counted:1};
      if(!valid(candidate))continue;
      if(units(w))c.yakuman++;
      else c.counted++;
      c.hall.push(card);
    }
    c.hall.sort((a,b)=>b.at-a.at);
    c.counted=Math.max(c.counted,data.collection['累计役满']?.count||0);
    return data.career=c;
  }
  const slot=s=>Number.isInteger(s.nationalStage)?'cup':'ordinary';
  function capture(c,s,row,win){
    const r=s.result,p=s.players[0];
    const info={at:row.at,role:p.character,stage:row.stage};
    const records=[];
    function mark(key,title,value){
      if(!Number.isSafeInteger(value)||value<=0)return;
      if(c[key]&&((key==='fastest'||key==='quick')?value>=c[key]:value<=c[key]))return;
      if(c[key]||key==='comeback')records.push(title);
      c[key]=value;
      c[key+'Info']=info;
    }
    // This survives a long pause in one slot while the other slot cycles
    // through more hands than fit in the recent replay list.
    c[slot(s)]=row.id.slice(0,512);
    c.run=win?c.run+1:0;
    c.bestRun=Math.max(c.bestRun,c.run);
    mark('gain','单局净得',row.net);
    if(r.final&&s.handStartScores&&Game.rankOrder(s)[0]===0){
      mark('comeback','末局逆转',Math.max(...s.handStartScores)-s.handStartScores[0]);
    }
    if(win){
      // Match the turn convention used for replay decisions: one more
      // than the number of discards by the player, including called tiles.
      if(win.type==='ron'||win.type==='tsumo')mark('quick','最快和牌',p.river.length+1);
      if(win.type==='tsumo'){c.tsumo++;mark('fastest','最快自摸',p.drawCount)}
      if(win.type==='ron')c.ron++;
      const n=units(win);
      if(n!==null){
        if(n)c.yakuman++;
        else c.counted++;
        c.hall.unshift({...win,stage:row.stage,han:r.scoring.han});
        if(c.hall.length>limit)c.hall.pop();
        records.push('役满入馆');
      }
    }
    return records;
  }
  return {limit,ensure,valid,slot,capture,units};
})();

// Personal records contain only the local player's choices and public table information.
const Records = (() => {
  const keys = {
    records: 'saki.after.school.records.v2',
    game: 'saki.after.school.match.v1',
    preferences: 'saki.after.school.preferences.v1',
    table: 'saki.after.school.table.v2',
    nationals: 'saki.after.school.nationals.v1',
    get club(){return Club.key}
  };
  const tabs = {career:'雀士生涯',stats:'个人战绩', yaku:'役种图鉴', review:'牌谱复盘', backup:'存档管理'};
  const modes = {single:'一局战', east:'东风战', team:'团体战'};
  const seatNames = ['自己','下家','对家','上家'];
  const recentLimit = 30;
  const groups = [
    ['常见役', ['立直','门前清自摸和','断幺九','平和','一发','一杯口','役牌·白','役牌·发','役牌·中','自风牌','场风牌']],
    ['特殊时机', ['两立直','岭上开花','抢杠','海底摸月','河底捞鱼','流局满贯']],
    ['组合役', ['七对子','对对和','三暗刻','三杠子','三色同顺','三色同刻','一气通贯','混全带幺九','纯全带幺九','混老头','小三元','二杯口','混一色','清一色']],
    ['役满', ['国士无双','四暗刻','大三元','小四喜','字一色','绿一色','清老头','九莲宝灯','四杠子','天和','地和','累计役满']],
    ['双倍役满', ['国士无双十三面','四暗刻单骑','纯正九莲宝灯','大四喜']]
  ];
  const allYaku = groups.flatMap(([,names])=>names);
  const escape = text => String(text ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const points = value => value.toLocaleString('en-US');
  const signed = value => (value>0?'+':'')+points(value);
  const rate = (value,total) => total ? (100*value/total).toFixed(1)+'%' : '—';
  const role = id => ROSTER.find(c=>c.id===id);
  const roleName = id => role(id)?.name || '雀士';
  const tileName = n => n<27 ? (n%9+1)+['万','筒','索'][Math.floor(n/9)] : '东南西北白发中'[n-27];
  const tile = n => '<span class="rec-tile" role="img" aria-label="'+tileName(n)+'" title="'+tileName(n)+'">'+tileSVG(n)+'</span>';
  const dateLabel = time => new Date(time).toLocaleDateString('zh-CN',{year:'numeric',month:'2-digit',day:'2-digit'});
  const $ = id => document.getElementById(id);
  function blank() {
    return {
      hands:0, wins:0, dealtIn:0, riichi:0, called:0, activated:0, applied:0, points:0, best:0,
      matches:0, ranks:[0,0,0,0], streak:0, longest:0, teamFirst:0, topYakuman:0,
      roles:{}, collection:{}, recent:[]
    };
  }

  let temporary, storageError = false, lastId, lastUnlocks=[], progress, cupMedals=[];
  function read(key) {
    try { return JSON.parse(localStorage.getItem(keys[key])); }
    catch { return null; }
  }
  function load() {
    if(temporary)return temporary;
    const data=read('records');
    const saved=validRecords(data)?data:blank();
    Career.ensure(saved);
    return saved;
  }
  function persist(data) {
    try {
      localStorage.setItem(keys.records, JSON.stringify(data));
      temporary=null;
      storageError=false;
    } catch {
      temporary=data;
      storageError=true;
    }
  }
  function trophy(s, at) {
    const player=s.players[0], result=s.result;
    const hand=player.hand.slice();
    if(result.type==='tsumo')hand.splice(hand.lastIndexOf(result.tile),1);
    const gross=Game.paymentBreakdown(s,result)?.payments.filter(row=>row.to===0).reduce((sum,row)=>sum+row.hand,0);
    return {
      at, role:player.character, points:gross ?? result.delta[0], type:result.type,
      hand:result.type==='nagashi'?player.river.map(discard=>discard.tile):hand,
      melds:player.calls.map(call=>call.tiles.slice()), tile:result.tile,
      yaku:result.scoring.yaku.map(([name])=>name), limit:result.scoring.limit
    };
  }
  function addWin(data,s,win) {
    data.wins++;
    data.points+=win.points;
    data.best=Math.max(data.best,win.points);
    if(/^(?:\d+倍)?役满$/.test(win.limit))data.topYakuman=Math.max(data.topYakuman,s.result.scoring.base/8000);
    const unlocked=[];
    const names=win.limit==='累计役满' ? win.yaku.concat(win.limit) : win.yaku;
    for(const name of new Set(names)){
      if(!allYaku.includes(name))continue;
      if(!data.collection[name]){
        data.collection[name]={count:0,first:win};
        unlocked.push(name);
      }
      data.collection[name].count++;
    }
    return unlocked;
  }
  function resultId(s) {
    // A match ID is independent of the seed, so replaying a deal counts as a new attempt.
    const match=s.matchId || 'old-'+[s.mode,s.dora,s.players[0].hand,s.players.map(p=>p.score),s.players.map(p=>p.river.map(d=>d.tile))].join('.');
    return [match,s.roundIndex,s.honba].join('/');
  }
  function unlocked(s) {
    return s?.result && resultId(s)===lastId ? lastUnlocks.filter(name=>allYaku.includes(name)) : [];
  }
  const medals=data=>Mastery.achievements(data,CupSave.awards,CupSave.archive(false));
  function earned(data) {
    return medals(data).filter(m=>m.earned).map(m=>m.title);
  }
  function finishCup(s) {
    const data=load(),before=new Set(earned(data));
    if(!CupSave.finish(s))return false;
    cupMedals=earned(data).filter(title=>!before.has(title));
    return true;
  }
  function growth(s){
    return s?.result&&lastId===resultId(s)?{...progress,cupMedals,storageError}:null;
  }
  function capture(s) {
    if(!s?.result || !['result','over'].includes(s.phase))return;
    const me=s.players[0], r=s.result, id=resultId(s);
    if(id===lastId)return;
    lastId=id;
    const data=load();
    progress=null;cupMedals=[];lastUnlocks=[];
    const previous=data.recent.find(row=>row.id===id);
    const career=data.career;
    if(previous||career[Career.slot(s)]===id){lastUnlocks=previous?.unlocked||[];return;}
    const before=new Set(earned(data)),level=Mastery.level(data.roles[me.character]);

    const at=Date.now(), won=(r.winners || [r.winner]).includes(0);
    const stats=data.roles[me.character] ||= {hands:0,wins:0,activated:0,applied:0};
    data.hands++;
    stats.hands++;
    if(won)stats.wins++;
    if(r.type==='ron' && r.from===0)data.dealtIn++;
    if(me.riichi)data.riichi++;
    if(me.calls.some(call=>call.type!=='ankan'))data.called++;
    if(me.skillUsed){
      data.activated++;
      stats.activated++;
      if(me.skillStatus==='applied'){data.applied++;stats.applied++;}
    }
    const win=won?trophy(s,at):null;
    lastUnlocks=won?addWin(data,s,win):[];
    if(r.final){
      const place=Game.rankOrder(s).indexOf(0);
      data.matches++;
      data.ranks[place]++;
      data.streak=place===0 ? data.streak+1 : 0;
      data.longest=Math.max(data.longest,data.streak);
      if(s.mode==='team' && place===0)data.teamFirst++;
    }
    const characters=s.players.map(player=>player.character);
    const net=s.handStartScores ? me.score-s.handStartScores[0] : r.delta[0]-(me.riichi?1000:0);
    const row={
      id, at, net, characters, title:r.title, detail:r.detail, unlocked:lastUnlocks,
      stage:(s.nationalStage===undefined?'':'全国大赛 · '+Nationals.names[s.nationalStage]+' · ')+
        Game.stageName(s)+' · '+s.honba+' 本场', mode:s.mode,
      frames:s.reviewFrames || [], log:s.log.slice(), options:s.seed ? Game.optionsFor(s) : null,
      scores:s.players.map(player=>player.score), yaku:r.scoring?.yaku.map(([name])=>name) || []
    };
    const records=Career.capture(career,s,row,win);
    const after=Mastery.level(stats);
    progress={xp:after.xp-level.xp,level:after.level,up:after.level>level.level,title:after.title,
      medals:earned(data).filter(title=>!before.has(title)),records};
    data.recent.unshift(JSON.parse(JSON.stringify(row)));
    data.recent.length=Math.min(data.recent.length,recentLimit);
    persist(data);
  }

  const note = text => '<p class="rec-note">'+text+'</p>';
  const metric = (label,value) => '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  function statsPage(data) {
    const mean=data.ranks.reduce((sum,n,i)=>sum+n*(i+1),0);
    const roles=Object.entries(data.roles).sort((a,b)=>b[1].hands-a[1].hands || b[1].wins-a[1].wins);
    const awards=CupSave.awards;
    const titles=awards.reduce((sum,a)=>sum+a.wins,0);
    const champions=awards.length?'<h3>全国大赛 · '+points(titles)+' 次夺冠</h3>'+
      '<table><thead><tr><th>学校</th><th>冠军</th><th>最近夺冠积分</th></tr></thead><tbody>'+
      awards.map(a=>'<tr><th scope="row">'+escape(a.school)+'</th><td>'+points(a.wins)+'</td><td>'+
        points(a.score)+'</td></tr>').join('')+'</tbody></table>':'';
    const headline='<dl class="rec-metrics rec-head">'+metric('完赛场次',points(data.matches))+
      metric('平均顺位',data.matches?(mean/data.matches).toFixed(2):'—')+
      metric('一位率',rate(data.ranks[0],data.matches))+metric('最长连冠',points(data.longest))+'</dl>';
    const ranks=data.ranks.map((count,i)=>'<div><span>'+['一位','二位','三位','四位'][i]+'</span><b>'+count+'</b></div>').join('');
    const distribution='<div class="rec-rank-line">'+data.ranks.map(n=>'<i style="width:'+100*n/(data.matches||1)+'%"></i>').join('')+'</div>';
    const basics='<h3>累计 '+points(data.hands)+' 小局</h3><dl class="rec-metrics">'+
      metric('和牌率',rate(data.wins,data.hands))+metric('放铳率',rate(data.dealtIn,data.hands))+
      metric('立直率',rate(data.riichi,data.hands))+metric('副露率',rate(data.called,data.hands))+
      metric('平均和牌点',data.wins?points(Math.round(data.points/data.wins)):'—')+
      metric('最高和牌点',data.wins?points(data.best):'—')+metric('主动发动',points(data.activated))+
      metric('技能生效',points(data.applied))+'</dl>';
    const rows=roles.map(([id,r])=>'<tr><th scope="row">'+roleName(id)+'</th><td>'+r.hands+'</td><td>'+rate(r.wins,r.hands)+
      '</td><td>'+r.applied+' / '+r.activated+'</td></tr>').join('');
    const history=rows ? '<h3>我的雀士</h3><table><thead><tr><th>雀士</th><th>小局</th><th>和牌率</th><th>生效 / 发动</th></tr></thead><tbody>'+rows+'</tbody></table>' : '';
    return headline+distribution+'<div class="rec-ranks">'+ranks+'</div>'+basics+
      note('每小局结算后计入战绩，完赛时记录顺位。全国大赛按实际参加的场次统计，另一桌的模拟赛果不计入战绩。和牌点不含本场和供托。')+
      champions+
      '<button class="rec-medal-link" data-career-link="medals">查看全部生涯成就　›</button>'+history;
  }

  function firstWin(name,entry) {
    const win=entry.first;
    const title=win.type==='nagashi'?'流局满贯':win.type==='tsumo'?'自摸':'荣和';
    const melds=win.melds.map(group=>'<span class="rec-meld">'+group.map(tile).join('')+'</span>').join('');
    const hand=win.hand.map(tile).join('')+melds+(win.tile==null?'':'<span class="rec-winning">'+tile(win.tile)+'</span>');
    return '<section class="rec-box"><h3>'+name+' · 达成 '+entry.count+' 次</h3>'+
      note('首次达成　'+dateLabel(win.at)+' · '+roleName(win.role)+' · '+title+' '+points(win.points)+' 点')+
      '<div class="rec-tiles">'+hand+'</div>'+note(escape(win.yaku.join(' · ')))+'</section>';
  }
  function yakuPage(data, selected) {
    const found=Object.keys(data.collection);
    const current=selected || found.at(-1);
    const total=allYaku.length;
    const badge=data.topYakuman?'最高 '+data.topYakuman+' 倍役满':'役满未达成';
    return '<div class="rec-flex"><strong>已收集 '+found.length+' / '+total+'</strong><span>'+badge+'</span></div>'+
      '<div class="rec-progress"><i style="width:'+100*found.length/total+'%"></i></div>'+
      '<div id="rec-proof" aria-live="polite">'+(current ? firstWin(current,data.collection[current]) : note('和牌后点亮对应役种，点选已达成的役种可查看首次和牌的牌型。'))+'</div>'+
      groups.map(([label,names])=>'<h3>'+label+'</h3><div class="rec-grid">'+names.map(name=>{
        const entry=data.collection[name];
        return '<button type="button" data-yaku="'+name+'" '+(entry?'aria-pressed="'+(name===current)+'"':'disabled')+'>'+
          name+'<small>'+(entry?'× '+entry.count:'未达成')+'</small></button>';
      }).join('')+'</div>').join('');
  }

  // Reconstruct the visible tile counts before the decision. Called discards
  // belong to the meld already and must only be deducted once.
  function analysis(frame, index) {
    const hand=frame.hand.slice();
    const [discard]=hand.splice(index,1);
    const seen=Array(34).fill(0);
    for(const t of frame.hand.concat(frame.dora))seen[t]++;
    for(const river of frame.rivers)for(const d of river)if(!d.called)seen[d.tile]++;
    for(const calls of frame.melds)for(const call of calls)for(const t of call.tiles)seen[t]++;
    const calls=frame.melds[0];
    const distance=Rules.shanten(hand,calls), useful=[];
    let outs=0;
    for(let t=0;t<34;t++){
      if(seen[t]>=4 || Rules.shanten(hand.concat(t),calls)>=distance)continue;
      const count=4-seen[t];
      useful.push(tileName(t)+'×'+count);
      outs+=count;
    }
    const safe=seatNames.filter((_,seat)=>seat && frame.rivers[seat].some(d=>d.tile===discard));
    const waits=distance===0 ? Rules.waits(hand,calls) : [];
    const furiten=waits.includes(discard) || frame.rivers[0].some(d=>waits.includes(d.tile));
    const status=distance===0?'听牌'+(furiten?' · 舍牌振听':''):distance+' 向听';
    return '<div class="rec-line"><b>打'+tileName(discard)+'</b><span>'+status+'</span><span>'+outs+' 枚未见进张</span>'+
      '<span>'+(safe.length?safe.join('、')+'现物':'未见同牌舍出')+'</span></div>'+note(useful.join('　') || '当前没有未见进张。');
  }
  function decision(frame,index) {
    const locked=frame.locked || frame.riichi[0];
    const hand=frame.hand.map((t,j)=>{
      const disabled=locked ? j!==frame.index : frame.forbid.includes(t);
      return '<button type="button" data-recut="'+j+'" aria-pressed="'+(index===j)+'" aria-label="打'+tileName(t)+'" '+
        (disabled?'disabled':'')+' class="'+(j===frame.index?'was-cut':'')+'">'+tile(t)+'</button>';
    }).join('');
    return '<div class="rec-choices">'+hand+'</div>'+
      note(locked?'当时已立直，只能摸切。':'下划线标出原舍牌，点选手牌比较另一种打法。')+
      '<div class="rec-box"><h4>原舍牌</h4>'+analysis(frame,frame.index)+
      (frame.index===index?'':'<h4>试打</h4>'+analysis(frame,index))+'</div>'+
      note('未见进张按当时手牌与明牌计算，包含可能在对手手中的牌。')+
      '<div class="rec-dora">宝牌指示 '+frame.dora.map(tile).join('')+'</div>'+
      '<div class="rec-rivers">'+frame.rivers.map((river,seat)=>{
        const melds=frame.melds[seat].map(call=>'<div class="rec-meld">'+call.tiles.map(tile).join('')+'</div>').join('');
        return '<section><h4>'+seatNames[seat]+(frame.riichi[seat]?' · 立直':'')+'</h4><div class="rec-tiles">'+
          (river.map(d=>'<span class="'+(d.called?'is-called':'')+(d.riichi?' is-riichi':'')+'">'+tile(d.tile)+'</span>').join('') || '暂无舍牌')+
          '</div>'+melds+'</section>';
      }).join('')+'</div>';
  }
  function selectedRound(row,frameIndex=0) {
    const options=row.options;
    const frames=row.frames;
    const scoreRows=row.characters.map((id,j)=>'<span>'+roleName(id)+' <b>'+points(row.scores[j])+'</b></span>').join('');
    const history='<details class="rec-log"><summary>本局记录</summary><ol>'+row.log.map(line=>'<li>'+escape(line)+'</li>').join('')+'</ol></details>';
    const play=options?'<div class="rec-flex"><span>牌山种子　'+escape(options.seed)+'</span><button type="button" data-restart>同种子重赛</button></div>'+
      note(row.stage.startsWith('全国大赛 · ')?'按原阵容、技能和难度重开普通团体战。重赛不改变全国大赛的赛程与冠军记录。':
        '沿用本场的阵容、技能与难度，从第一局重新发牌。出牌与鸣牌会影响后续摸牌。'):'';
    const choices=frames.map((frame,j)=>'<button type="button" aria-pressed="'+(j===frameIndex)+'" data-frame="'+j+'">第 '+frame.turn+' 巡 · '+
      (frame.kind==='dealIn'?'放铳':frame.kind==='riichi'?'立直':'舍牌')+'</button>').join('');
    const review=frames.length ? '<div class="rec-frames">'+choices+'</div><div id="rec-decision">'+decision(frames[frameIndex],frames[frameIndex].index)+'</div>' :
      note('本局没有可回看的关键舍牌。');
    return '<div class="rec-result"><strong>'+escape(row.title)+'</strong><b class="'+(row.net>=0?'rec-positive':'rec-negative')+'">'+signed(row.net)+'</b></div>'+
      note(escape([row.detail,...row.yaku].join(' · ')))+'<div class="rec-scores">'+scoreRows+'</div>'+
      (row.unlocked.length?'<p class="rec-unlocked">首次达成　'+escape(row.unlocked.join(' · '))+'</p>':'')+
      review+history+play;
  }
  function reviewPage(data) {
    if(!data.recent.length)return note('完成第一小局后，可在这里回看立直、放铳时的手牌和四家牌河。');
    const items=data.recent.map((row,index)=>'<option value="'+index+'">'+dateLabel(row.at)+'　'+modes[row.mode]+' · '+escape(row.stage)+'　'+escape(row.title)+' '+signed(row.net)+'</option>').join('');
    return '<label class="rec-picker">最近 '+data.recent.length+' 小局<select id="rec-list">'+items+'</select></label>'+
      '<div id="rec-round">'+selectedRound(data.recent[0])+'</div>';
  }

  const object = value => value!==null && typeof value==='object' && !Array.isArray(value);
  const int = n => Number.isSafeInteger(n);
  const natural = n => int(n) && n>=0;
  const seat = n => natural(n) && n<4;
  const validTile = n => natural(n) && n<34;
  const array = (list,check,max) => Array.isArray(list) && list.length<=max && list.every(check);
  const tiles = list => array(list,validTile,136);
  const four = (list,check) => array(list,check,4) && list.length===4;
  const lineup = list => four(list,role) && new Set(list).size===4;
  const optionalBool = value => value==null || typeof value==='boolean';
  const river = list => array(list,d=>object(d) && validTile(d.tile) && optionalBool(d.called) && optionalBool(d.riichi),90);
  const melds = list => array(list,m=>object(m) && ['ankan','minkan','kakan','chi','pon'].includes(m.type) &&
    tiles(m.tiles) && m.tiles.length===(['chi','pon'].includes(m.type)?3:4),4);
  function validFrame(f) {
    return object(f) && ['dealIn','discard','riichi'].includes(f.kind) && natural(f.turn) &&
      four(f.rivers,river) && four(f.melds,melds) && four(f.riichi,v=>typeof v==='boolean') && optionalBool(f.locked) &&
      array(f.dora,validTile,5) && f.dora.length>0 &&
      tiles(f.hand) && f.hand.length+3*f.melds[0].length===14 && tiles(f.forbid) &&
      natural(f.index) && validTile(f.tile) && f.hand[f.index]===f.tile;
  }
  function validOptions(o) {
    if(!object(o))return false;
    if(o.teams!=null || o.mode==='team'){
      const validTeam=team=>array(team,role,5) && new Set(team).size===5 && new Set(team.map(id=>role(id).school)).size===1;
      if(!four(o.teams,validTeam) || new Set(o.teams.map(ids=>role(ids[0]).school)).size!==4)return false;
    }
    return (o.lineup==null || lineup(o.lineup)) && (o.characters==null || lineup(o.characters)) &&
      [o.randomStart,o.sfx,o.skills,o.motion,o.portraits,o.haptics,o.voice,o.cutins,o.winShow,o.banter,o.music,o.ambience].every(optionalBool) &&
      (o.musicVolume==null || Number.isInteger(o.musicVolume) && o.musicVolume>=0 && o.musicVolume<=100) &&
      (o.room==null || Rooms.valid(o.room)) &&
      (o.roomMode==null || ['fixed','clock','random'].includes(o.roomMode)) &&
      (o.voiceLanguage==null || ['zh','ja'].includes(o.voiceLanguage)) &&
      (o.mode==null || typeof o.mode==='string' && Object.hasOwn(modes,o.mode)) &&
      (o.seed==null || typeof o.seed==='string' && o.seed.length<=64) &&
      (o.skillMode==null || ['standard','classic','super'].includes(o.skillMode)) &&
      (o.difficulty==null || ['casual','advanced','expert'].includes(o.difficulty));
  }
  function validResult(r) {
    if(!object(r) || !four(r.delta,int) || typeof r.title!=='string' || typeof r.detail!=='string')return false;
    if(['draw','abort'].includes(r.type))return r.winner==null && r.scoring==null && !r.winners;
    if(!['tsumo','ron','nagashi'].includes(r.type) || !seat(r.winner))return false;
    if(r.type==='ron' && !seat(r.from) || r.type!=='nagashi' && !validTile(r.tile))return false;
    if(r.winners && (!array(r.winners,seat,4) || !r.winners.includes(r.winner)))return false;
    const score=r.scoring;
    if(!object(score) || ![score.han,score.fu,score.base].every(natural) ||
       !array(score.yaku,row=>Array.isArray(row) && typeof row[0]==='string' && natural(row[1]),40))return false;
    const b=r.breakdown;
    return !b || (natural(b.deposit) && seat(b.recipient) &&
      array(b.payments,p=>object(p)&&seat(p.from)&&seat(p.to)&&natural(p.hand)&&natural(p.honba),16));
  }
  function validGame(s,nationalStage) {
    if(!object(s) || s.nationalStage!==nationalStage || !app.validSave(s) || !validOptions(s) || !seat(s.turn) || !seat(s.dealer) ||
       !natural(s.roundIndex) || s.roundIndex>(s.mode==='team'?4:3) || !natural(s.sticks) || !natural(s.honba) ||
       !array(s.log,line=>typeof line==='string',500) || !array(s.kans,seat,4) ||
       ![s.wall,s.rinshan,s.ind,s.ura,s.deadUsed,s.dora].every(tiles))return false;
    if(s.rinshan.length+s.kans.length!==4 || s.ind.length!==5 || s.ura.length!==5 ||
       s.deadUsed.length!==s.kans.length || s.dora.length!==s.kans.length+1 ||
       s.dora.some((t,i)=>t!==s.ind[i]) || !lineup(s.players.map(p=>p.character)))return false;
    if((s.handStartScores && !four(s.handStartScores,int)) || (s.manualOrder && !tiles(s.manualOrder)) ||
       (s.initialDealer!=null && !seat(s.initialDealer)) || (s.rng!=null && !natural(s.rng)))return false;
    const stock=[...s.wall,...s.rinshan,...s.ind,...s.ura,...s.deadUsed];
    for(const [index,p] of s.players.entries()){
      if(!role(p.character) || !int(p.score) || !tiles(p.hand) || !melds(p.calls) || !river(p.river) ||
         !tiles(p.forbid) || (p.drawn!=null&&!validTile(p.drawn)))return false;
      const held=p.hand.length+3*p.calls.length;
      const hasDraw=s.turn===index && (s.phase==='discard' || s.phase==='react' && s.pending?.kan);
      if(s.phase==='result' ? ![13,14].includes(held) : held!==(hasDraw?14:13))return false;
      stock.push(...p.hand,...p.calls.flatMap(m=>m.tiles),...p.river.filter(d=>!d.called).map(d=>d.tile));
    }
    const counts=Array(34).fill(0);
    for(const t of stock)counts[t]++;
    if(stock.length!==136||counts.some(n=>n!==4))return false;
    if(s.players.reduce((sum,p)=>sum+p.score,1000*s.sticks)!==(s.mode==='team'?400000:100000))return false;
    if(s.reviewFrames && !array(s.reviewFrames,validFrame,4))return false;
    if(s.roundHistory && !array(s.roundHistory,h=>object(h) && four(h.scores,int) && (!h.delta || four(h.delta,int)) &&
       natural(h.honba) && natural(h.roundIndex) && seat(h.dealer) && (!h.characters || lineup(h.characters)),2000))return false;
    if(s.phase==='react' && (s.pending?.seat!==s.turn || !validTile(s.pending.tile)))return false;
    return s.phase==='result' ? validResult(s.result) : s.result==null;
  }
  const textList=list=>array(list,value=>typeof value==='string',500);
  function validRecords(d) {
    if(!object(d) || !object(d.roles) || !object(d.collection) || !four(d.ranks,natural))return false;
    for(const [name,value] of Object.entries(blank()))if(typeof value==='number'&&!natural(d[name]))return false;
    if(!Object.entries(d.roles).every(([id,row])=>role(id) && object(row) &&
      [row.hands,row.wins,row.applied,row.activated].every(natural)))return false;
    for(const [name,entry] of Object.entries(d.collection)){
      const w=entry?.first;
      if(!allYaku.includes(name)||!natural(entry.count)||!object(w)||!role(w.role)||!natural(w.at)||
        !int(w.points)||!tiles(w.hand)||!array(w.melds,tiles,4)||!textList(w.yaku)||(w.tile!=null&&!validTile(w.tile)))return false;
    }
    if(d.career!==undefined&&(!Career.valid(d.career)||d.career.legacyHands>d.hands||
      d.career.tsumo+d.career.ron>d.wins||d.career.yakuman+d.career.counted>d.wins))return false;
    return array(d.recent,r=>object(r) && typeof r.id==='string' && natural(r.at) && int(r.net) &&
      lineup(r.characters) && four(r.scores,int) && Object.hasOwn(modes,r.mode) && textList(r.log) &&
      textList(r.yaku) && textList(r.unlocked) && array(r.frames,validFrame,4) &&
      typeof r.title==='string' && typeof r.detail==='string' && typeof r.stage==='string' &&
      (r.options==null || validOptions(r.options) && lineup(r.options.characters) &&
        r.options.mode===r.mode && r.options.nationalStage===undefined && !!r.options.seed), recentLimit);
  }
  function backup() {
    return {
      format:'que-yixia',version:1,at:Date.now(),game:app.savedGame || null,
      preferences:app.preferences, table:read('table'), records:load(), nationals:CupSave.data, club:Club.read()
    };
  }
  function parseBackup(raw) {
    const data=JSON.parse(raw,(key,value)=>{
      if(['__proto__','constructor','prototype'].includes(key))throw Error('Invalid key');
      return value;
    });
    // A legacy raw match has no personal records; import the match slot alone.
    if(data?.version===1 && data.players && validGame(data))return {game:data};
    if(!object(data) || data.format!=='que-yixia' || data.version!==1 || !validOptions(data.preferences) ||
       (data.table!=null&&(!object(data.table)||!Object.values(data.table).every(value=>typeof value==='boolean'))) ||
       (data.game!==null && !validGame(data.game)) || !validRecords(data.records))throw Error('Invalid backup');
    const restored={game:data.game, preferences:data.preferences, table:data.table, records:data.records};
    // An older backup has no tournament slot. Preserve the current tournament
    // and all school awards, even when the normal match slot is empty.
    if(Object.hasOwn(data,'nationals')){
      if(!CupSave.valid(data.nationals))throw Error('Invalid tournament');
      restored.nationals=data.nationals;
    }
    if(Object.hasOwn(data,'club')){
      if(!Club.valid(data.club))throw Error('Invalid club data');
      restored.club=data.club;
    }
    return restored;
  }
  function applyBackup(data) {
    const names=Object.keys(data);
    const original=names.map(key=>[keys[key],localStorage.getItem(keys[key])]);
    function write(key,value){
      if(value===null)localStorage.removeItem(key);
      else localStorage.setItem(key,value);
    }
    // Free space occupied by shrinking slots first. Roll back if another write fails.
    const changes=names.map((key,i)=>{
      const value=data[key]===null?null:JSON.stringify(data[key]);
      return {key:keys[key],value,growth:(value?.length||0)-(original[i][1]?.length||0)};
    }).sort((a,b)=>a.growth-b.growth);
    try {
      for(const item of changes)write(item.key,item.value);
    }catch(error){
      for(const item of changes.slice().reverse())write(item.key,original.find(([key])=>key===item.key)[1]);
      throw error;
    }
    if(data.nationals)CupSave.reload();
    if(data.club)Club.reload();
    temporary=null;
    lastId=null;progress=null;cupMedals=[];
  }
  function cupSummary({cup,game,awards}) {
    const trophies=awards.reduce((n,a)=>n+a.wins,0);
    if(!cup)return '没有全国大赛进度，累计夺冠 '+trophies+' 次。';
    const school=role(cup.team[0]).school;
    const state=game?RoundInfo.stageName(game):{ready:'待开赛',eliminated:'已淘汰',placed:'已完赛',champion:'已夺冠'}[cup.status];
    return '全国大赛 · '+escape(school)+' · '+Nationals.names[cup.stage]+' · '+state+'。累计夺冠 '+trophies+' 次。';
  }
  function backupPage(data) {
    const save=app.savedGame;
    return '<h3>本机存档</h3>'+note('已记录 '+data.matches+' 场比赛、'+data.hands+' 小局和 '+Object.keys(data.collection).length+' 种役。'+
      (save?'当前有一份'+modes[save.mode]+'进度。':'没有普通对局进度。')+
      '牌谱保留最近 '+recentLimit+' 小局。清除浏览器数据前，请先导出备份。')+
      note('已收藏 '+data.career.hall.length+' 手役满牌型，保留 '+(CupSave.data.archive?.entries.length||0)+' 届全国大赛详细战报。')+
      note(cupSummary(CupSave.data))+
      (Club.unsaved?note('当前浏览器未能保存练习或装扮等改动，请在离开前导出备份。'):'')+
      (CupSave.ok?'':note('全国大赛未能正常读写本机存档。离开前请先导出本次会话中的数据。'))+
      '<div class="rec-box"><h4>导出备份</h4>'+note('备份包含战绩、生涯纪录、役满纪念馆、图鉴、近期牌谱、设置、普通牌局、全国大赛进度、历届战报、冠军奖励、每日何切和错题、看板娘与装扮选择。羁绊由角色战绩决定，网页版与离线版都能恢复。')+
      '<button type="button" data-export>保存备份文件</button></div>'+
      '<div class="rec-box"><h4>从文件恢复</h4>'+note('先选择备份查看内容，确认后才会覆盖本机数据并重新载入。')+
      '<button type="button" data-select-file>选择备份文件</button><input hidden id="rec-file" type="file" accept=".json,application/json">'+
      '<div id="rec-confirm" aria-live="polite"></div></div>';
  }
  function setupBackup(root) {
    const input=$('rec-file'), status=$('rec-confirm');
    root.querySelector('[data-export]').onclick=()=>{
      const data=backup();
      const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
      const anchor=document.createElement('a');
      anchor.href=url;
      anchor.download='雀一下-'+new Date(data.at).toISOString().slice(0,10)+'.json';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    };
    root.querySelector('[data-select-file]').onclick=()=>input.click();
    let revision=0;
    input.onchange=async()=>{
      const file=input.files[0];
      if(!file)return;
      const current=++revision;
      input.value='';
      status.textContent='正在检查文件…';
      try{
        if(file.size>8*1024*1024)throw Error('Too large');
        const data=parseBackup(await file.text());
        if(current!==revision || !status.isConnected)return;
        const scope=(data.nationals?'战绩与生涯、图鉴、设置、普通牌局、全国大赛进度、历届战报和冠军奖励':
          data.records?'战绩与生涯、图鉴、设置与普通牌局':'当前牌局进度')+(data.club?'、每日何切、看板娘与装扮':'');
        const history=data.records?.career?.hall.length;
        const savedEvents=data.nationals?.archive?.entries.length;
        const info=data.records?data.records.matches+' 场完赛 · '+data.records.hands+' 小局 · '+Object.keys(data.records.collection).length+' 种役　':'';
        status.innerHTML=note(info+(data.game?'包含'+modes[data.game.mode]+'进度':'备份中没有普通牌局进度'))+
          (history!==undefined?note('备份中有 '+history+' 手役满牌型'+(data.nationals?'、'+(savedEvents||0)+' 届已归档的详细战报':'')+'。'):'')+
          (data.records&&!data.records.career?note('这份旧备份没有生涯明细。恢复后会按旧战绩重算熟练度与成就，并从图鉴找回可确认的役满。'):'' )+
          (data.club?note('看板娘 · '+(data.club.pin?roleName(data.club.pin):'跟随阵容')+'　错题 '+(data.club.daily?.mistakes.length||0)+' 道。'):note('旧版备份不含每日何切、看板娘和装扮选择，将保留本机设置，解锁进度按恢复后的战绩计算。'))+
          note(data.nationals?cupSummary(data.nationals):'旧备份不包含全国大赛。本机的赛事进度和冠军奖励将保留。')+
          '<strong>确认覆盖本机的'+scope+'？</strong><div class="rec-frames"><button type="button" data-cancel>取消</button>'+
          '<button type="button" data-apply>确认恢复并重载</button></div>';
        status.querySelector('[data-cancel]').onclick=()=>{status.textContent='已取消恢复。';};
        status.querySelector('[data-apply]').onclick=()=>{
          try { applyBackup(data); location.reload(); }
          catch { status.textContent='恢复失败，请检查浏览器的本地存储权限及可用空间。'; }
        };
      }catch{if(current===revision)status.textContent='这份文件无法恢复，请选择《雀一下》导出的完整 JSON 备份。';}
    };
  }

  function open(section='stats',opener,currentState,part) {
    if(currentState)capture(currentState);
    const data=load();
    const allowed=currentState?['career','stats','yaku','review']:Object.keys(tabs);
    const nav=allowed.map(key=>'<button type="button" data-record-tab="'+key+'" aria-pressed="'+(section===key)+'">'+tabs[key]+'</button>').join('');
    app.showSheet('雀士档案','<div id="rec-root"><nav aria-label="雀士档案">'+nav+'</nav><div id="rec-scroll"></div></div>','records',opener);
    const root=$('rec-root'), body=$('rec-scroll');
    const pages={stats:statsPage,yaku:yakuPage,review:reviewPage,backup:backupPage};
    let row, frame;
    function show(key,part){
      const warning=storageError?note('浏览器未能保存战绩，请在离开前导出备份。'):'';
      if(key==='career'){
        body.innerHTML=warning+'<div id="career-view"></div>';
        CareerUI.mount($('career-view'),body,data,{escape,tile,points,dateLabel,medals:medals(data),
          recent:currentState?[...(progress?.medals||[]),...cupMedals]:[]},part);
        return;
      }
      body.innerHTML=warning+pages[key](data);
      body.scrollTop=0;
      if(key==='backup')setupBackup(body);
      if(key==='review' && data.recent.length){
        row=data.recent[0];
        frame=row.frames[0];
        $('rec-list').onchange=e=>{
          row=data.recent[Number(e.target.value)];
          frame=row.frames[0];
          $('rec-round').innerHTML=selectedRound(row);
        };
      }
    }
    root.onclick=e=>{
      const button=e.target.closest('button');
      if(!button || button.disabled)return;
      if(button.dataset.recordTab||button.dataset.careerLink){
        const key=button.dataset.recordTab||'career';
        const switchPage=()=>{
          if($('rec-root')!==root)return;
          for(const item of root.querySelectorAll('[data-record-tab]'))item.setAttribute('aria-pressed',String(item.dataset.recordTab===key));
          show(key,button.dataset.careerLink);
        };
        if((key==='career'||key==='backup')&&typeof CareerUI==='undefined')app.enterTable(switchPage);
        else switchPage();
      }else if(button.dataset.yaku){
        const name=button.dataset.yaku;
        for(const item of root.querySelectorAll('[data-yaku]:enabled'))item.setAttribute('aria-pressed',String(button===item));
        $('rec-proof').innerHTML=firstWin(name,data.collection[name]);
        body.scrollTop=0;
      }else if(button.hasAttribute('data-restart')){
        app.startSeeded(row.options);
      }else if(button.hasAttribute('data-frame')){
        const index=Number(button.dataset.frame);
        frame=row.frames[index];
        $('rec-round').innerHTML=selectedRound(row,index);
        $('rec-round').querySelector('[data-frame="'+index+'"]').focus({preventScroll:true});
      }else if(button.hasAttribute('data-recut')){
        const index=Number(button.dataset.recut);
        $('rec-decision').innerHTML=decision(frame,index);
        $('rec-decision').querySelector('[data-recut="'+index+'"]').focus({preventScroll:true});
      }
    };
    show(section,part);
  }
  return {capture,open,unlocked,validGame,growth,finishCup,snapshot:load,validFrame,tile,tileName};
})();

// Original, one-colour club emblems. They follow the same 40-unit medallion grid.
const SchoolArt=(()=>{
 const radial=(n,path)=>Array.from({length:n},(_,i)=>'<path transform="rotate('+i*360/n+' 20 20)" d="'+path+'"/>').join('');
 const mark={
  '清澄高校':['清澄','#ffabbc','#73344b',
   radial(5,'M20 18Q10 11 17 4L20 7L23 4Q30 11 20 18')+'<circle cx="20" cy="20" r="2"/>'],
  '龙门渕高校':['龙门渕','#cbb5ff','#51427c',
   '<path d="M5 23Q7 10 17 10L15 4L23 9L31 6L28 13L36 18L31 23L24 18Q13 15 12 25Q15 32 22 28L17 24Q28 20 31 27Q27 37 16 35Q7 32 5 23M23 13L25 16L28 15Z" fill-rule="evenodd"/>'],
  '风越女子高校':['风越','#9eeaf7','#1f536a',radial(3,'M21 19Q32 9 23 3Q14 1 10 12Q20 6 21 19M19 16L16 7L10 3Q14 17 19 16')],
  '阿知贺女子学院':['阿知贺','#ffcd91','#76412d',
   '<path d="M3 29L13 11L18 18L15 24L13 21L9 29ZM12 32L25 6L38 32H31L25 19L18 32ZM21 32L25 24L29 32Z"/>'],
  '白糸台高校':['白糸台','#ff9f98','#78333f',radial(4,'M20 18L15 10L20 2L25 10ZM23 17L29 8L32 12Z')],
  '千里山女子高校':['千里山','#a9ecda','#245c57',
   '<circle cx="20" cy="12" r="7"/><path d="M4 28L12 15L19 22L26 15L36 28L26 22L19 29L12 22ZM8 31L13 27L19 32L26 27L33 31L19 36Z"/>'],
  '鹤贺学园':['鹤贺','#95ccff','#305683',
   '<path d="M2 10L18 17L21 32L8 24L16 25ZM38 10L23 17L21 32L33 23L25 25ZM18 13L21 6L27 8L23 10L20 21Z"/>'],
  '永水女子高校':['永水','#8ddde8','#244870',
   '<path d="M20 3Q2 21 12 29Q21 9 28 24Q21 18 16 33Q38 34 29 14ZM7 26Q4 35 20 36Q36 35 33 26Q22 39 7 26Z"/>'],
  '姬松高校':['姬松','#ffaf93','#794046',
   '<path d="M20 4L9 13H16L6 21H15L3 30L18 28V35H22V28L37 30L25 21H34L24 13H31Z"/>'],
  '宫守女子高校':['宫守','#c6df9f','#45583d',
   '<path d="M4 7Q20 12 36 7L34 13L6 13ZM6 17H34V21H6ZM11 12H16L14 33H9ZM24 12H29L31 33H26ZM20 23L23 28L20 33L17 28Z"/>']
 };
 const emblems=new Map();
 for(const [school,[shortName,color,dark,art]] of Object.entries(mark)){
  const crest='<svg class="school-crest" viewBox="0 0 40 40" width="24" height="24" fill="currentColor" aria-hidden="true" focusable="false">'+art+'</svg>';
  emblems.set(school,{shortName,color,dark,crest});
 }
 return c=>emblems.get(c.school)||emblems.get('清澄高校');
})();

// Room changes are cosmetic. They never consume the seeded game RNG.
const Rooms=(()=>{
 const rooms={
  sakura:  ['樱花社团室','春日窗边，花瓣随风落下。','#ffeec3','#368678','#114954'],
  clubroom:['黄昏放课后','夕阳穿过社团室，照亮细小的浮尘。','#ffc68f','#377975','#17404c'],
  rain:    ['雨夜教室','细雨落在玻璃上，远处是城市的灯火。','#b8d8ff','#296588','#163651'],
  lodge:   ['夏日合宿','山间旅馆的廊下，萤火忽明忽暗。','#ffdf91','#307658','#10453d'],
  snow:    ['冬日雪景','窗外的雪山，映着炉边暖色的微光。','#deedff','#47778d','#23445b'],
  arena:   ['全国大赛','看台灯光交汇，金色彩纸飘向赛场。','#f9e2ad','#485f93','#212e54']
 };
 const keys=Object.keys(rooms);
 const valid=id=>typeof id==='string'&&Object.hasOwn(rooms,id);
 const byHour=h=>h<5?'rain':h<8?'snow':h<15?'sakura':h<17?'lodge':h<20?'clubroom':'rain';
 function variant(exclude){
  const pool=keys.filter(id=>id!==exclude);
  return pool[Math.floor(Math.random()*pool.length)];
 }
 function initial(prefs){
  return {room:valid(prefs.room)?prefs.room:'sakura',
    roomMode:['clock','random'].includes(prefs.roomMode)?prefs.roomMode:'fixed'};
 }
 let config,save,current='',timer,token=0;
 const urls=new Map();
 function asset(id,small=false){
  if(!window.onlineArt){
   if(!urls.has(id))urls.set(id,portraitURL(embeddedArt[id]));
   return urls.get(id);
  }
  return 'assets/'+id+(small?'-mini.webp':'.avif');
 }
 function load(id,commit){
  const image=new Image();
  image.onload=()=>commit(image.src);
  image.onerror=()=>{
   image.onerror=null;
   if(window.onlineArt)image.src=asset(id,true);
  };
  image.src=asset(id);
 }
 function refreshLabels(){
  const label=rooms[current][0];
  const prefix=config.roomMode==='clock'?'随时间 · ':config.roomMode==='random'?'随机 · ':'';
  for(const el of document.querySelectorAll('[data-room-label]'))el.textContent=prefix+label;
  const open=document.getElementById('openRooms');
  open.title='切换场景 · '+prefix+label;
  open.setAttribute('aria-label',open.title);
 }
 function particles(){
  let html='';
  for(let i=0;i<22;i++){
   html+='<i style="--u:'+((9+71*i)%101)+'%;--v:'+((7+43*i)%94)+'%;--size:'+(1+i%4)+
    ';--lag:'+(-i*1.743)+'s;--tempo:'+(1+i%6*.14)+'"></i>';
  }
  return html;
 }
 function apply(){
  const id=config.roomMode==='clock'?byHour(new Date().getHours()):config.room;
  if(id!==current){
   const changed=!!current;
   current=id;
   const root=document.documentElement;
   root.dataset.room=id;
   if(changed&&typeof RoomMusic!=='undefined'){RoomMusic.sync();app.refreshMixer();}
   const [,,glint,light,deep]=rooms[id];
   root.style.setProperty('--room-glint',glint);
   root.style.setProperty('--felt-light',light);
   root.style.setProperty('--felt-deep',deep);
   const index=++token;
   load(id,url=>{
    if(token===index)root.style.setProperty('--clubroom','url("'+url+'")');
   });
  }
  refreshLabels();
  clearTimeout(timer);
  if(config.roomMode==='clock'&&!document.hidden){
   const next=new Date();
   next.setHours(next.getHours()+1,0,0,0);
   timer=setTimeout(apply,Math.max(1000,next.getTime()-Date.now()+100));
  }
 }
 function newMatch(){
  if(config.roomMode==='random'){config.room=variant(current);save();}
  apply();
 }
 const sceneIcon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="16" rx="3"/><circle cx="8" cy="9" r="1.65"/><path d="M3 17l6-5 3 3 4-5 5 6"/></svg>';
 function row(){
  return '<button type="button" class="room-row" data-open-room aria-haspopup="dialog">'+sceneIcon+
   '<strong>场景</strong><span data-room-label></span><i aria-hidden="true">›</i></button>';
 }
 function open(opener){
  if(document.getElementById('roomPicker'))return;
  let mode=config.roomMode,choice=current;
  const dlg=document.createElement('dialog');
  dlg.id='roomPicker';dlg.setAttribute('aria-labelledby','roomTitle');
  const one=s=>dlg.querySelector(s);
  dlg.innerHTML='<div class="room-poster"><img alt="" fetchpriority="high"><div class="room-air" aria-hidden="true">'+particles()+'</div>'+
   '<div class="room-caption" aria-live="polite"><strong></strong><p></p></div></div>'+
   '<button type="button" class="room-close" aria-label="关闭场景选择">×</button>'+
   '<div class="room-select"><div class="room-heading"><h2 id="roomTitle">选择场景</h2><span>大厅与牌桌同步</span></div>'+
   '<div class="room-options" role="group" aria-label="选择固定场景">'+keys.map(id=>'<button type="button" data-room-pick="'+id+'">'+
     '<img alt="" src="'+asset(id,true)+'"><span>'+rooms[id][0]+'</span><i aria-hidden="true">✓</i></button>').join('')+'</div>'+
   '<div class="room-modes" role="group" aria-label="自动切换方式">'+
   '<button type="button" data-room-mode="clock">跟随时间</button><button type="button" data-room-mode="random">随机换景</button>'+
   '<button type="button" class="btn-gold" data-apply-room>应用场景</button></div></div>';
  function render(){
   dlg.dataset.room=choice;
   const [title,note]=rooms[choice];
   one('.room-caption strong').textContent=title;
   one('.room-caption p').textContent=mode==='clock'?'按设备的当地时间切换场景。':mode==='random'?'每次新开对局时随机换景，续局保留当前场景。':note;
   one('.room-poster img').src=asset(choice,true);
   for(const b of dlg.querySelectorAll('[data-room-pick]')){
    b.setAttribute('aria-pressed',String(mode==='fixed'&&b.dataset.roomPick===choice));
    b.classList.toggle('room-preview',b.dataset.roomPick===choice);
   }
   for(const b of dlg.querySelectorAll('[data-room-mode]'))b.setAttribute('aria-pressed',String(b.dataset.roomMode===mode));
  }
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  dlg.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(e.target===dlg&&e.target.getBoundingClientRect){
    const rect=dlg.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientY<rect.top||e.clientX>rect.right||e.clientY>rect.bottom)dlg.close();
   }
   if(!b)return;
   if(b.classList.contains('room-close')){dlg.close();return;}
   if(b.hasAttribute('data-apply-room')){
    config.roomMode=mode;config.room=choice;
    save();apply();app.sound();dlg.close();return;
   }
   if(b.dataset.roomPick){choice=b.dataset.roomPick;mode='fixed';}
   if(b.dataset.roomMode){
    mode=b.dataset.roomMode;
    choice=mode==='clock'?byHour(new Date().getHours()):variant(choice);
   }
   render();app.sound();
  });
  dlg.addEventListener('close',()=>{
   dlg.remove();if(opener.isConnected)opener.focus({preventScroll:true});
  },{once:true});
  document.body.append(dlg);
  render();dlg.showModal();
 }
 function start(prefs,remember){
  config=prefs;save=remember;
  const openButton=document.getElementById('openRooms');
  openButton.innerHTML=sceneIcon+'<span>场景</span>';
  document.querySelectorAll('.room-air').forEach(layer=>{layer.innerHTML=particles();});
  document.addEventListener('click',e=>{
   const button=e.target.closest('[data-open-room]');
   if(button){SkillAudio.stop();app.sound();open(button);}
  });
  document.addEventListener('visibilitychange',apply);
  window.addEventListener('pageshow',apply);
  apply();
 }
 return {valid,initial,byHour,newMatch,refreshLabels,row,start,arenaImage:()=>new URL(asset('arena',true),document.baseURI).href};
})();

// The existing art stays intact. Units are 400 per side, except for the wide lobby scene.
// Eyes use two corners, upper/lower radii, skin and lash colours. Front protects hair and glasses.
const PORTRAIT_RIGS = {
  hero: {
    width: 1400,
    height: 518,
    body: "M674 264 Q720 215 796 227 Q780 180 844 117 Q786 104 747 146 Q776 105 851 79 L939 -5 L1145 -5 Q1228 56 1231 182 Q1238 240 1170 316 L1131 321 Q1336 267 1356 422 Q1292 372 1203 390 Q1217 418 1216 469 L1265 495 L879 467 L819 411 L776 298 Q710 271 674 264 Z",
    eyes: [[933,200,1003,210,31,30,"#fac8b5","#30151a"],[1069,222,1135,234,28,29,"#f9c7b4","#341719"]],
    front: "M898 132 L934 137 L930 182 L934 213 L927 199 L926 192 L926 210 L915 196 Z M936 141 L944 183 L944 193 L949 161 L949 136 Z M956 130 Q951 165 960 190 L961 150 L970 124 Z M1010 121 L1007 183 L1010 209 L1004 183 Z M1076 156 L1069 217 L1085 171 L1080 155 Z M1094 223 Q1108 178 1104 142 L1112 146 L1106 199 Z M1128 148 Q1154 171 1136 222 L1127 243 L1140 224 Q1134 250 1117 271 L1157 248 L1176 148 Z",
    fringe: "M799 224 Q776 186 846 116 Q787 100 741 158 Q761 105 877 69 L905 57 L863 125 L845 213 L839 186 L809 229 Z"
  },
  saki: {
    body: "M0 229 Q24 189 54 186 Q95 180 134 196 Q161 198 178 209 L181 184 L177 170 L172 197 L161 174 L161 191 L145 165 L141 181 L129 161 L111 168 L110 141 L94 158 Q85 133 118 74 Q69 69 43 100 Q51 68 124 48 Q143 18 181 0 L254 0 Q313 21 326 88 Q350 163 315 199 L321 162 L296 201 L279 211 L288 190 L265 209 L229 214 L222 236 Q241 227 258 243 L293 255 L325 339 Q377 349 400 386 L400 400 L116 400 L111 375 L76 400 L56 394 L17 365 L21 343 Q8 322 8 289 L49 263 L31 232 L0 236Z",
    eyes: [[170,125,216,133,16,16,"#facbbd","#29171b"],[252,140,291,146,16,15,"#fac9bc","#29171b"]],
    front: "M168 114 L174 113 Q168 128 175 146 L165 141Z M197 105 L207 105 L201 118 L197 116Z M212 120 L220 108 L223 123 Q215 133 210 136 L215 130Z M278 114 L289 114 L282 133 L278 130Z M291 128 Q285 148 275 158 L299 149Z"
  },
  nodoka: {
    body: "M25 400 L44 350 L0 382 L0 337 L26 322 L63 277 L0 316 L0 242 Q50 219 74 136 L0 185 L0 174 L61 127 L55 96 L31 116 Q23 99 91 58 L105 57 Q107 22 122 26 L131 41 Q150 9 188 0 L233 0 Q300 18 319 84 L342 94 L339 119 Q379 140 378 161 L364 165 L345 130 L334 160 L315 128 L324 158 L400 199 L400 213 L348 192 L400 241 L400 258 L344 213 Q438 305 371 370 L400 393 L400 400 L114 400 L95 344 L69 335 L81 400Z M117 205 Q142 204 159 208 L166 183 L123 135 L122 189Z M210 218 L220 226 L244 231 L258 176 L218 197Z",
    eyes: [[175,100,228,108,16,17,"#fcd4cc","#241725"],[253,120,286,126,16,16,"#fcd3ca","#251827"]],
    front: "M193 74 L199 81 L200 94 L197 92Z M211 80 L215 82 L214 94 L212 93Z M222 86 L230 88 L229 108 L225 101Z M272 92 L276 94 L273 111 L270 110Z M285 108 L291 118 L275 144 L278 135Z"
  },
  yuuki: {
    body: "M30 400 L19 375 L31 328 L4 322 L44 287 L44 247 L36 218 L39 204 L27 183 L56 155 L83 145 L98 115 L116 98 L67 134 Q83 111 121 87 L150 41 Q105 45 71 101 Q72 65 110 32 Q84 35 63 74 Q82 19 145 23 Q157 6 169 23 Q260 -22 314 58 Q351 53 379 93 L341 67 Q376 101 364 143 L350 113 Q353 144 324 167 L338 126 L320 100 L319 153 L304 150 Q335 192 305 222 L307 197 L277 220 L274 198 L242 221 L232 219 L233 236 L279 227 L308 239 L327 265 L342 262 L365 283 L390 303 L388 310 L400 324 L400 363 L357 400 L302 400 Q318 390 361 347 L350 339 L327 351 L317 341 L304 345 L294 331 L297 400 L137 400 L126 373 L98 370 L72 400Z",
    eyes: [[180,99,232,108,18,17,"#fcc8b2","#271923"],[259,125,294,133,17,16,"#fbc5b2","#291926"]],
    front: "M179 81 L186 83 L180 99 L184 111 L174 110Z M191 79 L195 79 L198 92 L195 91Z M206 80 L209 79 L211 92 L208 90Z M227 78 L235 85 L229 109 L226 104Z M265 97 L268 95 L263 119 L257 126Z M282 92 L287 95 L282 110 L279 108Z M293 110 L303 119 L285 150 L282 147 L291 135Z"
  },
  koromo: {
    body: "M0 400L10 382 Q-5 362 0 344 Q8 324 29 312 Q8 304 6 288 Q6 263 33 253 L74 241 Q88 224 103 183 L121 138Q132 99 162 77Q106 75 84 36L64 7Q84 24 119 26Q158 24 197 64Q207 58 215 62Q244 20 271 20Q309 18 334 5Q321 17 295 32Q268 62 236 66Q291 74 319 163 Q325 199 341 221 L372 258 L377 282 L376 293 Q400 308 400 329 L400 346L396 352 L400 359 L400 400Z M16 378Q1 335 63 299 L78 290 Q26 330 32 356 L28 364Z M31 308Q0 268 67 249 L108 228 Q74 261 72 267 L65 287Z M68 288 Q65 271 105 251 L89 271Z M90 226 L115 180 L102 213Z M331 219L367 258L368 287L351 274Z M369 299L392 314Q401 336 388 342 L362 312Z",
    eyes: [[171.2,194.9,215.4,187.2,19.9,14.1,"#ffcdbe","#241325"],[247.4,168.6,287.8,160.9,14.7,14.7,"#ffcdbc","#241325"]],
    front: "M163 163L166 176 Q167 188 180 204 L171 203Z M170 160L173 160 Q174 176 184 186 L180 183Z M177 159L179 155 L187 178 L184 173Z M197 152L199 158 L201 169L199 168Z M206 146L222 171 L222 177 L213 168 L204 153Z M240 146L245 136 L242 167 L249 158 L245 151Z M256 132L260 132 L260 146 L257 150 L258 146Z M267 138L268 140 L271 156L270 156Z M276 139L279 138 L278 152 L278 150Z M290 144L285 177 L281 186L304 173L300 148Z"
  },
  hisa: {
    body: "M67 376 Q48 345 58 309 L104 195 L133 168 Q89 175 92 121 L80 152 Q70 123 101 85 L130 40 Q159 -8 214 4 Q275 13 289 115 Q304 186 273 183 L279 193 Q332 190 340 229 L354 293 L331 300 L316 354 L313 381 L322 400 L224 400 L95 378 L108 353 L88 371Z M104 274 Q122 240 123 232 L150 207 L149 198 L119 208Z",
    eyes: [[139,132,177,126,13,13,"#fbd1c0","#251820"],[204,121,245,114,14,14,"#fcd0c2","#251820"]],
    front: "M138 114 L142 113 L139 130 L146 145 L133 142Z M146 108 L148 106 Q147 120 151 130 Q145 123 146 108Z M244 101 L251 102 L246 127 L241 137 Q246 116 244 101Z"
  },
  mako: {
    body: "M107 400 L88 359 L31 344 L18 352 L47 285 L87 233 L114 220 L151 221 L154 198 L106 218 L113 203 Q72 215 67 187 L80 171 L55 169 L45 195 Q15 160 47 143 L75 137 Q25 116 75 109 L65 78 L84 69 L112 69 L155 18 Q180 0 207 5 Q246 -6 259 22 Q299 24 304 75 L303 97 Q370 114 326 149 L312 159 Q361 143 354 197 L338 182 L331 221 L339 261 L349 260 L350 289 L371 304 L367 351 L374 373 L364 400Z M201 240 L199 249 L232 258 L272 268 L299 297 L308 290 L302 271 L310 266 L303 242 L279 211 L271 229 L274 243 L261 248 L244 232 L215 243Z",
    eyes: [[168,118,214,126,12,11,"#f8d0be","#281a19"],[237,141,270,149,12,11,"#f8d2c4","#291b19"]],
    front: "M164 107 L172 103 L167 121 L170 133 L164 138Z M195 102 L201 102 L195 113 L190 115Z M218 107 L225 107 L220 126 L211 134 L208 133 Q217 127 218 107Z M168 136 L174 129 L178 128 L196 131 L200 133 L176 130 L170 137Z M235 149 L239 144 L242 145 L257 153 L255 155 L240 147 L235 151Z M256 123 L263 119 L263 136 L267 141 L261 137Z M269 131 L278 139 L269 151 L265 148Z"
  },
  mihoko: {
    body: "M71 400L71 379Q53 365 52 353 L81 309 Q85 269 94 268 Q110 256 155 265 L142 251 L133 254L119 232 L133 257 Q92 227 106 146Q89 206 101 240Q73 211 108 103 Q129 39 174 26L194 23 Q247 11 294 85 Q335 190 308 234 Q317 211 310 183 Q307 231 288 244 L296 221 L274 252 L278 234 L256 262 L273 267 Q326 258 340 277 L347 308 L369 347 Q376 359 356 378 L355 400 Z M165 263 L158 251 L177 260 L188 251 L187 259 L170 269Z M247 254L255 249 L254 260Z",
    eyes: [[224.4,166.7,271.2,157.1,14.1,14.1,"#ffdac8","#291920"]],
    front: "M218 144 L219 163 L228 154 L228 142Z M230 128 L234 132 L235 144 L231 154L231 146Z M246 138 L250 139 L248 151L247 146Z M255 138L258 150 L260 152 L258 136Z M263 136L262 149L261 154L265 147Z M271 142L277 142 L275 176L263 182 Q271 170 271 142Z"
  },
  kana: {
    body: "M58 400 L44 361 L45 241 L56 184 L79 170 L91 178 L108 186 L116 208 L107 223 L94 238 L77 253 L75 269 L100 262 L121 222 L146 213 L185 220 L160 198 L137 179 L134 207 L126 184 L105 172 L99 141 L86 161 L91 119 L64 139 Q117 37 151 20 Q196 -10 228 11 Q250 4 278 36 L302 73 L345 95 L314 93 L332 135 L318 123 L311 170 L299 154 L295 189 L284 175 L259 214 L245 212 L246 230 L264 231 L306 248 L329 279 L345 283 L368 299 L368 312 L398 340 L399 352 L369 400 L330 400 L356 358 L344 352 L311 378 L309 400 L157 400 L141 355 L124 368 L111 364 L86 400Z",
    eyes: [[151,145,194,139,14,13,"#f9cdbd","#1d1821"],[223,126,269,116,14,15,"#fbcdbb","#241a24"]],
    front: "M145 125 L153 124 L154 145 L161 159 L151 153Z M180 112 L186 112 L195 141 L189 132Z M225 102 L230 101 L225 123 L222 126Z M249 91 L252 92 L252 108 L250 109Z M269 98 L273 100 L269 129 L263 139 L269 119Z"
  },
  shizuno: {
    body: "M32 400 L26 369 L58 329 L52 301 L76 281 L91 249 L102 250 L127 191 L167 193 L174 211 L192 215 L193 176 L165 168 L157 192 L149 175 L113 195 L132 173 L77 197 L104 170 L61 179 L69 214 L59 204 L34 218 L45 202 L28 171 L21 197 Q-10 143 34 136 Q40 110 80 101 Q21 67 15 120 Q12 62 64 79 L92 74 Q106 1 168 23 L184 30 Q241 6 275 33 Q305 33 336 93 L358 136 L342 124 L347 176 L328 147 L335 193 L314 220 L300 185 L276 212 L243 226 L264 233 L287 250 L274 279 L312 300 L320 337 L333 400Z",
    eyes: [[198,118,248,130,17,16,"#fbd0bf","#27191c"],[275,140,311,149,16,15,"#fbd0c0","#26191e"]],
    front: "M190 100 L203 101 L196 125 L199 143 L192 137Z M218 100 L222 101 L220 110 L218 109Z M231 101 L236 104 L233 113 L230 112Z M248 110 L270 112 L247 139 L239 141 L246 130Z M277 110 L293 110 L285 131 L272 141Z M292 106 L299 107 Q299 123 293 132 L290 131Z M307 123 L317 128 L310 150 L302 160 L303 153Z"
  },
  ako: {
    body: "M0 400 L0 378 L24 343 L0 355 L0 323 L47 278 L0 309 L0 289 L41 256 L0 275 L0 250 Q77 215 111 70 Q64 83 67 186 L55 152 Q54 62 108 56 Q151 5 201 6 L236 8 Q289 15 308 86 Q348 88 334 155 L342 155 L375 219 L383 239 L364 278 L356 307 L365 311 L368 322 L381 332 L377 362 L385 400Z M309 107 Q315 155 291 183 L279 217 L306 281 L321 261 Q305 265 320 240 L309 243 L331 223 L311 199 L313 188 L306 164 Q324 128 309 107Z M273 189 L260 205 L281 293 Q268 233 273 189Z M248 214 L235 220 L251 264Z",
    eyes: [[172,113,224,125,15,16,"#ffdece","#321722"],[252,144,286,150,15,14,"#ffdccb","#321722"]],
    front: "M159 86 L168 87 Q164 135 181 154 L164 141Z M175 91 Q172 109 176 109 L176 99Z M183 91 L181 102 L184 104 L184 98Z M199 96 L200 107 L202 97Z M207 100 L208 106 L210 103Z M218 101 L218 111 L221 112 L221 105Z M239 109 L228 137 L242 120 L231 140 L250 116 L257 106 L251 137 L264 116 L264 109Z M269 119 L265 132 L272 125Z M287 116 L279 136 L283 139 L287 127 L284 154 L276 167 L296 151 L296 117Z"
  },
  kuro: {
    body: "M0 352 Q19 318 49 307 L49 301 L59 297 L58 267 Q48 253 69 225 L85 212 L100 183 Q65 162 84 110 Q97 63 133 24 Q166 -6 215 2 Q279 8 310 125 Q335 223 400 302 L400 400 L0 400 L0 387 L41 346 L38 322 Z",
    eyes: [[137,153,177,143,15,15,"#fdd1be","#451b23"],[206,136,243,130,17,16,"#fed3c0","#401c21"]],
    front: "M128 122 L145 126 Q148 144 156 153 Q148 147 142 135 L137 127 L138 145 L142 155 L147 161 L151 173 L129 166 Z M192 103 L208 114 Q214 122 217 124 L209 120 L205 118 Z M227 100 L245 118 L254 159 L240 153 Q243 118 227 100 Z"
  },
  yuu: {
    body: "M0 400 L0 386 L34 364 L0 379 L0 359 L13 350 L0 338 L0 292 L65 259 Q22 276 21 225 Q24 193 66 168 Q107 136 129 82 Q165 7 225 1 Q312 0 333 118 Q339 152 385 249 L400 263 V365 L379 328 L389 400Z M68 249 L92 240 L107 196 L83 226 L57 219Z M331 188 Q365 254 343 263 L336 281 L372 244 L338 198Z",
    eyes: [[181,123,226,124,12,16,"#ffdfd2","#28191c"],[254,143,289,158,15,16,"#ffdfd2","#28191c"]],
    front: "M167 99 L180 144 L180 118 L187 113 L200 82Z M193 93 L191 113 L192 111 L196 97Z M201 92 L200 111 L205 93Z M218 86 L215 114 L219 113 L218 113 L221 94Z M229 101 L228 132 L233 119 L232 134 L245 115 L242 134 L253 124 L247 138 L260 121 L256 141 L271 116Z M270 107 L266 137 L271 129 L270 134 L277 114Z M280 117 L276 141 L280 128 L286 115Z M293 130 L287 152 L287 159 L275 173 L291 166 L297 128Z"
  },
  teru: {
    body: "M0 241 Q18 221 71 202 Q102 151 164 184 L191 199 Q164 162 161 140 L146 179 Q138 156 143 130 L132 169 Q125 133 145 106 L116 135 L128 109 Q73 101 41 136 Q71 96 117 85 Q150 26 201 0 L288 0 Q360 17 359 170 L351 154 L344 203 L334 177 L317 214 L316 191 L299 210 L303 196 L267 219 L256 216 L250 236 L267 240 L327 281 L337 319 Q353 352 336 374 L357 400 L148 400 L127 391 L117 386 L120 377 L111 345 Q69 356 43 324 L43 297 L52 291 L0 256 Z",
    eyes: [[181,127,229,140,12,15,"#fdd7c8","#2d111f"],[263,143,310,136,11,16,"#fedbce","#30131e"]],
    front: "M163 113 L180 115 Q181 131 189 139 L188 136 L180 128 L180 152 L165 152 Z M186 97 L190 104 L195 129 L188 121 Z M195 93 L202 104 L204 125 L201 121 Z M214 108 L218 110 L225 133 L218 127 Z M222 113 L233 120 L244 154 L232 137 Z M266 119 L265 134 L258 143 L262 125 Z M287 106 L292 112 L287 136 L285 134 Z M310 107 L322 125 L319 165 L297 171 L306 151 L302 154 L308 135 Z"
  },
  sumire: {
    body: "M0 211 Q53 193 88 117 Q78 131 0 188 L0 176 L58 118 Q96 12 153 0 L214 0 Q286 21 298 116 L286 104 L285 119 L269 127 L271 138 L308 167 Q340 176 373 218 L400 389 L400 400 L0 400 Z M272 152 L294 168 L278 173 Z M301 213 L302 202 L338 231 L351 234 L352 357 Q329 254 301 213 Z",
    eyes: [[175,79,226,89,13,11,"#fbd9ce","#242236"],[246,96,265,101,9,8,"#fad8cd","#211c30"]],
    front: "M160 57 L174 57 Q174 101 195 123 L183 115 L167 97 Z M181 60 L185 59 L190 86 L184 72 Z M192 59 L198 65 L201 83 L196 75 Z M217 52 L230 64 L227 85 L224 91 L221 74 Z M246 61 L252 78 L248 94 L241 102 L245 85 Z M256 63 L272 63 L277 119 L265 119 L263 103 L262 87 Z"
  },
  toki: {
    body: "M7 400 Q-4 373 15 338 L5 322 L11 302 L7 273 L34 249 Q46 157 167 195 L176 195 Q138 177 127 134 L114 163 Q111 111 163 47 Q199 0 244 0 Q306 -3 325 34 Q358 58 359 157 Q354 178 365 201 L350 175 Q365 240 300 231 L278 232 Q344 238 338 272 L357 288 L353 317 L358 335 L354 340 L400 390 L400 400 Z",
    eyes: [[198,104,249,119,12,13,"#fcc9ba","#241824"],[277,136,311,153,12,12,"#fccbbe","#261a23"]],
    front: "M182 88 L202 88 L198 106 Q196 132 208 148 L189 130 Z M223 86 L224 86 L216 104 L214 103 Z M253 94 L255 95 L249 108 L241 112 Z M310 111 L327 122 L318 163 L292 178 Q308 152 310 111 Z"
  },
  ryuuka: {
    body: "M0 340 Q40 294 68 226 Q111 189 88 107 L78 175 Q55 136 75 61 Q81 29 124 0 L247 0 Q282 25 310 66 Q343 99 400 92 L400 104 L337 97 L400 132 L400 154 L358 127 L339 120 L347 152 L400 195 L400 223 L357 186 Q400 249 393 292 L400 305 L400 380 L387 378 L387 400 L107 400 L114 369 L90 372 L96 400 L24 400 Q45 336 77 305 L31 344 L0 400 Z",
    eyes: [[128,136,165,123,13,14,"#fcd3c4","#321523"],[191,107,240,92,14,15,"#fcd4c5","#321523"]],
    front: "M116 101 L122 116 L126 132 Q133 144 142 154 L120 149 Z M133 99 L136 98 L143 126 L137 119 Z M141 90 L149 111 L160 121 L153 117 L148 113 Z M182 68 L187 66 L200 102 L195 97 Z M195 69 L202 67 L212 96 L208 93 Z M209 69 L214 70 L224 91 L218 87 Z M225 59 L244 70 L250 118 L236 111 L237 89 Z"
  },
  touka: {
    body: "M0 184 Q29 136 88 168 L114 113 Q136 19 235 26 L237 40 L247 34 Q276 36 300 94 Q324 160 285 185 Q360 138 394 185 L400 229 L372 265 L400 276 L400 400 L0 400 L0 334 L45 329 L0 310 L0 216 L27 195 L57 184 L67 168 Q38 156 0 195 Z M277 184 L337 199 L353 239 L377 245 L383 209 Q378 166 312 177 Z",
    eyes: [[175,105,224,118,13,12,"#fed6c7","#30212d"],[245,129,276,139,11,11,"#fed8c7","#30212d"]],
    front: "M159 94 L169 88 L176 115 Q179 134 189 145 L164 126 Z M178 82 L181 83 L185 107 L182 105 Z M192 82 L196 78 L200 110 L195 101 Z M209 91 L211 93 L214 112 L210 108 Z M247 114 L249 117 L242 128 L237 128 Z M263 106 L267 106 L266 121 L264 122 Z M284 110 L290 125 L278 155 L265 154 L277 133 Z"
  },
  momoko: {
    body: "M116 400 L106 366 Q58 302 104 248 Q61 256 65 197 L58 224 Q36 198 104 107 Q135 15 208 13 Q281 15 306 89 L310 136 L327 201 Q348 242 319 265 Q326 229 309 205 Q311 262 279 262 L269 266 L300 281 L314 357 L327 400 Z M67 235 L88 164 L78 213 L85 244 Z M275 244 L294 166 L294 227 L279 255 Z M108 203 L108 229 L113 237 L127 230 Z",
    eyes: [[179,126,222,137,14,16,"#fed4c6","#221d2c"],[243,151,276,159,13,13,"#fcd6c9","#211b29"]],
    front: "M168 115 L181 111 L182 141 L185 168 L165 151 Z M189 99 L193 96 L193 124 L190 122 Z M198 101 L205 97 L203 123 L201 128 Z M212 100 L217 112 L220 138 L214 126 Z M247 128 L254 131 L248 150 L243 148 Z M265 124 L267 128 L263 151 L259 148 Z M280 124 L293 142 L281 168 L262 173 L271 158 Z"
  },
  yumi: {
    body: "M69 400 L63 378 Q12 316 48 233 Q9 237 19 177 Q52 80 102 37 Q159 -22 240 24 Q287 28 283 142 L265 189 Q282 249 245 275 L251 242 L230 264 L234 242 L217 261 L198 255 L224 271 L256 283 L273 331 L281 352 L284 286 L292 278 L289 260 L307 225 L298 220 L289 227 L296 214 L283 214 L299 197 L291 194 L288 155 L317 155 L318 174 L342 184 L347 221 L318 272 L320 286 L331 296 L332 315 L351 325 L332 400 Z",
    eyes: [[184,102,221,124,10,14,"#fdd9c7","#35222b"],[232,146,248,137,9,10,"#fedbcf","#30212c"]],
    front: "M171 78 L191 82 L186 108 L188 134 L176 131 Z M193 83 L196 77 L193 103 L191 104 Z M250 110 L258 117 L249 155 L231 158 L240 146 L245 133 Z"
  },
  jun: {
    body: "M0 342L12 326 Q13 305 35 302 L42 285 L63 284 L74 261 L91 262 L101 259 Q137 213 162 219L190 230 L202 230L212 215 L229 219 L226 205 Q171 183 169 145 L165 152 Q162 166 173 190 L160 175 L162 202 L142 185 L136 137 Q125 190 144 216 Q123 203 123 174 L115 193 Q115 213 129 223 Q92 210 103 143 Q79 173 88 208 Q69 167 104 135Q60 158 36 135 Q61 148 102 123 Q71 129 56 117 Q92 135 138 67 L165 36Q142 47 101 74Q163 1 229 10L215 0 L228 0 Q247 4 258 26 L253 0L258 0Q274 16 275 34 L283 7 L287 42 L304 25 L296 50Q313 47 329 74 L305 60 L332 105 L314 88 L326 129 L318 122 L299 158 L287 185 L281 225 L317 241 L324 266 L363 294 L380 317 L400 379 L400 400 L181 400 Q157 362 150 333L142 334L129 349L113 346L109 354L99 354L85 368L113 400L47 400L8 363Z",
    eyes: [[163.5,139.7,198.7,136.5,13.5,13.5,"#facbb9","#281621"],[219.2,108.3,264.1,94.2,9,17.9,"#fac9b6","#281622"]],
    front: "M154 124L160 121L161 138L163 124 L177 101L171 122L162 144L157 152Z M173 131L180 111L179 122L176 124Z M194 93L199 121 L203 129 L201 115L198 96Z M201 76L204 76L206 101 L206 110 L201 94Z"
  },
  komaki: {
    body: "M86 400Q69 348 111 293Q122 278 141 278L151 259 176 259 175 248Q121 233 103 209L120 237Q87 214 98 150Q87 216 92 223Q68 175 94 100Q74 139 69 173Q88 44 136 24Q192 -17 250 12Q318 49 318 166L320 126Q330 194 303 216L300 181Q297 218 267 237L275 222 260 243 231 262 228 266 250 292 276 305 279 279 305 277 309 296 321 300 333 308 339 343 323 371Q341 383 341 400Z M282 277Q295 233 285 191L299 165Q307 246 292 279Z",
    eyes: [[172,178,222,170,11,11,"#ffd2be","#2b1721"],[260,157,289,150,10,11,"#fdd0bc","#26151d"]],
    front: "M152 145L166 157 187 194 162 182 158 196 142 195Z M279 132L294 143 290 157 291 171 298 162 303 112Z M216 133L223 163 225 153 230 145Z"
  },
  tomoe: {
    body: "M0 400L0 308Q18 278 9 218L17 251Q40 207 32 152L16 190Q20 159 55 104L24 138Q49 91 59 67Q94 0 151 14Q197 -5 244 14Q249 15 265 23Q304 17 335 72Q353 107 346 149L338 175 355 200 362 204 366 226 356 261 366 287Q377 291 400 343L400 400Z M126 160L163 208 158 257 138 257 127 282 108 286 88 301Q121 247 118 182Z M217 243L233 248Q270 230 284 214L299 175 303 171 307 187 297 199 305 216 310 249 325 274 335 306 324 349Q312 316 287 315L280 283 278 255 286 205 271 225 266 245 267 271 279 312 253 303 210 271Z M69 400Q69 349 84 320L54 400Z",
    eyes: [[193,139,236,147,13,12,"#facab2","#35161e"],[264,164,297,171,14,10,"#ffd4be","#35181c"]],
    front: "M183 122L190 130 192 143 189 122Z M193 136L199 136 198 142 202 148 237 161 244 159 248 154 252 154 261 158 264 166 273 179 286 185 295 185 300 178 302 170 296 181 292 186 285 187 277 185 265 176 261 161 249 156 243 165 229 162 204 155 197 150 192 144Z M296 158L285 176 306 166 305 149Z"
  },
  haru: {
    body: "M34 400Q23 371 59 312Q67 300 98 295L108 266 125 260 148 264 147 209Q137 201 128 180Q104 201 86 192Q115 208 124 198Q91 217 58 194Q32 166 47 108Q42 177 59 184Q29 142 52 78Q83 7 155 23Q191 -7 230 2Q311 11 328 82Q342 130 315 164L306 169 298 214 333 229 347 253 356 262 347 301 343 338 380 400Z M285 277L268 265 271 235 247 253 217 240 205 278Q236 312 295 322L292 283Z",
    eyes: [[207,126,259,150,13,12,"#eba877","#271a1b"],[284,167,301,175,11,12,"#eca978","#28191d"]],
    front: "M201 92L204 139 200 143 189 128 189 89Z M247 111L243 122 248 123 264 126 267 108Z M298 154L302 172 292 191 309 185 316 143Z"
  },
  hatsumi: {
    body: "M47 400Q71 384 107 376L101 360 109 354Q98 299 117 267Q149 221 175 230L139 210 127 227 121 255 125 216 108 252 122 193 99 167 88 199 93 153 83 172 86 107Q46 107 23 148Q31 107 77 98Q30 88 9 114Q31 83 78 91Q51 68 23 86Q44 66 83 90Q113 13 183 9L212 0Q264 5 297 64Q319 24 374 47Q329 32 309 65Q363 41 387 98Q359 62 310 69Q363 79 365 126Q342 78 300 74L316 128 300 115Q322 181 291 205L293 187 268 211 250 226 251 262 275 292 304 305Q329 310 343 361L355 400Z M279 170Q280 263 272 280Q294 266 286 189Z",
    eyes: [[135,154,180,150,17,17,"#ffd5c4","#32151c"],[220,130,268,126,17,17,"#fed0bc","#331418"]],
    front: "M112 132L128 128Q134 161 164 180L139 175 124 159Z M155 115L177 142 169 121 185 157 195 147 194 114Z M210 103L215 125 221 121 223 105Z M265 93Q283 119 256 159L272 152 283 102Z"
  },
  kasumi: {
    body: "M0 400 L0 307 Q47 250 50 209 C40 107 82 18 163 0 L221 0 Q302 19 318 111 Q339 224 376 280 L400 337 V400 Z",
    eyes: []
  },
  arata: {
    body: "M6 400 L18 386 L2 363 L32 322 Q52 261 77 263 L96 260 Q96 234 109 217 L119 212 Q61 160 91 69 Q124 5 171 0 H231 Q301 10 317 101 Q334 174 296 211 L305 188 L286 215 L290 196 L275 225 L281 202 L254 231 L262 211 L240 230 L236 221 L236 236 Q250 236 263 262 L290 278 L340 285 Q357 290 368 325 L399 392 L396 400Z",
    eyes: [[141,153,185,156,12,16,"#ffddd1","#201623"],[226,154,267,150,11,16,"#ffddd0","#201623"]],
    front: "M128 121 L140 142 Q141 158 153 182 L137 172Z M145 123 L148 147 L149 132 L152 144 L159 147 L157 123Z M160 107 L160 129 L166 146 L176 145 L173 121 L182 120 L178 110Z M184 116 L198 158 L191 120Z M218 110 L216 155 L222 125 L226 121 L223 147 L230 133 L231 114Z M230 120 L232 146 L240 144 L244 123 L244 141 L247 127 L247 141 L258 142 L260 118Z M262 120 L265 148 L273 135 L260 179 L275 169 L275 126Z"
  },
  sera: {
    body: "M0 400 L7 352 Q24 249 101 288 L96 264 L130 244 L114 213 L121 232 L108 214 L105 234 L98 211 L88 231 Q97 216 93 180 L80 214 L80 181 L50 205 L67 165 L37 171 L56 142 L26 153 L53 124 Q27 128 13 114 Q43 122 80 89 Q57 94 37 77 Q76 84 105 48 L59 45 L110 31 L80 11 L130 27 L142 0 H194 L184 13 L219 0 H232 L207 17 L251 0 H266 L245 20 Q301 16 330 40 Q305 26 269 32 L349 88 L309 70 Q343 127 362 116 Q336 140 298 117 L349 144 L308 133 Q343 149 340 192 Q334 172 307 161 L315 209 L297 184 L294 219 L278 187 L291 227 L266 201 L261 235 L253 217 L240 249 L239 233 L216 254 L216 248 L209 267 L269 269 Q269 255 293 263 L320 256 Q338 256 356 315 L362 327 Q383 318 388 325 L400 392 V400Z M132 237 L163 234 L133 207Z",
    eyes: [[144,122,201,135,14,16,"#ffdbcd","#2f171f"],[231,153,269,163,16,18,"#ffd7ca","#2f171f"]],
    front: "M132 105 L140 96 L144 132 L148 144 L128 132Z M147 99 Q146 120 153 131 L151 103Z M187 90 Q191 111 188 120 L189 91Z M215 115 Q217 142 210 158 L217 134 L221 125Z M246 124 L249 143 L251 125Z M265 133 L267 162 L260 179 L277 159 L274 130Z"
  },
  awai: {
    body: "M0 400 L0 339 Q37 293 77 205 Q25 248 0 271 L0 246 Q57 212 71 184 Q35 114 119 42 Q159 0 171 0 H220 Q297 15 320 129 Q330 181 400 251 V271 Q365 224 330 181 Q368 261 400 290 V400Z",
    eyes: [[134,127,179,111,13,19,"#ffddd0","#30202b"],[219,100,267,92,11,16,"#ffddd1","#30202b"]],
    front: "M123 95 Q128 128 148 151 L122 139Z M133 96 L145 111 L140 100Z M147 82 L158 104 L159 106 L155 92Z M157 83 L170 101 L169 106 L159 97Z M168 63 Q177 97 223 117 L196 86 L212 104 L192 67Z M206 68 L227 88 L212 66Z M228 55 L241 86 L240 76 L246 85 L237 59Z M259 68 Q266 93 264 117 L274 104 L268 71Z"
  },
  suzu: {
    body: "M7 400L30 367 43 288 94 263 102 280 116 285 115 299 119 305 109 333 88 339 86 346 135 339 176 302 181 301 175 260 139 244 120 234 128 254 105 231 98 211 78 245 80 262 66 250 68 217 56 254 48 247 58 212 31 239 39 210 16 231Q7 198 44 182L0 197 34 171 9 176Q44 135 82 158Q73 116 99 76Q132 9 198 4Q259 0 296 46Q334 92 323 150Q374 128 396 179L367 164Q387 181 392 204L379 194 385 230 360 205 370 237 356 216 351 242 342 221 324 262 325 221 302 245 303 225 258 269 243 268 244 300 258 296 276 318 326 307Q356 295 374 342L400 385 400 400Z M143 219Q135 262 159 300Q129 278 143 219Z M309 215Q329 262 302 308Q334 260 312 215Z M321 161Q364 135 381 155Q351 139 325 154Z",
    eyes: [[145,149,202,156,19,19,"#ffd5bd","#311727"],[253,144,289,150,17,18,"#ffdac4","#281625"]],
    front: "M119 111L143 121Q142 174 174 199L139 175Z M291 118Q300 145 280 181L311 162 299 119Z"
  },
  yuuko: {
    body: "M0 400L42 320Q57 278 81 281L119 284 154 281 176 262 183 261 181 233 138 219 132 205Q97 236 73 224L64 214Q38 211 47 183Q32 158 55 150Q43 128 79 117Q83 47 158 3L240 0Q293 27 314 119Q347 110 352 144Q369 162 352 182Q346 208 321 207L297 208 282 223 252 235 249 266 265 268 293 283 298 305 346 315Q366 312 381 400Z M119 219Q99 241 132 278Q97 245 116 217Z M301 202Q326 237 291 271Q335 238 304 200Z",
    eyes: [[140,166,191,165,14,13,"#ffdacb","#2c1a22"],[235,157,282,152,14,14,"#ffd8cb","#2e1923"]],
    front: "M127 135L139 145 143 175 138 170 132 188Z M263 116L266 154 267 136 266 113Z M283 135L279 167 292 148 289 131Z"
  },
  hiroe: {
    body: "M38 400Q15 366 27 356L47 328 62 326 58 309 29 241Q26 230 38 236L83 286 71 228Q78 209 88 238L102 295 111 294 137 267Q85 236 119 206L103 198 118 213Q82 194 80 164L58 194 68 160Q74 97 123 68L101 94Q157 18 198 17L227 16 246 0H293Q345 10 375 56L353 35Q377 82 400 103L383 96 400 122 400 143 363 114 400 180V350Q392 375 354 389L361 400Z M131 204Q102 235 134 253L169 265 182 276 192 268 202 268 198 248 168 235 146 220Z M257 262L269 269 280 301Q333 285 329 243L298 198 294 187 278 214Z M0 311Q45 283 63 309L0 333Z M0 353Q25 319 56 321L29 338Z",
    eyes: [[122,177,171,169,14,15,"#ffd7c7","#391623"],[208,149,256,139,14,14,"#ffd1bc","#34101b"]],
    front: "M110 140L128 169 137 202 113 186Z M158 120L167 167 174 154 176 179 187 144 198 109Z M194 124L205 153 212 138 219 111Z M255 112Q266 150 244 177L266 151 267 117Z"
  },
  kinue: {
    body: "M13 400L25 376Q25 322 59 313Q27 311 13 272Q24 302 60 290Q27 290 42 249Q42 287 70 252L66 201 55 215 65 161Q59 190 48 220Q52 175 70 135Q82 41 160 0H247Q289 25 326 130L310 112 334 157 351 161 373 185 375 196 365 249 400 346V400Z M298 202Q300 253 317 266L334 284Q320 291 306 273Q311 294 338 297L342 331Q323 329 283 318Q326 320 338 298Q280 303 294 241Z M62 212Q46 254 51 269Q75 266 68 221Z",
    eyes: [[126,178,180,177,13,12,"#ffdac9","#331b24"],[222,169,279,161,15,14,"#ffd6c7","#321925"]],
    front: "M108 157L127 160 135 183 144 195 135 200 119 185Z M165 127L157 151 152 165 156 147Z M121 176L129 177 139 196 183 190 186 181 190 182 186 194 140 199 131 195Z M183 179L191 179 197 176 212 175 215 171 217 172 219 184 222 186 272 181 278 164 291 158 296 166 282 170 277 183 220 189 215 184 213 178 197 178 186 184Z M259 127L268 162 265 133Z M275 134L280 165 292 149 281 117Z"
  },
  kyouko: {
    body: "M55 379Q58 341 68 303L74 283 84 263Q61 246 80 197L60 238Q52 213 99 130L62 160 96 124 76 134Q97 31 178 0L258 0Q300 17 310 59Q333 33 356 66L337 56Q371 74 343 105Q363 70 311 66Q328 152 322 209Q326 252 283 278L276 285 319 293Q337 297 355 348Q385 385 371 391L363 400H100Q74 398 55 379Z M311 84Q317 174 329 214Q347 267 307 275Q359 257 311 84Z",
    eyes: [[142,148,182,145,12,12,"#ffd7c3","#301726"],[221,138,269,134,14,14,"#ffd5c3","#281424"]],
    front: "M135 124L144 133Q145 152 165 167L154 173 133 161Z M175 126L183 146 193 132 195 115Z M268 113L270 132 260 155 282 155 284 112Z"
  },
  shiromi: {
    body: "M51 400 L46 323L56 286L60 260 L87 227 L111 219L128 226L115 196L103 218L96 201L93 179 Q76 205 85 222L79 196L62 193 Q85 188 105 160L81 176L90 142 L60 149L91 124L105 93Q97 99 70 87L103 79L82 71Q94 81 120 64L111 49 L133 57Q152 31 212 39Q227 0 197 4Q186 2 169 22Q171 -1 197 1 Q251 3 219 40Q246 31 294 75L315 96L296 88L338 140L308 116L332 163L317 149 Q326 179 333 189L320 183L315 215L311 194 L297 238L298 210L282 247L280 233L272 263L268 248L257 262L259 282L271 285L285 303L324 310L353 314L358 322L388 400Z M81 368L78 333L84 316L110 292L129 272 L144 266L143 246L167 262L167 250L182 262L179 252L190 265L198 252L203 275L195 277L184 287L153 288Q121 273 104 313 Z",
    eyes: [[150,185.3,203.2,175.6,8.3,12.2,"#ffd9c4","#2b1c26"],[239.1,162.2,289.1,154.5,6.4,14.7,"#ffe0ce","#2b1b27"]],
    front: "M137 153 L150 181L171 201 L160 204L152 196L142 182 Z M143 153 L156 181L154 166L152 151Z M157 157L163 169 L167 177L165 166L159 153Z M176 129L176 146L188 172L187 161Z M194 118L197 154 L205 163L217 183 L216 172 L209 153L201 130Z M232 149 L231 171 L238 151L237 165L242 147L239 142Z M259 128L261 153L262 160L263 146Z M271 124L278 148L276 158L279 152Z M288 129L285 169L276 187L288 174L301 147Z"
  },
  aislinn: {
    body: "M23 376L40 309Q64 232 102 238L145 241L160 227L167 228L166 217L139 209L156 227L115 210L132 231L95 208L112 229Q76 219 78 190L72 203L70 172L56 201L77 147L48 165L82 105L36 152L99 58Q133 12 161 9Q189 -4 204 12Q236 0 280 75L312 132L296 123Q337 203 299 216L289 200L269 222L271 204L237 225L246 211L217 223L230 231L230 252L319 226L325 204L347 203L373 212L385 232L381 256L400 344L392 353L359 362L350 400L307 400L314 371L287 400L56 400Z",
    eyes: [[127,144,172,138,14,18,"#ffcbb4","#3b2327"],[208,131,252,129,15,16,"#ffcbb5","#3d272b"]],
    front: "M119 117L126 131L127 146L131 150L134 157L122 150Z M138 131L142 125L152 119L157 119L144 128Z M161 129L166 125L175 118L170 129Z M251 121L250 135L245 146L257 143L257 116Z"
  },
  kurumi: {
    body: "M64 400Q73 365 54 342L51 312L61 298L36 265Q39 253 74 286L75 258Q80 210 119 219L151 223L160 207L169 208L167 198L129 195L140 202Q100 199 82 172L99 191Q55 158 68 115L64 154Q49 116 85 67Q121 -2 183 5Q246 -8 292 83L304 117L298 146L269 184L230 199L215 204L218 211L222 228L263 230Q272 226 303 258L326 262L345 281L341 290L381 321Q388 332 319 400L279 400L301 378L334 331L317 324L296 338L280 321L268 379L277 400L121 400L133 378L122 349L119 346L106 400Z",
    eyes: [[135,141,181,140,9,19,"#ffc7a9","#462720"],[212,133,252,123,8,20,"#ffc6a6","#401e1f"]],
    front: "M127 130L139 131L135 141L140 153L129 149Z M157 125L165 127L177 130L184 129L183 123L157 118Z M248 114L251 124L248 137L255 134L259 111Z"
  },
  sae: {
    body: "M36 400 Q38 381 50 367Q53 294 78 289 L106 293L146 289L167 272L176 271L172 254L149 258 L151 249L142 262 L137 254L142 277L121 258 L126 273L111 254L101 232L108 262Q72 237 76 170Q81 30 176 22Q189 -9 240 5Q260 17 260 47 Q297 83 297 130L305 183L324 213L318 279L324 299Q345 303 354 345L376 390L372 400Z M229 253L254 252L246 276 L272 255L266 269L277 252L289 283L294 301L285 303L245 288L229 272Z",
    eyes: [[128.8,176.3,177.6,180.1,9,13.5,"#ffdecd","#291b21"],[216.7,173.1,260.9,164.7,7.7,17.3,"#ffdfd0","#291922"]],
    front: "M115 151 L124 143 L129 149 L131 165L133 178L135 188L142 198 L123 194Z M209 179 Q209 151 240 154Q258 153 265 171L271 169 L272 174 L263 176 Q266 189 254 199L251 197Q265 186 260 170 Q256 154 240 155 Q211 155 211 180Z M258 155L262 169L269 181L279 163L265 145Z"
  },
  toyone: {
    body: "M0 400L0 338L18 310L18 277L32 274L36 249L13 207L24 169L29 168Q27 137 90 87Q110 8 184 4Q228 -2 261 30Q382 16 382 68Q380 122 314 175L330 222L372 276L379 308L400 328L400 400Z M60 273L106 235L120 219L100 214L61 207L66 236Z M319 223L303 181L312 181L332 221L366 273Z",
    eyes: [[152,171,194,160,11,10,"#ffd0bd","#381b26"],[225,155,266,153,10,10,"#ffc3af","#361c28"]],
    front: "M147 159L154 162L158 156L161 163L161 155L154 145L152 140Z M172 155L171 151L169 146L173 147Z M189 157L185 149L187 145L195 146L197 160Z M232 148L231 136L234 133L233 145Z M239 143L241 143L244 137L242 146Z M254 144L253 145L254 134L256 144Z M261 141L268 153L264 164L272 164L270 132Z"
  },
  hajime: {
    body: "M51 400L53 369 Q62 358 74 355L77 339L67 282L90 243L115 228Q88 199 90 154 Q74 204 92 231Q69 201 79 160L62 137L35 128Q56 103 73 93L76 29Q99 14 155 28L197 18Q234 -4 281 3L279 36Q306 -7 363 24Q324 2 295 31Q362 11 393 97Q371 51 320 51Q393 68 388 170Q381 140 360 113Q381 213 327 222Q358 209 343 144Q346 196 316 204Q338 190 319 133Q322 171 304 197L313 162L288 200L290 228L280 220L283 238L276 228L281 255L296 259L302 282L345 332L373 373L323 379L320 400 Z M101 362L112 335L122 315L122 300L129 297L124 285L144 261 L146 240L164 254 L149 225Q158 238 203 254 L217 247L220 255 Q187 255 170 285L147 316 L136 313 L118 327 Z",
    eyes: [[127.6,185.3,159.6,184.6,12.2,16,"#ffd0bc","#301627"],[181.4,160.3,228.2,141.7,11.5,22.4,"#ffc9b5","#291321"]],
    front: "M118 158L128 156 L135 179L133 176L131 163 L135 178 L133 158L137 158L138 175 L132 181L125 176 Z M133 152L152 142L156 167L160 183L154 176L147 172L144 175L144 166L137 156Z M149 154L167 146L156 163L160 178L151 166Z M200 97 L206 110 L209 141 L210 127 L207 106 L204 100 Z M221 124 L228 140 Q228 156 223 162 L227 160L234 141L233 125Z M124 185 L137 196L153 209L139 209Z"
  },
  tomoki: {
    body: "M0 400L0 375L30 316L63 259Q90 205 94 102Q111 9 186 3Q263 -8 291 92L301 148L294 166L299 223L313 278L324 294L347 294L352 299L333 350L347 357L353 400Z",
    eyes: [[149,152,194,160,6,14,"#ffd7c6","#3b2323"],[226,160,264,154,7,13,"#ffd6c3","#422528"]],
    front: "M139 142L150 142L150 154L155 166L161 168L161 173L139 173Z M155 144L164 150L176 151L183 153L163 142Z M188 147L197 153L198 143L188 143Z M215 143L220 153L228 152L239 151L233 144Z M258 150L261 155L263 158L268 165L271 149Z M148 164L154 164L157 175L151 175Z"
  },
  takami: {
    body: "M62 400L62 374 28 364Q39 331 51 302Q58 261 88 257L129 248 151 244 161 224 149 237 145 224 136 231 139 218Q112 231 90 205L92 219 81 200Q64 209 40 195Q67 203 78 161Q57 122 78 85Q97 24 151 18Q118 -10 91 29Q108 -9 155 16Q169 -10 200 8Q179 -3 163 13Q240 2 275 64Q316 119 294 157L309 167 293 172Q296 194 255 214L243 223 213 231 209 262 252 231 282 225 305 243 310 279Q321 281 326 307Q330 349 354 378L339 397 339 400Z",
    eyes: [[163.5,162,208.5,156,13,16,"#facfb5","#2d1a18"],[240,145,266,139,10,15,"#f8ccb1","#33201a"]],
    front: "M150 140H162L166 156 166 172 170 181 157 179Z M163 141L168 139 170 155Z M172 136L177 134 178 153Z M189 133H194L192 149Z M254 112L274 112 276 163 264 159 264 143L261 129L258 136Z"
  },
  seiko: {
    body: "M28 400 L36 387 L12 362 L45 302 L66 272 L112 256 Q140 235 149 238 L145 199 L133 174 L134 201 L114 170 L121 194 L99 161 L107 183 L87 142 L89 171 L82 134 L76 151 L81 113 L70 124 L88 95 L65 99 L98 79 L75 80 L118 51 L89 54 L116 36 L133 35 L121 19 L145 26 L152 5 L151 21 L181 0 L165 15 L204 2 L196 14 L231 5 L219 17 L255 24 L232 27 L287 57 L260 49 L290 96 L273 84 L285 127 L271 108 L263 154 L257 154 Q255 193 215 220 L204 219 L205 231 L235 242 L281 250 Q319 255 315 317 L331 369 L300 400Z",
    eyes: [[166,112,211,121,12,19,"#ffd4bb","#281722"],[241,131,262,133,8,19,"#ffd2b7","#25151e"]],
    front: "M136 86 L155 120 L150 108 L150 84Z M267 97 L262 128 L255 154 L274 151 L274 106Z"
  },
  izumi: {
    body: "M40 400 Q48 352 53 320 Q61 277 118 280 Q142 282 158 271 L179 281 L179 243 L164 230 L171 254 L154 228 L150 210 L153 230 L139 212 L126 197 L123 218 L113 195 L109 209 L97 177 L101 202 L89 171 L90 158 Q75 171 58 158 Q87 158 96 138 Q70 160 57 119 Q67 136 97 112 L90 102 Q70 104 60 85 Q73 99 97 86 Q125 12 178 9 L189 0 H247 L224 7 Q279 31 301 0 Q305 14 279 20 L320 59 Q341 76 350 54 Q346 77 314 73 L351 112 L337 101 Q354 115 359 96 Q358 115 337 118 L346 134 L327 124 L340 149 L354 146 L340 151 L355 161 L333 163 L333 184 L310 168 L312 203 L296 186 L286 209 L286 199 L271 230 L269 209 L258 239 L258 222 L244 257 L242 237 L241 283 Q261 277 278 296 L340 309 L346 315 L344 320 Q365 337 356 400Z",
    eyes: [[139,164,191,174,14,16,"#ffd3c2","#2a1422"],[228,173,278,162,14,17,"#ffd3c2","#2a1422"]],
    front: "M127 130 L135 130 Q135 163 153 192 L135 181Z M141 127 L144 128 Q143 145 149 159 L146 155Z M256 122 L261 121 Q267 143 259 160 Q262 140 256 122Z M275 126 L281 151 Q280 175 269 189 L291 167 L287 124Z"
  },
  hiroko: {
    body: "M53 400 L50 390 L17 385 Q33 255 89 272 L135 270 L131 259 Q101 275 82 260 Q58 264 47 240 Q62 254 87 237 Q42 255 47 210 Q51 236 93 207 Q53 211 56 187 Q63 207 87 176 Q81 51 162 13 Q196 -6 232 4 Q285 -4 317 81 Q336 133 313 193 Q309 228 330 216 Q312 230 306 192 Q294 229 318 236 Q341 245 343 221 Q341 263 306 246 Q326 272 343 254 Q330 277 307 265 L319 277 L287 275 L300 283 L273 278 L338 300 L353 328 L372 326 L375 335 L382 337 L370 379 L382 400Z",
    eyes: [[150,155,198,165,11,14,"#ffdacb","#2c1921"],[232,168,280,165,7,13,"#ffdacb","#2c1921"]],
    front: "M131 145 L146 165 L145 151 L139 145Z M142 166 L153 168 Q155 165 162 164 L155 168 Q155 175 165 181 L161 183 L154 178 L151 174 L143 171Z M196 166 Q209 169 209 177 L207 181 L205 173 Z M203 177 Q216 171 225 177 L225 180 Q214 176 205 181Z M224 180 Q222 173 232 170 L227 174 L225 182Z M283 157 L278 174 L273 178 L270 176 L279 183 L286 175 L286 156Z"
  },
  miharu: {
    body: "M24 400L28 385L24 371L72 292L71 213L76 202L94 192 Q84 158 112 126L87 144L76 181L83 150L54 148 L79 142 L94 112L82 124 L98 89Q63 108 49 93 Q74 91 114 60 Q88 60 81 30Q97 70 142 21L121 16 Q146 13 171 14 Q199 10 215 22L206 0L225 0L222 22Q252 1 304 68L323 82L317 89L297 76L329 117L346 127L326 122L337 149L322 132Q337 165 322 195L317 171L308 197L299 203L301 192L290 204L301 220L287 213L285 228L280 220L278 237L272 226L268 244L264 229L258 239L252 248L251 272 L272 271L287 288L332 300 Q353 303 362 365L383 400Z M101 281L103 263Q119 253 146 206 L158 232L153 219 L172 251L165 236L181 251L178 239L197 253L197 262L184 260L162 269L135 264Z",
    eyes: [[145.5,176.3,191,172.4,20.5,16,"#ffdbc8","#261827"],[232.1,158.3,280.8,155.8,16,17.3,"#ffe0ce","#291d29"]],
    front: "M137 147L138 135L152 149L146 140L147 160L149 166L152 155L156 162L149 146L154 154L147 162L137 164Z M133 169 L142 174 L153 194 L161 196L149 187L144 171Z M171 133 L172 128 L178 149 L179 143L183 154L178 152 L174 144Z M185 134L196 124L198 161L192 154Z M229 121L231 140L229 146 L233 138L236 119Z M269 115L274 138 L281 147L271 138L269 128L267 147 L265 140L269 136Z M281 141L283 153L274 173L279 171L290 152L290 130Z M190 158 Q217 174 204 196L203 189Q217 174 188 159Z M240 147Q219 165 229 178L228 179Q218 165 240 147Z M203 172L208 175 Q217 168 229 174L231 180L227 178Q224 171 210 178 L208 183 L203 183Z"
  },
  sumiyo: {
    body: "M0 248Q19 216 36 182L63 165 116 148 130 139 143 139 139 126 127 136 131 121Q109 104 124 86L119 96Q113 75 125 66Q111 56 130 38Q144 0 194 2Q248 0 264 40Q281 58 274 88Q283 110 264 117L278 127 290 155 294 165 330 181Q354 197 367 238Q389 257 400 297L400 386 391 394 11 395 0 389Z",
    eyes: [[151,95,184,100,8,10,"#f6b79c","#282020"],[215,99,247,94,8,10.5,"#f6b79c","#282020"]]
  },
  seika: {
    body: "M57 400L34 357 50 329 60 283Q63 240 83 237L149 222 164 214 178 218 179 194 176 214 156 214Q124 223 136 231Q93 227 88 173L90 208Q75 197 89 157Q61 185 72 207Q60 180 83 148Q92 100 112 54Q139 -11 216 2Q273 1 289 66L305 131Q337 180 309 208Q319 180 299 152Q320 203 278 220L286 196 251 229 245 217 225 216 225 190 226 212 244 215 251 227 315 250Q327 259 335 338L343 372 329 400Z",
    eyes: []
  },
  satomi: {
    body: "M29 400L28 397 4 370 22 331 42 310Q74 239 107 247L143 256 158 240 176 237 174 219 165 232 153 221 150 234Q112 226 102 203L108 218Q75 199 88 157Q69 175 81 205Q45 175 86 125Q43 156 53 174Q38 156 71 113Q34 125 41 83Q52 117 82 94Q112 44 172 16Q122 10 74 64Q105 9 180 12L151 4 202 10 210 20 208 0 217 0 222 18Q273 16 305 100Q333 116 335 85L338 114 313 121 326 151 309 132Q323 174 297 194L299 165Q289 195 273 206L272 218 252 218 240 235 232 222 228 241 243 250 265 272 294 278 290 251Q271 206 294 228L304 247 315 203Q336 169 342 192L327 234 358 193Q380 183 365 209L344 241 374 211Q396 202 383 226L357 256 382 243Q411 237 380 259L357 274 341 305 348 341 380 379 371 400Z",
    eyes: [[127,136,178,142,17.5,18,"#fdd0bb","#46231a"],[210,135,261,120,16.5,20.5,"#fccdb8","#44211b"]],
    front: "M118 111L130 108 132 143 135 152 123 148Z M134 109L145 108 141 132Z M149 113L155 112 156 125Z M169 110L175 110 175 128Z M177 97L188 104 185 137 181 128Z M211 96L222 97 213 117 208 121Z M236 98L240 98 242 114Z M254 95L269 95 269 138 258 148 260 121Z"
  },
  kaori: {
    body: "M40 400 L45 379L39 360Q53 278 72 276Q88 271 119 275Q92 258 117 227L99 206 Q61 217 75 143 Q53 163 63 182 Q49 163 76 130L103 90Q140 7 207 19L207 0 L237 0L256 15 Q279 -20 320 17Q354 42 354 70Q401 108 369 146Q365 188 384 216Q385 228 372 244L383 271 Q382 306 350 304 Q379 306 370 328L353 332Q380 374 341 374L354 363 L352 342 L333 334L343 369 L336 394L337 400Z M128 256L144 222Q153 244 172 249L173 256L154 276L135 276Z M229 249 L244 231L261 251L251 274L237 255 L229 255Z M253 281 Q291 244 286 208Q285 276 307 255L317 258L300 280L308 291L269 288Z M356 251 Q378 270 365 292 L351 292Z",
    eyes: [[121.8,179.5,169.2,176.3,17.3,16,"#ffcfb9","#251922"],[207.7,162.8,259.6,162.8,12.8,19.9,"#ffcfbd","#251922"]],
    front: "M113 147L117 163 L120 181L134 196L131 194L122 165L124 174L129 163L123 152L121 170L122 176L117 172Z M138 137L140 154L145 163L143 155L140 140Z M228 115L226 146L222 151L228 150L231 133L232 121Z M247 131L247 155L247 153L246 153L242 141L247 160L249 140Z M253 153L257 149L256 159L262 162L250 181 L263 171L271 142L265 139L256 154Z M131 196 Q159 185 182 190 L183 193Q165 186 131 199Z M201 194 Q206 176 260 184 L252 187 Q215 176 204 195 Z"
  },
  mutsuki: {
    body: "M17 381L13 344 30 330 20 322Q-2 288 12 250Q25 214 62 196Q88 172 124 173L112 148 114 165Q94 139 100 103Q74 129 87 156Q65 141 98 95Q96 72 113 52Q135 10 177 0L232 0 256 6Q316 37 314 125L305 99Q314 178 285 210L295 185 263 226 275 186 245 216 259 192 237 201 206 222 208 230 231 254 289 277 306 326 328 381 197 381 198 392 163 392 164 382Z M85 208 Q96 189 131 178Q139 202 119 214Z",
    eyes: [[152,127,198,139,16,22,"#fdd4bb","#28222a"],[229,146,269,136,14,17.5,"#fcd2bc","#28222a"]],
    front: "M135 98H214L198 124L197 126L187 124L174 120L170 120L166 125L172 109L149 121L149 148L137 142Z M213 109L245 108L225 139L228 129Z M237 107H277L271 160L259 168L266 147L269 131L259 128L256 131L256 121L241 125Z"
  },
};

// Keep tournament progress, the current table and its trophies in one slot.
// A completed final and its award are written together, including on retry.
const CupSave=(()=>{
  const key='saki.after.school.nationals.v1';
  const schools=new Map(ROSTER.map(r=>[r.id,r.school]));
  const limit=100;
  let current,baseJSON,ok=true;
  const copy=value=>JSON.parse(JSON.stringify(value));
  const sameTeam=(team,other)=>team.every((id,i)=>id===other[i]);
  const teamOf=(team,school)=>Array.isArray(team)&&team.length===5&&new Set(team).size===5&&
    team.every(id=>schools.get(id)===school);
  const home=cup=>schools.get(cup.team[0]);
  const sameCup=(a,b)=>home(a)===home(b)&&a.seed===b.seed&&a.skillMode===b.skillMode&&
    a.stage===b.stage&&a.status===b.status&&JSON.stringify(a.history)===JSON.stringify(b.history);
  const schoolNames=Nationals.orders.map(team=>schools.get(team[0]));
  // Six possible finishes: final places 1–4, semifinal exit, first round exit.
  // Roll the oldest entries into counters without rounding win rates or
  // sacrificing a school's best result when its last detailed entry expires.
  const counters=()=>schoolNames.map(()=>[0,0,0,0,0,0]);
  function count(rows,cup){
    const school=home(cup);
    const finish=cup.stage===2?cup.history[2].main.findIndex(r=>r.school===school):5-cup.stage;
    rows[schoolNames.indexOf(school)][finish]++;
  }
  function archive(includeEntries=true){
    const {entries,older}=read().archive||{entries:[],older:counters()};
    const rows=copy(older);
    for(const {cup} of entries)count(rows,cup);
    const sum=values=>values.reduce((a,b)=>a+b,0);
    return {entries:includeEntries?copy(entries):[],schools:schoolNames.map((school,i)=>{
      const r=rows[i];
      return {school,played:sum(r),wins:r[0],best:r.findIndex(n=>n>0)+1,finals:sum(r.slice(0,4))};
    })};
  }
  function addEntry(slot,cup,teams,at){
    const {entries,older}=slot.archive||{entries:[],older:counters()};
    const next=[{at,cup,teams},...entries],rows=copy(older);
    if(next.length>limit)count(rows,next.pop().cup);
    return {entries:next,older:rows};
  }
  // Old saves have just the last draw and its last lineup. Earlier orders
  // and non-winning dates were never stored. Unknown fields stay null.
  function upgrade(slot){
    const {cup,awards}=slot;
    if(!cup||cup.status==='ready'||slot.archive)return slot;
    const teams=Array(cup.stage).fill(null).concat([cup.team]);
    const at=cup.status==='champion'?awards.find(a=>a.school===home(cup)).at:null;
    return {...slot,archive:addEntry(slot,cup,teams,at)};
  }
  function validArchive(data){
    const {cup,previous,archive,awards}=data;
    if(previous!==undefined&&(!Array.isArray(previous)||cup?.status!=='ready'||previous.length!==cup.stage||
       !previous.every(t=>t===null||teamOf(t,home(cup)))))return false;
    if(archive===undefined)return true;
    const {entries,older}=archive||{};
    if(!Array.isArray(entries)||!entries.length||entries.length>limit||
       !Array.isArray(older)||older.length!==schoolNames.length||
       !older.every(row=>Array.isArray(row)&&row.length===6&&row.every(n=>Number.isSafeInteger(n)&&
         n>=0&&n<=1e9&&(!n||entries.length===limit))))return false;
    const rows=copy(older),checked=new Set();
    for(const entry of entries){
      const {cup:c,teams,at}=entry||{};
      if(!Nationals.valid(c)||c.status==='ready'||!Array.isArray(teams)||teams.length!==c.stage+1||
         !teams.every(t=>t===null||teamOf(t,home(c)))||!teams[c.stage]||!sameTeam(c.team,teams[c.stage])||
         at!==null&&(!Number.isSafeInteger(at)||at<=0||at>8.64e15))return false;
      const school=home(c);
      if(c.status==='champion'&&!checked.has(school)){
        const a=awards.find(a=>a.school===school);
        if(!a||a.score!==c.history[2].main[0].score||a.at!==at||!sameTeam(a.team,c.team))return false;
        checked.add(school);
      }
      count(rows,c);
    }
    if(cup&&cup.status!=='ready'&&(!sameCup(cup,entries[0].cup)||!sameTeam(cup.team,entries[0].cup.team)))return false;
    return rows.every((row,i)=>row[0]<=(awards.find(a=>a.school===schoolNames[i])?.wins||0));
  }
  function validTable(cup,s){
    if(!cup||s?.nationalStage!==cup.stage||s.phase==='over'||!Nationals.matches(cup,s)||
       !Records.validGame(s,cup.stage)||!s.handStartScores||!s.matchId||typeof s.matchId!=='string'||
       !Number.isInteger(s.rng)||s.rng<0||s.rng>0xffffffff||
       s.roundHistory?.length!==s.roundIndex+Number(s.phase==='result'))return false;
    // A team leg starts on the preceding four balances. Riichi deposits are
    // already deducted, while the settlement delta only includes payments.
    let scores=[100000,100000,100000,100000];
    for(let leg=0;leg<s.roundHistory.length;leg++){
      const r=s.roundHistory[leg];
      if(r.roundIndex!==leg||r.honba!==0||r.dealer!==(s.initialDealer+leg)%4||
         !r.delta||!r.characters||!Number.isInteger(r.sticks)||r.sticks<0||r.sticks>4*(leg+1)||
         r.scores.reduce((sum,n)=>sum+n,1000*r.sticks)!==400000||
         s.teams.some((t,i)=>r.characters[i]!==t[leg]||r.scores[i]%100||r.scores[i]!==scores[i]+r.delta[i]))return false;
      if(leg<s.roundIndex)scores=r.scores;
    }
    const last=s.roundHistory.at(-1);
    if(s.result&&(last.sticks!==s.sticks||s.players.some((p,i)=>p.score!==last.scores[i])))return false;
    return s.players.every((p,i)=>s.handStartScores[i]===scores[i]&&
      p.score===scores[i]-(p.riichi?1000:0)+(s.result?.delta[i]||0));
  }
  function valid(data){
    if(!data||typeof data!=='object'||Array.isArray(data))return false;
    const {cup,game,awards,felt}=data;
    if(game===null?cup!==null&&!Nationals.valid(cup):!validTable(cup,game))return false;
    if(!Array.isArray(awards)||awards.length>Nationals.orders.length)return false;
    const won=new Set();
    for(const a of awards){
      if(!a||typeof a.school!=='string'||won.has(a.school)||!teamOf(a.team,a.school)||
         !Number.isInteger(a.score)||a.score<100000||a.score>2000000||a.score%100!==0||
         !Number.isSafeInteger(a.wins)||a.wins<1||!Number.isSafeInteger(a.at)||a.at<=0||a.at>8.64e15)return false;
      won.add(a.school);
    }
    if(felt!==null&&!won.has(felt))return false;
    if(cup?.status==='champion'){
      const champion=cup.history[2].main[0];
      const award=awards.find(a=>a.school===champion.school);
      if(!award||award.score!==champion.score||award.team.some((id,i)=>id!==cup.team[i]))return false;
    }
    return validArchive(data);
  }
  function read(){
    if(current)return current;
    current={cup:null,game:null,awards:[],felt:null};
    try{
      const raw=localStorage.getItem(key);
      if(raw!==null){
        const data=JSON.parse(raw);
        if(valid(data))current=upgrade(data);
        else ok=false;
      }
    }catch{ok=false}
    return current;
  }
  // Cache the immutable part between draws. A turn validates and snapshots
  // only the live game. Keep a single localStorage commit for atomic restores.
  function write(gameJSON){
    if(!baseJSON)baseJSON=JSON.stringify({...current,game:undefined}).slice(0,-1);
    const json=baseJSON+',"game":'+gameJSON+'}';
    try{localStorage.setItem(key,json);ok=true}
    catch{ok=false}
    return true;
  }
  function store(data){
    if(!valid(data))return false;
    current=copy(data);
    baseJSON=undefined;
    return write(JSON.stringify(current.game));
  }
  function register(cup){
    if(cup?.status!=='ready'||!Nationals.valid(cup))return false;
    const slot=read();
    if(cup.stage&&(!slot.cup||slot.game||!sameCup(cup,slot.cup)))return false;
    return store({...slot,cup,game:null,previous:cup.stage?slot.previous:undefined});
  }
  function save(game){
    const slot=read();
    if(!game||slot.game&&slot.game.matchId!==game.matchId||!validTable(slot.cup,game))return false;
    const gameJSON=JSON.stringify(game);
    slot.game=JSON.parse(gameJSON);
    return write(gameJSON);
  }
  function finish(game){
    const slot=read();
    if(!slot.game||game?.phase!=='over'||slot.game.matchId!==game.matchId||
       !validTable(slot.cup,{...game,phase:'result'})||!game.result.final)return false;
    const cup=Nationals.finish(slot.cup,game);
    const teams=[...(slot.previous||Array(slot.cup.stage).fill(null)),cup.team];
    if(cup.status==='ready')return store({...slot,cup,game:null,previous:teams});
    const at=Date.now();
    let awards=slot.awards;
    if(cup.status==='champion'){
      const {school,score}=cup.history[2].main[0];
      const wins=1+(awards.find(a=>a.school===school)?.wins||0);
      awards=[{school,team:cup.team,score,wins,at},...awards.filter(a=>a.school!==school)];
    }
    return store({cup,game:null,awards,felt:slot.felt,archive:addEntry(slot,cup,teams,at)});
  }
  function equip(felt){return store({...read(),felt})}
  // Called only after all keys in a confirmed backup restore were written.
  function reload(){current=baseJSON=undefined;ok=true}
  return {register,save,finish,equip,valid,reload,archive,
    get data(){return copy(read())},
    get awards(){return copy(read().awards)},
    get felt(){return read().felt},
    get ok(){read();return ok}
  };
})();

// A separate local slot keeps practice answers and cosmetics out of the match RNG.
// Only the pinned id is needed before the second script bundle has loaded.
const Club=(()=>{
  const key='saki.after.school.club.v1';
  const ids=new Set(ROSTER.map(r=>r.id));
  const empty=()=>({pin:null,quiet:false,gear:null,daily:null});
  const el=id=>document.getElementById(id);
  let pending=null,ready=false,host,refreshTimer;
  function raw(){
    if(pending)return JSON.parse(pending);
    try{return JSON.parse(localStorage.getItem(key))}catch{return null}
  }
  function pin(){
    const id=raw()?.pin;
    return ids.has(id)?id:null;
  }
  function valid(s){
    return !!s&&typeof s==='object'&&Object.keys(s).length===4&&
      (s.pin===null||ids.has(s.pin))&&typeof s.quiet==='boolean'&&
      Wardrobe.valid(s.gear)&&Daily.valid(s.daily);
  }
  function read(){
    const s=raw();
    if(!s||typeof s!=='object')return empty();
    // An unreadable exercise should never reset an otherwise valid outfit.
    return {pin:ids.has(s.pin)?s.pin:null,quiet:s.quiet===true,
      gear:Wardrobe.valid(s.gear)?s.gear:null,daily:Daily.valid(s.daily)?s.daily:null};
  }
  function set(changes){
    const next={...read(),...changes};
    if(!valid(next))throw Error('Invalid club selection');
    const encoded=JSON.stringify(next);
    try{localStorage.setItem(key,encoded);pending=null}
    catch{pending=encoded}
    if(ready&&changes.daily)dailyStatus(next.daily);
    return pending===null;
  }
  function dailyStatus(data){
    const {done,wrong}=Daily.summary(data);
    el('clubDaily').textContent=done===3?(wrong?'错题 '+wrong+' 道':'今日完成'):'今日 '+done+' / 3';
  }
  function update(person){
    host=person;
    if(ready)Bonds.greet(person);
  }
  function refresh(){
    if(!ready)return;
    const rows=Wardrobe.collection();
    const {owned,total}=Wardrobe.count(rows);
    el('clubWardrobe').textContent='已收集 '+owned+' / '+total;
    dailyStatus(read().daily);
    Wardrobe.apply(rows);
    app.paintHost();
    clearTimeout(refreshTimer);
    schedule();
  }
  function schedule(){
    const next=new Date();
    next.setHours(24,0,0,80);
    refreshTimer=setTimeout(()=>{dailyStatus(read().daily);schedule()},Math.max(1000,next-Date.now()));
  }
  function start(){
    ready=true;
    refresh();
    window.addEventListener('storage',e=>{
      if(e.key===key||e.key===null)refresh();
    });
    document.addEventListener('visibilitychange',()=>{
      if(!document.hidden)dailyStatus(read().daily);
    });
  }
  function wire(){
    const entries={
      openDaily:b=>Daily.open(b),
      openWardrobe:b=>Wardrobe.open(b),
      openBonds:b=>Bonds.open(b,host.id),
      greetHost:()=>Bonds.next(),hostLine:()=>Bonds.next(),
      hostQuiet:()=>Bonds.quiet()
    };
    for(const [id,action] of Object.entries(entries)){
      el(id).onclick=()=>{app.sound();app.enterTable(()=>action(el(id)))};
    }
  }
  return {key,read,set,valid,pin,wire,update,start,refresh,get unsaved(){return !!pending},reload(){pending=null}};
})();

const CHARS=ROSTER.map(c=>({...c}));
const embeddedArt=window.gameArt;
function portraitURL(encoded){
 try {const raw=atob(encoded), bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))}
 catch{return 'data:image/webp;base64,'+encoded}
}
if(embeddedArt){
 CHARS.forEach(c=>{c.img=portraitURL(embeddedArt[c.id])});
}
function characterPortrait(c, imageClass=''){
 const attributes=' data-portrait="'+c.id+'" class="'+imageClass+'" alt="" draggable="false"';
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
  stats:'M4 20V10h4v10m2 0V4h4v16m2 0v-7h4v7M2 20h20',
  tiles:'M8 18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1m-3 1h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm4 4 2 3-2 3-2-3Z',
  review:'M3 4v5h5M3.6 9a9 9 0 1 1-.1 6M10 8l6 4-6 4Z',
  archive:'M3 4h18v5H3ZM5 9v11h14V9m-9 4h4',
  up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',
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
 const modes={single:'一局战',east:'东风战',team:'团体战'};
 const skillModes={standard:'标准',classic:'经典',super:'超能力'};
 const difficulties={casual:'休闲',advanced:'进阶',expert:'专家'};
 const roles=['先锋','次锋','中坚','副将','大将'];
 // School membership comes from the roster. The initial order is independent of card release order.
 const startingOrders=Nationals.orders;
 function schoolOf(team){return lookup(team?.[0])?.school}
 function validTeam(team,school){
  return !!school&&Array.isArray(team)&&team.length===roles.length&&new Set(team).size===roles.length&&
   team.every(id=>lookup(id)?.school===school);
 }
 function validTeams(teams){
  return Array.isArray(teams)&&teams.length===4&&new Set(teams.map(schoolOf)).size===4&&
   teams.every(team=>validTeam(team,schoolOf(team)));
 }
 function defaultTeam(school){
  return startingOrders.find(team=>validTeam(team,school))?.slice()||
   CHARS.filter(c=>c.school===school).slice(0,roles.length).map(c=>c.id);
 }
 const pickOption=(choices,value,fallback)=>Object.keys(choices).includes(value)?value:fallback;
 const skillModeFor=s=>pickOption(skillModes,s.skillMode,s.skills===false?'standard':'classic');
 const difficultyFor=s=>pickOption(difficulties,s.difficulty,'advanced');
 const cleanSeed=value=>typeof value==='string'?value.trim().slice(0,64):'';
 const lineup=normalizeSeats(storedPrefs.lineup || (Array.isArray(saved?.players)?saved.players.map(p=>p?.character):null),storedPrefs.character);
 const defaultSchools=[...new Set([...lineup.map(id=>lookup(id).school),...schools])].slice(0,4);
 const skillMode=skillModeFor(storedPrefs);
 const cfg={
  ...Rooms.initial(storedPrefs),lineup,mode:pickOption(modes,storedPrefs.mode,'east'),
  teams:validTeams(storedPrefs.teams)?storedPrefs.teams:defaultSchools.map(defaultTeam),
  skillMode,skills:skillMode!=='standard',difficulty:difficultyFor(storedPrefs),seed:cleanSeed(storedPrefs.seed),
  randomStart:storedPrefs.randomStart!==false,sfx:storedPrefs.sfx===true,
  haptics:storedPrefs.haptics!==false,motion:storedPrefs.motion!==false,
  portraits:storedPrefs.portraits ?? (storedPrefs.motion!==false),
  cutins:storedPrefs.cutins!==false,winShow:storedPrefs.winShow!==false,banter:storedPrefs.banter!==false,voice:storedPrefs.voice!==false,
  music:storedPrefs.music!==false,ambience:storedPrefs.ambience!==false,
  musicVolume:Number.isInteger(storedPrefs.musicVolume)?Math.max(0,Math.min(100,storedPrefs.musicVolume)):35,
  voiceLanguage:storedPrefs.voiceLanguage==='ja'?'ja':'zh'
 };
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
  document.documentElement.dataset.portraits=cfg.portraits&&!reducedMotion?.matches?'live':'still';
  if(sheetType==='settings'||sheetType==='feedback')refreshSwitches();
 }
 syncMotion();
 if(reducedMotion?.addEventListener)reducedMotion.addEventListener('change',syncMotion);
 else reducedMotion?.addListener?.(syncMotion);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVibration()});
 window.addEventListener('pagehide',stopVibration);
 function valid(s){
  return !!s&&s.version===1&&Object.keys(modes).includes(s.mode)&&['draw','discard','react','result'].includes(s.phase)&&
   Number.isInteger(s.roundIndex)&&s.roundIndex>=0&&s.roundIndex<(s.mode==='team'?5:4)&&
   Array.isArray(s.players)&&s.players.length===4&&Array.isArray(s.wall)&&
   (s.mode!=='team'||validTeams(s.teams))&&
   s.players.every((p,i)=>Array.isArray(p?.hand)&&Array.isArray(p.calls)&&Array.isArray(p.river)&&Number.isFinite(p.score)&&
    lookup(p.character)&&(s.mode!=='team'||s.teams[i][s.roundIndex]===p.character));
 }
 if(!valid(saved)||saved.nationalStage!==undefined)saved=null;
 function remember(){try{localStorage.setItem(prefKey,JSON.stringify(cfg))}catch{}}
 function saveGame(s){if(s.phase==='over'){clearSave();return}saved=s;try{localStorage.setItem(saveKey,JSON.stringify(s));storageOK=true}catch{storageOK=false}}
 function clearSave(){saved=null;try{localStorage.removeItem(saveKey)}catch{}}
 function audioContext(){
  if(!cfg.sfx)return null;
  try{
   const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return null;
   audio ||= new Audio();if(audio.state==='suspended')audio.resume().catch(()=>{});
   return audio;
  }catch{return null}
 }
 function sound(kind='tap',tier=0){
  if(!audioContext())return;
  try{
   const t=audio.currentTime;
   const tone=(freq,end,delay,tail,wave,vol)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=wave;o.frequency.setValueAtTime(freq,t+delay);o.frequency.exponentialRampToValueAtTime(end,t+delay+tail);g.gain.setValueAtTime(.0001,t+delay);g.gain.exponentialRampToValueAtTime(vol,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+tail);o.connect(g).connect(audio.destination);o.start(t+delay);o.stop(t+delay+tail+.008)};
   if(kind==='win'){
    const rank=Math.max(0,Math.min(5,Math.trunc(tier)||0));
    const melody=[523,659,784,1046,1318,1046,1318,1568,2093].slice(0,4+rank);
    melody.forEach((f,i)=>tone(f,f,.065*i,i===melody.length-1 ? .3+.045*rank : .2,'sine',.065));
    if(rank>=2)tone(261,261,0,.48+.06*rank,'triangle',.042);
    if(rank===5)[523,659,784].forEach(f=>tone(f,f,.53,.62,'sine',.03));
   }else if(kind==='skill'){[523,784].forEach((f,i)=>tone(f,f,.06*i,.18,'sine',.075))}
   else if(kind==='discard'){tone(820,230,0,.047,'triangle',.13);tone(1020,650,.018,.035,'sine',.055)}
   else tone(490,670,0,.055,'sine',.06);
  }catch{}
 }
 function paintSound(){
  const b=$('toggleSound');
  b.innerHTML=icon(cfg.sfx?'sound':'mute');
  b.setAttribute('aria-pressed',String(cfg.sfx));b.setAttribute('aria-label',cfg.sfx?'关闭游戏声音':'开启游戏声音');b.title=b.getAttribute('aria-label');
 }
 function toggleSound(warm=true){
  cfg.sfx=!cfg.sfx;remember();paintSound();
  RoomMusic.sync();
  if(!cfg.sfx)SkillAudio.stop();
  else {
   sound();
   if(warm&&cfg.skills)SkillAudio.prepare([activeLineup()[0]]);
  }
 }
 const activeLineup=()=>cfg.mode==='team'?cfg.teams.map(team=>team[0]):cfg.lineup;
 const skillLabel=s=>({standard:'标准规则',classic:'经典技能',super:'超能力'})[skillModeFor(s)];
 const matchLabel=s=>[modes[s.mode],skillLabel(s),difficulties[difficultyFor(s)]+'对手'].join(' · ');
 const passiveDescription=c=>c.passive?'<span class="passive-desc">被动 · '+c.passive+'</span>':'';
 function paintSeed(){
  const note=$('nextMatch');
  note.textContent=(saved?matchLabel(cfg):'')+(cfg.seed?(saved?' · ':'')+'固定种子 '+cfg.seed:'');
  note.hidden=!saved&&!cfg.seed;
  if(!saved){
   $('saveSummary').hidden=!cfg.seed;
   $('saveSummary').textContent=cfg.seed?'已固定牌山种子':'';
  }
 }
 function paintLead(c){
  const school=SchoolArt(c),hero=document.querySelector('.hero-art');
  if(hero.dataset.lead===c.id)return;
  $('lobby').style.setProperty('--school-accent',school.color);
  $('lobby').style.setProperty('--school-dark',school.dark);
  const rig=PORTRAIT_RIGS[c.id];
  // Use the same silhouette in motion and still modes, including reduced motion.
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><path fill-rule="evenodd" d="'+rig.body+'"/></svg>';
  hero.style.setProperty('--portrait-matte','url("data:image/svg+xml,'+encodeURIComponent(svg)+'")');
  hero.style.setProperty('--eye-y',rig.eyes.length?(rig.eyes[0][1]/4)+'%':'37%');
  hero.dataset.lead=c.id;
  hero.innerHTML=characterPortrait(c);
  $('heroSchool').innerHTML=school.crest+'<b>'+c.school+'</b><i></i>麻雀部';
  const b=$('heroProfile');
  b.dataset.gallery=c.id;
  b.setAttribute('aria-label','查看'+c.name+'立绘与技能');
  b.innerHTML='<span class="hero-name"><b>'+c.name+'</b><small>'+c.rom+'</small></span>'+icon('arrow');
 }
 function paintHost(){
  const c=lookup(Club.pin()||activeLineup()[0]);
  paintLead(c);
  Club.update(c);
 }
 function paintCards(){
  const team=cfg.mode==='team',ids=activeLineup();
  $('rosterTitle').textContent=saved?'新局阵容':team?'先锋阵容':'本桌阵容';
  $('rosterCount').innerHTML=team?schools.length+' 所学校<span> · 五人接力</span>':CHARS.length+' 位雀士<span> · 点击席位换人</span>';
  $('rosterPlay').querySelector('span').textContent=team?'配置校队':'配置四席';
  $('cards').innerHTML=ids.map((id,i)=>{
   const c=lookup(id),name=team?c.school:c.name;
   const school=SchoolArt(c);
   const subtitle=team?'先锋 · '+c.name:cfg.skills?icon(c.icon)+c.skill:c.school;
   const seatLabel=i?'电脑 · '+seatNames[i]:team?'我的校队':'我的雀士';
   return '<button class="pick seat-preview" data-edit-seat="'+i+'" style="--accent:'+c.color+';--school:'+school.color+';--school-base:'+school.dark+'" aria-label="配置'+seatNames[i]+'，目前是'+name+(team?'，先锋'+c.name:'')+'">'+characterPortrait(c)+'<span class="pick-seat '+(!i?'is-me':'')+'">'+seatLabel+'</span><span class="pick-crest" title="'+c.school+'">'+school.crest+'</span><span class="pick-copy"><span class="pick-name">'+name+'</span><span class="pick-skill">'+subtitle+'</span></span></button>';
  }).join('');
  const c=lookup(ids[0]),brief=$('skillBrief');
  paintHost();
  brief.style.setProperty('--accent',c.color);
  const title=team?c.school+' · 出场顺序':c.name+' · '+(cfg.skills?c.skill:'标准规则');
  const info=team?cfg.teams[0].map(id=>lookup(id).name).join(' → '):
   cfg.skills?c.desc:'四家均不发动主动或被动技能。';
  brief.innerHTML='<span class="brief-icon">'+icon(team?'tiles':cfg.skills?c.icon:'book')+'</span><div class="brief-body"><strong>'+title+'</strong><span>'+info+'</span>'+(!team&&cfg.skillMode==='super'?passiveDescription(c):'')+'</div>';
 }
 function summary(){
  const current=saved||cfg;
  $('play').querySelector('span').textContent=saved?'继续对局':'快速开局';
  $('modeText').textContent=modes[current.mode];
  $('skillText').textContent=skillLabel(current);
  $('levelText').textContent=difficulties[difficultyFor(current)]+'对手';
  const note=$('saveSummary');
  if(saved){
   note.hidden=false;
   const p=saved.players[0],name=saved.mode==='team'?RoundInfo.school(saved,0):lookup(p.character).name;
   const stage=RoundInfo.stageName(saved)+(saved.honba?' '+saved.honba+' 本场':'');
   note.textContent=[stage,name,p.score.toLocaleString('zh-CN')+' 点',saved.phase==='result'?'结算中':''].filter(Boolean).join(' · ');
  }
  paintSeed();paintSound();paintCards();
 }
 function goLobby(){
  $('lobby').hidden=false;$('lobby').classList.remove('hidden');$('game').hidden=true;$('game').classList.add('hidden');summary();CupEntry.update();Club.refresh();window.scrollTo(0,0);
 }
 function fitSheetViewport(){
  const view=window.visualViewport, overlay=$('overlay');
  const keyboard=(sheetType==='draft'||sheetType==='settings'||sheetType==='cup')&&view&&(view.width<=600||view.height<=480)&&
   Math.abs(view.scale-1)<0.05&&window.innerHeight-view.height>100;
  overlay.classList.toggle('draft-keyboard',!!keyboard);
  if(keyboard){
   overlay.style.setProperty('--draft-height',view.height+'px');
   overlay.style.setProperty('--draft-top',view.offsetTop+'px');
   if((sheetType==='settings'&&document.activeElement?.id==='seed')||
      (sheetType==='cup'&&document.activeElement?.id==='cupSeed')){
    document.activeElement.scrollIntoView({block:'nearest'});
   }
  }
 }
 window.visualViewport?.addEventListener('resize',fitSheetViewport);
 window.visualViewport?.addEventListener('scroll',fitSheetViewport);
 function showSheet(title,body,type,opener){
  if(sheetType==='settings'||sheetType==='feedback')SkillAudio.stop();
  stopDraftObserver();
  if($('overlay').hidden)focusReturn=opener||document.activeElement;
  const sheet=document.querySelector('.app-sheet');
  sheetType=type;
  for(const kind of ['draft','team','records','settings','install','rules','feedback','cup','daily','bonds','wardrobe'])sheet.classList.toggle('is-'+kind,type===kind);
  $('sheet-title').textContent=title;$('sheet-body').innerHTML=body;
  $('lobby').inert=true;
  if(!$('game').hidden&&!$('game').classList.contains('hidden'))$('game').inert=true;
  $('overlay').hidden=false;fitSheetViewport();sheet.scrollTop=0;sheet.focus({preventScroll:true});
 }
 function closeSheet(){
  if(sheetType==='settings'||sheetType==='feedback')SkillAudio.stop();
  stopDraftObserver();
  $('overlay').hidden=true;sheetType='';fitSheetViewport();$('game').inert=false;$('lobby').inert=false;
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
   (!query||[c.name,c.skill,c.jp,c.rom,PlayerStyles[c.id].label].some(value=>value&&normalizeQuery(value).includes(query))));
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
  const schools=draftGroups.map(group=>{
   const school=group.key==='0'?null:SchoolArt(group.members[0]);
   return '<button type="button" data-school="'+group.key+'" aria-pressed="false">'+
    (school?'<span style="color:'+school.color+'">'+school.crest+'</span>'+group.label:'全部学校')+'</button>';
  }).join('');
  const styles=playstyles.map(style=>'<option>'+style+'</option>').join('');
  $('sheet-body').innerHTML='<div class="draft-surface"><div class="draft-toolbar"><span>'+matchLabel(cfg)+'</span><button id="shuffleTeam">'+icon('shuffle')+' 随机三位对手</button></div>'+
   '<div class="draft-seats" id="draftSeats" aria-label="选择要更换的席位"></div>'+
   '<div class="draft-filters"><label class="draft-search">'+icon('search')+'<input type="search" id="draftSearch" aria-label="搜索雀士姓名、技能或电脑打法" aria-controls="draftPool" placeholder="搜姓名、技能、打法" autocomplete="off" spellcheck="false"></label>'+
   '<button type="button" id="draftSchoolToggle" aria-expanded="false" aria-controls="draftSchools"><span></span><i aria-hidden="true"></i></button>'+
   '<div class="draft-schools" id="draftSchools" role="group" aria-label="选择学校" hidden>'+schools+'</div>'+
   '<select id="draftStyle" aria-label="按打法筛选"><option value="">全部打法</option>'+styles+'</select>'+
   '<span id="draftCount" role="status"></span></div>'+
   '<div class="draft-scroller" id="draftPool" aria-label="雀士选择"></div><section class="draft-footer" id="draftFooter" aria-label="雀士预览"></section></div>';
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
  const schoolLabel=draftGroup.key==='0'?'全部学校':draftGroup.label;
  $('draftSchoolToggle').firstElementChild.textContent=schoolLabel;
  $('draftSchoolToggle').setAttribute('aria-label','按学校筛选，当前'+schoolLabel);
  for(const button of $('draftSchools').querySelectorAll('[data-school]'))button.setAttribute('aria-pressed',String(button.dataset.school===draftGroup.key));
  if($('draftSearch').value!==draftQuery)$('draftSearch').value=draftQuery;
  $('draftStyle').value=draftStyle;
  const members=draftMembers();
  const count=members.length+' 位';
  if($('draftCount').textContent!==count)$('draftCount').textContent=count;
  // Keep loaded thumbnails and the current row in place while comparing players.
  const pool=$('draftPool'), key=cfg.lineup.join(',')+'|'+members.map(ch=>ch.id).join(',');
  const listChanged=pool.dataset.list!==key;
  if(listChanged){
   pool.dataset.list=key;
   const cards=members.map(ch=>{
    const seat=cfg.lineup.indexOf(ch.id), school=SchoolArt(ch);
    const image=window.onlineArt?'<img data-thumb="assets/'+ch.id+'-mini.webp" alt="" draggable="false">':characterPortrait(ch);
    return '<button class="draft-pick" data-pick="'+ch.id+'" aria-pressed="false" aria-label="预览'+ch.name+'，'+ch.school+'，'+ch.playstyle+(seat<0?'':'，已在'+seatNames[seat]+'席')+'" style="--accent:'+school.color+';--school-dark:'+school.dark+'">'+
     image+'<span class="draft-pick-name">'+ch.name+'</span>'+(seat<0?'':'<small>'+seatNames[seat]+'</small>')+'</button>';
   }).join('');
   pool.innerHTML=cards?'<div class="draft-grid">'+cards+'</div>':'<p class="draft-empty">没有匹配的雀士。<button type="button" id="clearDraftFilters">重置筛选</button></p>';
   pool.classList.toggle('draft-shortlist',members.length<=6);
  }
  for(const pick of pool.querySelectorAll('[data-pick]')){
   const active=pick.dataset.pick===c.id;
   pick.setAttribute('aria-pressed',String(active));
   if(active)pick.setAttribute('aria-describedby','draftSkillName draftSkillDesc');
   else pick.removeAttribute('aria-describedby');
  }
  const confirmLabel=occupied<0?'确认入座':'确认换位';
  const pendingNote=occupied<0?'将由'+c.name+'替换'+lookup(cfg.lineup[editSeat]).name:
   c.name+'在'+seatNames[occupied]+'席，确认后与'+lookup(cfg.lineup[editSeat]).name+'换位';
  const footer=$('draftFooter');
  // A keystroke or a seat confirmation must not restart the live portrait.
  if(footer.dataset.preview!==c.id){
   const detail=cfg.skills?c.desc+(cfg.skillMode==='super'?passiveDescription(c):''):'标准模式下四家均不使用技能。';
   const school=SchoolArt(c);
   footer.dataset.preview=c.id;
   footer.style.setProperty('--school-light',school.color);
   footer.style.setProperty('--school-dark',school.dark);
   const artwork='<button type="button" class="draft-cover" data-gallery="'+c.id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'立绘与技能预览">'+characterPortrait(c)+
    '<span class="draft-zoom"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 8V2h6m4 0h6v6M2 12v6h6m4 0h6v-6"/></svg>立绘</span></button>';
   const caption='<div class="draft-identity"><span class="draft-campus">'+school.crest+c.school+'</span>'+
    '<b class="draft-name">'+c.name+'</b><span class="draft-rom" aria-hidden="true">'+c.rom+'</span></div>';
   footer.innerHTML='<div class="draft-intel" aria-live="polite">'+artwork+caption+
    '<div class="draft-readout"><strong id="draftSkillName">'+icon(c.icon)+c.skill+'<small>'+c.playstyle+'</small></strong><p id="draftSkillDesc">'+detail+'</p>'+
    '<div class="draft-style"><b>电脑打法 · '+PlayerStyles[c.id].label+'</b> '+PlayerStyles[c.id].description+'</div></div></div>'+
    '<div class="draft-ready"></div>';
  }
  footer.querySelector('.draft-ready').innerHTML='<span role="status">'+(pending?pendingNote:message || (saved?'开新局会替换已保存的牌局。':seatNames[editSeat]+'席 · 已入座'))+'</span><div class="draft-actions">'+
   (pending?'<button id="keepPick">保留原人选</button><button id="assignPick">'+confirmLabel+'</button>':'')+
   '<button id="deal" class="btn-gold"'+(pending?' disabled':'')+'>'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div>';
  pool.scrollTop=top;
  if(listChanged)watchDraftThumbs();
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function openDraft(seat=0,opener){
  if(cfg.mode==='team'){openTeams(seat,opener);return}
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
 function openTeams(seat,opener){
  editSeat=seat;
  showSheet('校际团体战',
   '<p class="team-format">四校各持 100,000 点，五人每人打一局，点数与供托由队友接力。每局轮庄，无连庄或击飞。</p>'+
   '<div id="teamSeats" role="group" aria-label="选择要编辑的校队"></div>'+
   '<div class="team-picker"><label for="teamSchool">参赛学校</label><select id="teamSchool"></select><button id="resetTeam">恢复顺序</button></div>'+
   '<p class="team-note" role="status" id="teamNote"></p>'+
   '<ol id="teamLineup" aria-label="出场顺序"></ol>'+
   '<div class="lineup-actions"><span>'+matchLabel(cfg)+'</span><button id="deal" class="btn-gold">'+icon('play')+(saved?'开始新对局':'开始对局')+'</button></div>',
   'team',opener);
  renderTeams();
 }
 function renderTeams(message='',focusSelector=''){
  const current=cfg.teams[editSeat],assigned=cfg.teams.map(schoolOf);
  $('teamSeats').innerHTML=assigned.map((name,i)=>
   '<button data-team-seat="'+i+'" aria-pressed="'+(editSeat===i)+'"><small>'+(i?'电脑 · '+seatNames[i]:'我的校队')+'</small><strong>'+name+'</strong></button>'
  ).join('');
  $('teamSchool').innerHTML=schools.map((school,i)=>{
   const seat=assigned.indexOf(school);
   return '<option value="'+i+'"'+(seat===editSeat?' selected':'')+'>'+school+(seat>=0&&seat!==editSeat?'（与'+seatNames[seat]+'交换）':'')+'</option>';
  }).join('');
  $('teamNote').textContent=message||'选择已上场的学校会互换席位。用箭头调整下方出场顺序。';
  $('teamLineup').innerHTML=current.map((id,i)=>{
   const c=lookup(id);
   const image=window.onlineArt?'<img src="assets/'+id+'-mini.webp" alt="" draggable="false">':characterPortrait(c);
   const info=cfg.skills?'<details><summary>'+c.name+'<small>'+c.skill+'</small></summary><p>'+c.desc+(cfg.skillMode==='super'?passiveDescription(c):'')+'</p></details>':'<strong>'+c.name+'</strong>';
   const move=(amount,iconName,label)=>'<button data-team-move="'+amount+'" data-role="'+i+'" aria-label="'+label+c.name+'"'+
    (i+amount<0||i+amount>=roles.length?' disabled':'')+'>'+icon(iconName)+'</button>';
   const artwork='<button type="button" data-gallery="'+id+'" aria-haspopup="dialog" aria-label="查看'+c.name+'立绘">'+image+'</button>';
   return '<li><span>'+roles[i]+'</span>'+artwork+info+move(-1,'up','上移')+move(1,'down','下移')+'</li>';
  }).join('');
  $('deal').disabled=!validTeams(cfg.teams);
  if(focusSelector)$('sheet-body').querySelector(focusSelector)?.focus({preventScroll:true});
 }
 function applyTeamEdit(message,focusSelector){
  remember();paintCards();sound();renderTeams(message,focusSelector);
 }
 function chooseSchool(school){
  const other=cfg.teams.findIndex(team=>schoolOf(team)===school);
  if(!schools.includes(school)||editSeat===other)return;
  if(other>=0){
   [cfg.teams[other],cfg.teams[editSeat]]=[cfg.teams[editSeat],cfg.teams[other]];
  }else cfg.teams[editSeat]=defaultTeam(school);
  applyTeamEdit(seatNames[editSeat]+'已选'+school+(other>=0?'，与'+seatNames[other]+'交换席位。':'。'),'#teamSchool');
 }
 function moveMember(index,step){
  const team=cfg.teams[editSeat],next=index+step;
  if(!team[index]||!team[next])return;
  [team[index],team[next]]=[team[next],team[index]];
  const direction=team[next+step]?step:-step;
  applyTeamEdit(lookup(team[next]).name+'已调整为'+roles[next]+'。','[data-role="'+next+'"][data-team-move="'+direction+'"]');
 }
 function gameOptions(){
  const {mode,randomStart,skillMode,skills,difficulty,seed}=cfg;
  return {characters:activeLineup().slice(),mode,randomStart,skillMode,skills,difficulty,seed,
   teams:mode==='team'?cfg.teams.map(team=>team.slice()):undefined};
 }
 function enterTable(run){
  if(typeof TablePack==='undefined')run();
  else TablePack.open(run);
 }
 function start(options){
  if(options.skills&&options.characters)SkillAudio.prepare(options.characters);
  enterTable(()=>{
   if(!$('overlay').hidden)closeSheet();
   Rooms.newMatch();sound('skill');Table.start(options);
  });
 }
 function requestStart(options=gameOptions(),challenge=false){
  if(!saved&&!challenge){start(options);return}
  const names=options.mode==='team'?options.teams.map(schoolOf):options.characters.map(id=>lookup(id).name);
  showSheet(challenge?'重打同一牌山':'开始新对局',
   '<div class="guide-entry"><strong>'+matchLabel(options)+'</strong><p>'+names.join('、')+'</p>'+
   (challenge?'<p>按原对局设置和种子重新开局。起始牌山相同，之后的选择会改变牌局走向。</p>':'')+
   (saved?'<p class="replace-warning">确认开局将替换当前保存的对局进度。</p>':'')+'</div>'+
   '<div class="sheet-row-buttons"><button class="btn-glass sheet-cta" id="keepGame">'+(challenge?'取消':'返回阵容')+'</button><button class="btn-gold sheet-cta" id="newGame">确认开局</button></div>','confirm');
  $('keepGame').onclick=()=>challenge?closeSheet():openDraft(editSeat);
  $('newGame').onclick=()=>start(options);
 }
 const settingLabels={randomStart:'随机起家',sfx:'游戏声音',voice:'技能语音',music:'场景音乐',ambience:'环境音',cutins:'全屏技能演出',winShow:'立直与和牌演出',banter:'角色对话',motion:'牌桌动效',portraits:'动态立绘',haptics:'操作震动'};
 function settingRow(key){
  const label=settingLabels[key];
  return '<div class="option-row"><div><strong>'+label+'</strong><small id="pref-note-'+key+'"></small></div><button type="button" class="switch" role="switch" aria-label="'+label+'" aria-describedby="pref-note-'+key+'" data-switch="'+key+'"><span></span></button></div>';
 }
 const voiceLabels={zh:'中文',ja:'日语'};
 function voiceButtons(){
  return '<div class="voice-languages" role="group" aria-label="配音语言">'+
   Object.entries(voiceLabels).map(([code,label])=>'<button type="button" data-voice-lang="'+code+
    '" aria-pressed="'+(code===cfg.voiceLanguage)+'">'+label+'</button>').join('')+'</div>';
 }
 function selectVoice(code,scope){
  if(!Object.hasOwn(voiceLabels,code)||code===cfg.voiceLanguage)return;
  SkillAudio.stop();
  cfg.voiceLanguage=code;remember();
  for(const button of scope.querySelectorAll('[data-voice-lang]')){
   button.setAttribute('aria-pressed',String(button.dataset.voiceLang===code));
  }
  sound();
 }
 const voiceSeats=()=>{
  const game=sheetType==='feedback'?(Table.currentMatch||saved):null;
  return game?game.players.map(p=>p.character):activeLineup();
 };
 function sampleStatus(status='idle'){
  const button=$('voiceSample');
  if(!button)return;
  const active=status==='loading'||status==='playing';
  button.disabled=!cfg.sfx||!cfg.voice;
  button.textContent=active?'停止':status==='error'?'重试':'试听';
  button.dataset.status=status;
  const name=lookup(voiceSeats()[0]).name;
  $('voiceHint').textContent=!cfg.sfx?'开启游戏声音后可试听':!cfg.voice?'开启技能语音后可试听':
    status==='loading'?'正在加载语音…':status==='error'?'语音未加载，请重试':
    status==='playing'?name+' · '+voiceLabels[cfg.voiceLanguage]:name+' · 中文字幕';
 }
 function syncVoice(){
  if(!cfg.sfx||!cfg.voice)SkillAudio.stop();
  else if(sheetType==='feedback')SkillAudio.prepare(voiceSeats());
  else if(!$('prefs-audio').hidden)SkillAudio.prepare([voiceSeats()[0]]);
  sampleStatus();
 }
 function refreshMixer(){
  const slider=$('musicVolume');
  if(!slider)return;
  const active=cfg.sfx&&(cfg.music||cfg.ambience);
  slider.disabled=!active;
  slider.value=cfg.musicVolume;
  slider.style.setProperty('--volume',cfg.musicVolume+'%');
  $('musicLevel').textContent=cfg.musicVolume+'%';
  $('musicPanel').classList.toggle('quiet',!active||!cfg.musicVolume);
  $('musicTitle').textContent=!cfg.sfx?'游戏声音已关闭':cfg.music?'♪ '+RoomMusic.title():cfg.ambience?'仅环境音':'音乐与环境音已关闭';
 }
 $('sheet-body').addEventListener('input',event=>{
  if(event.target.id!=='musicVolume')return;
  cfg.musicVolume=event.target.valueAsNumber;
  refreshMixer();RoomMusic.sync();remember();
 });
 function refreshSwitches(){
  const descriptions={
   randomStart:cfg.randomStart?'首局随机决定庄家。':'首局由你坐庄。',
   sfx:'控制牌桌音效、配音、音乐和环境音。',
   music:'随场景换曲，立直时节奏加快。',
   ambience:'保留雨声、风声等场景细节。',
   banter:'开场、立直、技能被挡与结算时显示短对白，不播放语音。',
   winShow:motionEnabled()?'立直时特写，和牌后可点击跳过。':'开启牌桌动效后可使用。',
   voice:cfg.sfx?'关闭后保留字幕和技能音效。':'开启游戏声音后可播放配音。',
   cutins:motionEnabled()?'点击画面可跳过。关闭后改为牌桌横幅。':'开启牌桌动效后可播放全屏演出。',
   portraits:reducedMotion?.matches?'系统已启用减弱动态效果，立绘保持静止。':'呼吸、眨眼和对局反应。关闭可节省电量。',
   motion:reducedMotion?.matches?'系统已启用减弱动态效果，直接显示出牌结果和静态提示。':'显示四家出牌的手部动作、鸣牌动效和技能演出。关闭后直接显示结果。',
   haptics:canVibrate()?'选牌轻振，出牌、鸣牌与和牌各有节奏。':'当前浏览器未提供震动，牌桌保留视觉提示。'
  };
  for(const button of $('sheet-body').querySelectorAll('[data-switch]')){
   const key=button.dataset.switch;
   button.disabled=(key==='haptics'&&!canVibrate())||(['motion','portraits'].includes(key)&&!!reducedMotion?.matches)||
    (['cutins','winShow'].includes(key)&&!motionEnabled())||(['voice','music','ambience'].includes(key)&&!cfg.sfx);
   button.setAttribute('aria-checked',String(!button.disabled&&cfg[key]));
   $('pref-note-'+key).textContent=descriptions[key];
  }
  refreshMixer();
 }
 const soundRows=()=>settingRow('sfx')+settingRow('voice')+
  '<div class="option-row voice-setting"><div><strong>配音语言</strong><small id="voiceHint" aria-live="polite"></small></div>'+
  '<div class="voice-controls">'+voiceButtons()+
  '<button type="button" id="voiceSample" aria-describedby="voiceHint">试听</button></div></div>'+
  '<section id="musicPanel" aria-label="场景声音">'+
  '<header><i aria-hidden="true"><b></b><b></b><b></b><b></b><b></b></i><span id="musicTitle"></span></header>'+
  settingRow('music')+settingRow('ambience')+
  '<div class="mix-level"><label for="musicVolume">音乐与环境音量</label><input type="range" id="musicVolume" min="0" max="100" step="1"><output id="musicLevel" for="musicVolume"></output></div></section>';
 function panels(rules){
  const parts=[
   ['audio','声音','sound',soundRows()],
   ['effects','演出与反馈','bolt',['motion','cutins','winShow','banter','portraits','haptics'].map(settingRow).join('')]
  ];
  if(rules)parts.unshift(['rules','对局','sliders',rules]);
  return '<div class="pref-tabs" role="tablist" aria-label="设置分组">'+
    parts.map(([key,title,symbol],i)=>'<button type="button" role="tab" id="pref-tab-'+key+'" aria-selected="'+(!i)+
     '" tabindex="'+(i?-1:0)+'" data-pref-tab="'+key+'" aria-controls="prefs-'+key+'">'+icon(symbol)+title+'</button>').join('')+
    '</div><div id="pref-scroll"><div id="pref-room"'+(rules?' hidden':'')+'>'+Rooms.row()+'</div>'+
    parts.map(([key,,,content],i)=>'<div role="tabpanel" id="prefs-'+key+'" aria-labelledby="pref-tab-'+key+'"'+
      (i?' hidden':'')+'>'+content+'</div>').join('')+'</div>';
 }
 function showTab(button){
  if(button.getAttribute('aria-selected')==='true')return;
  const tab=button.dataset.prefTab;
  for(const item of $('sheet-body').querySelectorAll('[data-pref-tab]')){
   item.setAttribute('aria-selected',String(item===button));
   item.tabIndex=item===button?0:-1;
   $(item.getAttribute('aria-controls')).hidden=item!==button;
  }
  $('pref-room').hidden=tab==='rules';
  $('pref-scroll').scrollTop=0;
  if(tab==='audio')syncVoice();else SkillAudio.stop();
  sound();
 }
 function showFeedback(opener){
  showSheet('牌桌反馈',panels()+'<div class="lineup-actions"><span>设置自动保存</span><button class="btn-gold" id="backToPause">返回暂停菜单</button></div>','feedback',opener);
  refreshSwitches();syncVoice();Rooms.refreshLabels();
  $('backToPause').onclick=closeSheet;
 }
 const choiceGroups=[
  {key:'mode',label:'赛制',attribute:'data-mode',choices:modes,notes:{
   single:'每人 25,000 点，只打一局。',east:'每人 25,000 点，从东一局打到东四局，可连庄。',
   team:'每校 100,000 点。四所学校各派五人，每人打一局。'}},
  {key:'skillMode',label:'角色技能',attribute:'data-skill-mode',choices:skillModes,notes:{
   standard:'四家均不使用主动或被动技能。',classic:'每名雀士每局有一次主动发动技能的机会。',
   super:'保留主动技能，并在满足条件时自动触发角色被动。'}},
  {key:'difficulty',label:'电脑难度',attribute:'data-difficulty',choices:difficulties,notes:{
   casual:'电脑偏好进攻，适合练习做牌。',advanced:'电脑兼顾牌效与防守，遇到立直会判断安全牌。',
   expert:'电脑会结合点差、巡目与副露威胁调整攻守。'}}
 ];
 function choicesRow({key,label,attribute,choices}){
  return '<div class="setup-group"><h3 id="'+key+'-title">'+label+'</h3>'+
   '<div class="mode-options" role="group" aria-labelledby="'+key+'-title" aria-describedby="'+key+'-note">'+
   Object.entries(choices).map(([value,name])=>'<button type="button" '+attribute+'="'+value+'">'+name+'</button>').join('')+
   '</div><p class="sheet-note" id="'+key+'-note"></p></div>';
 }
 function refreshSettings(){
  for(const {key,attribute,notes} of choiceGroups){
   for(const button of $('sheet-body').querySelectorAll('['+attribute+']')){
    button.setAttribute('aria-pressed',String(button.getAttribute(attribute)===cfg[key]));
   }
   $(key+'-note').textContent=notes[cfg[key]];
  }
  $('dealerOption').hidden=cfg.mode==='east';
  $('applySetup').textContent=cfg.mode==='team'?'配置校队':'前往选人';
  refreshSwitches();
 }
 function showSettings(opener){
  const rules=
   choicesRow(choiceGroups[0])+'<button type="button" id="cupSetup">全国大赛<span>独立赛程 · 进入赛场 ›</span></button><div id="dealerOption">'+settingRow('randomStart')+'</div>'+
   choiceGroups.slice(1).map(choicesRow).join('')+
   '<div class="seed-row"><label for="seed">牌山种子</label><input id="seed" type="text" maxlength="64" autocomplete="off" spellcheck="false" aria-describedby="seed-tip" placeholder="留空随机"><button type="button" id="clearSeed">清空</button></div>'+
   '<p class="sheet-note" id="seed-tip">同规则、同种子可重现起始牌山。后续摸牌受出牌和鸣牌等选择影响。</p>';
  showSheet('对局设置',panels(rules)+
   '<div class="lineup-actions"><span>'+(saved?'规则下局生效，声音立即生效。':'设置自动保存')+'</span><button class="btn-gold" id="applySetup"></button></div>','settings',opener);
  syncVoice();Rooms.refreshLabels();
  const seedInput=$('seed');
  seedInput.value=cfg.seed;
  seedInput.oninput=()=>{
   cfg.seed=cleanSeed(seedInput.value);remember();paintSeed();
  };
  $('clearSeed').onclick=()=>{seedInput.value='';seedInput.oninput();seedInput.focus()};
  refreshSettings();
  $('applySetup').onclick=()=>{sound();openDraft(0)};
  $('cupSetup').onclick=()=>CupEntry.open();
 }
 const entry=(heading,paragraph)=>'<div class="guide-entry"><strong>'+heading+'</strong><p>'+paragraph+'</p></div>';
 const group=(tiles)=>'<span class="guide-set">'+tiles.map(t=>'<span class="guide-tile">'+tileSVG(t)+'</span>').join('')+'</span>';
 function showRules(index=0,opener){
  guidePage=index;
  let body='';
  if(index===0){
   body=entry('怎样开局？','点「快速开局」直接上桌。想换人时，点大厅的任一席位。已有进度时可选「继续对局」，或从下方新局阵容另开一局。')
   +entry('每回合做什么？','摸一张，打一张。点手牌将它选中，再点一次，或点「出牌」确认。上家是左手边，下家是右手边。')
   +entry('怎样和牌？','基本牌形是四组面子加一对雀头。面子可以是同花色的三张连号，也可以是三张相同牌。和牌至少需要一役。')+'<div class="wait-row"><div class="guide-hand">'+[[0,1,2],[11,12,13],[24,25,26],[33,33,33],[31,31]].map(group).join('')+'</div></div><div class="rule-example">例：三组顺子、红中刻子、白板作雀头，以「役牌·中」和牌。</div>'
   +entry('先从立直入手','门前清听牌时，点「立直」再选宣言牌，可预览打出后听哪些牌。「未见」是扣除自己手牌和桌面公開牌后的枚数。确认宣言后支付 1,000 点供托，立直和牌时可翻里宝牌。')
   +entry('查看自己的听口','听牌后可展开手牌下方的「我的听口」，查看待牌、未见张数和振听原因。选中一张能打入听牌的牌，也能先预览再决定是否打出。')
   +entry('怎样参加全国大赛？','点大厅的「全国大赛」选择一所学校，排好五名队员。每轮四校各从十万点出发，打五局。预选赛前三、半决赛前二晋级，决赛争夺冠军。赛程与普通牌局分别保存。')
   +entry('终局怎样追分？','一局战、东四局和大将战，点左上角的点差，可查直击各家与自摸需要的点数。选中能打入听牌的舍牌后，还可逐张查看和牌后的顺位。')
   +entry('自摸与荣和','自己摸到和牌张选「自摸」。他人打出和牌张可选「荣和」，由放铳者付款。')
   +entry('操作设置','在牌桌或暂停菜单里可开启「自动和牌」或「不鸣牌」。不鸣牌时仍可荣和。关闭「自动理牌」后，出牌时可手动交换手牌位置。')
   +entry('键盘操作','用 ← → 选牌，Enter 确认，Esc 取消选择或暂停。R 立直，S 技能，W 和牌。P 跳过鸣牌，有荣和机会时此快捷键无效。')
   +entry('每日何切','每天三题。先选舍牌，提交后再看理由。第三题优先使用最近牌谱中的真实选择。错题可以重练，保留当天首次作答成绩。')
   +entry('羁绊与装扮','在「角色羁绊」选一位雀士，设为看板娘。点击大厅人物可以换一句问候。出战才会获得熟练度，解锁故事、装扮和专属称号。')
   +entry('复盘与重赛','打开「雀士生涯」查看熟练度、成就、役满纪念馆和历届赛果。大厅另有「个人战绩」和「役种图鉴」。用「牌谱复盘」回看牌局，或按原规则和种子重新挑战同一副起始牌山。不同选择会改变后续进程。');
  }else if(index===1){
   body=entry('吃、碰、杠','吃只可用上家的舍牌凑顺子。碰可用任一家舍牌凑刻子。四张同牌可杠，开杠后翻新宝牌指示牌，并摸一张岭上牌。')
   +entry('役与宝牌','本作支持食断。役牌刻子、断幺九、立直等可提供役。宝牌按指示牌的下一张计算，单靠宝牌无法和牌。')
   +entry('读牌河','点选手牌时，四家牌河里的同种牌会一起标出。点头像或牌河可逐张查看舍牌，并查阅该角色的公开技能状态。摸切是直接打出刚摸的牌，手切是打出原有手牌。')
   +entry('振听','如果自己打过当前任意一种待牌，所有待牌都只能自摸。见逃会进入临时振听；立直后见逃则持续到本局结束。')
   +entry('结算与流局','点数按番、符和亲子关系结算。每本场增加 300 点荣和支付或每家 100 点自摸支付。荒牌时，听牌者与未听者之间分配 3,000 点。')
   +entry('双倍与复合役满','国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。独立役满的倍数相加，例如大四喜加字一色共 3 倍役满。')
   +entry('赛制与起家','一局战和东风战每人 25,000 点。东风战由你起家，无南入，有击飞。一局战与团体战可选择随机起家。')
   +entry('团体战','选择四所不同的学校，每校 100,000 点。你依次操作本校的先锋、次锋、中坚、副将和大将，各打一局。每局轮庄，继承本校点数与桌上供托，无连庄或击飞，大将战结束后按学校排名。')
   +entry('本桌约定','四人 136 张，无赤五。多人荣和采用头跳，距舍牌者摸牌顺序最近者优先。支持流局满贯和四类途中流局。未采用包牌或切上满贯。');
  }else{
   const currentId=(!$('game').hidden&&typeof Table!=='undefined'&&Table.currentMatch?.players[0].character)||activeLineup()[0];
   body=entry('三种技能规则','标准模式关闭全部技能。经典模式中，每人每局可主动发动一次。超能力模式再加入被动效果，满足条件时自动触发，不消耗主动技能次数。')
    +entry('如何发动主动技能？','通常在自己摸牌后、立直前，点手牌区的技能按钮发动。部分技能也可在吃碰后、舍牌前使用。下方按学校列出主动技能和仅在超能力模式生效的被动效果。')
    +schools.map(school=>'<details class="guide-school" '+(school===lookup(currentId).school?'open':'')+'><summary>'+school+'</summary>'+CHARS.filter(c=>c.school===school).map(c=>entry(c.name+' · '+c.skill,c.desc+passiveDescription(c))).join('')+'</details>').join('');
  }
  showSheet('规则手册','<div class="sheet-tabs" role="tablist" aria-label="手册章节">'+['快速上手','牌桌规则','角色技能'].map((s,i)=>'<button class="sheet-tab" role="tab" id="guide-tab-'+i+'" data-rule="'+i+'" aria-controls="guide-panel" tabindex="'+(guidePage===i?0:-1)+'" aria-selected="'+(guidePage===i)+'">'+s+'</button>').join('')+'</div><div role="tabpanel" id="guide-panel" tabindex="0" aria-labelledby="guide-tab-'+guidePage+'">'+body+'</div>','rules',opener);
 }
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
  if(sheetType==='team'&&e.target.id==='teamSchool')chooseSchool(schools[Number(e.target.value)]);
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
  if(sheetType==='team'){
   if(b.id==='deal'){if(validTeams(cfg.teams))requestStart();return}
   if(b.dataset.teamSeat!==undefined){
    editSeat=Number(b.dataset.teamSeat);sound();renderTeams('','[data-team-seat="'+editSeat+'"]');return;
   }
   if(b.dataset.teamMove!==undefined){moveMember(Number(b.dataset.role),Number(b.dataset.teamMove));return}
   if(b.id==='resetTeam'){
    cfg.teams[editSeat]=defaultTeam(schoolOf(cfg.teams[editSeat]));
    applyTeamEdit('已恢复本校默认出场顺序。','#resetTeam');return;
   }
  }
  if(sheetType==='rules'&&b.dataset.rule!==undefined){
   sound();showRules(Number(b.dataset.rule));$('sheet-body').querySelector('[aria-selected=true]')?.focus({preventScroll:true});
  }
  if(sheetType==='settings'){
   const group=choiceGroups.find(item=>b.hasAttribute(item.attribute));
   if(group){
    cfg[group.key]=b.getAttribute(group.attribute);cfg.skills=cfg.skillMode!=='standard';
    remember();summary();refreshSettings();sound();return;
   }
  }
  if(sheetType!=='settings'&&sheetType!=='feedback')return;
  if(b.dataset.prefTab){showTab(b);return;}
  if(b.dataset.voiceLang){
   if(b.dataset.voiceLang!==cfg.voiceLanguage){
    selectVoice(b.dataset.voiceLang,$('sheet-body'));syncVoice();
   }
   return;
  }
  if(b.id==='voiceSample'&&!b.disabled){
   SkillAudio.audition(voiceSeats()[0],sampleStatus);return;
  }
  if(b.dataset.switch&&!b.disabled){
   const key=b.dataset.switch;cfg[key]=!cfg[key];remember();
   if(key==='haptics'){if(cfg.haptics)feedback('selection');else stopVibration()}
   if(key==='motion'||key==='portraits')syncMotion();else refreshSwitches();
   if(key==='sfx')paintSound();
   if(['sfx','music','ambience'].includes(key))RoomMusic.sync();
   if(key==='sfx'||key==='voice')syncVoice();
   sound();
  }
 });
 document.addEventListener('keydown',e=>{
  if($('overlay').hidden||$('waitTable')?.open)return;
  if(e.isComposing||e.keyCode===229)return;
  if(e.target.matches?.('[data-pref-tab]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();
   const tabs=Array.from($('sheet-body').querySelectorAll('[data-pref-tab]'));
   const i=tabs.indexOf(e.target),n=tabs.length;
   const next=tabs[({Home:0,End:n-1,ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n})[e.key]];
   showTab(next);next.focus({preventScroll:true});return;
  }
  if(sheetType==='rules'&&e.target.matches?.('[data-rule]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
   e.preventDefault();
   const index=({Home:0,End:2,ArrowLeft:(guidePage+2)%3,ArrowRight:(guidePage+1)%3})[e.key];
   $('guide-tab-'+index).click();
   return;
  }
  if(e.key==='Escape'){
   e.preventDefault();
   if(sheetType==='draft'&&!$('draftSchools').hidden){setSchoolMenu(false);$('draftSchoolToggle').focus();return}
   if(sheetType==='draft'&&e.target.id==='draftSearch'&&draftQuery){draftQuery='';updateDraftFilter('#draftSearch');return}
   closeSheet();
  }
  if(e.key==='Tab'){
   const items=[...$('overlay').querySelectorAll('button:enabled,select:enabled,input:enabled,textarea:enabled,a[href],summary,[tabindex="0"]')]
    .filter(el=>el.tabIndex>=0&&el.getClientRects().length);
   const first=items[0],last=items.at(-1);
   if(e.shiftKey&&(document.activeElement===first||document.activeElement===document.querySelector('.app-sheet'))){
    e.preventDefault();last?.focus();
   }else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
  }
 });
 $('cards').onclick=e=>{const b=e.target.closest('[data-edit-seat]');if(b){sound();openDraft(Number(b.dataset.editSeat),b)}};
 $('rosterPlay').onclick=e=>{sound();openDraft(0,e.currentTarget)};
 $('play').onclick=()=>{if(saved){sound();enterTable(()=>Table.resume(saved))}else requestStart()};
 $('setup').onclick=e=>{sound();showSettings(e.currentTarget)};$('openGuide').onclick=e=>{sound();showRules(0,e.currentTarget)};
 for(const button of document.querySelectorAll('[data-records]')){
  button.onclick=()=>{
   sound();
   const open=()=>Records.open(button.dataset.records,button);
   if(['career','backup'].includes(button.dataset.records))enterTable(open);else open();
  };
 }
 $('toggleSound').onclick=()=>toggleSound();
 Club.wire();
 Rooms.start(cfg,remember);
 summary();
 return {goLobby,enterTable,paintHost,saveGame,clearSave,refreshMixer,sound,audioContext,toggleSound,voiceButtons,selectVoice,feedback,showFeedback,showRules,showSheet,closeSheet,
  startSeeded:options=>requestStart(options,true),validSave:valid,
  get savedGame(){return saved},get preferences(){return cfg},
  get motionEnabled(){return motionEnabled()},get storageOK(){return storageOK}};
})();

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

// Browse the current search result or team without changing the pending lineup.
(() => {
  const roster = new Map(CHARS.map(c => [c.id, c]));
  const icon = path => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
  document.getElementById('sheet-body').addEventListener('click', openGallery);
  document.getElementById('heroProfile').addEventListener('click', openGallery);
  function openGallery(e) {
    const opener = e.target.closest('button[data-gallery]');
    if (!opener || document.getElementById('portraitGallery')) return;
    const selected = roster.get(opener.dataset.gallery);
    const team = opener.closest('#teamLineup,.cup-order,.life-roster');
    const list = team ? team.querySelectorAll('[data-gallery]') : document.querySelectorAll('#draftPool [data-pick]');
    const roles = opener.id==='heroProfile'
      ? Array.from(document.querySelectorAll('#cards [data-portrait]'), img=>roster.get(img.dataset.portrait))
      : Array.from(list, button => roster.get(button.dataset.gallery || button.dataset.pick));
    if (!roles.includes(selected)) roles.unshift(selected);
    let index = roles.indexOf(selected);
    const showBonds=opener.id==='heroProfile'||!!opener.closest('#career-view');
    const dialog = document.createElement('dialog');
    dialog.id = 'portraitGallery';
    dialog.setAttribute('aria-labelledby', 'galleryName');
    dialog.innerHTML =
      '<div class="gallery-layout">'+
        '<button type="button" class="gallery-close" aria-label="关闭立绘" autofocus>'+icon('M6 6l12 12M18 6 6 18')+'</button>'+
        '<div class="gallery-art"></div>'+
        '<div class="gallery-side">'+
          '<div class="gallery-copy" tabindex="0" role="region" aria-label="雀士介绍">'+
            '<div class="gallery-school"></div><h2 id="galleryName" aria-live="polite"></h2>'+
            (showBonds?'<button type="button" data-gallery-bonds>角色羁绊 · 看板娘　›</button>':'')+
            '<h3 class="gallery-skill"></h3><p class="gallery-detail"></p>'+
            '<h3>被动特性</h3><p class="gallery-passive"></p>'+
            '<h3 class="gallery-style"></h3><p class="gallery-approach"></p>'+
          '</div>'+
          '<div class="gallery-audio"><button type="button" data-preview>'+icon('M5 3L17 10 5 17Z')+'技能预览</button>'+
          app.voiceButtons()+'<button type="button" data-sound></button></div>'+
          (roles.length>1 ? '<nav aria-label="浏览立绘"><button type="button" data-page="-1">'+icon('M15 6l-6 6 6 6')+'上一位</button>'+
            '<span class="gallery-count"></span><button type="button" data-page="1">下一位'+icon('M9 6l6 6-6 6')+'</button></nav>' : '')+
        '</div>'+
      '</div>';
    const one = selector => dialog.querySelector(selector);
    const art = one('.gallery-art');
    function setSound(){
      const button=one('[data-sound]');
      button.textContent=app.preferences.sfx?(app.preferences.voice?'声音开':'仅音效'):'声音关';
      button.setAttribute('aria-pressed',String(app.preferences.sfx));
      button.setAttribute('aria-label',app.preferences.sfx?'关闭游戏声音':'开启游戏声音');
    }
    setSound();
    const preview = one('[data-preview]');
    const playLabel = preview.innerHTML;
    let generation = 0;
    function cancelPreview() {
      generation++;
      preview.removeAttribute('aria-busy');
      preview.innerHTML = playLabel;
    }
    async function playPreview() {
      if (preview.hasAttribute('aria-busy')) { cancelPreview(); return; }
      const ticket = ++generation, actor = roles[index];
      preview.setAttribute('aria-busy','true');
      const hint = setTimeout(() => {
        if (ticket === generation) preview.textContent = '准备中 · 取消';
      }, 160);
      try {
        await Promise.all([typeof TablePack === 'undefined' ? null : TablePack.load(), SkillAudio.ready(actor.id)]);
      } catch {
        if (ticket === generation) {
          cancelPreview();
          preview.textContent = '加载失败 · 重试';
        }
        return;
      } finally {
        clearTimeout(hint);
      }
      if (ticket !== generation) return;
      cancelPreview();
      if (dialog.open && !document.hidden) SkillScene.play(actor, {preview:true});
    }
    function visibility() { if (document.hidden) cancelPreview(); }
    document.addEventListener('visibilitychange', visibility);
    function show(change) {
      cancelPreview();
      index = (index + change + roles.length) % roles.length;
      const c = roles[index];
      dialog.style.setProperty('--gallery-accent', c.color);
      art.dataset.status = '正在载入立绘…';
      art.innerHTML = characterPortrait(c);
      const img = art.querySelector('img');
      img.addEventListener('load', () => { if (art.contains(img)) delete art.dataset.status; });
      img.addEventListener('error', () => {
        if (!art.contains(img)) return;
        const source = art.querySelector('source');
        if (source) source.remove(); // Keep the thumbnail available if the full artwork is offline.
        else art.dataset.status = '立绘暂未加载，请联网后重试';
      });
      one('.gallery-school').textContent = c.school + ' · ' + c.playstyle;
      one('#galleryName').textContent = c.name;
      one('.gallery-skill').textContent = c.skill;
      one('.gallery-detail').textContent = c.desc;
      one('.gallery-passive').textContent = c.passive;
      one('.gallery-style').textContent = '电脑打法 · '+PlayerStyles[c.id].label;
      one('.gallery-approach').textContent = PlayerStyles[c.id].description;
      one('.gallery-copy').scrollTop = 0;
      if (roles.length>1) one('.gallery-count').textContent = (index+1)+' / '+roles.length;
      app.sound();
      SkillAudio.prepare([c.id]);
    }
    let swiped=false;
    dialog.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (event.target===dialog || button===one('.gallery-close')) dialog.close();
      else if (button?.hasAttribute('data-gallery-bonds')) {
        const id=roles[index].id;
        dialog.close();
        app.enterTable(()=>Bonds.open(opener,id));
      }
      else if (button?.dataset.page) show(Number(button.dataset.page));
      else if (button?.dataset.voiceLang) {
        cancelPreview();
        app.selectVoice(button.dataset.voiceLang,dialog);
        SkillAudio.prepare([roles[index].id]);
      }
      else if (button?.hasAttribute('data-preview')) playPreview();
      else if (button?.hasAttribute('data-sound')) {
        cancelPreview();
        app.toggleSound(false);setSound();SkillAudio.prepare([roles[index].id]);
      }
      else if (art.contains(event.target) && !swiped) art.dispatchEvent(new Event('portrait-tap'));
    });
    dialog.addEventListener('keydown', event => {
      // The setup sheet remains mounted underneath the modal.
      event.stopPropagation();
      if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key==='Escape') { event.preventDefault(); dialog.close(); }
      if(event.target===art && (event.key==='Enter'||event.key===' ')){
        event.preventDefault();
        if(!event.repeat)art.dispatchEvent(new Event('portrait-tap'));
      }
      if (event.key==='Tab') {
        const first=one('.gallery-close'), last=one('[data-page="1"]') || one('[data-sound]');
        if (document.activeElement===(event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus({preventScroll:true});
        }
      }
      if (roles.length>1 && ['ArrowLeft','ArrowRight'].includes(event.key)) {
        event.preventDefault();
        show(event.key==='ArrowRight' ? 1 : -1);
      }
    });
    let start;
    art.addEventListener('pointerdown', event => {
      swiped=false;
      if (!event.isPrimary || event.button!==0 || roles.length<2) return;
      start = event;
      art.setPointerCapture(event.pointerId);
    });
    art.addEventListener('pointercancel', () => {start=null;});
    art.addEventListener('pointerup', event => {
      if (event.pointerId!==start?.pointerId) return;
      const dx=event.clientX-start.clientX, dy=event.clientY-start.clientY;
      start=null;
      swiped=Math.hypot(dx,dy)>12;
      if (Math.abs(dx) > Math.max(38, Math.abs(dy)*1.5)) show(dx<0?1:-1);
    });
    dialog.addEventListener('close', () => {
      cancelPreview();
      document.removeEventListener('visibilitychange', visibility);
      dialog.remove();
      if (opener.isConnected) opener.focus({preventScroll:true});
    }, {once:true});
    show(0);
    document.body.appendChild(dialog);
    dialog.showModal();
  }
})();

// Start with the original art, then enhance a single visible portrait each frame.
// Only the small eye patch needs a drawing loop, for the duration of a blink.
(() => {
  if(!window.Path2D || !window.IntersectionObserver || !window.ResizeObserver) return;
  const root=document.documentElement, live=new Map(), pending=new Set();
  let mountFrame=null;
  const pct=x=>x+'%';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layer(parent,cls,tag='span'){
    const node=document.createElement(tag);
    node.className='portrait-'+cls;
    parent?.appendChild(node);
    return node;
  }
  function setBox(node,x,y,w,h){
    Object.assign(node.style,{left:pct(x),top:pct(y),width:pct(w),height:pct(h)});
  }
  function canvas(parent,name,w,h){
    const el=layer(parent,name,'canvas');
    el.width=Math.ceil(w);
    el.height=Math.ceil(h);
    const ctx=el.getContext('2d');
    if(!ctx)throw Error('Canvas unavailable');
    return ctx;
  }
  function cutout(ctx,source,path,scale){
    // A soft edge keeps fine hairs at the silhouette from creating a visible seam.
    ctx.save();
    ctx.scale(scale,scale);
    if('filter' in ctx)ctx.filter='blur('+Math.max(.6,scale*1.35)+'px)';
    ctx.fill(new Path2D(path),'evenodd');
    ctx.restore();
    ctx.globalCompositeOperation='source-in';
    ctx.drawImage(source,0,0,ctx.canvas.width,ctx.canvas.width*(source.naturalHeight||source.height)/(source.naturalWidth||source.width));
    ctx.globalCompositeOperation='source-over';
  }
  // A curved lid sweeps down over the iris. The lower lid rises slightly as the
  // lashes meet. Coordinates follow each individual eye's canthus-to-canthus line.
  function lid(ctx,eye,amount,leftEye,smile){
    const [x,y,x2,y2,up,down,skin,ink]=eye, span=x2-x, slope=(y2-y)/span;
    const pad=Math.max(2.25,span*.059), radius=span/2+pad;
    const upper=up+pad,lower=down+pad,crease=smile?-up*.39:down*.53;
    ctx.save();
    ctx.translate(x+span/2,(y+y2)/2);
    ctx.transform(1,slope,0,1,0,0);
    const edge=-upper+(upper+crease)*amount;
    const base=lower-(lower-crease)*amount;
    // The skin follows a rounded outline, including the original ink at both corners.
    const shape=t=>Math.sqrt(Math.max(0,1-Math.pow(Math.abs(t),2.9)));
    const trace=(depth,start)=>{
      for(let i=0;i<=24;i++){
        const t=(start?1:-1)*(i/12-1);
        const xx=t*radius, yy=depth*shape(t);
        if(i===0&&start)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
      }
    };
    ctx.fillStyle=skin;
    ctx.shadowColor=skin;ctx.shadowBlur=1.8;
    ctx.beginPath();trace(-upper,true);trace(edge,false);ctx.fill();
    ctx.beginPath();trace(lower,true);trace(base,false);ctx.fill();
    ctx.shadowBlur=0;
    // Slight warm shadow on the lid and a single tapered dark lash line.
    ctx.scale(leftEye?1:-1,1);
    ctx.beginPath();
    ctx.moveTo(-span*.42,edge*.5-up*.45);
    ctx.quadraticCurveTo(0,edge*.66-up*.79,span*.38,edge*.43-up*.44);
    ctx.quadraticCurveTo(0,edge*.66-up*.57,-span*.42,edge*.5-up*.45);
    ctx.fillStyle='rgba(157,66,58,.13)';ctx.fill();
    const thickness=clamp(span*.083,1.45,5.6);
    ctx.fillStyle=ink;ctx.beginPath();
    const a=-.51*span,b=span*.46;
    ctx.moveTo(a,-thickness*.9);
    ctx.bezierCurveTo(-.29*span,edge*1.29-thickness,.25*span,edge*1.32-thickness,b,0);
    ctx.bezierCurveTo(.24*span,edge*1.39,-.34*span,edge*1.42+thickness*.73,a,-thickness*.9);
    ctx.fill();
    ctx.beginPath();ctx.moveTo(-span*.48,edge*.27);
    ctx.lineTo(-span*.58,edge*.24-thickness*.45);
    ctx.lineTo(-span*.32,edge*.66+thickness*.4);
    ctx.fill();
    ctx.restore();
  }
  function eyelids(rec,host,rig,w,headHeight,scale){
    const {eyes}=rig;
    if(!eyes.length)return;
    const left=Math.floor(Math.min(...eyes.map(e=>e[0]))-13);
    const top=Math.floor(Math.min(...eyes.map(e=>Math.min(e[1],e[3])-e[4]))-12);
    const width=Math.ceil(Math.max(...eyes.map(e=>e[2]))+13-left);
    const height=Math.ceil(Math.max(...eyes.map(e=>Math.max(e[1],e[3])+e[5]))+12-top);
    const ctx=canvas(host,'eyes',width*scale,height*scale);
    setBox(ctx.canvas,100*left/w,100*top/headHeight,100*width/w,100*height/headHeight);
    const front=rig.front?new Path2D(rig.front):null;
    ctx.scale(ctx.canvas.width/width,ctx.canvas.height/height);
    ctx.translate(-left,-top);
    function paint(amount,expression){
      ctx.clearRect(left,top,width,height);
      if(amount<=0)return;
      ctx.globalAlpha=Math.min(1,amount*5);
      const near=eyes[0][2]-eyes[0][0] >= eyes.at(-1)[2]-eyes.at(-1)[0] ? 0 : 1;
      eyes.forEach((eye,i)=>{
        if(expression!=='wink'||i===near)lid(ctx,eye,amount,i===0,expression==='wink'||expression==='smile');
      });
      // Punch holes in the lid layer to reveal bangs and spectacle rims.
      if(front){
        ctx.globalCompositeOperation='destination-out';
        ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fill(front);
        ctx.globalCompositeOperation='source-over';
      }
    }
    function animate(expression='blink'){
      clearTimeout(rec.timer);
      cancelAnimationFrame(rec.raf);
      const start=performance.now();
      const [duration,close,open]=expression==='wink'?[540,.22,.69]:
        expression==='smile'?[460,.25,.61]:expression==='focus'?[320,.29,.68]:expression==='down'?[720,.21,.73]:
        [178+Math.random()*56,.35,.56];
      function frame(now){
        const t=(now-start)/duration;
        if(t>=1){paint(0);schedule(2850+Math.random()*3850);return;}
        const k=clamp(t<close?t/close:t<open?1:(1-t)/(1-open),0,1);
        paint(k*k*(3-2*k),expression);
        rec.raf=requestAnimationFrame(frame);
      }
      rec.raf=requestAnimationFrame(frame);
    }
    function schedule(delay,expression){
      rec.timer=setTimeout(()=>animate(expression),delay);
    }
    rec.wink=()=>animate('wink');
    const {holder,img}=rec;
    const scene=holder.closest?.('#skillScene');
    const kind=scene?'skill':holder.matches('.fx-portrait')?'riichi':holder.dataset?.reaction;
    if(holder.dataset?.expression && root.dataset.motion==='full'){
      schedule(185,holder.dataset.expression);
    }else if(kind && root.dataset.motion==='full'){
      const {delay,expression}=reaction(img.dataset.portrait,kind,Number(scene?.dataset.duration));
      schedule(delay,expression);
    }else schedule(holder.matches('.gallery-art,.hero-art,.m-skill-art')?900+Math.random()*750:1250+Math.random()*3300);
  }
  // Use only the public event and its actor. A draw or discard never inspects
  // the contents of the hand, its value, waits or AI evaluation.
  function reaction(id,kind,duration){
    const playful=['yuuki','koromo','kana','shizuno','ako','hatsumi','sera','awai','suzu','hiroe','hajime','seiko'].includes(id);
    const calm=['nodoka','mako','teru','sumire','toki','yumi','haru','kyouko','shiromi','sae','tomoki','hiroko','mutsuki'].includes(id);
    if(kind==='riichi')return {expression:'focus',delay:80};
    if(kind==='win')return {expression:playful?'wink':calm?'focus':'smile',delay:playful?150:240};
    return {expression:playful?'wink':calm?'focus':'blink',delay:(duration||1800)*(playful ? .19 : calm ? .12 : .26)};
  }
  function pose(rec){
    const {img,holder}=rec,id=img.dataset.portrait,rig=PORTRAIT_RIGS[id];
    const w=rig.width||400,h=rig.height||400;
    // The source picture on cards already supplies the entire body. A snug
    // transparent patch over the eyes avoids duplicating hundreds of thousands
    // of pixels and running two perpetual animations on every card.
    const compact=holder.matches('.seat-preview,.m-spot,.talk-face,.m-result-portrait,.fx-portrait');
    const size=Math.max(img.clientWidth,img.clientHeight*w/h);
    const density=Math.min(window.devicePixelRatio||1,compact?1.4:2);
    const scale=Math.min(1.6,img.naturalWidth/w,Math.ceil(size*density)/w);
    const stage=layer(null,'stage');
    stage.setAttribute('aria-hidden','true');
    rec.stage=stage;
    const space=layer(stage,'space');
    fit(rec);
    if(compact){
      eyelids(rec,space,rig,w,h,Math.min(1,scale));
      holder.appendChild(stage);
      return;
    }
    const chest=layer(space,'breath');
    // Keep each character's resting tempo consistent when switching screens.
    const rhythm=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))%157,0);
    const direction=rhythm%2?1:-1, cycle=3.8+rhythm/100;
    const cx=rig.eyes.length?(rig.eyes[0][0]+rig.eyes.at(-1)[2])/2:w/2;
    const cy=rig.eyes.length?Math.max(...rig.eyes.map(e=>(e[1]+e[3])/2)):h*.37;
    const headHeight=Math.min(h,Math.ceil(cy+h*.34));
    const vars={cycle:cycle+'s',offset:(-Math.random()*cycle)+'s',drift:pct(direction*(id==='hero' ? .085 : .16)),
      turn:(direction*.45)+'deg',incline:(direction*.46)+'deg','chest-x':pct(100*cx/w),'neck-x':pct(100*cx/w)};
    for(const [key,value] of Object.entries(vars))space.style.setProperty('--'+key,value);
    const body=canvas(chest,'body',w*scale,h*scale);
    cutout(body,img,rig.body,scale);
    const face=layer(chest,'head');
    setBox(face,0,0,100,headHeight*100/h);
    const head=canvas(face,'head-layer',w*scale,headHeight*scale);
    head.drawImage(body.canvas,0,0);
    eyelids(rec,face,rig,w,headHeight,Math.max(scale,1));
    if(holder.matches('.gallery-art')||holder.matches('.hero-art')){
      if(holder.matches('.gallery-art')){
        holder.setAttribute('role','button');
        holder.setAttribute('aria-label','轻触立绘互动');
        holder.tabIndex=0;
      }
      rec.respond=()=>{
        if(rec.lastTap&&performance.now()-rec.lastTap<690)return;
        rec.lastTap=performance.now();
        rec.wink?.();
        // A short settling motion for the head, including naturally closed eyes.
        face.animate?.([
          {translate:'0 0',rotate:'0deg'},
          {translate:'0 .64%',rotate:direction*.78+'deg',offset:.32},
          {translate:'0 -.17%',rotate:direction*-.14+'deg',offset:.74},
          {translate:'0 0',rotate:'0deg'}
        ],{duration:690,easing:'ease-in-out'});
      };
      holder.addEventListener('portrait-tap',rec.respond);
    }
    if(rig.fringe){
      const locks=canvas(face,'strands',w*scale,headHeight*scale);
      cutout(locks,body.canvas,rig.fringe,scale);
    }
    if(id==='hero'){
      for(const [i,x] of [28,48,62,92,102].entries()){
        const petal=layer(stage,'petal');
        petal.style.setProperty('--origin',pct(x));
        petal.style.setProperty('--flight',(7.3+i*.91)+'s');
        petal.style.setProperty('--delay',(-i*3.79-.4)+'s');
      }
    }
    holder.appendChild(stage);
  }
  // Match object-fit: cover and the exact responsive crop of the original picture.
  function fit(rec){
    const {img,stage}=rec;
    if(!stage||!img.naturalWidth||!img.naturalHeight)return;
    const style=getComputedStyle(img),[px,py]=style.objectPosition.split(' ').map(parseFloat);
    const w=img.clientWidth,h=img.clientHeight;
    const ratio=img.naturalWidth/img.naturalHeight;
    const width=Math.max(w,h*ratio),height=width/ratio;
    const space=stage.firstChild;
    Object.assign(space.style,{width:width+'px',height:height+'px',
      left:(w-width)*px/100+'px',top:(h-height)*py/100+'px'});
  }
  function stop(rec){
    if(pending.delete(rec)&&!pending.size){
      cancelAnimationFrame(mountFrame);
      mountFrame=null;
    }
    clearTimeout(rec.timer);
    cancelAnimationFrame(rec.raf);
    if(rec.respond){
      rec.holder.removeEventListener('portrait-tap',rec.respond);
      for(const key of ['aria-label','role','tabindex'])rec.holder.removeAttribute(key);
      rec.respond=null;
    }
    rec.wink=null;
    rec.stage?.remove();
    rec.stage=null;
  }
  function start(rec){
    const {img}=rec;
    if(rec.stage||rec.failed||!rec.visible||!img.isConnected||!img.naturalWidth)return;
    pending.add(rec);
    if(mountFrame===null)mountFrame=requestAnimationFrame(mountNext);
  }
  function mountNext(){
    mountFrame=null;
    const rec=pending.values().next().value;
    if(!rec)return;
    pending.delete(rec);
    if(!document.hidden&&root.dataset.portraits==='live'&&rec.visible&&rec.img.isConnected&&rec.img.clientWidth){
      try{pose(rec)}
      catch{stop(rec);rec.failed=true}
    }
    if(pending.size)mountFrame=requestAnimationFrame(mountNext);
  }
  const visibility=new IntersectionObserver(entries=>{
    for(const item of entries){
      const rec=live.get(item.target);
      if(!rec)continue;
      rec.visible=item.isIntersecting;
      if(rec.visible)start(rec);else stop(rec);
    }
  });
  const sizes=new ResizeObserver(entries=>{
    for(const entry of entries){
      const rec=live.get(entry.target);
      if(!rec)continue;
      if(!entry.contentRect.width)stop(rec);
      else if(rec.stage)fit(rec);
      else start(rec);
    }
  });
  const targets='.hero-art,.draft-cover,.seat-preview,.gallery-art,.m-spot,.talk-face,.m-skill-art,.m-result-portrait,.skill-actor,#winShow [data-reaction],.fx-host[data-kind=riichi] .fx-portrait';
  // A redraw does not interrupt the blink of the current discard's actor.
  function reuseSeat(img,holder){
    const selector=holder.matches('.talk-face')?'.talk-face':'.m-spot';
    if(!holder.matches(selector))return;
    for(const [old,rec] of live){
      if(old.isConnected||!rec.stage||old.dataset.portrait!==img.dataset.portrait||!rec.holder.matches(selector))continue;
      if(selector==='.talk-face' && rec.holder.dataset.cue!==holder.dataset.cue)continue;
      visibility.unobserve(old);
      sizes.unobserve(old);
      live.delete(old);
      rec.img=img;
      rec.holder=holder;
      holder.appendChild(rec.stage);
      return rec;
    }
  }
  let hasDraw=false;
  function drawCue(game,active){
    // Tiny seat badges never allocate a canvas. One nod on an actual draw,
    // even if the rack is rebuilt while the player is choosing a discard.
    const drawn=!game.classList.contains('hidden')&&!!game.querySelector('.m-handtile.m-drawn');
    if(drawn&&!hasDraw&&active&&root.dataset.motion==='full'){
      game.querySelector('.m-human .m-avatar')?.animate?.([
        {translate:'0 0'},{translate:'0 1px',offset:.28},
        {translate:'0 -1px',offset:.64},{translate:'0 0'}
      ],{duration:330,easing:'ease-in-out'});
    }
    hasDraw=drawn;
  }
  function refresh(){
    const allowed=!document.hidden&&root.dataset.portraits==='live';
    const game=document.getElementById('game');
    const gallery=document.querySelector('#skillScene[open]')||document.querySelector('#winShow')||document.querySelector('#portraitGallery[open]');
    const scope=gallery||(!document.getElementById('overlay').hidden?document.querySelector('.is-draft #draftFooter'):
      game.classList.contains('hidden')?document.getElementById('lobby'):
      game.querySelector('.m-dialog')||game);
    drawCue(game,allowed&&scope===game);
    const wanted=new Set();
    const images=allowed&&scope?[...scope.querySelectorAll('img[data-portrait]')]:[];
    if(allowed&&scope===game){
      const riichi=document.querySelector('#game[data-riichi-cue]~.fx-host[data-kind=riichi] .fx-portrait img[data-portrait]');
      if(riichi)images.unshift(riichi);
    }
    for(const img of images){
      const holder=img.closest(targets);
      if(!holder||!PORTRAIT_RIGS[img.dataset.portrait])continue;
      wanted.add(img);
      if(!live.has(img)){
        const rec=reuseSeat(img,holder)||{holder,img};
        live.set(img,rec);
        visibility.observe(img);sizes.observe(img);
      }
    }
    for(const [img,rec] of live){
      if(wanted.has(img))continue;
      visibility.unobserve(img);sizes.unobserve(img);stop(rec);live.delete(img);
    }
  }
  // Observe only screen changes. Discard highlights, animations and log updates
  // must not restart breathing or force layout on every frame.
  const changes=new MutationObserver(list=>{
    for(const item of list){
      if(item.type==='attributes'||item.target===document.getElementById('game')||
          item.target.id==='draftFooter'||item.target===document.getElementById('cards')||item.target.matches?.('.gallery-art')||
          // Pinning a lobby host can replace the image without redrawing the seats.
          (item.target.matches?.('.hero-art')&&[...item.addedNodes].some(n=>n.matches?.('picture,img[data-portrait]')))||
          [...item.addedNodes,...item.removedNodes].some(n=>n.id==='portraitGallery'||n.id==='skillScene'||n.id==='winShow'||n.dataset?.kind==='riichi')){
        refresh();break;
      }
    }
  });
  changes.observe(root,{attributes:true,attributeFilter:['data-portraits','data-motion']});
  changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']});
  document.addEventListener('load',e=>{
    const rec=live.get(e.target);
    if(rec)rec.stage ? fit(rec) : start(rec);
  },true);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();

// Web builds fetch only the chosen language. Offline builds include both packs.
const SkillAudio=(()=>{
  const embedded=/*__CLIPS__*/null;
  const cache=new Map();
  let serial=0,speaking=null,sample=null;
  function voiceKey(id){
    return (app.preferences.voiceLanguage==='ja'?'voice-ja/':'voice/')+id;
  }
  async function bytes(key){
    if(embedded)return Uint8Array.from(atob(embedded[key]),c=>c.charCodeAt(0)).buffer;
    const response=await fetch('assets/'+key+'.mp3');
    if(!response.ok)throw Error('Voice unavailable');
    return response.arrayBuffer();
  }
  function clip(ctx,key){
    if(cache.has(key)){
      const task=cache.get(key);
      cache.delete(key);cache.set(key,task);
      return task;
    }
    if(cache.size>=10)cache.delete(cache.keys().next().value);
    const task=bytes(key).then(data=>new Promise((ok,fail)=>ctx.decodeAudioData(data,ok,fail)))
      .catch(()=>{if(cache.get(key)===task)cache.delete(key);return null;});
    cache.set(key,task);
    return task;
  }
  function prepare(ids){
    if(!app.preferences.voice||!app.preferences.sfx)return;
    const ctx=app.audioContext();
    if(ctx)for(const id of ids)clip(ctx,voiceKey(id));
  }
  // A preview may wait briefly before raising its curtain. Live turns never wait.
  function ready(id){
    if(!app.preferences.voice||!app.preferences.sfx)return Promise.resolve();
    const ctx=app.audioContext();
    if(!ctx)return Promise.resolve();
    let timer;
    const limit=new Promise(resolve=>{timer=setTimeout(resolve,1600);});
    return Promise.race([clip(ctx,voiceKey(id)),limit]).finally(()=>clearTimeout(timer));
  }
  function endSample(status){
    const update=sample;
    sample=null;
    update?.(status);
  }
  function stop(){
    serial++;
    if(typeof SkillSound!=='undefined')SkillSound.stop();
    endSample('idle');
    if(!speaking)return;
    const {source,gain,ctx}=speaking;
    speaking=null;
    try{
      gain.gain.setTargetAtTime(0,ctx.currentTime,.008);
      source.stop(ctx.currentTime+.036);
    }catch{}
  }
  function speak(ctx,buffer,delay){
    const gain=ctx.createGain(),source=ctx.createBufferSource();
    source.buffer=buffer;
    // Web Audio changes pitch with playback rate. Keep the exact recorded
    // delivery in auditions, gallery previews and both match speeds.
    source.playbackRate.value=1;
    gain.gain.value=.79;
    source.connect(gain);gain.connect(ctx.destination);
    source.onended=()=>{
      source.disconnect();gain.disconnect();
      if(speaking?.source===source){
        speaking=null;
        endSample('idle');
      }
    };
    if(typeof RoomMusic!=='undefined')RoomMusic.duck(buffer.duration+delay+.1);
    source.start(ctx.currentTime+delay);
    speaking={ctx,source,gain};
  }
  // Settings auditions are voice-only. They can be stopped even during a fetch.
  async function audition(id,update){
    if(sample){stop();return;}
    stop();
    const ctx=app.audioContext();
    if(!ctx||!app.preferences.voice){update('error');return;}
    const stamp=serial,key=voiceKey(id);
    sample=update;
    update('loading');
    const buffer=await clip(ctx,key);
    if(stamp!==serial)return;
    if(document.hidden||voiceKey(id)!==key||!app.preferences.sfx||!app.preferences.voice){stop();return;}
    if(!buffer){endSample('error');return;}
    try{
      speak(ctx,buffer,0);
      update('playing');
    }catch{endSample('error');}
  }
  function play(character,{speed=1,blocked=false,hold}={}){
    stop();
    const ctx=app.audioContext();
    if(!ctx||document.hidden)return;
    const voiced=app.preferences.voice, stamp=serial, start=performance.now();
    if(typeof RoomMusic!=='undefined')RoomMusic.duck(2.3);
    try{SkillSound.play(ctx,character,{speed,blocked:!!blocked,voiced});}catch{}
    if(!voiced)return;
    const key=voiceKey(character.id);
    clip(ctx,key).then(buffer=>{
      if(!buffer||stamp!==serial||document.hidden||!app.preferences.sfx||!app.preferences.voice||key!==voiceKey(character.id))return;
      const elapsed=(performance.now()-start)/1000;
      // A late fetch must not rewind the cut-in or play over the next turn.
      if(elapsed>.48||!Number.isFinite(buffer.duration)||buffer.duration<=0||buffer.duration>3.5)return;
      // Shorten the lead-in and the tail in fast mode, not the line itself.
      const fast=speed===2,delay=Math.max(0,(fast ? .075 : .105)-elapsed);
      speak(ctx,buffer,delay);
      hold?.(Math.ceil(1000*(delay+buffer.duration+(fast ? .055 : .085))));
    }).catch(()=>{}); // Caption and the instrumental cue still work without a decoder.
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
  return {prepare,ready,play,audition,stop};
})();

// Original miniature scores. One cell per eighth note, 1–9 are scale degrees,
// "-" sustains the previous note, "." leaves space. Chords use the same key.
// The accompaniment plays chord intervals (1, 3, 5, 7), not absolute pitches.
const RoomMusic=(()=>{
  const songs={
    sakura:{
      title:'樱风手帖',key:62,bpm:82,lead:'felt',back:'harp',air:[1050,.009],
      chords:'1563412536452511',pattern:'.153.351',
      tune:'3-5-6-53 2--.5-32 1-3-6--5 3---..23 4-6-8-96 5--.3--1 2-4-6-54 2---..12 '+
        '3--5.7-5 6-8-9--8 6-4-1-46 5---..32 4--.6-43 2-5-7-92 3-2-1--- ....5-32'
    },
    clubroom:{
      title:'放课后圆舞曲',key:58,bpm:98,lead:'reed',back:'felt',air:[630,.009],
      chords:'1436251516432511',pattern:'..3.5.',
      tune:'5--321 6---.4 3-5-7- 6--.31 2-4-6- 7---.2 3-5-8- 7--.65 '+
        '8--.35 6-8-9- 6--.41 3---.5 4-3-2- 7--.92 1----- ..1-3-'
    },
    rain:{
      title:'玻璃雨',key:63,bpm:66,lead:'tine',back:'felt',air:[2050,.012],
      chords:'6245362563412456',pattern:'.3.7..5.',swing:.19,
      tune:'..3--.53 4---..24 6--.8-76 5---.... .7-53--. 1---..31 2-.4.6-5 2---..32 '+
        '1--.3--5 7--..3-- 6---.4-6 5---3--. 4--.2-34 6--8.6-4 5---..23 1-------'
    },
    lodge:{
      title:'山间萤火',key:55,bpm:91,lead:'flute',back:'harp',air:[1420,.008],
      chords:'6154612561454251',pattern:'15.35.',
      tune:'6--.53 5-3.12 5--.32 1---.. 3-56-- 8-9.85 6--.21 2----- '+
        '6-8.96 5--.31 6--.86 5--.32 1-4.68 9--.64 5-2.32 1-----'
    },
    snow:{
      title:'初雪来信',key:56,bpm:72,lead:'glass',back:'tine',air:[380,.015],
      chords:'1325412543612511',pattern:'.1.5.7',
      tune:'8---75 3---.. .4-62- 5---32 1-4-6- 5---.3 2-6-4- 2----- '+
        '6--.48 7-5-3- 6---.3 5--.31 4-6-9- 7---52 3-2-1- --....'
    },
    arena:{
      title:'决胜之夏',key:60,bpm:108,lead:'bow',back:'felt',air:[540,.014],
      chords:'6451632545612351',pattern:'1.53.153',
      tune:'3-3.6--8 6-4.1--- 2-5-7-95 8---..53 6.68.9-8 7---5-3- 4-2.4-6- 5---..32 '+
        '4--61-46 5--72-57 8--9.6-3 5---.3-1 2-46.9-6 7--.3-57 9-7-5-2- 1-----..'
    }
  };
  function room(){
    const id=document.documentElement.dataset.room;
    return Object.hasOwn(songs,id)?id:'sakura';
  }
  const scale=[0,2,4,5,7,9,11];
  const pitch=(key,n)=>key+12*Math.floor(n/7)+scale[n%7];
  const hz=midi=>440*2**((midi-69)/12);

  // Attack, decay, relative harmonics. A second, shorter voice on the lead
  // lets the brighter partials die away before the body of each note.
  const voices={
    felt: [.009,1.6,1,.42,.18,.06,.038,.02],
    harp: [.005,.94,1,.29,.27,.09,.025,.03],
    reed: [.075,1.9,1,.08,.34,.03,.09],
    tine: [.012,2.2,1,.16,.06,.02,.05],
    flute:[.095,2.6,1,.16,.045,.01],
    glass:[.019,1.9,1,.05,.12,.01,.025],
    bow:  [.085,2.7,1,.38,.27,.16,.07,.03],
    bass: [.026,1.9,1,.56,.17,.078,.01]
  };
  const banks=new WeakMap();
  function bank(ctx){
    if(!banks.has(ctx))banks.set(ctx,{});
    return banks.get(ctx);
  }
  function timbre(ctx,name){
    const cache=bank(ctx);
    if(!cache[name]){
      const harmonics=new Float32Array([0,...voices[name].slice(2)]);
      cache[name]=ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics);
    }
    return cache[name];
  }
  function noise(ctx){
    const cache=bank(ctx);
    if(!cache.noise){
      const buffer=ctx.createBuffer(1,32000,16000),data=buffer.getChannelData(0);
      let seed=3011;
      for(let i=0;i<data.length;i++){
        seed=(Math.imul(seed,1664525)+1013904223)>>>0;
        data[i]=seed/2147483648-1;
      }
      cache.noise=buffer;
    }
    return cache.noise;
  }

  const layers={music:null,ambience:null},positions=new Map();
  let unlocked=false,away=false,playing=false,final=false,riichi=0,duckUntil=0;
  function start(ctx,id,music){
    const song=songs[id],bars=song.tune.split(' '),meter=song.pattern.length;
    const sources=new Set(),mix=ctx.createGain(),level=ctx.createGain(),focus=ctx.createGain();
    mix.connect(level).connect(focus).connect(ctx.destination);
    level.gain.value=0;
    // One quiet early reflection, shared by all instruments.
    const echo=ctx.createDelay(1),send=ctx.createGain();
    echo.delayTime.value=9/song.bpm;
    send.gain.value=.14;
    echo.connect(send).connect(mix);
    function channel(pan){
      const node=ctx.createStereoPanner?.()||ctx.createGain();
      if(node.pan)node.pan.value=pan;
      node.connect(mix);
      node.connect(echo);
      return node;
    }
    const left=channel(-.24),right=channel(.21);
    let step=music?(positions.get(id)||0):0;
    let timer,next=ctx.currentTime+.035,stopping=false,volume=0;
    function dispose(){
      for(const node of [left,right,echo,send,mix,level,focus])node.disconnect();
    }
    function add(source,amp,t,end,extra){
      sources.add(source);
      source.onended=()=>{
        sources.delete(source);
        source.disconnect();
        amp.disconnect();
        extra?.disconnect();
        if(!sources.size&&stopping)dispose();
      };
      source.start(t);
      if(end)source.stop(end);
    }
    function tone(t,freq,length,gain,attack,wave,to,channel=right){
      const osc=ctx.createOscillator(),env=ctx.createGain();
      if(wave)osc.setPeriodicWave(timbre(ctx,wave));
      osc.frequency.value=freq;
      if(to){
        osc.frequency.setValueAtTime(freq,t);
        osc.frequency.exponentialRampToValueAtTime(to,t+length);
      }
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(gain,t+attack);
      if(wave){
        const held=attack>.06;
        env.gain.exponentialRampToValueAtTime(gain*(held ? .54 : .12),t+length*(held ? .64 : .54));
      }
      env.gain.exponentialRampToValueAtTime(.00001,t+length);
      osc.connect(env).connect(channel);
      add(osc,env,t,t+length+.01);
    }
    function play(t,midi,voice,duration,gain,solo=false){
      const [attack,decay]=voices[voice],freq=hz(midi);
      const length=Math.min(decay,duration+.36);
      tone(t,freq,length,gain,attack,voice,null,solo?right:left);
      if(solo){
        const sustained=attack>.06;
        const ratio=sustained?1.003:voice==='glass'?2.714:voice==='tine'?3.02:2.008;
        tone(t+.004,freq*ratio,sustained?length:.34,gain*(sustained ? .29 : .17),attack,null,null,left);
      }
    }
    function weather(){
      const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
      const [freq,gain]=song.air;
      src.buffer=noise(ctx);
      src.loop=true;
      filter.type='bandpass';
      filter.frequency.value=freq;
      filter.Q.value=id==='rain' ? .48 : .85;
      amp.gain.value=gain;
      src.connect(filter).connect(amp).connect(mix);
      add(src,amp,ctx.currentTime,null,filter);
    }
    function outside(t,bar){
      if(id==='rain'){
        tone(t+.09*(bar%5),830+(bar*137)%450,.18,.005,.004,null,620);
        tone(t+.65,1410,.1,.0025,.003,null,1050);
      }else if(id==='sakura'&&bar%5===1){
        tone(t,1630,.35,.005,.038,null,2290);
        tone(t+.24,2100,.31,.0035,.015,null,1460);
      }else if(id==='lodge'&&bar%4===1){
        for(let j=0;j<3;j++)tone(t+j*.11,2840,.12,.002,.026,null,3230);
      }else if(id==='clubroom'&&bar%7===3){
        tone(t,1180,.6,.003,.07,null,890);
      }else if(id==='snow'||id==='arena'){
        const wind=ctx.createBufferSource(),amp=ctx.createGain(),filter=ctx.createBiquadFilter();
        wind.buffer=noise(ctx);
        wind.loop=true;
        filter.type='bandpass';
        filter.frequency.value=id==='snow'?230:840;
        amp.gain.setValueAtTime(0,t);
        amp.gain.linearRampToValueAtTime(.023,t+1.2);
        amp.gain.linearRampToValueAtTime(0,t+3.1);
        wind.connect(filter).connect(amp).connect(mix);
        add(wind,amp,t,t+3.11,filter);
      }
    }
    function arrange(t,bar,i,beat){
      const b=bar%bars.length,root=Number(song.chords[b])-1,key=song.key;
      const chord=degree=>pitch(key-12,root+degree-1);
      // The bridge thins the melody and reverses the picking pattern. The
      // return switches soloists. Phrasing varies over a 48-bar cycle.
      const section=Math.floor(bar/bars.length)%3;
      const voice=section===2?song.back:song.lead;
      const accent=(1+.075*Math.sin(step*1.71))*(playing ? .81 : 1);
      const lead=Number(bars[b][i]);
      if(lead&&(section!==1||b%4>=2||riichi)){
        let held=1;
        while(bars[b][i+held]==='-')held++;
        const level=voices[voice][0]>.06 ? .048 : .066;
        play(t+.012,pitch(key,lead-1),voice,beat*held,level*accent,true);
      }
      const pick=Number(song.pattern[section===1?meter-i-1:i]);
      if(pick)play(t+.017,chord(pick),song.back,beat*2,.029*accent);
      if(!i){
        play(t,chord(1)-12,'bass',beat*meter,.055*accent);
        if(section!==0||final)play(t+.03,chord(3),'bow',beat*meter,.023*accent);
      }
      if(i===meter/2&&(playing||id==='arena')){
        play(t,chord(5)-12,'bass',beat*2,.032*accent);
      }
      // An extra low ostinato enters in the last round. Riichi adds a
      // heartbeat, then an answering offbeat for multiple declarations.
      if((final||riichi)&&i%2===1)play(t,chord(i%4===1?1:5),'harp',.21,.023*accent);
      if(riichi&&(!i||i===meter/2||(riichi>1&&i===meter-1))){
        tone(t,101,.32,.065,.008,null,48);
      }
    }
    function tick(){
      if(stopping||ctx.state==='closed')return;
      if(ctx.state==='suspended'||ctx.state==='interrupted'){
        ctx.addEventListener('statechange',tick,{once:true});
        return;
      }
      const now=ctx.currentTime;
      // Never "catch up" a long main-thread stall by firing a burst of notes.
      if(next<now)next=now+.015;
      const tempo=music?(final?5:0)+Math.min(2,riichi)*6:0;
      const beat=30/(song.bpm+tempo);
      const i=step%meter,bar=Math.floor(step/meter);
      if(music)arrange(next,bar,i,beat);
      else outside(next,bar);
      step+=music?1:meter;
      next+=music?beat*(1+(song.swing||0)*(i%2?-1:1)):beat*meter;
      timer=setTimeout(tick,Math.max(12,(next-ctx.currentTime-.15)*1000));
    }
    function setVolume(value){
      if(volume===value)return;
      const now=ctx.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(value,now,volume ? .03 : .09);
      volume=value;
    }
    function duck(seconds){
      const now=ctx.currentTime;
      focus.gain.cancelScheduledValues(now);
      focus.gain.setTargetAtTime(.24,now,.023);
      focus.gain.setTargetAtTime(1,now+seconds,.23);
    }
    function stop(fade){
      clearTimeout(timer);
      stopping=true;
      ctx.removeEventListener('statechange',tick);
      if(music)positions.set(id,step%(bars.length*meter*3));
      const now=ctx.currentTime;
      level.gain.cancelScheduledValues(now);
      level.gain.setTargetAtTime(0,now,fade/6);
      for(const source of sources)source.stop(now+fade);
      if(!sources.size||ctx.state!=='running')dispose();
    }
    if(!music)weather();
    tick();
    return {ctx,id,stop,setVolume,duck};
  }

  function sync(){
    const prefs=app.preferences;
    const {sfx,musicVolume}=prefs;
    const volume=Math.min(100,Math.max(0,Number(musicVolume)||0))/100;
    const enabled=unlocked&&sfx&&volume&&!away&&!document.hidden;
    const id=room();
    // Independent clocks let the ambience toggle without restarting the tune.
    for(const name of Object.keys(layers)){
      const wanted=enabled&&prefs[name];
      let layer=layers[name];
      if(layer&&(!wanted||layer.id!==id)){
        layer.stop(wanted ? .32 : .045);
        layers[name]=layer=null;
      }
      if(!wanted)continue;
      if(!layer){
        const ctx=app.audioContext();
        if(!ctx||ctx.state==='closed')continue;
        layers[name]=layer=start(ctx,id,name==='music');
        if(duckUntil>ctx.currentTime)layer.duck(duckUntil-ctx.currentTime);
      }
      layer.setVolume(volume);
    }
  }
  function duck(seconds=2.5){
    for(const layer of Object.values(layers))if(layer){
      const now=layer.ctx.currentTime;
      duckUntil=Math.max(duckUntil,now+seconds);
      layer.duck(duckUntil-now);
    }
  }
  function setTable(state){
    playing=!!state&&state.phase!=='over'&&state.phase!=='result';
    final=playing&&state.roundIndex===(state.mode==='team'?4:3);
    riichi=playing?state.players.filter(p=>p.riichi).length:0;
  }
  function unlock(){
    if(unlocked&&(layers.music||layers.ambience)?.ctx.state==='suspended')app.audioContext();
    if(unlocked)return;
    unlocked=true;
    sync();
  }
  for(const event of ['click','keydown','touchend'])document.addEventListener(event,unlock,true);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{away=true;sync()});
  window.addEventListener('pageshow',()=>{away=false;sync()});
  return {sync,setTable,title:()=>songs[room()].title,duck};
})();

(() => {
  const opener = document.getElementById('openInstall');
  const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let promptEvent;
  let service;
  let busy = false;
  let ready = false;
  let status = '正在检查离线资源…';

  function register() {
    if (!service && 'serviceWorker' in navigator && window.isSecureContext) {
      service = navigator.serviceWorker.register('./sw.js', {updateViaCache: 'none'})
        .then(() => navigator.serviceWorker.ready)
        .catch(() => {
          service = null;
          return null;
        });
    }
    return service;
  }
  // A release is never applied by reloading a hand in progress.
  function updateNotice() {
    if (document.getElementById('versionNotice')) return;
    const bar = document.createElement('aside');
    bar.id = 'versionNotice';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '新版本已就绪<button>刷新体验</button><button>稍后</button>';
    const [reload, dismiss] = bar.querySelectorAll('button');
    reload.onclick = () => location.reload();
    dismiss.onclick = () => bar.remove();
    document.getElementById('lobby').append(bar);
  }
  let controller = navigator.serviceWorker?.controller;
  let loaded = false, firstInstall = !controller;
  function warmVisible() {
    if (!loaded || !controller || !firstInstall) return;
    firstInstall = false;
    const visible = new Set();
    const bg = document.documentElement.style.getPropertyValue('--clubroom');
    const room = bg.match(/^url\("([^"]+)"\)$/);
    if (room) visible.add(room[1]);
    for (const img of document.querySelectorAll('#cards img[data-portrait], .hero-art img[data-portrait]')) {
      if (img.complete && img.naturalWidth) visible.add(img.currentSrc || img.src);
    }
    controller.postMessage({visible:[...visible]});
  }
  navigator.serviceWorker?.addEventListener('controllerchange', () => {
    const previous = controller;
    controller = navigator.serviceWorker.controller;
    if (!controller) return;
    if (previous) updateNotice();
    else warmVisible();
  });
  window.addEventListener('load', () => {
    loaded = true;
    register();
    // A first install on a slow connection can finish before window.load.
    warmVisible();
  }, {once:true});

  function refresh() {
    const panel = document.getElementById('offlinePanel');
    if (!panel) return;
    const download = panel.querySelector('#cacheArt');
    download.disabled = busy || ready || !service;
    download.textContent = ready ? '已备好离线资源' : busy ? '处理中…' : '缓存全部素材';
    panel.querySelector('#cacheStatus').textContent = status;
    panel.querySelector('#installApp').hidden = !promptEvent || installed();
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let hint = ios ? '在 Safari 的分享菜单中选择「添加到主屏幕」。'
      : '在支持安装的浏览器菜单中选择「安装应用」或「添加到主屏幕」。';
    if (installed()) hint = '已从主屏幕或桌面启动。';
    else if (promptEvent) hint = '安装后可以从主屏幕或桌面直接打开。';
    panel.querySelector('#installHint').textContent = hint;
  }
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    refresh();
  });

  async function checkArt(download) {
    if (busy) return;
    busy = true;
    status = download ? '正在准备离线素材…' : '正在检查离线资源…';
    const registration = register();
    refresh();
    const channel = new MessageChannel();
    let timer;
    function finish(message) {
      clearTimeout(timer);
      channel.port1.close();
      busy = false;
      status = message;
      refresh();
    }
    function armTimeout() {
      clearTimeout(timer);
      timer = setTimeout(() => finish('检查超时，请联网后重试，或下载独立离线版。'), 30000);
    }
    armTimeout();
    const worker = (await registration)?.active;
    if (!busy) return;
    if (!worker) {
      finish('当前浏览器无法启用离线缓存。可下载独立离线版，直接打开游玩。');
      return;
    }
    channel.port1.onmessage = ({data}) => {
      if (data.error) {
        finish('无法写入缓存，请检查浏览器的存储权限。');
      } else if (data.finished) {
        ready = data.done === data.total;
        const incomplete = download ? '有素材下载失败，点击重试可继续。' : '其余素材会在用到时下载。';
        finish(ready ? '全部素材已就绪，可断网打开游戏。'
          : '已缓存 ' + data.done + ' / ' + data.total + ' 项。' + incomplete);
      } else {
        armTimeout();
        status = '正在缓存 ' + data.done + ' / ' + data.total + ' 项';
        refresh();
      }
    };
    try {
      worker.postMessage(download ? 'art-download' : 'art-status', [channel.port2]);
    } catch {
      finish('游戏刚刚更新，请重新打开此面板。');
    }
  }

  opener.addEventListener('click', () => {
    app.showSheet('安装与缓存', '<div id="offlinePanel">' +
      '<div class="guide-entry"><strong>添加到桌面</strong><p id="installHint"></p></div>' +
      '<button class="btn-glass sheet-cta" id="installApp" hidden>安装雀一下</button>' +
      '<div class="guide-entry"><strong>离线游玩</strong><p>保存全部角色立绘、中日双语配音、六套场景和手部素材，约 4.1 MB。</p>' +
      '<p id="cacheStatus" role="status"></p></div>' +
      '<button class="btn-gold sheet-cta" id="cacheArt">缓存全部素材</button>' +
      '<a class="offline-download" href="./offline.html" download>下载独立离线版 HTML</a></div>',
      'install', opener);
    document.getElementById('cacheArt').onclick = () => checkArt(true);
    document.getElementById('installApp').onclick = async () => {
      if (!promptEvent) return;
      const prompt = promptEvent;
      promptEvent = null;
      refresh();
      await prompt.prompt();
    };
    refresh();
    checkArt(false);
  });
})();

window.arrival('game');