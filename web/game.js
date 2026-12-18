window.onlineArt=true;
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
  // A missed draw can still help plan this discard. Use only the owner's hand
  // and visible tiles, with the role's specialty breaking efficiency ties.
  function missAdvice(s,i){
    const p=s.players[i],seen=seenCounts(s,i),dora=unique(s.dora.map(Rules.nextDora));
    const copies=(hand,t)=>hand.filter(tile=>tile===t).length;
    const targets=hand=>{
      if(p.character==='kuro')return hand.filter(t=>dora.includes(t));
      return unique(hand).filter(t=>{
        if(seen[t]===4)return false;
        if(p.character==='sumiyo')return t>=27&&copies(hand,t)===1;
        return (t>=27||t%9===0||t%9===8)&&copies(hand,t)===2;
      });
    };
    const rows=choices(s,i);
    for(const row of rows)row.targets=targets(row.h);
    const best=rows.sort((a,b)=>a.shanten-b.shanten||b.ukeire-a.ukeire||b.targets.length-a.targets.length)[0];
    const {tile,shanten,ukeire}=best;
    const remaining=tiles=>tiles.map(t=>tileName(t)+'×'+(4-seen[t])).join('、');
    let detail;
    if(p.character==='kuro')detail='明宝牌未见张数 '+remaining(dora);
    else if(p.character==='sumiyo')detail=best.targets.length?'字牌配对余张 '+remaining(best.targets):'没有可补对的单张字牌';
    else detail=best.targets.length?'幺九对子可补刻 '+remaining(best.targets):'没有可补刻的幺九对子';
    const status=shanten===0?'听牌':shanten+' 向听';
    return {intel:'建议打'+tileName(tile)+'，'+status+'，有效牌 '+ukeire+' 张。'+detail+'。',hint:{tile,shanten,ukeire}};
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
      const routes=tenpaiChoices(s,i);
      const narrow=routes.slice().sort((a,b)=>a.remaining-b.remaining || +a.furiten-+b.furiten || b.highest-a.highest)[0];
      const wide=routes.sort((a,b)=>+a.furiten-+b.furiten || b.remaining-a.remaining || b.highest-a.highest)[0];
      const describe=e=>'打'+tileName(e.tile)+'听'+e.outs.map(tileName).join('、')+'（未见 '+e.remaining+' 张'+(e.furiten?'，振听':'')+'）';
      const canBoost=narrow.remaining<=3 && s.wall.length>0;
      const advice=canBoost && !narrow.furiten && narrow.remaining*3>=wide.remaining ? narrow : wide;
      let intel=describe(narrow)+(canBoost?'，下次普通摸牌从山顶三张找自摸。':'。');
      if(narrow.tile!==wide.tile)intel+='另可'+describe(wide)+'。';
      return {intel,hint:{tile:advice.tile},narrowTile:canBoost?narrow.tile:null};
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
  return {can,cast,skillReason,missAdvice};
})();

const Game = (() => {
  const cast = ROSTER.map(c=>c.id);
  const names = Object.fromEntries(ROSTER.map(c=>[c.id,c.name]));
  const titles = Object.fromEntries(ROSTER.map(c=>[c.id,c.skill]));
  const tactical = new Set(['hisa','mako','mihoko','teru','sumire','toki','ryuuka','tomoe','haru','sera','hiroe','kyouko','yuuko',
    'shiromi','kurumi','tomoki','hiroko','miharu']);
  const drawPowers = {saki:4,hisa:3,yuuki:3,koromo:4,kana:5,kuro:6,yuu:5,komaki:5,hatsumi:3,kasumi:5,arata:5,kinue:4,suzu:4,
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
  function note(s,str){s.log.push(str)}
  const schools=Object.fromEntries(ROSTER.map(c=>[c.id,c.school]));
  const stages=['先锋战','次锋战','中坚战','副将战','大将战'];
  const stageName=s=>s.mode==='team'?stages[s.roundIndex]:'东'+['一','二','三','四'][s.roundIndex]+'局';
  const school=(s,i)=>schools[s.players[i].character];
  function teamLineups(teams){
    if(teams==null){
      teams=[...new Set(Object.values(schools))].slice(0,4).map(name=>cast.filter(id=>schools[id]===name));
    }
    const seen=new Set();
    if(!Array.isArray(teams)||teams.length!==4)throw Error('请选择四所学校');
    return teams.map(team=>{
      const name=Array.isArray(team)&&schools[team[0]];
      if(!name||seen.has(name)||team.length!==5||new Set(team).size!==5||
        !team.every(id=>cast.includes(id)&&schools[id]===name))throw Error('每校须安排五名不同的本校雀士，四校不能重复');
      seen.add(name);
      return team.slice();
    });
  }
  // Separate match identity from the reproducible shuffle. A seed challenge is a new match.
  function newId(){
    return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12);
  }
  function seedHash(text){
    let hash=2166136261;
    for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
    return hash>>>0;
  }
  function random(s){
    if(s.rng==null)return Math.random();
    s.rng=(s.rng+0x6d2b79f5)>>>0;
    let n=s.rng;
    n=Math.imul(n^(n>>>15),n|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/4294967296;
  }
  function optionsFor(s){
    return {mode:s.mode,randomStart:s.randomStart,skills:s.skills,
      difficulty:s.difficulty||'advanced',skillMode:s.skillMode||(s.skills?'classic':'standard'),
      seed:s.seed||'',characters:s.players.map(p=>p.character),teams:s.teams?.map(ids=>ids.slice())};
  }
  function start(opts={}) {
    const mode=['east','team'].includes(opts.mode)?opts.mode:'single';
    const teams=mode==='team'?teamLineups(opts.teams):undefined;
    const roster=teams?teams.map(team=>team[0]):lineup(opts);
    const randomStart=mode!=='east' && opts.randomStart===true;
    const skillMode=['standard','classic','super'].includes(opts.skillMode)?opts.skillMode:
      opts.skills===false?'standard':'classic';
    const difficulty=['casual','advanced','expert'].includes(opts.difficulty)?opts.difficulty:'advanced';
    const seed=String(opts.seed??'').trim().slice(0,64)||newId();
    const s={version:1,matchId:newId(),mode,teams,skillMode,skills:skillMode!=='standard',
      difficulty,seed,rng:seedHash(seed),randomStart,roundIndex:0,honba:0,sticks:0,
      players:roster.map(character=>({character,score:teams?100000:25000,winStreak:0})),roundHistory:[],log:[]};
    s.initialDealer=randomStart?Math.floor(random(s)*4):0;
    s.dealer=s.initialDealer;
    setup(s);return s;
  }
  function setup(s){
    cache.delete(s);
    s.reviewFrames=[];
    delete s.manualOrder;
    if(s.mode==='team'){
      s.players.forEach((p,i)=>{
        p.character=s.teams[i][s.roundIndex];
        p.winStreak=0;
      });
    }
    s.handStartScores=s.players.map(p=>p.score);
    // One shuffle per round, independent of how many skill or AI choices preceded it.
    if(s.seed)s.rng=seedHash(s.seed+'|'+s.roundIndex+'|'+s.honba);
    const deck=Array.from({length:136},(_,i)=>Math.floor(i/4));
    for(let i=135;i>0;i--){const j=Math.floor(random(s)*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    const dead=deck.splice(-14);
    s.rinshan=dead.slice(0,4); s.ind=[];s.ura=[];
    for(let i=4;i<14;i+=2){s.ind.push(dead[i]);s.ura.push(dead[i+1])}
    s.dora=s.ind.slice(0,1);s.deadUsed=[];s.kans=[];s.interrupted=false;s.pending=null;
    s.lastDiscard=null;s.phase='draw';s.turn=s.dealer;s.result=null;s.log=[];
    for(const p of s.players){
      Object.assign(p,{hand:sort(deck.splice(-13)),calls:[],river:[],riichi:false,doubleRiichi:false,
        ippatsu:false,furiten:false,riichiFuriten:false,missedWait:null,skillUsed:false,armed:false,drawn:null,
        passiveIntel:null,passiveHint:null,passiveHits:0,passiveDraw:false,passiveVeil:false,
        skillStatus:null,junChoice:false,narrowTile:null,
        rinshanDraw:false,drawEffect:null,drawCount:0,hint:null,intel:null,veiled:false,ward:false,wardTarget:null,focusSuit:null,forbid:[]});
    }
    s.wall=deck;note(s,stageName(s)+'开局 · '+names[s.players[s.dealer].character]+'坐庄');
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
  function drawPreference(s,i,active,rinshan){
    const p=s.players[i],counts=count(p.hand);
    switch(p.character){
      case 'saki':return rinshan?()=>0:t=>counts[t]===3?0:-1;
      case 'haru':return t=>counts[t]===1?0:-1;
      case 'yuuki':{
        if(active)return ()=>0;
        const before=Rules.shanten(p.hand,p.calls);
        return t=>Rules.shanten(p.hand.concat(t),p.calls)<before?0:-1;
      }
      case 'kuro':{
        const bonuses=s.dora.map(Rules.nextDora);
        return t=>bonuses.includes(t)?0:-1;
      }
      case 'yuu':return t=>warm(t)?0:-1;
      case 'komaki':return t=>terminal(t)&&!counts[t]?0:-1;
      case 'kasumi':{
        const suit=active?p.focusSuit:dominantSuit(p);
        return t=>Math.floor(t/9)===suit?0:-1;
      }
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
  function dominantSuit(p){
    const counts=[0,0,0];
    for(const tile of p.hand.concat(p.calls.flatMap(m=>m.tiles))){
      if(tile<27)counts[Math.floor(tile/9)]++;
    }
    return counts.indexOf(Math.max(...counts));
  }

  // Passive timing is deterministic, so saving or replaying cannot reroll a perk.
  // A fired active power uses its own window and takes precedence on that draw.
  function passiveWindow(s,i,rinshan){
    const p=s.players[i],turn=p.drawCount+1;
    if(rinshan)return p.character==='saki'?2:0;
    switch(p.character){
      case 'yuuki':return turn===1||turn===3?2:0;
      case 'koromo':
        if(s.wall.length>24)return 0;
        return turn%(s.wall.length<=12?2:3)===0?2:0;
      case 'teru':
        if(turn!==1||!p.winStreak)return 0;
        return p.winStreak>=2?3:2;
      case 'hisa':{
        if(turn%3||Rules.shanten(p.hand,p.calls)!==0)return 0;
        const seen=visible(s,i);
        const remaining=Rules.waits(p.hand,p.calls).reduce((sum,t)=>sum+4-seen[t],0);
        return remaining>0&&remaining<=3?2:0;
      }
      case 'kana':return turn%4===0&&s.players.some(o=>o.score>=p.score+8000)?2:0;
      case 'hatsumi':return turn%(seatWind(s,i)===3?2:3)===0?2:0;
      case 'suzu':return [6,10,14].includes(turn)?2:0;
      case 'izumi':return turn===2||turn===4?2:0;
      case 'takami':return [6,9,12,15].includes(turn)?2:0;
      case 'komaki':return closed(p)&&turn%3===0?2:0;
      case 'aislinn':return closed(p)&&turn%4===0?2:0;
      case 'haru':case 'kaori':return !p.calls.length&&turn%4===0?2:0;
      case 'toyone':return turn%3===0&&s.players.some(o=>o.riichi)?2:0;
      case 'seiko':return !closed(p)&&turn%4===0?2:0;
      case 'seika':return turn%3===0&&s.players.some(o=>o.score>p.score)?2:0;
      case 'kuro':case 'arata':case 'kinue':case 'sumiyo':
        return turn%3===0?2:0;
      case 'saki':case 'yuu':case 'kasumi':case 'mutsuki':
        return turn%4===0?2:0;
      default:return 0;
    }
  }
  const passiveAdviceTurns={
    mako:3,mihoko:5,sumire:4,toki:5,ryuuka:6,tomoe:3,sera:3,
    yuuko:3,hiroe:4,kyouko:4,shiromi:5,tomoki:4,hiroko:4,miharu:3
  };
  function passiveAdvice(s,i,afterCall=false){
    const p=s.players[i],id=p.character,turn=p.drawCount;
    if(id==='nodoka'){
      const distance=Rules.shanten(p.hand,p.calls);
      return {intel:distance<0?'和牌形':distance===0?'听牌':'当前 '+distance+' 向听'};
    }
    if(afterCall){
      if(id==='ako')return openAdvice(s,i);
      if(id==='kurumi'&&Tactical.can(s,i))return Tactical.cast(s,i);
      return;
    }
    if(id==='momoko'&&turn===6){
      p.passiveVeil=true;
      return {intel:'本巡舍牌自动隐身，仍可被荣和。'};
    }
    if(id==='touka'&&closed(p)){
      const dora=s.dora.map(Rules.nextDora);
      const held=count(p.hand.concat(p.calls.flatMap(m=>m.tiles)));
      return {intel:'手中明宝牌 '+dora.reduce((total,t)=>total+held[t],0)+' 张'};
    }
    if(id==='sae'){
      const target=sealTarget(s,i);
      if(target!=null)return {intel:'封印首选 '+names[s.players[target].character]};
    }
    if(id==='shizuno'){
      const ready=s.players.filter(o=>o!==p&&o.armed);
      if(ready.length)return {intel:'等待技能摸牌的对手有'+ready.map(o=>names[o.character]).join('、')+'。'};
    }
    if(id==='yumi'&&turn%3===0){
      const threats=s.players.filter(o=>o!==p&&o.riichi);
      if(threats.length){
        const safe=unique(p.hand).filter(t=>threats.every(o=>o.river.some(d=>d.tile===t)));
        return {intel:safe.length?'对所有立直家的现物有'+safe.map(nameTile).join('、')+'。':'手中没有对所有立直家都安全的现物。'};
      }
    }
    if(id==='jun'&&turn%4===0&&s.wall.length)return {intel:'下家预计摸到'+nameTile(s.wall.at(-1))+'。'};
    if(id==='hajime'&&turn%5===0&&s.wall.length)return {intel:'山底是'+nameTile(s.wall[0])+'。'};
    if(id==='satomi'&&turn%5===0&&s.wall.length>=3)return {intel:'山顶第三张是'+nameTile(s.wall.at(-3))+'。'};
    if(id==='awai'&&turn<=3&&s.wall.length){
      const isDora=s.dora.some(t=>Rules.nextDora(t)===s.wall.at(-1));
      return {intel:isDora?'山顶是明宝牌。':'山顶没有明宝牌。'};
    }
    const period=passiveAdviceTurns[id];
    if(period&&turn%period===0&&Tactical.can(s,i))return Tactical.cast(s,i);
  }
  function updatePassive(s,i,afterCall=false){
    const p=s.players[i];
    p.passiveHint=null;
    p.passiveIntel=null;
    if(!s.skills||s.skillMode!=='super')return;
    const advice=passiveAdvice(s,i,afterCall);
    if(!advice&&!p.passiveDraw)return;
    p.passiveHits=(p.passiveHits||0)+1;
    p.passiveIntel=advice?.intel||'特性生效，摸入'+nameTile(p.drawn)+'。';
    p.passiveHint=advice?.hint||null;
  }
  function drawScore(s,i,t,rinshan){
    const p=s.players[i];
    return Rules.score(p.hand.concat(t),p.calls,t,{
      tsumo:true,rinshan,riichi:p.riichi,doubleRiichi:p.doubleRiichi,ippatsu:p.ippatsu,
      seat:seatWind(s,i),round:0,last:!rinshan&&s.wall.length===1,dora:s.dora,
      ura:p.riichi?s.ura.slice(0,s.dora.length):[],
      firstWin:!s.interrupted&&!p.drawCount&&!p.river.length?(s.dealer===i?'tenhou':'chiihou'):null
    });
  }
  function usefulDraw(s,i,candidates,rinshan,preference){
    const p=s.players[i],natural=candidates[0];
    // Never suppress a legal self-draw or give up an immediate improvement.
    if(drawScore(s,i,natural,rinshan))return 0;
    const baseline=Math.max(0,Rules.shanten(p.hand.concat(natural),p.calls));
    let best=0,bestPriority=-1,bestVal=-Infinity;
    for(let k=0;k<candidates.length;k++){
      const t=candidates[k],priority=preference(t);
      if(priority<0||priority<bestPriority)continue;
      const h=p.hand.concat(t),distance=Rules.shanten(h,p.calls);
      if(distance>baseline)continue;
      const win=distance<0&&drawScore(s,i,t,rinshan);
      if(p.character==='hisa'&&!win)continue;
      const v=(win?10000+(p.character==='kana'?win.base:0):0)-distance*100+handShape(h);
      if(priority>bestPriority||v>bestVal){best=k;bestPriority=priority;bestVal=v}
    }
    return best;
  }
  function draw(s,i,rinshan=false){
    if(!s.wall.length){finishDraw(s);return}
    cache.delete(s);
    const p=s.players[i],pile=rinshan?s.rinshan:s.wall;
    let windowSize=0;
    p.drawEffect=null;
    p.passiveDraw=false;
    p.narrowTile=null;
    const active=p.armed&&(p.character==='saki')===rinshan;
    if(active){
      p.armed=false;
      if(blocked(s,i)){
        p.drawEffect='blocked';
        p.skillStatus='blocked';
      }else{
        windowSize=drawPowers[p.character]||1;
        if(p.character==='hatsumi'&&seatWind(s,i)===3)windowSize=6;
        if(p.character==='seiko')windowSize=Math.min(5,2+p.calls.filter(m=>m.type!=='ankan').length);
      }
    }else if(s.skills&&s.skillMode==='super'){
      windowSize=passiveWindow(s,i,rinshan);
    }
    if(windowSize>0){
      const candidates=pile.slice(-windowSize).reverse();
      const offset=usefulDraw(s,i,candidates,rinshan,drawPreference(s,i,active,rinshan));
      const end=pile.length-1;
      const changed=pile[end]!==pile[end-offset];
      [pile[end],pile[end-offset]]=[pile[end-offset],pile[end]];
      if(active){
        p.drawEffect=changed?'applied':'ordinary';
        p.skillStatus=changed?'applied':'missed';
        note(s,names[p.character]+'的「'+titles[p.character]+'」'+(changed?'生效':'照常摸牌'));
      }else p.passiveDraw=changed;
    }
    const tile=pile.pop();
    if(rinshan)s.deadUsed.push(s.wall.shift());
    sort(p.hand);p.hand.push(tile);p.drawn=tile;p.drawCount++;p.rinshanDraw=rinshan;
    p.furiten=false;p.forbid=[];p.hint=null;
    if(!p.ward&&!p.veiled)p.intel=null;
    s.turn=i;s.phase='discard';s.pending=null;
    if(p.drawEffect==='ordinary'&&!p.riichi&&['kuro','sumiyo','kaori'].includes(p.character)
      &&!winScore(s,i,tile,true))Object.assign(p,Tactical.missAdvice(s,i));
    updatePassive(s,i);
  }
  // An empty reason is the game's permission to activate. The table displays the same result.
  function skillReason(s,i){
    return memo(s,'skill-status'+i,()=>{
      const p=s.players[i],id=p.character,n=s.wall.length;
      if(!s.skills)return '本场未启用技能';
      if(s.result||s.phase==='over')return '本局已结束';
      if(p.junChoice)return '请选择山顶牌的去留';
      if(p.passiveVeil)return '特性隐身中 · 待舍牌';
      if(p.ward)return p.wardTarget==null?'结界守护中':'封锁中 · '+names[s.players[p.wardTarget].character];
      if(p.veiled)return '已隐身 · 待舍牌';
      if(p.armed)return id==='saki'?'已发动 · 待开杠':'已发动 · 待摸牌';
      if(p.skillUsed){
        if(p.drawEffect && p.drawn!=null){
          const status={applied:'生效',ordinary:'照常摸牌',blocked:'被结界抵消'}[p.drawEffect];
          if(status)return status+' · 摸入'+nameTile(p.drawn);
        }
        if(p.skillStatus==='blocked')return '已被抵消';
        if(p.skillStatus==='missed')return '已使用 · 未命中';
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
        case 'kana':return s.players.every(o=>o.score>=p.score)&&s.players.some(o=>o.score>p.score)?'':'需处于末位且有人领先';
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
    defender.ward=false;defender.wardTarget=null;defender.skillStatus='applied';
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
  function resolveJun(s,i,bury){
    const p=s.players[i];
    if(bury)s.wall.unshift(s.wall.pop());
    p.junChoice=false;p.skillStatus='applied';
    p.intel=bury?'已将所见牌移至活牌山底。':'已保留山顶的'+nameTile(s.wall.at(-1))+'。';
    note(s,names[p.character]+(bury?'将山顶牌移至山底':'保留山顶牌'));
    cache.delete(s);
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
    else if(id==='jun'){
      p.junChoice=true;
      p.intel='山顶是'+nameTile(s.wall.at(-1))+'。请选择保留或移至山底。';
    }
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
      p.focusSuit=dominantSuit(p);p.armed=true;
      p.intel='一色结界已锁定'+['万','筒','索'][p.focusSuit]+'子，下次普通摸牌时生效。';
    }
    else p.armed=true;
    if(defender)p.skillStatus='blocked';
    else if(p.ward||p.armed||p.junChoice||p.veiled)p.skillStatus='pending';
    else p.skillStatus='applied';
    cache.delete(s);
  }
  function normalOptions(s,i){
    return memo(s,'own'+i,()=>{
      const p=s.players[i],a=[],drawn=p.drawn;
      if(p.junChoice)return [{type:'keepTop'},{type:'sendBottom'}];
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
  function rememberDecision(s,tile,index,declare){
    const p=s.players[0];
    const frames=s.reviewFrames??=[];
    const melds=s.players.map(player=>player.calls.map(m=>({...m,tiles:m.tiles.slice()})));
    const frame={
      kind:declare?'riichi':'discard',turn:p.river.length+1,tile,index,locked:p.riichi,
      hand:p.hand.slice(),forbid:p.forbid.slice(),calls:melds[0],melds,
      rivers:s.players.map(player=>player.river.map(d=>({...d}))),
      dora:s.dora.slice(),riichi:s.players.map(player=>player.riichi)
    };
    // Keep the declaration and the last decision. Never include another player's hand or the wall.
    if(frames.at(-1)?.kind==='discard')frames.pop();
    frames.push(frame);
  }
  function discard(s,i,t,declare,handIndex){
    const p=s.players[i];
    const drawnIndex=p.drawn===null?-1:p.hand.length-1;
    // A tile-only decision (AI or auto-discard) uses the drawn copy when it matches.
    const index=handIndex??(drawnIndex>=0&&p.hand[drawnIndex]===t?drawnIndex:p.hand.indexOf(t));
    if(index<0||p.hand[index]!==t)throw Error('缺少牌');
    const tsumogiri=drawnIndex>=0&&index===drawnIndex;
    if(i===0)rememberDecision(s,t,index,declare);
    p.hand.splice(index,1);sort(p.hand);
    if(p.drawEffect==='ordinary')p.intel=null;
    p.ippatsu=false;p.drawn=null;p.drawEffect=null;p.forbid=[];p.hint=null;p.rinshanDraw=false;
    p.river.push({tile:t,riichi:declare,called:false,tsumogiri});s.lastDiscard={seat:i,tile:t};
    note(s,names[p.character]+(declare?' 立直 · ':' ')+(tsumogiri?'摸切 ':'手切 ')+nameTile(t));
    if(p.veiled)p.skillStatus='applied';
    if(p.narrowTile===t){
      p.armed=true;
      p.skillStatus='pending';
      p.intel='已选窄听，下次普通摸牌优先寻找自摸牌。';
    }
    p.narrowTile=null;
    s.pending={seat:i,tile:t,declare,veiled:!!(p.veiled||p.passiveVeil)};
    p.veiled=false;p.passiveVeil=false;p.passiveDraw=false;p.passiveHint=null;
    p.passiveIntel=s.skills&&s.skillMode==='super'&&p.character==='nodoka'?passiveAdvice(s,i).intel:null;
    s.phase='react';s.turn=i;cache.delete(s);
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
    updatePassive(s,i,true);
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
    s.roundHistory.push({roundIndex:s.roundIndex,honba:s.honba,dealer:s.dealer,characters:s.players.map(p=>p.character),
      title:r.title,detail,scores,delta,sticks:s.sticks});
  }
  function settle(s,r,repeat){
    const p=s.players;
    const team=s.mode==='team';
    r.repeat=!team&&repeat;
    r.final=team?s.roundIndex===stages.length-1:s.mode==='single'||p.some(x=>x.score<0)||
      (s.roundIndex===3&&(!repeat||(r.type==='tsumo'||r.type==='ron'||r.type==='nagashi')&&rankOrder(s)[0]===s.dealer));
    p.forEach((player,i)=>{
      const won=(r.type==='tsumo'||r.type==='ron')&&r.winner===i;
      player.winStreak=won?(player.winStreak||0)+1:0;
    });
    const last=s.reviewFrames?.at(-1);
    if(last?.locked&&r.from!==0)s.reviewFrames.pop();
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
    const decision=s.reviewFrames?.at(-1);
    if(!tsumo&&from===0&&!kan&&decision?.tile===t)decision.kind='dealIn';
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
    const threatened=cpuThreats(s,i).length>0;
    const folding=threatened && lastRound(s) && rankOrder(s)[0]===i;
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
      if(threatened&&(folding||d>0||op.type==='minkan'))continue;
      // Do not give up a closed hand for a speculative open kan.
      if(op.type==='minkan'&&closed(p)&&p.character!=='saki'&&d>0)continue;
      if(op.type==='minkan'&&wouldAbortOnKan(s,i))continue;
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
        sealer.ward=false;sealer.wardTarget=null;sealer.skillStatus='missed';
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
    if(s.mode!=='team'&&(s.result.type==='draw'||s.result.type==='abort'||s.result.repeat))s.honba++;
    else s.honba=0;
    if(!s.result.repeat){s.dealer=nextSeat(s.dealer);s.roundIndex++}
    setup(s);return true;
  }
  function execute(s,i,op,handIndex=op.handIndex){
    if(op.type==='skill')activate(s,i);
    else if(op.type==='keepTop'||op.type==='sendBottom')resolveJun(s,i,op.type==='sendBottom');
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
  const lastRound=s=>s.mode==='single'||s.roundIndex===(s.mode==='team'?4:3);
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
  const playstyles=Object.fromEntries(ROSTER.map(c=>[c.id,c.playstyle]));
  function cpuThreats(s,i){
    if(s.difficulty==='casual')return [];
    const checkMelds=s.difficulty==='expert'||lastRound(s);
    return s.players.filter((other,j)=>j!==i && (other.riichi || s.pending?.seat===j&&s.pending.declare ||
      checkMelds&&expensiveMelds(s,other)));
  }
  function liveWaitCount(hand,calls,seen){
    return Rules.waits(hand,calls).reduce((total,t)=>total+4-seen[t],0);
  }
  function wouldAbortOnKan(s,i){
    return s.kans.length===3&&s.kans.some(seat=>seat!==i);
  }
  function chooseKan(s,i,options){
    const kans=options.filter(op=>op.type==='ankan'||op.type==='kakan');
    if(!kans.length||wouldAbortOnKan(s,i))return;
    const p=s.players[i],seen=visible(s,i),threatened=cpuThreats(s,i).length>0;
    const before=options.filter(a=>a.type==='discard').map(a=>minus(p.hand,[a.tile]));
    const nearest=Math.min(...before.map(h=>Rules.shanten(h,p.calls)));
    const locked=lastRound(s)&&rankOrder(s)[0]===i;
    const prefersKan=p.character==='saki';
    if(threatened&&(nearest>0||locked))return;
    if(!prefersKan&&s.difficulty==='expert'&&nearest>1&&s.wall.length<20)return;

    const currentOuts=nearest===0?Math.max(...before.map(h=>liveWaitCount(h,p.calls,seen))):0;
    for(const op of kans){
      if(threatened&&(op.type==='kakan'||!prefersKan))continue;
      const t=op.tile, quad={type:op.type,tiles:[t,t,t,t]};
      const concealed=op.type==='ankan';
      const hand=minus(p.hand,concealed?quad.tiles:[t]);
      const calls=concealed?p.calls.concat(quad):p.calls.map(m=>m.type==='pon'&&m.tiles[0]===t?quad:m);
      // Compare the guaranteed shape before drawing an unknown supplement.
      if(Rules.shanten(hand,calls)>nearest)continue;
      if(currentOuts>0){
        const remaining=liveWaitCount(hand,calls,seen);
        if(!remaining||remaining+(prefersKan?1:0)<currentOuts)continue;
      }
      return op;
    }
  }
  function waitValue(s,i,tile,rest,seen){
    const p=s.players[i],waits=Rules.waits(rest,p.calls);
    const furiten=waits.includes(tile)||p.river.some(d=>waits.includes(d.tile));
    const ctx={seat:seatWind(s,i),round:0,dora:s.dora,
      riichi:closed(p)&&p.score>=1000&&s.wall.length>=4};
    let live=0,ronOuts=0,points=0;
    for(const wait of waits){
      const copies=4-seen[wait];
      if(!copies)continue;
      const hand=rest.concat(wait);
      const ron=!furiten&&Rules.score(hand,p.calls,wait,ctx);
      const score=ron||Rules.score(hand,p.calls,wait,{...ctx,tsumo:true});
      if(!score)continue;
      live+=copies;
      if(ron)ronOuts+=copies;
      points+=copies*score.base;
    }
    if(!live)return -50;
    const valuesPoints=['koromo','kana','sera','touka'].includes(p.character);
    const weight=valuesPoints?2:s.difficulty==='expert'?1:0;
    const narrow=p.character==='hisa'&&waits.length===1&&terminal(waits[0])&&ronOuts>=2;
    return live+ronOuts+(ronOuts?0:-6)+weight*Math.min(6,points/live/500)+(narrow?1:0);
  }
  function hasDrawTarget(id,hand,seen){
    const c=count(hand);
    if(id==='kaori')return c.some((n,t)=>n===2&&terminal(t)&&seen[t]<4);
    if(id==='sumiyo')return c.some((n,t)=>n===1&&t>=27&&seen[t]<4);
    if(id==='kinue')return c.some((_,t)=>fillsGap(t,c)&&seen[t]<4);
    return false;
  }
  function chooseDiscard(s,i,a){
    const p=s.players[i],base=a.filter(x=>x.type==='discard');
    if(p.riichi||base.length===1)return base[0].tile;
    const threats=cpuThreats(s,i),expert=s.difficulty==='expert',casual=s.difficulty==='casual';
    const order=rankOrder(s),final=lastRound(s);
    const protectLead=final&&order[0]===i;
    const chasing=expert&&final&&order[3]===i&&s.players[order[2]].score>p.score;
    const seen=visible(s,i),style=playstyles[p.character];
    const advice=p.hint?.tile??p.passiveHint?.tile;
    const bonuses=s.dora.map(Rules.nextDora);
    const candidates=base.map(({tile})=>{
      const rest=minus(p.hand,[tile]),distance=Rules.shanten(rest,p.calls);
      return {tile,rest,distance};
    });
    const closest=Math.min(...candidates.map(row=>row.distance));
    let best=-Infinity,bestShape=-Infinity,choice=base[0].tile;
    for(const {tile,rest,distance} of candidates){
      if(!threats.length&&distance>closest)continue;
      // In a quiet hand, prefer speed. At tenpai compare live, legal outs.
      let value=-100*distance;
      if(distance===0)value+=waitValue(s,i,tile,rest,seen);
      else if(!casual||p.character==='nodoka'){
        for(let draw=0;draw<34;draw++){
          if(seen[draw]<4&&Rules.shanten(rest.concat(draw),p.calls)<distance)value+=(4-seen[draw])/2;
        }
      }
      if(threats.length){
        let safety=distance>=2?115:20;
        if(protectLead)safety=155;
        else if(chasing)safety=8;
        else if(distance===0)safety=4;
        if(style==='防守控场')safety*=1.25;
        if(expert&&s.wall.length<=12&&!chasing&&distance>0)safety+=25;
        const safeAgainst=threats.filter(o=>o.river.some(d=>d.tile===tile)).length;
        value+=safety*safeAgainst/threats.length;
        if(tile>=27)value+=seen[tile];
        if(expert&&safeAgainst<threats.length&&tile<27&&tile%9>=3&&tile%9<=5)value-=2;
      }
      // A skill can break close decisions; a defensive tip alone cannot dismantle a ready hand.
      if(tile===advice)value+=p.character==='yumi'&&threats.length?35:2;
      if(p.armed&&hasDrawTarget(p.character,rest,seen))value+=2;
      if(bonuses.includes(tile))value-=p.character==='kuro'?5:expert?2:0;
      if(p.character==='saki'&&rest.filter(t=>t===tile).length===2)value-=4;
      if(p.character==='hisa'&&distance===0&&p.narrowTile===tile)value+=2;
      const valueHonor=tile>=31||tile===27||tile===27+seatWind(s,i);
      const shape=handShape(rest)-(valueHonor&&rest.includes(tile)?3:0);
      if(value>best||value===best&&shape>bestShape){
        best=value;bestShape=shape;choice=tile;
      }
    }
    return choice;
  }
  function shouldRiichi(s,i,discardTile){
    const p=s.players[i],hand=minus(p.hand,[discardTile]);
    const waits=Rules.waits(hand,p.calls),seen=visible(s,i);
    const permanentFuriten=waits.includes(discardTile)||p.river.some(d=>waits.includes(d.tile));
    const live=waits.reduce((total,t)=>total+4-seen[t],0);
    if(!live||permanentFuriten)return false;
    if(s.difficulty==='casual')return true;
    if(!lastRound(s)){
      if(s.difficulty==='expert'&&live<=2&&cpuThreats(s,i).length)return false;
      return true;
    }
    const scores=s.players.map(player=>player.score),place=rankOrder(s,scores).indexOf(i);
    const afterDeposit=scores.slice();afterDeposit[i]-=1000;
    const risksPlace=rankOrder(s,afterDeposit).indexOf(i)>place;
    const context={seat:seatWind(s,i),round:0,dora:s.dora};
    let damaRonOuts=0,betterOutcomes=0,outcomes=0,damaCanClimb=false;
    // Each possible payment is projected from public scores. A successful declarer
    // recovers their own stick, so the net winning delta uses the existing pot.
    function placeAfterWin(base,tsumo,from){
      const delta=winDelta(s,i,base,tsumo,from);
      return rankOrder(s,scores.map((score,j)=>score+delta[j])).indexOf(i);
    }
    for(const tile of waits){
      const copies=4-seen[tile];
      if(copies<=0)continue;
      const complete=hand.concat(tile);
      for(const tsumo of [false,true]){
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
    if(!damaRonOuts)return true;
    // A placement lost to the deposit needs more than a single unlikely payer/wait.
    if(betterOutcomes && (!risksPlace||betterOutcomes*4>=outcomes))return true;
    if(damaRonOuts*2<live && !risksPlace)return true;
    // Fourth with no ordinary route up can still gain from ippatsu or unknown ura.
    return place===3&&!damaCanClimb;
  }
  function timeForSkill(s,i,kan){
    const p=s.players[i],id=p.character,turn=p.river.length;
    if(id==='saki')return !!kan||!wouldAbortOnKan(s,i)&&count(p.hand).some((n,t)=>n===3&&visible(s,i)[t]<4);
    if(id==='sae'||id==='shizuno'||id==='awai')return true;
    const danger=cpuThreats(s,i).length>0;
    if(id==='mako'||id==='sumire'||id==='tomoe')return danger||turn>=7;
    if(id==='yuuki'||id==='izumi')return turn>=1||Rules.shanten(p.hand,p.calls)<=1;
    if(id==='kuro'&&!s.dora.some(t=>visible(s,i)[Rules.nextDora(t)]<4))return false;
    if(id==='kaori')return Rules.shanten(p.hand,p.calls)===0||hasDrawTarget(id,p.hand,visible(s,i));
    if(id==='kinue'&&!hasDrawTarget(id,p.hand,visible(s,i)))return false;
    if(danger||turn>=4||Rules.shanten(p.hand,p.calls)<=1)return true;
    if(['jun','teru','mihoko','momoko','ryuuka','touka','nodoka','kana'].includes(id))return false;
    return turn>=2||['kinue','yuuko','toki','komaki'].includes(id);
  }
  function shouldBury(s,i){
    // Jun only sees the revealed tile and public information about the next seat.
    const top=s.wall.at(-1),next=nextSeat(i),other=s.players[next];
    if(s.dora.some(t=>Rules.nextDora(t)===top))return true;
    if(other.riichi)return !other.river.some(d=>d.tile===top);
    if(top>=27)return top>=31||top===27||top===27+seatWind(s,next);
    return !terminal(top)||other.calls.some(c=>Math.floor(c.tiles[0]/9)===Math.floor(top/9));
  }
  function step(s,auto=false){
    if(s.phase==='draw'){draw(s,s.turn);return true}
    if(s.phase==='react'){
      const options=reactionOptions(s,0);
      if(options.length&&!auto)return false;
      resolve(s,auto?chooseReact(s,0,options):null);return true;
    }
    if(s.phase!=='discard'||(s.turn===0&&!auto))return false;
    const i=s.turn,p=s.players[i],a=normalOptions(s,i);
    if(p.junChoice){resolveJun(s,i,shouldBury(s,i));return true}
    const win=a.find(x=>x.type==='tsumo')||a.find(x=>x.type==='kyuushu'&&Rules.shanten(p.hand,p.calls)>=3);
    if(win){execute(s,i,win);return true}
    const kan=chooseKan(s,i,a);
    if(a.some(x=>x.type==='skill')&&timeForSkill(s,i,kan)){
      activate(s,i);
      if(p.junChoice)resolveJun(s,i,shouldBury(s,i));
    }
    if(kan){execute(s,i,kan);return true}
    const tile=chooseDiscard(s,i,a);
    const declaration=a.find(x=>x.type==='riichi'&&x.tile===tile);
    const op=declaration&&shouldRiichi(s,i,tile)?declaration:a.find(x=>x.type==='discard'&&x.tile===tile);
    execute(s,i,op);return true;
  }
  return {start,actions,act,step,next,seatWind,rankOrder,visible,skillReason,paymentBreakdown,restoreWinScoring,
    stageName,school,optionsFor};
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
      discards:p.river.length,draws:p.drawCount,used:!!p.skillUsed,riichi:!!p.riichi,ward:!!p.ward,calls:p.calls.map(meld=>meld.type)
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

// Personal records contain only the local player's choices and public table information.
const Records = (() => {
  const keys = {
    records: 'saki.after.school.records.v2',
    game: 'saki.after.school.match.v1',
    preferences: 'saki.after.school.preferences.v1',
    table: 'saki.after.school.table.v2'
  };
  const tabs = {stats:'个人战绩', yaku:'役种图鉴', review:'牌谱复盘', backup:'存档管理'};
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

  let temporary, storageError = false, lastId, lastUnlocks=[];
  function read(key) {
    try { return JSON.parse(localStorage.getItem(keys[key])); }
    catch { return null; }
  }
  function load() {
    if(temporary)return temporary;
    const data=read('records');
    return validRecords(data) ? data : blank();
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
  function addWin(data,s,at) {
    const win=trophy(s,at);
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
  function capture(s) {
    if(!s?.result || !['result','over'].includes(s.phase))return;
    const me=s.players[0], r=s.result, id=resultId(s);
    if(id===lastId)return;
    lastId=id;
    const data=load();
    const previous=data.recent.find(row=>row.id===id);
    if(previous){lastUnlocks=previous.unlocked;return;}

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
    lastUnlocks=won ? addWin(data,s,at) : [];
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
      stage:Game.stageName(s)+' · '+s.honba+' 本场', mode:s.mode,
      frames:s.reviewFrames || [], log:s.log.slice(), options:s.seed ? Game.optionsFor(s) : null,
      scores:s.players.map(player=>player.score), yaku:r.scoring?.yaku.map(([name])=>name) || []
    };
    data.recent.unshift(JSON.parse(JSON.stringify(row)));
    data.recent.length=Math.min(data.recent.length,recentLimit);
    persist(data);
  }

  const note = text => '<p class="rec-note">'+text+'</p>';
  const metric = (label,value) => '<div><dt>'+label+'</dt><dd>'+value+'</dd></div>';
  function statsPage(data) {
    const mean=data.ranks.reduce((sum,n,i)=>sum+n*(i+1),0);
    const roles=Object.entries(data.roles).sort((a,b)=>b[1].hands-a[1].hands || b[1].wins-a[1].wins);
    const achievements=[
      ['初次和牌',data.wins>0],['单局八千点',data.best>=8000],['三连冠',data.longest>=3],
      ['役满达成',data.topYakuman>=1],['复合或双倍',data.topYakuman>=2],['校际冠军',data.teamFirst>0]
    ];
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
      note('每小局结算后计入战绩，完赛时记录顺位。和牌点按牌型得点计算，本场与供托另计。')+
      '<h3>成就</h3><div class="rec-achievements">'+achievements.map(([title,earned])=>
        '<span class="'+(earned?'is-earned':'')+'">'+(earned?'✓ ':'')+title+'</span>').join('')+'</div>'+history;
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
      note('沿用本场的阵容、技能与难度，从第一局重新发牌。出牌与鸣牌会影响后续摸牌。'):'';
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
      [o.randomStart,o.sfx,o.skills,o.motion,o.portraits,o.haptics,o.voice,o.cutins].every(optionalBool) &&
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
  function validGame(s) {
    if(!object(s) || !app.validSave(s) || !validOptions(s) || !seat(s.turn) || !seat(s.dealer) ||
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
    if(stock.length!==136 || !Array.from({length:34},(_,i)=>stock.filter(t=>t===i).length).every(n=>n===4))return false;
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
    return array(d.recent,r=>object(r) && typeof r.id==='string' && natural(r.at) && int(r.net) &&
      lineup(r.characters) && four(r.scores,int) && Object.hasOwn(modes,r.mode) && textList(r.log) &&
      textList(r.yaku) && textList(r.unlocked) && array(r.frames,validFrame,4) &&
      typeof r.title==='string' && typeof r.detail==='string' && typeof r.stage==='string' &&
      (r.options==null || validOptions(r.options) && lineup(r.options.characters) &&
        r.options.mode===r.mode && !!r.options.seed), recentLimit);
  }
  function backup() {
    return {
      format:'que-yixia',version:1,at:Date.now(),game:app.savedGame || null,
      preferences:app.preferences, table:read('table'), records:load()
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
    return {game:data.game, preferences:data.preferences, table:data.table, records:data.records};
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
    temporary=null;
    lastId=null;
  }
  function backupPage(data) {
    const save=app.savedGame;
    return '<h3>本机存档</h3>'+note('已记录 '+data.matches+' 场比赛、'+data.hands+' 小局和 '+Object.keys(data.collection).length+' 种役。'+
      (save?'当前有一份'+modes[save.mode]+'进度。':'当前没有进行中的对局。')+
      '牌谱保留最近 '+recentLimit+' 小局。清除浏览器数据前，请先导出备份。')+
      '<div class="rec-box"><h4>导出备份</h4>'+note('生成一份 JSON 文件，包含战绩、图鉴、近期牌谱、对局设置和当前牌局。可用于网页版与离线版之间的迁移。')+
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
        const scope=data.records?'全部战绩、图鉴、设置与对局进度':'当前牌局进度';
        const info=data.records?data.records.matches+' 场完赛 · '+data.records.hands+' 小局 · '+Object.keys(data.records.collection).length+' 种役　':'';
        status.innerHTML=note(info+(data.game?'包含'+modes[data.game.mode]+'进度':'备份中没有对局进度'))+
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

  function open(section='stats',opener,currentState) {
    if(currentState)capture(currentState);
    const data=load();
    const allowed=currentState?['review','stats','yaku']:Object.keys(tabs);
    const nav=allowed.map(key=>'<button type="button" data-record-tab="'+key+'" aria-pressed="'+(section===key)+'">'+tabs[key]+'</button>').join('');
    app.showSheet('雀士档案','<div id="rec-root"><nav aria-label="雀士档案">'+nav+'</nav><div id="rec-scroll"></div></div>','records',opener);
    const root=$('rec-root'), body=$('rec-scroll');
    const pages={stats:statsPage,yaku:yakuPage,review:reviewPage,backup:backupPage};
    let row, frame;
    function show(key) {
      body.innerHTML=(storageError?note('浏览器未能保存战绩，请在离开前导出备份。'):'')+pages[key](data);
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
      if(button.dataset.recordTab){
        for(const item of root.querySelectorAll('[data-record-tab]'))item.setAttribute('aria-pressed',String(button===item));
        show(button.dataset.recordTab);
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
    show(section);
  }
  return {capture,open,unlocked};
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
   current=id;
   const root=document.documentElement;
   root.dataset.room=id;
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
 return {valid,initial,byHour,newMatch,refreshLabels,row,start};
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
    body: "M0 400 L0 299 L42 256 L0 271 L0 259 L19 249 Q8 214 56 201 Q22 222 36 244 L75 230 L114 170 L70 197 L119 156 Q133 72 197 47 L128 35 L79 76 L0 103 Q39 4 111 0 L185 0 L219 36 L236 36 L247 0 L333 0 L255 44 Q311 77 336 167 L355 212 L383 268 L400 281 L400 400Z",
    eyes: [[184,145,225,135,12,14,"#fad2c2","#251b25"],[257,130,297,128,13,14,"#fbd6c9","#251920"]],
    front: "M177 105 L188 104 L190 139 L192 152 Q181 142 177 105Z M192 109 L196 108 L197 137 L195 144Z M204 104 L207 108 L209 134 L209 142 L206 131Z M212 107 L215 108 L219 138 L214 131Z M218 109 L249 101 L247 126 Q236 129 242 141 L233 137 L227 143 L221 131Z M253 107 L257 107 L255 129 L248 138Z M269 99 L272 101 L269 122 L265 129Z M280 99 L282 102 L279 121 L275 127Z M293 110 L304 108 L303 150 L289 150 L294 134Z"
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
    body: "M91 400 L87 370 L72 363 L72 343 L55 323 L57 310 L83 280 L94 233 Q52 256 62 297 Q38 284 46 235 Q22 250 25 295 Q7 236 82 178 L111 144 Q131 -4 209 0 L238 0 Q306 12 308 121 L336 197 Q380 257 349 283 L343 297 L359 320 L352 356 L343 367 L344 400Z",
    eyes: [[162,125,210,128,13,12,"#facdbd","#2a1c20"],[239,130,281,129,13,13,"#fbcebf","#2a1c20"]],
    front: "M155 99 L163 108 L163 133 L168 148 L157 145Z M176 103 L180 104 L181 117 L179 117Z M195 107 L198 108 L200 118 L198 117Z M252 105 L254 106 L253 119 L251 120Z M261 106 L264 106 L261 119 L259 119Z M280 115 L284 116 L279 132 L272 143 L274 138Z"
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
    body: "M0 400 L0 353 L43 313 L16 350 Q41 270 97 194 L61 250 L87 177 L44 229 L75 176 L97 98 L94 76 L105 68 Q132 4 196 0 Q279 0 298 84 Q309 131 272 168 L286 224 L314 269 L325 268 L319 237 L326 215 L306 222 L320 208 L309 210 L326 194 L348 191 L318 168 L308 136 L334 131 L368 188 L371 213 L351 276 L365 286 L355 308 Q393 327 400 336 L400 400Z",
    eyes: [[164,97,216,108,14,14,"#fbcfc5","#2b171e"],[241,125,273,131,12,12,"#f9cbc4","#30191e"]],
    front: "M161 83 L164 82 L162 103 L164 111 L159 111Z M174 82 L177 81 L176 91 L174 91Z M190 82 L193 82 L194 92 L192 92Z M208 88 L215 90 L216 112 L211 105Z M240 103 L248 104 L244 122 L239 124Z M258 107 L266 104 L264 118 L262 117Z M269 110 L273 113 L270 124 L268 122Z"
  },
  kuro: {
    body: "M0 352 Q19 318 49 307 L49 301 L59 297 L58 267 Q48 253 69 225 L85 212 L100 183 Q65 162 84 110 Q97 63 133 24 Q166 -6 215 2 Q279 8 310 125 Q335 223 400 302 L400 400 L0 400 L0 387 L41 346 L38 322 Z",
    eyes: [[137,153,177,143,15,15,"#fdd1be","#451b23"],[206,136,243,130,17,16,"#fed3c0","#401c21"]],
    front: "M128 122 L145 126 Q148 144 156 153 Q148 147 142 135 L137 127 L138 145 L142 155 L147 161 L151 173 L129 166 Z M192 103 L208 114 Q214 122 217 124 L209 120 L205 118 Z M227 100 L245 118 L254 159 L240 153 Q243 118 227 100 Z"
  },
  yuu: {
    body: "M0 278 L49 250 Q7 219 47 175 L74 147 Q91 129 121 75 Q163 0 227 1 Q308 5 331 147 L347 186 Q372 228 346 258 L378 286 Q405 311 382 358 L400 400 L0 400 Z",
    eyes: [[180,114,227,119,14,14,"#fcd0be","#392334"],[253,135,289,148,14,13,"#fcd1c3","#3e2935"]],
    front: "M167 89 L178 99 L184 116 L182 113 Q183 125 192 145 L171 134 Z M205 90 L207 97 L211 111 L205 104 Z M222 86 L230 114 L228 121 L221 102 Z M289 124 L299 138 L300 165 L275 158 Q287 154 289 124 Z M254 116 L257 118 L255 134 L252 137 Z"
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
    body: "M70 400 L9 344 L0 322 L15 289 L31 279 L35 263 L57 263 L69 238 L90 241 Q123 195 147 192 L180 202 L195 187 L210 186 L208 173 L183 164 L181 180 L167 150 L163 170 L149 155 L151 173 L131 141 L113 148 Q133 124 115 99 L97 128 L104 91 L86 103 L122 82 L92 76 Q123 80 145 42 L104 42 Q143 14 167 7 L130 19 L183 0 L236 0 Q273 6 296 40 L318 56 L298 61 Q318 81 322 110 L303 96 L310 128 L287 116 L270 163 L258 159 L258 190 L292 201 L297 222 L324 231 L345 251 L377 327 L400 350 L400 400 L159 400 L168 369 L135 307 L125 319 L116 317 L99 330 L87 321 L78 343 L123 400 Z",
    eyes: [[150,105,184,100,11,12,"#fcd3c3","#3b2528"],[205,87,245,71,11,13,"#fbd5c4","#34262d"]],
    front: "M140 94 L154 87 L155 105 L161 123 L146 115 Z M158 81 L162 84 L165 95 L161 93 Z M171 75 L173 81 L177 91 L174 90 Z M189 65 L201 57 L204 77 L214 88 L207 88 Z M207 55 L212 50 L222 74 L217 72 Z M230 47 L237 49 L244 68 L240 65 Z M245 54 L255 72 L238 94 L241 83 Z"
  },
  komaki: {
    body: "M0 400 L0 348 L19 315 C20 278 31 253 58 212 C72 135 59 53 119 0 H251 C286 21 313 80 305 130 Q302 142 295 158 L292 131 L283 161 Q290 184 282 205 L286 245 L300 247 L302 266 L324 279 L330 312 L317 338 Q343 377 344 400 Z M232 255 L253 264 L270 258 L274 245 Q270 227 273 204 L267 184 Q250 208 244 212 L238 247 Z",
    eyes: [[159,142,211,132,14,15,"#ffd8c8","#3d2424"],[245,125,275,115,13,16,"#ffd4c3","#3c2221"]],
    front: "M146 125 L155 125 Q156 142 169 163 L157 156 Z M275 105 L283 104 L283 144 L275 144 Z"
  },
  tomoe: {
    body: "M12 400 Q21 344 49 257 L71 115 C77 57 94 28 123 0 H272 Q338 45 318 155 L334 174 L346 182 L348 197 L342 245 L348 269 Q358 267 368 294 L400 359 V400 Z M298 344 L309 320 L319 283 L312 255 C295 230 300 204 288 179 Q281 229 293 316 Z",
    eyes: [[173,102,220,114,14,15,"#f9dfce","#413232"],[247,132,279,141,13,13,"#f9dfce","#3a3030"]],
    front: "M164 99 L177 102 L177 106 L164 105 Z M176 93 Q173 107 178 119 Q185 128 202 133 L201 135 Q184 130 176 120 Q171 107 174 93 Z M196 78 L212 79 L212 98 L202 96 L197 94 Z M218 93 L225 110 L225 98 Z M240 127 L247 131 Q243 145 257 152 L256 154 Q241 147 244 133 L239 131 Z M268 123 L279 115 L294 153 L285 160 L273 157 L281 137 L276 133 Z"
  },
  haru: {
    body: "M0 400 L7 342 Q18 263 33 176 C42 110 30 25 78 0 L135 0 L150 13 L181 0 L268 0 C322 9 348 60 351 133 L342 100 Q342 147 327 171 L328 144 L305 184 L315 127 L291 183 L332 199 L354 232 L342 299 L351 324 Q370 342 377 375 L395 392 L399 400 Z M102 267 L122 265 L132 239 L154 238 L162 189 L120 146 Q120 217 102 267 Z M217 243 L239 273 L258 284 L301 298 L297 251 L285 216 L279 200 L257 218 L225 211 Z",
    eyes: [[218,96,265,113,11,14,"#f8b789","#40232a"],[285,134,304,139,11,10,"#fbbf92","#40232b"]],
    front: "M228 79 L241 64 Q231 78 229 91 L225 90 Z M244 81 L248 78 L244 95 L242 93 Z M269 96 L274 123 L260 145 Q270 123 269 96 Z M306 111 L324 149 L296 153 L298 144 Q306 132 306 111 Z"
  },
  hatsumi: {
    body: "M87 400 Q103 375 128 371 L123 364 L128 350 Q114 327 126 280 Q132 247 151 221 Q165 206 183 212 L158 201 L133 179 L126 219 L136 247 L124 231 Q105 257 124 278 Q73 268 83 216 L52 260 L56 299 L31 295 L44 260 Q47 230 73 203 Q47 190 100 168 C71 114 93 25 158 0 H263 Q320 33 316 129 L344 139 L345 154 L336 161 Q374 195 375 239 L381 274 L357 274 L366 237 Q363 211 342 184 Q349 248 287 260 L305 229 L285 245 Q308 213 293 164 L268 191 L256 202 L253 231 L277 254 L325 272 L335 319 L348 351 L361 400 Z",
    eyes: [[142,142,184,131,20,18,"#ffdfca","#483034"],[219,113,271,112,19,18,"#ffe1ca","#402831"]],
    front: "M166 98 L172 111 L178 121 L174 117 Z M221 83 L227 100 L231 98 L225 80 Z M246 80 L253 94 L257 94 L253 81 Z M260 79 Q281 121 260 156 Q279 137 274 99 Z"
  },
  kasumi: {
    body: "M0 400 L0 307 Q47 250 50 209 C40 107 82 18 163 0 L221 0 Q302 19 318 111 Q339 224 376 280 L400 337 V400 Z",
    eyes: []
  },
  arata: {
    body: "M0 400 L0 372 L23 320 Q37 245 77 239 L100 246 L106 230 L125 208 C47 154 77 43 154 0 L258 0 Q336 43 338 147 Q338 209 249 226 L266 203 L239 227 L239 237 L257 259 L279 272 L316 278 Q370 271 378 351 L389 400 Z",
    eyes: [[143,154,187,158,12,14,"#f9b799","#351317"],[230,158,275,153,12,14,"#f8b394","#331316"]],
    front: "M134 137 H187 L184 147 Q161 140 144 148 L154 173 L135 173 Z M190 132 H229 L227 152 Q206 155 192 152 Z M234 135 H282 V174 L264 177 L275 148 Q260 138 235 147 Z"
  },
  sera: {
    body: "M0 400 L0 318 Q20 253 87 277 L81 257 L105 236 L89 203 L83 226 L72 180 L66 193 L63 167 L34 190 L52 139 L27 154 L54 130 L19 139 L53 95 L4 104 Q60 85 101 25 L36 45 Q76 16 112 14 L124 0 H277 Q300 23 342 24 L292 35 Q350 71 366 110 L313 85 Q340 122 344 164 L299 139 L312 196 L289 160 L292 246 L308 241 L317 245 L357 317 L386 317 L400 379 V400 Z M192 250 L256 253 L266 244 L279 247 L270 200 L255 241 L248 193 L226 243 L226 220 L211 246 L212 227 L195 239 Z",
    eyes: [[128,103,184,116,15,18,"#ffdcc7","#38232c"],[220,139,258,145,15,16,"#ffd9c5","#35212d"]],
    front: "M124 84 Q123 94 128 120 L124 120 L121 84 Z M165 84 L168 99 L166 97 L162 84 Z M208 115 L225 115 L216 155 Z M225 114 L225 133 L221 135 L221 114 Z M251 107 L258 156 L266 159 L265 109 Z"
  },
  awai: {
    body: "M0 400 L0 369 L32 324 L0 343 L0 315 Q42 283 70 214 L0 269 L0 246 Q52 228 67 202 Q57 182 57 129 C68 55 109 22 168 0 H245 Q315 32 331 128 L350 176 L400 222 L400 233 L343 178 Q394 238 400 249 V269 L344 187 L400 302 V400 Z",
    eyes: [[125,132,176,120,14,14,"#ffddd2","#3a2526"],[214,108,271,100,14,15,"#ffdbce","#422729"]],
    front: "M115 106 Q120 141 142 163 L115 146 Z M123 103 L130 126 L126 119 L122 104 Z M137 101 L141 119 L139 115 L134 103 Z M194 75 Q210 104 223 127 Q201 113 189 99 Z M214 79 L229 97 L227 93 L218 78 Z M267 91 L272 132 L278 103 Z"
  },
  suzu: {
    body: "M0 400 L0 380 L13 355 L46 306 L47 257 L51 249 L90 232 Q25 266 23 219 C16 185 46 156 61 97 Q100 5 198 0 L217 4 L239 0 C268 7 348 84 327 134 L302 144 Q352 212 318 242 L312 209 Q312 239 283 263 Q332 267 345 288 L363 323 L366 344 L395 390 L392 400 Z",
    eyes: [[156,120,210,116,18,19,"#ffdac4","#38212c"],[247,114,279,119,15,17,"#ffdbc6","#362331"]],
    front: "M147 92 Q163 118 159 144 L143 141 Z M158 87 L164 112 L166 109 L162 84 Z M268 81 L272 108 L273 103 L272 85 Z M278 94 L281 127 L288 143 L297 91 Z"
  },
  yuuko: {
    body: "M18 400 L28 369 L53 319 Q62 276 84 272 L139 264 C79 277 51 220 81 168 Q63 126 76 85 Q88 18 156 0 L245 0 Q305 18 323 136 Q355 231 308 260 L317 236 L294 262 L296 254 L280 265 L342 294 L358 354 Q389 372 398 400 Z",
    eyes: [[132,155,184,155,14,14,"#ffd7c7","#3c2029"],[223,150,273,143,14,15,"#ffd7c6","#391e28"]],
    front: "M124 123 L135 157 L139 174 L122 170 Z M136 122 L144 146 L142 140 L140 120 Z M176 116 Q185 150 211 174 L211 118 Z M218 118 L218 142 L224 116 Z M232 117 L237 138 L239 134 L235 120 Z M272 116 L268 155 L273 149 L271 169 L284 148 L283 119 Z"
  },
  hiroe: {
    body: "M23 400L38 379L26 359L45 333Q49 298 64 294L72 281Q61 253 35 222Q42 211 89 268L75 211Q84 199 99 260Q110 227 143 235L184 249L168 240Q140 232 125 204L128 237L114 202L105 232L105 197Q66 219 29 192Q54 199 80 178L51 175Q89 176 88 149L74 173Q56 120 99 59L54 128Q65 73 123 33Q217 -49 303 61L328 98L356 103L321 107Q352 131 385 121Q369 146 335 149L354 167L336 156Q357 186 320 215L325 179L294 231L291 213L270 238L267 220L256 246L257 256Q274 247 280 260L334 275Q354 285 366 336Q403 367 385 390L389 400Z",
    eyes: [[127,153,169,148,13,17,"#ffdac9","#43242b"],[205,130,257,114,13,23,"#ffd5c2","#412328"]],
    front: "M119 125L125 149L129 140L133 143L129 124Z M137 129L142 140L142 133Z M162 130L173 157L174 129Z M231 99L231 109L230 104Z M246 102L247 110L245 106Z M257 104L257 118L264 119L263 103Z"
  },
  kinue: {
    body: "M11 400L37 309Q54 266 77 265Q87 224 82 199Q61 157 82 91Q116 -8 169 0L238 0Q310 14 312 144L329 160Q344 168 337 209L334 234Q362 327 400 391L400 400Z M297 186Q309 194 303 216L309 291L319 293L304 238Z",
    eyes: [[135,149,177,154,9,15,"#ffdac6","#211b27"],[212,150,259,138,8,17,"#ffdac7","#221b26"]],
    front: "M127 146L132 170L139 172L140 165L136 155L133 147L145 136L141 132L126 135Z M154 144L157 138L167 133L158 143Z M140 186L140 171L182 168L182 153L190 155L186 186Z M205 154L212 151L212 165L231 165L255 162L258 147L268 144L265 170L205 173Z"
  },
  kyouko: {
    body: "M61 400L67 380L59 349L64 325Q56 240 116 249L160 248Q166 232 188 241L186 211L163 198L180 232L158 210L160 231L142 185L149 227L117 188L129 231Q104 213 106 185L120 236Q80 219 85 172L78 207Q47 188 67 127L47 170Q44 99 112 37Q151 -2 171 0H244Q308 16 329 102L342 144L328 122L329 168L320 141L316 180L310 153L293 202L295 183L274 216L281 194L258 234L259 211L247 219L245 244L254 242L312 267Q343 269 353 300L373 360L370 379L378 400Z",
    eyes: [[134,145,180,146,10,17,"#ffdac5","#31212a"],[214,137,266,127,9,19,"#ffd4bd","#33222b"]],
    front: "M126 131L137 130L135 145L135 155L129 155Z M158 125L161 137L164 125Z M171 128L169 137L172 131L174 121Z M229 119L233 127L233 119Z M249 116L249 124L248 117Z"
  },
  shiromi: {
    body: "M20 369L53 313L60 282Q32 245 69 202L64 156L39 202Q58 169 69 147Q76 64 129 40L159 1L192 29L215 0L251 43Q290 69 307 136L286 178Q284 200 341 213L307 207Q335 218 343 246L372 267L356 257Q388 289 350 338Q379 293 318 267L364 384L338 400L47 400L50 395Q20 383 20 369Z M148 28L182 25L159 5Z M204 22L239 34L216 5Z",
    eyes: [[137,150,188,141,7,19,"#fdddd1","#423535"],[224,138,259,129,6,18,"#fcdac6","#453434"]],
    front: "M133 144L139 130L144 146L142 137L134 141Z M177 125L179 138L176 135Z M184 128L196 146L190 148L183 125Z M256 122L260 130L255 148L266 143L265 120Z"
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
    body: "M18 400L12 378L28 327Q30 297 65 303L109 304L133 293L121 263L119 197L99 177L99 230L89 181L78 221Q73 174 122 117L74 167Q95 118 139 80L95 111Q98 76 135 60Q96 49 135 5L119 46L150 5L156 0L263 0Q299 9 306 32Q278 7 280 32Q316 41 308 77L289 63Q326 89 321 132Q319 91 291 84L304 162L296 193L312 207L319 261L328 285L346 286L389 400L315 400Z M237 242L234 291L256 301L291 305L298 299L278 266L278 256L267 241L265 222L278 202L264 181Z",
    eyes: [[130,171,176,178,9,14,"#ffcebb","#402125"],[216,180,261,169,8,15,"#f9bca8","#502329"]],
    front: "M124 161L130 171L132 179L134 189L124 187Z M130 163L140 166L152 150L149 144Z M162 171L163 153L169 151L165 161Z M169 195L175 178L179 153L187 160L181 186Z M208 174L214 167L214 186L215 191L208 187Z M245 161L250 167L255 168L258 172L260 178L267 176L266 160L252 159Z M258 173L256 182L249 191L260 187L263 175Z"
  },
  toyone: {
    body: "M0 400L0 338L18 310L18 277L32 274L36 249L13 207L24 169L29 168Q27 137 90 87Q110 8 184 4Q228 -2 261 30Q382 16 382 68Q380 122 314 175L330 222L372 276L379 308L400 328L400 400Z M60 273L106 235L120 219L100 214L61 207L66 236Z M319 223L303 181L312 181L332 221L366 273Z",
    eyes: [[152,171,194,160,11,10,"#ffd0bd","#381b26"],[225,155,266,153,10,10,"#ffc3af","#361c28"]],
    front: "M147 159L154 162L158 156L161 163L161 155L154 145L152 140Z M172 155L171 151L169 146L173 147Z M189 157L185 149L187 145L195 146L197 160Z M232 148L231 136L234 133L233 145Z M239 143L241 143L244 137L242 146Z M254 144L253 145L254 134L256 144Z M261 141L268 153L264 164L272 164L270 132Z"
  },
  hajime: {
    body: "M45 400L58 384L68 361L77 351L61 300L80 258L111 238L120 236L115 250L129 246L112 325L111 351L129 338Q150 275 193 263Q135 245 117 196L131 243L105 214L110 240Q66 193 85 139Q70 177 85 231Q45 191 94 105L46 167Q72 81 129 46Q200 -18 277 40L294 0L301 30L292 69L312 35L369 24L344 51L306 67Q365 58 367 124L349 114Q376 164 390 126Q387 166 342 155Q335 201 309 207L324 165L294 193L275 232L271 214L266 249L286 257L296 283Q328 307 365 367L305 393L305 400Z",
    eyes: [[116,187,152,193,13,12,"#ffc7af","#371e26"],[171,169,223,151,18,25,"#ffc9ac","#39202a"]],
    front: "M106 167L115 166L116 192L126 201L119 203L104 184Z M116 168L124 181L121 168Z M125 162Q130 181 144 195L147 160Z M148 187L148 176L151 172L150 184Z M166 162L172 166L167 170Z M207 130L210 140L212 142L212 130Z M217 132L221 153L219 177L225 170L227 142L225 133Z M209 182L215 176L218 182L224 183L222 188L210 191Z"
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
    body: "M26 400L28 382 2 364Q17 330 38 313Q43 275 65 264L112 249 133 232 142 231 139 203 130 190 129 207 117 177 116 196 102 165 104 185 88 156 87 179Q78 153 77 127L69 145 79 101 58 119 77 85 56 86 81 74Q102 40 132 32L109 22 142 25 168 3 156 14 197 8 228 8 209 18 261 30 237 35Q266 48 279 71L257 53 283 100 267 89 275 124 265 106 258 139 246 157Q245 198 205 218L196 217 197 232 214 228 231 241Q281 244 296 259L304 315 327 364 315 382 288 400Z",
    eyes: [[152,118,201,132,16.5,20,"#fbd4b8","#2c1d23"],[227,136,249,139,11.5,17,"#fbd3b8","#312022"]],
    front: "M244 154L251 125L260 131L253 162Z"
  },
  izumi: {
    body: "M5 400L5 375 16 365Q32 304 62 290L119 292 154 277 175 284 175 264 163 272 146 239 150 265 123 232 115 250 98 214 103 244Q83 229 96 175Q71 199 84 233Q63 206 79 174L46 180 88 144 57 156Q90 141 87 102Q115 5 195 7Q239 -12 285 43Q307 79 316 127L343 156 316 157 336 182 307 173Q320 204 306 229L302 190 281 233 266 256 268 234 233 258 233 288 260 294 279 312 338 337 358 400Z",
    eyes: [[150,188,183,175,15,16.5,"#ffc4aa","#35191d"],[220,179,271,168,15.5,20,"#fcc2a7","#31171a"]],
    front: "M135 128H199L188 170Q182 186 163 211Q170 193 176 169L166 163Q160 178 149 206L139 209Z M216 138L267 128L279 153L278 190L269 190L271 163L264 157L262 176L258 158L248 159L247 168L246 159L229 165L218 172Z"
  },
  hiroko: {
    body: "M51 400L49 375 27 369Q36 300 52 282Q63 267 101 267L102 195Q78 180 80 147L71 177Q63 153 70 120Q80 76 122 27Q163 -7 212 2Q269 -1 306 62Q344 113 320 177L307 193 292 201 293 282Q318 290 325 315L342 315 346 324 331 390 317 400Z",
    eyes: [[139,157,190,169,11.5,12.5,"#fbd2c4","#301b21"],[224,172,267,164,11.5,11,"#f9cec1","#301a20"]],
    front: "M128 125H206L206 172L195 169L190 162L190 166L184 155L187 166L183 158L173 155L175 161L170 154L164 154L164 157L162 154L155 153L155 161L151 153L145 153L148 164L143 154L140 153L143 170L136 168Z M214 126H274L271 172L267 173L267 159L262 161L262 164L259 161L256 165L256 161L251 160L249 161L245 161L243 161L241 157L240 162L235 164L235 161L229 167L226 170L224 161L222 171Z M139 171L141 170L149 174L148 176L139 174Z M146 174L154 169L149 174L148 179Z M194 170L200 178L199 180Z M223 173L218 179L218 181Z M254 176L267 184L273 181L273 185L266 186Z"
  },
  miharu: {
    body: "M6 400Q9 364 48 259L49 208 69 191 86 172 74 172 77 149 57 173 66 143 85 122 45 128 80 119 104 89 57 111 75 80 101 58Q76 60 62 45L99 46 125 26Q156 2 199 8L197 0 206 0 214 12Q244 2 280 23L324 74 311 70Q321 115 353 125L322 123Q349 151 320 183L320 154 300 206 294 192 270 231 269 219 244 242 244 248 255 243 274 256 344 281 367 350 392 388 386 400Z",
    eyes: [[130,180,179,190,17,17.5,"#fcd6c4","#302127"],[216,186,266,175,16.5,17,"#fbd6bf","#2c2125"]],
    front: "M117 138H181L185 181L177 168L176 164L172 160L174 171L171 161L162 162L165 174L160 163L147 160L149 175L144 162L131 166L135 172L130 180L130 185L124 184Z M205 143L277 140L271 185L265 195L266 181L265 160L256 153L257 169L254 154L235 159L234 166L232 159L219 161L214 173L216 158L210 180Z M125 182L131 187 136 194 139 200 131 194 125 191Z M176 180L186 190 188 196 184 199 186 191Z M220 180L210 190 209 197 214 201 211 191Z M262 181L267 186 268 191 270 186Z"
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
    body: "M62 400L50 377 54 357Q37 342 60 263Q66 240 127 250L126 198Q100 193 103 152L109 234Q98 212 95 159Q82 188 100 210Q67 188 90 115Q58 153 72 195Q43 165 92 73Q138 -5 194 2Q277 -4 309 97L318 148Q353 203 292 220L288 224 301 234 320 248 326 269Q370 267 356 351L352 365 357 382 348 400Z M146 205Q151 224 177 231L153 250 147 245Z",
    eyes: [[137,159,179,152,16,17,"#fbd1bb","#22181e"],[212,146,260,141,15.5,17.5,"#facebc","#22181e"]],
    front: "M126 131L134 132 138 158 141 173 132 165Z M139 131L144 123 146 149Z M149 121L157 132 162 144Z M165 131L171 127 177 151 176 148Z M175 123L195 120 202 166 186 156 177 145Z M210 108L268 106L266 159L261 149L256 133L250 132L251 139L248 131L236 129L235 131L234 129L224 130L226 133L221 129L211 132Z M256 150L262 155 262 159 259 156Z M131 153L143 166 144 173 137 163Z"
  },
  mutsuki: {
    body: "M17 381L13 344 30 330 20 322Q-2 288 12 250Q25 214 62 196Q88 172 124 173L112 148 114 165Q94 139 100 103Q74 129 87 156Q65 141 98 95Q96 72 113 52Q135 10 177 0L232 0 256 6Q316 37 314 125L305 99Q314 178 285 210L295 185 263 226 275 186 245 216 259 192 237 201 206 222 208 230 231 254 289 277 306 326 328 381 197 381 198 392 163 392 164 382Z M85 208 Q96 189 131 178Q139 202 119 214Z",
    eyes: [[152,127,198,139,16,22,"#fdd4bb","#28222a"],[229,146,269,136,14,17.5,"#fcd2bc","#28222a"]],
    front: "M135 98H214L198 124L197 126L187 124L174 120L170 120L166 125L172 109L149 121L149 148L137 142Z M213 109L245 108L225 139L228 129Z M237 107H277L271 160L259 168L266 147L269 131L259 128L256 131L256 121L241 125Z"
  },
};

const Table = (() => {
  const winds = ['东','南','西','北'];
  const honors = ['东','南','西','北','白','发','中'];
  const labels = {chi:'吃',pon:'碰',minkan:'明杠',ankan:'暗杠',kakan:'加杠',kyuushu:'九种九牌',tsumo:'自摸',ron:'荣和',pass:'跳过',keepTop:'留在山顶',sendBottom:'送到山底'};
  const paths = {
    back:'m14 5-7 7 7 7',play:'m9 5 10 7-10 7Z',pause:'M8 5v14m8-14v14',
    log:'M6 6h12M6 12h12M6 18h8',fast:'m4 6 6 6-6 6m9-12 6 6-6 6',
    skill:'m14 2-9 12h6l-2 8 10-14h-7Z',dora:'m12 2 8 10-8 10-8-10Z',
    flag:'M5 21V4m0 1c5-6 9 6 15 0l-2 8c-4 4-9-5-13-1',close:'m6 6 12 12m0-12L6 18',
    help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4m0 3h.01',feedback:'M3 8h3l3-5 3 18 3-12 2 5h4',
    tuning:'M4 7h6m4 0h6M4 17h3m4 0h9M10 5h4v4h-4zM7 15h4v4H7z',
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
  const roundName = () => Game.stageName(state);
  const school = i => state.mode==='team'?Game.school(state,i):'';
  const sound = kind => { if (app.sound) app.sound(kind); };
  let state=null, timer=0, active=false, modal='', selected=-1, declaring=false, speed=1, actions=[];
  let dialogOpener='',waitsOpen=false,arranging=false;
  const tableKey='saki.after.school.table.v2';
  const options={autoWin:false,noCalls:false,autoSort:true};
  try{
    const stored=JSON.parse(localStorage.getItem(tableKey));
    for(const key of Object.keys(options))if(typeof stored?.[key]==='boolean')options[key]=stored[key];
  }catch{}
  function changeOption(key){
    if(!Object.hasOwn(options,key))return;
    options[key]=!options[key];
    try{localStorage.setItem(tableKey,JSON.stringify(options))}catch{}
    if(key==='autoSort')resetChoice();
    save();
  }
  // Keep display order independent of the engine's hand indices and drawn tile.
  function handSlots(player){
    const indices=player.hand.map((_,i)=>i);
    if(options.autoSort||!Array.isArray(state.manualOrder)||!state.manualOrder.length)return indices;
    const drawn=player.drawn!=null?indices.pop():null;
    const ordered=[];
    for(const tile of state.manualOrder){
      const k=indices.findIndex(i=>player.hand[i]===tile);
      if(k>=0)ordered.push(...indices.splice(k,1));
    }
    ordered.push(...indices);
    if(drawn!=null)ordered.push(drawn);
    return ordered;
  }
  function saveOrder(){
    if(options.autoSort){delete state.manualOrder;return}
    const p=state.players[0], slots=handSlots(p);
    if(p.drawn!=null)slots.pop();
    state.manualOrder=slots.map(j=>p.hand[j]);
  }
  function swapSlot(index){
    if(selected===-1){selected=index;return}
    const order=state.manualOrder, slots=handSlots(state.players[0]);
    const a=slots.indexOf(selected),b=slots.indexOf(index);
    [order[a],order[b]]=[order[b],order[a]];
    selected=-1;
    save();
  }
  function stopClock(){ clearTimeout(timer); timer=0; }
  function save(){
    if(!state||state.phase==='over')return;
    saveOrder();
    app.saveGame(state);
    if(state.phase==='result')Records.capture(state);
  }
  function setActive(view){
    active=view;
    root().classList.toggle('hidden',!view);
    root().hidden=!view;
    const lobby=document.getElementById('lobby');
    if(lobby){lobby.classList.toggle('hidden',view);lobby.hidden=view;}
  }
  function enter(s){
    stopClock(); TableFX.reset(); waitsOpen=false; state=s; modal=''; resetChoice(); setActive(true); save(); render();
    if(s.skills)SkillAudio.prepare(s.players.map(p=>p.character));
    window.scrollTo(0,0);
  }
  function start(lineup,mode='single',skills=true,randomStart=false,settings={}){
    if(lineup && !Array.isArray(lineup) && typeof lineup==='object')return enter(Game.start(lineup));
    const roster=Array.isArray(lineup)?{characters:lineup}:{character:lineup};
    enter(Game.start({...roster,mode,skills,randomStart,...settings}));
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
  function riverLabel(i,selectedTile,matches){
    const p=state.players[i];
    const count=selectedTile==null?'':'，其中'+name(selectedTile)+' '+matches+' 张';
    return '放大'+char(p.character).name+'的牌河'+(p.riichi?'，已立直':'')+'，共 '+p.river.length+' 张'+count;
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
    return '<button type="button" class="m-river" data-inspect="'+i+'" aria-label="'+esc(riverLabel(i,selectedTile,matches))+'" title="放大牌河">'+marker+rows.join('')+'</button>';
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
    const p=state.players[0];
    if(p.junChoice)return '已发动 · 选择牌山顺序';
    if(sealed(0) && (!reason || p.armed))return '已被臼泽塞锁定 · 技能将被抵消';
    if(p.skillStatus==='applied'&&reason==='本局已使用')return '本局已生效';
    if(p.skillStatus==='missed')return '已使用 · 未命中';
    if(p.skillStatus==='blocked')return '已使用 · 被抵消';
    return reason||'可发动';
  }
  function passiveInfo(c){
    return state.skillMode==='super'&&c.passive?
      '<p class="m-passive-info"><b>被动</b>'+esc(c.passive)+'</p>':'';
  }
  function skillInfo(){
    const c=char(state.players[0].character);
    return dialog('<div class="m-modalhead"><h2>'+esc(c.skill)+'</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-skill-art">'+characterPortrait(c)+'</div>'+
      '<p class="m-kicker">'+esc(c.name)+' · '+esc(c.school)+'</p><p class="m-skill-desc">'+esc(c.desc)+'</p>'+
      '<p class="m-skill-state">'+icon('skill',16)+' '+esc(skillText())+'</p>'+passiveInfo(c),'m-skill-info-sheet');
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
    const chosen=!arranging && selected>=0 && legalAt(selected);
    const currentWaits=waitShape(p);
    const shownWaits=chosen?waitShape(p,selected):currentWaits;
    const preview=declaring && chosen ? riichiPreview(p,shownWaits) : '';
    const skillDisabled = sk<0 || arranging;
    const choosingTop=p.junChoice && actions.some(a=>a.type==='keepTop');
    const suggested=p.hint?.tile??p.passiveHint?.tile;
    const reacting=state.phase==='react' && actions.length>0 && !!state.pending;
    const warnPass=reacting && actions.some(a=>a.type==='ron');
    const restricted=hasDiscard ? (p.forbid||[]).filter(t=>p.hand.includes(t)) : [];
    let passNote='';
    if(warnPass){
      const effect=p.riichi?'立直后跳过荣和，本局余下只能自摸。':'跳过荣和将临时振听，到自己下次摸牌或鸣牌时解除。';
      passNote='<p id="m-pass-note" class="m-choice-note">'+effect+'</p>';
    }
    let guide='';
    if(arranging)guide=selected<0?'点两张手牌交换位置':'再点一张牌交换位置';
    else if(choosingTop)guide='<span aria-hidden="true">'+small(state.wall.at(-1))+'</span> 山顶 · '+name(state.wall.at(-1));
    else if(declaring)guide=chosen?'确认宣言牌':'点选宣言牌查看听口';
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
    if(p.intel && !p.junChoice){
      hint='<div class="m-hint m-intel">'+icon('skill',13)+'<span>'+esc(p.intel)+'</span></div>';
    }else if(p.hint && typeof p.hint.tile==='number' && hasDiscard && typeof p.hint.shanten==='number' && typeof p.hint.ukeire==='number'){
      const h=p.hint;
      hint='<div class="m-hint">'+icon('skill',13)+' 建议打 '+name(h.tile)+' · '+(h.shanten===0?'听牌':h.shanten+' 向听')+' · 有效牌 '+h.ukeire+' 枚</div>';
    }
    if(state.skillMode==='super'&&p.passiveIntel&&!state.result){
      hint+='<div class="m-passive-alert" role="status"><b>被动</b><span>'+esc(p.passiveIntel)+'</span></div>';
    }
    const decisionButtons=declaring||autoPass()?'':actions.map((a,i)=>['riichi','discard','skill','next'].includes(a.type)?'':actionButton(i,a,warnPass)).join('');
    const riichiButton=riichi?'<button type="button" class="m-btn m-riichi '+(declaring?'m-choosing':'')+'" data-ui="riichi" aria-pressed="'+declaring+'">'+(declaring?'取消立直':'立直')+'</button>':'';
    const discardButton=hasDiscard?'<button type="button" class="m-btn m-play" data-ui="discard" '+(preview?'aria-describedby="m-riichi-preview" ':'')+(!chosen?'disabled':'')+'>'+(declaring?'宣言立直':chosen?'打出 '+name(p.hand[selected]):'出牌')+'</button>':'';
    const arrangeButton=!options.autoSort&&hasDiscard&&!p.riichi&&!declaring?
      '<button type="button" class="m-btn m-quiet" data-ui="arrange" aria-pressed="'+arranging+'">'+(arranging?'完成':'理牌')+'</button>':'';
    const commands=arranging?'<button type="button" class="m-btn" data-ui="sort">按花色排</button>'+arrangeButton:
      arrangeButton+decisionButtons+(preview?discardButton+riichiButton:riichiButton+discardButton);
    return '<section class="m-rack'+(reacting||choosingTop?' m-rack-reacting':'')+'" aria-label="我的手牌与操作" style="--actor-color:'+c.color+'"><div class="m-rackhead"><button type="button" class="m-human" data-inspect="0" aria-label="查看我的牌河与副露" title="查看我的牌河" style="--mc:'+c.color+'">'+
      '<span class="m-avatar">'+imageOf(c)+'</span><b>'+esc(c.name)+(school(0)?'<small class="m-school">'+esc(school(0))+'</small>':'')+'</b><span class="m-wind '+(state.dealer===0?'m-dealer':'')+'">'+winds[Game.seatWind(state,0)]+'</span>'+
      '<strong>'+points(p.score)+'</strong>'+(p.riichi?'<em>立直</em>':'')+(currentWaits.furiten?'<em class="m-furiten" title="振听期间仅可自摸">振听</em>':'')+'</button>'+
      '<div class="m-skill-tools" data-status="'+esc(p.skillStatus||'')+'"><button type="button" class="m-skill '+((p.armed||p.ward||p.veiled||p.junChoice)?'m-armed':'')+'" data-act="'+sk+'" '+(skillDisabled?'disabled':'')+' aria-describedby="m-skill-why" title="'+esc(c.desc)+'">'+icon('skill',15)+'<span>'+esc(c.skill)+'</span></button>'+
      '<button type="button" class="m-skill-info" data-ui="skill-info" aria-label="查看'+esc(c.skill)+'的技能说明" title="技能说明">?</button>'+
      '<small id="m-skill-why" class="m-skill-why">'+esc(skillText())+'</small></div></div>'+
      '<div class="m-hand" role="group" aria-label="手牌">'+handSlots(p).map(j=>{
        const t=p.hand[j],drawn=p.drawn!=null && j===p.hand.length-1;
        const legal=arranging?!drawn:legalAt(j);
        const skillDraw=drawn && (p.drawEffect==='applied'||p.passiveDraw);
        const kuikae=restricted.includes(t);
        return '<button type="button" class="m-tile m-handtile '+(j===selected?'m-selected ':'')+(drawn?'m-drawn ':'')+
          (skillDraw?'m-skill-drawn ':'')+(declaring&&!legal?'m-dim ':'')+(kuikae?'m-kuikae ':'')+(suggested===t && hasDiscard?'m-suggest':'')+'" data-hand="'+j+'" aria-label="'+name(t)+(kuikae?'，食替，本巡禁打':'')+(skillDraw?p.passiveDraw?'，被动摸牌':'，'+esc(c.skill)+'摸牌':drawn?'，摸牌':'')+'" aria-pressed="'+(j===selected)+'" '+(kuikae?'aria-describedby="m-kuikae-note" ':'')+(legal?'':'disabled')+'>'+face(t)+
          (kuikae?'<span class="m-forbid-mark" aria-hidden="true">禁</span>':'')+
          (drawn?'<span class="m-draw-mark" aria-hidden="true">'+(p.passiveDraw?'被动':skillDraw?'技摸':'摸')+'</span>':'')+'</button>';
      }).join('')+calls(0,false)+'</div>'+
      '<div class="m-decision'+(preview?' m-decision-preview':'')+'">'+preview+'<div class="m-command">'+
      (preview?'':'<span class="m-guide '+(actions.length?'m-yourturn':'')+'" role="status"><i></i><span>'+guide+'</span></span>')+
      '<div class="m-buttons">'+commands+'</div></div>'+passNote+'</div>'+hint+waitsPanel(p,shownWaits,currentWaits)+'</section>';
  }
  function scores(delta,ranked){
    const seats=ranked?Game.rankOrder(state):[0,1,2,3];
    return '<div class="m-score-sheet"><div class="m-score-columns" aria-hidden="true"><span>'+(ranked?'顺位':'席位')+'</span>'+(delta?'<span>结算变动</span>':'')+'<span>持点</span></div><div class="m-scores">'+seats.map((i,j)=>{
      const p=state.players[i], c=char(p.character), change=delta?delta[i]:0;
      return '<div class="'+(i===0?'m-you':'')+'">'+(ranked?'<small>'+String(j+1).padStart(2,'0')+'</small>':'')+
        '<span class="m-wind">'+winds[Game.seatWind(state,i)]+'</span><b>'+esc(school(i)||c.name)+(i===0?' <i>你</i>':'')+'</b>'+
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
      const round=Game.stageName({mode:state.mode,roundIndex:hand.roundIndex});
      const own=hand.delta?'你 '+signed(hand.delta[0]):'';
      const rows=hand.scores.map((score,i)=>{
        const player=char(hand.characters?.[i]||state.players[i].character);
        const change=hand.delta?.[i];
        const team=state.mode==='team'?'<small class="m-recap-school">'+esc(player.school)+'</small>':'';
        return '<tr><th scope="row">'+team+winds[(i+4-hand.dealer)%4]+'家 · '+esc(player.name)+(i===0?'（你）':'')+'</th>'+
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
    const review='<button class="m-btn" data-ui="review">牌谱复盘</button>';
    if(state.phase==='over'){
      const rank=Game.rankOrder(state).indexOf(0)+1;
      const me=state.players[0];
      return dialog(resultHeading(icon('crown',16)+' 终场顺位','第'+['一','二','三','四'][rank-1]+'位',
        (school(0)||char(me.character).name)+' · '+points(me.score)+' 点',me.character)+scores(null,true)+matchRecap()+
        '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">回到大厅</button>'+review+
        '<button class="m-btn m-play" data-ui="replay">再来一场</button></div>','m-result');
    }
    const r=state.result; if(!r)return '';
    const scored=r.scoring && r.winner!=null?scoredHand(r):'';
    const character=r.winner!=null&&(r.winners?.length||1)===1?state.players[r.winner].character:null;
    const tier=TableFX.winTier(r);
    const unlocked=Records.unlocked(state);
    const achievement=unlocked.length?'<p class="m-first-yaku"><b>图鉴首次达成</b>'+esc(unlocked.join(' · '))+'</p>':'';
    const next=r.final?'查看最终顺位':state.mode==='team'?'交棒给'+char(state.teams[0][state.roundIndex+1]).name:'进入下一局';
    return dialog(resultHeading(icon('flag',15)+' '+roundName()+' · '+state.honba+' 本场',r.title,r.detail,character)+scored+achievement+scores(r.delta,false)+
      '<div class="m-dialogbuttons"><button class="m-btn m-quiet" data-ui="lobby">'+(app.storageOK===false?'返回大厅':'保存退出')+'</button>'+review+
      '<button class="m-btn m-play" data-ui="next">'+esc(next)+'</button></div>','m-result m-tier-'+tier);
  }
  function inspectSeat(i){
    const p=state.players[i],c=char(p.character);
    const used={pending:'已发动 · 待触发',applied:'本局已生效',blocked:'已被抵消',missed:'已使用 · 未命中'};
    const skillStatus=state.skills?(p.skillUsed?used[p.skillStatus]||'本局已发动':'本局未发动'):'本桌关闭';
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
      '<p>'+esc(c.desc)+'</p>'+passiveInfo(c)+'</details>'+
      (sealed(i)?'<p class="m-skill-state">臼泽塞已锁定'+esc(c.name)+'。下次发动技能或摸牌技能生效时，将被抵消。</p>':'')+
      '<h3 class="m-insp-h">'+(school(i)?esc(school(i))+' · ':'')+esc(c.name)+'的牌河 <small>'+p.river.length+' 张</small></h3>'+
      (grid?'<div class="m-check-grid">'+grid+'</div>':'<p class="m-empty">还没有舍牌</p>')+
      (legacy?'<p class="m-cut-legacy">— 表示该张牌的出牌方式未记录。</p>':'')+
      '<h3 class="m-insp-h">副露与暗杠 <small>'+p.calls.length+' 组</small></h3>'+(melds||'<p class="m-empty">暂无鸣牌或暗杠</p>'),'m-inspect');
  }
  const settings=[
    ['autoWin','自动和牌','可自摸或荣和时自动确认。'],
    ['noCalls','不鸣牌','自动跳过吃、碰、明杠。仍可荣和。'],
    ['autoSort','自动理牌','关闭后，出牌时可点「理牌」交换手牌位置。']
  ];
  function tuningPanel(){
    const rows=settings.map(([key,title,help])=>
      '<button type="button" class="m-toggle" role="switch" aria-checked="'+options[key]+'" data-option="'+key+'">'+
        '<span><b>'+title+'</b><small>'+help+'</small></span><i aria-hidden="true"></i></button>'
    ).join('');
    return dialog('<div class="m-modalhead"><h2>操作设置</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      rows+'<div class="m-shortcuts"><h3>键盘操作</h3><p>← → 选牌，Enter 确认，Esc 取消。</p>'+
      '<p>R 立直　S 技能　W 和牌　P 跳过鸣牌</p></div>','m-tuning');
  }
  function panel(){
    if(modal==='tuning')return tuningPanel();
    if(modal==='skill-info')return skillInfo();
    if(modal.startsWith('river'))return inspectSeat(Number(modal.slice(5)));
    if(modal==='log') return dialog('<div class="m-modalhead"><h2>对局记录</h2><button class="m-iconbtn" data-ui="close" aria-label="关闭">'+icon('close')+'</button></div>'+
      '<div class="m-kicker">'+roundName()+' · '+state.honba+' 本场</div><ol class="m-history">'+state.log.slice().reverse().map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol>','m-log');
    if(modal==='pause')return dialog('<div class="m-kicker">'+icon('pause',14)+' 对局暂停</div><h2>'+roundName()+'</h2><div class="m-pause-round">'+state.honba+' 本场<span>·</span>余牌 '+state.wall.length+' 枚</div>'+
      '<p class="m-detail">'+(app.storageOK===false?'进度仅在本次会话内保留。':'牌局进度已自动保存。')+'</p><div class="m-menubtns">'+
      '<button class="m-btn m-play" data-ui="close">'+icon('play',15)+' 继续对局</button>'+
      '<button class="m-btn" data-ui="tuning">'+icon('tuning',15)+' 操作设置</button>'+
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
    const mode=state.mode==='team'?'团体战':state.mode==='east'?'东风战':'一局战';
    const enabled=settings.filter(([key])=>options[key]&&key!=='autoSort').map(([,title])=>title).join('、');
    const compact=(options.autoWin?'<span>自和</span>':'')+(options.noCalls?'<span>不鸣</span>':'');
    const myDecision=actions.length>0 && !autoPass() && !['result','over'].includes(state.phase);
    let status;
    if(state.phase==='result'||state.phase==='over')status='本局结束';
    else if(state.phase==='react')status=autoPass()?'自动跳过':myDecision?'等你应答':'等待应答';
    else if(state.turn===0)status=state.phase==='draw'?'你摸牌':state.players[0].riichi&&actions.every(a=>a.type==='discard')?'自动摸切':'你的回合';
    else status=['','下家','对家','上家'][state.turn]+(state.phase==='draw'?'摸牌':'行动中');
    return '<header class="m-header"><div class="m-heading"><span class="m-logo" aria-hidden="true">'+face(33)+'</span>'+
      '<div><strong>雀一下</strong><small>'+mode+' <i></i><span'+(myDecision?' class="m-turn-now"':'')+'>'+status+'</span></small></div></div>'+
      '<div class="m-tools">'+(enabled?'<span class="m-auto-label" aria-hidden="true"><span>'+enabled+'</span><span>'+compact+'</span></span>':'')+'<button class="m-speed" data-ui="speed" title="切换电脑速度" aria-label="电脑速度 '+speed+' 倍，点击切换">'+icon('fast',16)+'<span>'+speed+'×</span></button>'+
      '<button class="m-iconbtn m-quick'+(enabled?' m-quick-on':'')+'" data-ui="tuning" aria-label="操作设置'+(enabled?'，已开启'+enabled:'')+'" title="操作设置">'+icon('tuning')+'</button>'+
      '<button class="m-iconbtn" data-ui="log" aria-label="对局记录" title="对局记录">'+icon('log')+'</button>'+
      '<button class="m-iconbtn" data-ui="pause" aria-label="暂停菜单" title="暂停菜单">'+icon('pause')+'</button></div></header>';
  }
  function tableRail(){
    const kan=state.phase==='react' && state.pending?.kan?state.pending:null;
    const play=kan || state.lastDiscard;
    const seat=play?play.seat:state.dealer;
    const player=state.players[seat], actor=char(player.character);
    const discard=play&&!kan?player.river.at(-1):null;
    const title=(kan?'杠牌宣言':play?'最近舍牌':'本局庄家')+(school(seat)?' · '+school(seat):'');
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
      '<span class="m-spot-caption"><span class="m-spot-label">'+esc(title)+'</span>'+
      '<span class="m-spot-main">'+(play?small(play.tile):'')+'<span><strong>'+esc(subject)+'</strong><span>'+esc(caption)+'</span></span></span></span></button>'+
      '<section class="m-feed"><div class="m-feed-head"><h2>本局记录</h2><button class="m-feed-open" data-ui="log" aria-label="查看完整对局记录">查看全部 <span aria-hidden="true">›</span></button></div>'+
      '<ol>'+entries+'</ol></section>'+
      '<section class="m-ability-note" style="--spot-color:'+c.color+'"><div class="m-ability-head"><span>'+icon('skill',15)+' 我的技能</span><small>'+esc(status)+'</small></div>'+
      '<h2>'+esc(c.skill)+'</h2><p>'+esc(c.desc)+'</p>'+passiveInfo(c)+'</section></aside>';
  }
  function announceDecision(){
    const region=document.getElementById('table-announce');
    let notice='';
    if(!modal && state.phase==='react' && actions.length && !autoPass()){
      const q=state.pending;
      notice=char(state.players[q.seat].character).name+(q.kan?'宣告杠牌':'打出')+name(q.tile)+'。可以'+actions.map(actionLabel).join('、')+'。';
    }else if(!modal && actions.some(a=>a.type==='keepTop')){
      notice='山顶是'+name(state.wall.at(-1))+'。请决定保留或送到山底。';
    }else if(!modal && state.phase==='discard' && state.turn===0 && !state.players[0].riichi){
      const p=state.players[0];
      notice='你的回合。'+(p.drawn==null?'请选择舍牌。':'摸入'+name(p.drawn)+'。')+
        (actions.some(a=>a.type==='tsumo')?'可以自摸。':'')+
        (state.skillMode==='super'&&p.passiveIntel?'被动，'+p.passiveIntel:'');
    }
    if(region.textContent!==notice)region.textContent=notice;
  }
  function restoreFocus(target){
    if(target && !document.hidden && !document.querySelector('#overlay:not([hidden])'))target.focus({preventScroll:true});
  }
  // Selecting and previewing a tile never changes the engine state. Reuse the
  // board, portraits and live discard animations, and patch just the rack and matches.
  function updateChoice(){
    const focused=focusSelector(document.activeElement);
    root().querySelector('.m-shell').classList.toggle('m-declaring',declaring);
    root().querySelector('.m-rack').outerHTML=handPanel();
    const tile=state.players[0].hand[selected];
    for(const river of root().querySelectorAll('.m-river')){
      const seat=Number(river.dataset.inspect),entries=state.players[seat].river;
      let matches=0;
      for(const slot of river.querySelectorAll('[data-river-index].m-discard')){
        const same=entries[Number(slot.dataset.riverIndex)].tile===tile;
        slot.classList.toggle('m-hand-match',same);
        if(same)matches++;
      }
      river.setAttribute('aria-label',riverLabel(seat,tile,matches));
    }
    if(focused)restoreFocus(root().querySelector(focused+':enabled'));
    TableFX.refresh('',state.phase);
  }
  function decisionOptions(){
    const available=Game.actions(state);
    if(options.noCalls && state.phase==='react')return available.filter(a=>a.type==='ron'||a.type==='pass');
    return available;
  }
  function render(before){
    if(!active||!state)return;
    const previousDialog=root().querySelector('.m-dialog');
    const previouslyFocused=focusSelector(document.activeElement);
    stopClock(); actions=decisionOptions();
    root().classList.toggle('m-threat',!state.result&&state.players.slice(1).some(p=>p.riichi));
    root().classList.toggle('m-final-draws',!state.result&&state.wall.length<=12);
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
    restoreFocus(target);
    announceDecision();
    TableFX.refresh(modal,state.phase);
    if(before)TableFX.present(before,state,speed,schedule);
    else schedule();
  }
  function autoPass(){
    return options.noCalls && state.phase==='react' && actions.length===1 && actions[0].type==='pass';
  }
  function schedule(){
    if(modal||document.hidden||!active||SkillScene.active||['result','over'].includes(state.phase))return;
    const autoRiichi=state.players[0].riichi && state.phase==='discard' && state.turn===0 &&
      actions.length && actions.every(a=>a.type==='discard');
    const win=actions.find(a=>a.type==='ron'||a.type==='tsumo');
    const automatic=autoRiichi||autoPass()?actions[0]:options.autoWin&&win;
    if(actions.length && !automatic)return;
    const wait=state.phase==='draw'?225:state.phase==='react'?340:550;
    timer=setTimeout(()=>{
      if(!active||modal||document.hidden)return;
      if(automatic){act(automatic,true);return}
      const before=TableFX.snapshot(state);
      const ok=Game.step(state);
      if(ok===false)return;
      resetChoice();save();render(before);
    },Math.round(wait/speed));
  }
  function resetChoice(){selected=-1; declaring=false;arranging=false;}
  function act(action,automatic=false){
    if(!action)return;
    const discarding=action.type==='discard'||action.type==='riichi';
    const source=discarding&&Number.isInteger(action.handIndex)&&root().querySelector('[data-hand="'+action.handIndex+'"]');
    const before=TableFX.snapshot(state,source);
    if(!options.autoSort && discarding){
      const p=state.players[0];
      state.manualOrder=handSlots(p).filter(j=>j!==action.handIndex).map(j=>p.hand[j]);
    }
    if(Game.act(state,action)===false){render();return;}
    if(!automatic&&!discarding&&!state.result&&action.type!=='skill')sound('tap');
    resetChoice(); save(); render(before);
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
    if((state.result||modal)&&!b.closest('.m-dialog'))return;
    if(b.dataset.option){
      changeOption(b.dataset.option);
      b.setAttribute('aria-checked',String(options[b.dataset.option]));
      sound('tap');return;
    }
    if(!modal && (b.hasAttribute('data-inspect')||['log','pause','skill-info','tuning'].includes(b.dataset.ui)))dialogOpener=focusSelector(b);
    if(b.hasAttribute('data-inspect')){modal='river'+b.dataset.inspect;sound('tap');render();return;}
    if(b.hasAttribute('data-hand')){
      const j=Number(b.dataset.hand);
      if(arranging)swapSlot(j);
      else if(selected===j){discardSelected();return}
      else selected=j;
      app.feedback('selection');sound('tap');updateChoice();revealDecision();return;
    }
    if(b.hasAttribute('data-act')){act(actions[Number(b.dataset.act)]);return;}
    switch(b.dataset.ui){
      case 'discard':discardSelected();return;
      case 'waits':waitsOpen=!waitsOpen;sound('tap');updateChoice();return;
      case 'riichi':declaring=!declaring;selected=-1;sound('tap');updateChoice();return;
      case 'arrange':arranging=!arranging;selected=-1;sound('tap');updateChoice();return;
      case 'sort':delete state.manualOrder;selected=-1;save();sound('tap');updateChoice();return;
      case 'tuning':modal='tuning';break;
      case 'pause':modal='pause';save();break;
      case 'skill-info':modal='skill-info';break;
      case 'log':modal='log';break;
      case 'close':modal='';break;
      case 'speed':speed=speed===1?2:1;break;
      case 'rules':app.showRules();return;
      case 'feedback':app.showFeedback(b);return;
      case 'lobby':leave();return;
      case 'next':waitsOpen=false;TableFX.reset();Game.next(state);resetChoice();save();
        if(state.skills&&state.mode==='team'&&state.phase!=='over')SkillAudio.prepare(state.players.map(p=>p.character));break;
      case 'review':Records.open('review',b,state);return;
      case 'replay':{
        const settings=Game.optionsFor(state);
        delete settings.seed;
        start(settings);
        return;
      }
      default:return;
    }
    sound('tap');render();
  }
  document.addEventListener('click',onClick);
  function shortcut(e){
    if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const key=e.key.toLowerCase();
    if(key==='escape'){
      if(arranging||declaring||selected!==-1){resetChoice();updateChoice();}
      else root().querySelector('[data-ui="pause"]').click();
      return;
    }
    if(key==='arrowleft'||key==='arrowright'){
      const tiles=[...root().querySelectorAll('.m-handtile:enabled')];
      if(!tiles.length)return;
      e.preventDefault();
      const i=tiles.indexOf(document.activeElement);
      const step=key==='arrowleft'?-1:1;
      const next=i<0?(step<0?tiles.length-1:0):(i+step+tiles.length)%tiles.length;
      const target=tiles[next];
      restoreFocus(target);
      if(!arranging){
        selected=Number(target.dataset.hand);
        updateChoice();
        revealDecision();
      }
      return;
    }
    if(e.repeat){
      if(key==='enter'||key===' ')e.preventDefault();
      return;
    }
    if(key==='enter' && document.activeElement?.matches('#game .m-handtile:enabled')){
      e.preventDefault();
      document.activeElement.click();
      return;
    }
    if(arranging)return;
    const keys={r:'[data-ui="riichi"]',s:'.m-skill'};
    let selector=keys[key];
    if(key==='p'||key==='w'){
      const win=actions.findIndex(a=>a.type==='ron'||a.type==='tsumo');
      if(key==='p'&&win>=0)return;
      const index=key==='w'?win:actions.findIndex(a=>a.type==='pass');
      if(index<0)return;
      selector='[data-act="'+index+'"]';
    }
    if(!selector)return;
    const button=root().querySelector(selector+':enabled');
    if(button){e.preventDefault();button.click();}
  }
  document.addEventListener('keydown',e=>{
    if(!active||e.defaultPrevented||SkillScene.active||document.querySelector('#overlay:not([hidden])'))return;
    if(!modal&&!state.result){shortcut(e);return}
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
 const startingOrders=[
  ['yuuki','mako','hisa','nodoka','saki'],['jun','tomoki','hajime','touka','koromo'],
  ['mihoko','miharu','seika','sumiyo','kana'],['kuro','yuu','ako','arata','shizuno'],
  ['teru','takami','sumire','seiko','awai'],['toki','izumi','sera','hiroko','ryuuka'],
  ['mutsuki','kaori','satomi','momoko','yumi'],['komaki','tomoe','haru','hatsumi','kasumi'],
  ['suzu','yuuko','hiroe','kinue','kyouko'],['shiromi','aislinn','kurumi','sae','toyone']
 ];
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
  cutins:storedPrefs.cutins!==false,voice:storedPrefs.voice!==false,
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
 if(!valid(saved))saved=null;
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
  b.setAttribute('aria-pressed',String(cfg.sfx));b.setAttribute('aria-label',cfg.sfx?'关闭音效':'开启音效');b.title=b.getAttribute('aria-label');
 }
 function toggleSound(){
  cfg.sfx=!cfg.sfx;remember();paintSound();
  if(!cfg.sfx)SkillAudio.stop();
  else sound();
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
  paintLead(c);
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
   const p=saved.players[0],name=saved.mode==='team'?Game.school(saved,0):lookup(p.character).name;
   const stage=Game.stageName(saved)+(saved.honba?' '+saved.honba+' 本场':'');
   note.textContent=[stage,name,p.score.toLocaleString('zh-CN')+' 点',saved.phase==='result'?'结算中':''].filter(Boolean).join(' · ');
  }
  paintSeed();paintSound();paintCards();
 }
 function goLobby(){
  $('lobby').hidden=false;$('lobby').classList.remove('hidden');$('game').hidden=true;$('game').classList.add('hidden');summary();window.scrollTo(0,0);
 }
 function fitSheetViewport(){
  const view=window.visualViewport, overlay=$('overlay');
  const keyboard=(sheetType==='draft'||sheetType==='settings')&&view&&(view.width<=600||view.height<=480)&&
   Math.abs(view.scale-1)<0.05&&window.innerHeight-view.height>100;
  overlay.classList.toggle('draft-keyboard',!!keyboard);
  if(keyboard){
   overlay.style.setProperty('--draft-height',view.height+'px');
   overlay.style.setProperty('--draft-top',view.offsetTop+'px');
   if(sheetType==='settings'&&document.activeElement?.id==='seed'){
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
  for(const kind of ['draft','team','records','settings','install','rules'])sheet.classList.toggle('is-'+kind,type===kind);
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
  const schools=draftGroups.map(group=>{
   const school=group.key==='0'?null:SchoolArt(group.members[0]);
   return '<button type="button" data-school="'+group.key+'" aria-pressed="false">'+
    (school?'<span style="color:'+school.color+'">'+school.crest+'</span>'+group.label:'全部学校')+'</button>';
  }).join('');
  const styles=playstyles.map(style=>'<option>'+style+'</option>').join('');
  $('sheet-body').innerHTML='<div class="draft-surface"><div class="draft-toolbar"><span>'+matchLabel(cfg)+'</span><button id="shuffleTeam">'+icon('shuffle')+' 随机三位对手</button></div>'+
   '<div class="draft-seats" id="draftSeats" aria-label="选择要更换的席位"></div>'+
   '<div class="draft-filters"><label class="draft-search">'+icon('search')+'<input type="search" id="draftSearch" aria-label="搜索雀士姓名或技能" aria-controls="draftPool" placeholder="搜姓名或技能" autocomplete="off" spellcheck="false"></label>'+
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
    '<div class="draft-readout"><strong id="draftSkillName">'+icon(c.icon)+c.skill+'<small>'+c.playstyle+'</small></strong><p id="draftSkillDesc">'+detail+'</p></div></div>'+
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
 function start(options){
  if(!$('overlay').hidden)closeSheet();
  Rooms.newMatch();sound('skill');Table.start(options);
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
 const settingLabels={randomStart:'随机起家',sfx:'游戏声音',voice:'技能语音',cutins:'全屏技能演出',motion:'牌桌动效',portraits:'动态立绘',haptics:'操作震动'};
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
 const voiceSeats=()=>sheetType==='feedback'&&saved?saved.players.map(p=>p.character):activeLineup();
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
  sampleStatus();
  if($('voiceSummary'))$('voiceSummary').textContent=voiceLabels[cfg.voiceLanguage]+'配音';
 }
 function refreshSwitches(){
  const descriptions={
   randomStart:cfg.randomStart?'首局随机决定庄家。':'首局由你坐庄。',
   sfx:'控制牌桌声音、技能音效与语音。',
   voice:cfg.sfx?'关闭后保留字幕和技能音效。':'开启游戏声音后可播放配音。',
   cutins:motionEnabled()?'点击画面可跳过。关闭后改为牌桌横幅。':'开启牌桌动效后可播放全屏演出。',
   portraits:reducedMotion?.matches?'系统已启用减弱动态效果，立绘保持静止。':'大厅、角色大图和牌桌上的呼吸与眨眼。关闭可节省电量。',
   motion:reducedMotion?.matches?'系统已启用减弱动态效果，直接显示出牌结果和静态提示。':'显示四家出牌的手部动作、鸣牌动效和技能演出。关闭后直接显示结果。',
   haptics:canVibrate()?'选牌轻振，出牌、鸣牌与和牌各有节奏。':'当前浏览器未提供震动，牌桌保留视觉提示。'
  };
  for(const button of $('sheet-body').querySelectorAll('[data-switch]')){
   const key=button.dataset.switch;
   button.disabled=(key==='haptics'&&!canVibrate())||(['motion','portraits'].includes(key)&&!!reducedMotion?.matches)||
    (key==='cutins'&&!motionEnabled())||(key==='voice'&&!cfg.sfx);
   button.setAttribute('aria-checked',String(!button.disabled&&cfg[key]));
   $('pref-note-'+key).textContent=descriptions[key];
  }
 }
 const feedbackRows=()=>Rooms.row()+settingRow('sfx')+settingRow('voice')+
  '<div class="option-row voice-setting"><div><strong>配音语言</strong><small id="voiceHint" aria-live="polite"></small></div>'+
  '<div class="voice-controls">'+voiceButtons()+
  '<button type="button" id="voiceSample" aria-describedby="voiceHint">试听</button></div></div>'+
  ['motion','cutins','portraits','haptics'].map(settingRow).join('');
 function showFeedback(opener){
  showSheet('牌桌反馈',feedbackRows()+'<button class="btn-gold sheet-cta" id="backToPause">返回暂停菜单</button>','feedback',opener);
  refreshSwitches();sampleStatus();Rooms.refreshLabels();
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
  showSheet('对局设置',
   choicesRow(choiceGroups[0])+'<div id="dealerOption">'+settingRow('randomStart')+'</div>'+
   choiceGroups.slice(1).map(choicesRow).join('')+
   '<div class="seed-row"><label for="seed">牌山种子</label><input id="seed" type="text" maxlength="64" autocomplete="off" spellcheck="false" aria-describedby="seed-tip" placeholder="留空随机"><button type="button" id="clearSeed">清空</button></div>'+
   '<p class="sheet-note" id="seed-tip">同规则、同种子可重现起始牌山。后续摸牌受出牌和鸣牌等选择影响。</p>'+
   '<details class="feedback-settings"><summary>技能演出、语音与牌桌反馈<span id="voiceSummary"></span></summary>'+feedbackRows()+'</details>'+
   '<div class="lineup-actions"><span>'+(saved?'规则下局生效，声音立即生效。':'设置自动保存')+'</span><button class="btn-gold" id="applySetup"></button></div>','settings',opener);
  syncVoice();Rooms.refreshLabels();
  $('sheet-body').querySelector('.feedback-settings').addEventListener('toggle',e=>{
   if(!e.target.open)SkillAudio.stop();
  });
  const seedInput=$('seed');
  seedInput.value=cfg.seed;
  seedInput.oninput=()=>{
   cfg.seed=cleanSeed(seedInput.value);remember();paintSeed();
  };
  $('clearSeed').onclick=()=>{seedInput.value='';seedInput.oninput();seedInput.focus()};
  refreshSettings();
  $('applySetup').onclick=()=>{sound();openDraft(0)};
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
   +entry('自摸与荣和','自己摸到和牌张选「自摸」。他人打出和牌张可选「荣和」，由放铳者付款。')
   +entry('操作设置','在牌桌或暂停菜单里可开启「自动和牌」或「不鸣牌」。不鸣牌时仍可荣和。关闭「自动理牌」后，出牌时可手动交换手牌位置。')
   +entry('键盘操作','用 ← → 选牌，Enter 确认，Esc 取消选择或暂停。R 立直，S 技能，W 和牌。P 跳过鸣牌，有荣和机会时此快捷键无效。')
   +entry('复盘与重赛','在大厅查看「个人战绩」和「役种图鉴」。用「牌谱复盘」回看牌局，或按原规则和种子重新挑战同一副起始牌山。不同选择会改变后续进程。');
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
   const currentId=!$('game').hidden&&!$('game').classList.contains('hidden')&&saved?saved.players[0].character:activeLineup()[0];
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
   if(key==='sfx'||key==='voice')syncVoice();
   sound();
  }
 });
 document.addEventListener('keydown',e=>{
  if($('overlay').hidden)return;
  if(e.isComposing||e.keyCode===229)return;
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
 $('play').onclick=()=>{if(saved){sound();Table.resume(saved)}else requestStart()};
 $('setup').onclick=e=>{sound();showSettings(e.currentTarget)};$('openGuide').onclick=e=>{sound();showRules(0,e.currentTarget)};
 for(const button of document.querySelectorAll('[data-records]')){
  button.onclick=()=>{sound();Records.open(button.dataset.records,button)};
 }
 $('toggleSound').onclick=toggleSound;
 Rooms.start(cfg,remember);
 summary();
 return {goLobby,saveGame,clearSave,sound,audioContext,toggleSound,voiceButtons,selectVoice,feedback,showFeedback,showRules,showSheet,closeSheet,
  startSeeded:options=>requestStart(options,true),validSave:valid,
  get savedGame(){return saved},get preferences(){return cfg},
  get motionEnabled(){return motionEnabled()},get storageOK(){return storageOK}};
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
    const team = opener.closest('#teamLineup');
    const list = team ? team.querySelectorAll('[data-gallery]') : document.querySelectorAll('#draftPool [data-pick]');
    const roles = opener.id==='heroProfile'
      ? Array.from(document.querySelectorAll('#cards [data-portrait]'), img=>roster.get(img.dataset.portrait))
      : Array.from(list, button => roster.get(button.dataset.gallery || button.dataset.pick));
    if (!roles.includes(selected)) roles.unshift(selected);
    let index = roles.indexOf(selected);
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
            '<h3 class="gallery-skill"></h3><p class="gallery-detail"></p>'+
            '<h3>被动特性</h3><p class="gallery-passive"></p>'+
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
    function show(change) {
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
      one('.gallery-copy').scrollTop = 0;
      if (roles.length>1) one('.gallery-count').textContent = (index+1)+' / '+roles.length;
      app.sound();
      SkillAudio.prepare([c.id]);
    }
    let swiped=false;
    dialog.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (event.target===dialog || button===one('.gallery-close')) dialog.close();
      else if (button?.dataset.page) show(Number(button.dataset.page));
      else if (button?.dataset.voiceLang) {
        app.selectVoice(button.dataset.voiceLang,dialog);
        SkillAudio.prepare([roles[index].id]);
      }
      else if (button?.hasAttribute('data-preview')) SkillScene.play(roles[index],{preview:true});
      else if (button?.hasAttribute('data-sound')) {
        app.toggleSound();setSound();SkillAudio.prepare([roles[index].id]);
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
      dialog.remove();
      if (opener.isConnected) opener.focus({preventScroll:true});
    }, {once:true});
    show(0);
    document.body.appendChild(dialog);
    dialog.showModal();
  }
})();

// Depth layers are cut once from the displayed picture. CSS drives the resting pose.
// Only the small eye patch needs a drawing loop, for the duration of a blink.
(() => {
  if(!window.Path2D || !window.IntersectionObserver || !window.ResizeObserver) return;
  const root=document.documentElement, live=new Map();
  const pct=x=>x+'%';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  function layer(parent,cls,tag='span'){
    const node=document.createElement(tag);
    node.className='portrait-'+cls;
    parent.appendChild(node);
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
  function lid(ctx,eye,amount,leftEye,wink){
    const [x,y,x2,y2,up,down,skin,ink]=eye, span=x2-x, slope=(y2-y)/span;
    const pad=Math.max(2.25,span*.059), radius=span/2+pad;
    const upper=up+pad,lower=down+pad,crease=wink?-up*.39:down*.53;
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
    function paint(amount,wink=false){
      ctx.clearRect(left,top,width,height);
      if(amount<=0)return;
      ctx.globalAlpha=Math.min(1,amount*5);
      const near=eyes[0][2]-eyes[0][0] >= eyes.at(-1)[2]-eyes.at(-1)[0] ? 0 : 1;
      eyes.forEach((eye,i)=>{
        if(!wink||i===near)lid(ctx,eye,amount,i===0,wink);
      });
      // Punch holes in the lid layer to reveal bangs and spectacle rims.
      if(front){
        ctx.globalCompositeOperation='destination-out';
        ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fill(front);
        ctx.globalCompositeOperation='source-over';
      }
    }
    function animate(wink=false){
      clearTimeout(rec.timer);
      cancelAnimationFrame(rec.raf);
      const start=performance.now(),duration=wink?540:178+Math.random()*56;
      const close=wink ? .22 : .35,open=wink ? .69 : .56;
      function frame(now){
        const t=(now-start)/duration;
        if(t>=1){paint(0);schedule(2850+Math.random()*3850);return;}
        const k=clamp(t<close?t/close:t<open?1:(1-t)/(1-open),0,1);
        paint(k*k*(3-2*k),wink);
        rec.raf=requestAnimationFrame(frame);
      }
      rec.raf=requestAnimationFrame(frame);
    }
    function schedule(delay){
      rec.timer=setTimeout(animate,delay);
    }
    rec.wink=()=>animate(true);
    const scene=rec.holder.closest?.('#skillScene');
    if(scene)schedule(Number(scene.dataset.duration)*.29);
    else schedule(rec.holder.matches('.gallery-art,.hero-art,.m-skill-art')?900+Math.random()*750:1250+Math.random()*3300);
  }
  function pose(rec){
    const {img,holder}=rec,id=img.dataset.portrait,rig=PORTRAIT_RIGS[id];
    const w=rig.width||400,h=rig.height||400;
    const tiny=holder.matches('.m-avatar');
    const scale=tiny ? .3 : Math.min(1.6,img.naturalWidth/w);
    const stage=layer(holder,'stage');
    stage.setAttribute('aria-hidden','true');
    rec.stage=stage;
    const space=layer(stage,'space'), chest=layer(space,'breath');
    const direction=Math.random()>.5?1:-1, cycle=3.8+Math.random()*1.55;
    const cx=rig.eyes.length?(rig.eyes[0][0]+rig.eyes.at(-1)[2])/2:w/2;
    const cy=rig.eyes.length?Math.max(...rig.eyes.map(e=>(e[1]+e[3])/2)):h*.37;
    const headHeight=Math.min(h,Math.ceil(cy+h*.34));
    const vars={cycle:cycle+'s',offset:(-Math.random()*cycle)+'s',drift:pct(direction*(id==='hero' ? .085 : .16)),
      turn:(direction*.45)+'deg',incline:(direction*.46)+'deg','chest-x':pct(100*cx/w),'neck-x':pct(100*cx/w)};
    for(const [key,value] of Object.entries(vars))space.style.setProperty('--'+key,value);
    const body=canvas(chest,'body',w*scale,h*scale);
    cutout(body,img,rig.body,scale);
    let face=chest;
    if(!tiny){
      face=layer(chest,'head');
      setBox(face,0,0,100,headHeight*100/h);
      const head=canvas(face,'head-layer',w*scale,headHeight*scale);
      head.drawImage(body.canvas,0,0);
    }
    eyelids(rec,face,rig,w,tiny?h:headHeight,Math.max(scale,tiny ? .5 : 1));
    if(holder.matches('.gallery-art')){
      holder.setAttribute('role','button');
      holder.setAttribute('aria-label','轻触立绘互动');
      holder.tabIndex=0;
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
    fit(rec);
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
    if(rec.holder.matches('.m-avatar')){
      stage.style.transform=style.transform;
      stage.style.transformOrigin=style.transformOrigin;
    }
  }
  function stop(rec){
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
    if(rec.stage||rec.failed||!rec.visible||!img.isConnected||!img.naturalWidth||!img.clientWidth)return;
    try{pose(rec)}
    catch{stop(rec);rec.failed=true}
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
  const targets='.hero-art,.draft-cover,.seat-preview,.gallery-art,.m-spot,.m-skill-art,.m-result-portrait,.m-avatar,.skill-actor';
  // Table updates replace the board DOM. Reattach the same painted layers when
  // the seat's portrait has not changed, so a discard cannot interrupt a blink.
  function reuseSeat(img,holder){
    const kind=holder.matches('.m-avatar')?'.m-avatar':holder.matches('.m-spot')?'.m-spot':null;
    if(!kind)return;
    for(const [old,rec] of live){
      if(old.isConnected||!rec.stage||old.dataset.portrait!==img.dataset.portrait||!rec.holder.matches(kind))continue;
      visibility.unobserve(old);
      sizes.unobserve(old);
      live.delete(old);
      rec.img=img;
      rec.holder=holder;
      holder.appendChild(rec.stage);
      return rec;
    }
  }
  function refresh(){
    const allowed=!document.hidden&&root.dataset.portraits==='live';
    const gallery=document.querySelector('#skillScene[open]')||document.querySelector('#portraitGallery[open]');
    const scope=gallery||(!document.getElementById('overlay').hidden?document.querySelector('.is-draft #draftFooter'):
      document.getElementById('game').classList.contains('hidden')?document.getElementById('lobby'):
      document.querySelector('#game .m-dialog')||document.getElementById('game'));
    const wanted=new Set();
    if(allowed&&scope)for(const img of scope.querySelectorAll('img[data-portrait]')){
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
          [...item.addedNodes,...item.removedNodes].some(n=>n.id==='portraitGallery'||n.id==='skillScene')){
        refresh();break;
      }
    }
  });
  changes.observe(root,{attributes:true,attributeFilter:['data-portraits']});
  changes.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','open','inert']});
  document.addEventListener('load',e=>{
    const rec=live.get(e.target);
    if(rec)rec.stage ? fit(rec) : start(rec);
  },true);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  refresh();
})();

// Spoken at activation, before a delayed draw or counter is resolved.
const SKILL_LINES = {
  saki:    {line:'岭上的花，开吧！',ja:'嶺上の花、咲いて！',theme:'bloom'},
  nodoka:  {line:'每一张，都算数。',ja:'一枚ずつ、正確に。',theme:'vision'},
  yuuki:   {line:'东场！我先冲啦！',ja:'東場だ、飛ばすじぇ！',theme:'thunder'},
  koromo:  {line:'陪衣去海底赏月吧。',ja:'衣と海底で月見だ！',theme:'tide'},
  hisa:    {line:'我偏要等那一张。',ja:'あえて、あの一枚よ。',theme:'fortune'},
  mako:    {line:'这牌河，我见过。',ja:'この河、見覚えあるのう。',theme:'ink'},
  mihoko:  {line:'让我看清你的花色。',ja:'あなたの色、見せて。',theme:'frost'},
  kana:    {line:'垫底？看我反击喵！',ja:'ラスから逆転にゃ！',theme:'flame'},
  shizuno: {line:'进了山，就听我的！',ja:'山なら私に任せて！',theme:'ward'},
  ako:     {line:'吃碰之后才有戏！',ja:'鳴いてからが勝負よ！',theme:'gust'},
  kuro:    {line:'宝牌们，回家啦！',ja:'ドラさん、帰ってきて！',theme:'fortune'},
  yuu:     {line:'暖风，往这边吹。',ja:'あったかい風、こっちへ。',theme:'gust'},
  teru:    {line:'镜子里，藏不住。',ja:'鏡はごまかせない。',theme:'frost'},
  sumire:  {line:'目标，就锁定你。',ja:'狙いは、お前だ。',theme:'vision'},
  toki:    {line:'让我先看一巡。',ja:'一巡先、見るで。',theme:'time'},
  ryuuka:  {line:'接下来，是这两张。',ja:'次はこの二枚や。',theme:'time'},
  touka:   {line:'聚光灯，照过来！',ja:'ライトはわたくしに！',theme:'orbit'},
  momoko:  {line:'嘘，别看见我哦。',ja:'しっ、見ちゃダメっすよ。',theme:'ink'},
  yumi:    {line:'你在等哪一张？',ja:'何待ちだ？',theme:'frost'},
  jun:     {line:'这股风，往哪吹呢？',ja:'風はどっちに吹く？',theme:'gust'},
  komaki:  {line:'请在梦里为我指路。',ja:'夢で、お導きを。',theme:'orbit'},
  tomoe:   {line:'水一清，路就明了。',ja:'水が澄めば、道が見える。',theme:'tide'},
  haru:    {line:'黑糖，也要成双。',ja:'黒糖も、トイツで。',theme:'fortune'},
  hatsumi: {line:'四方的风，起舞吧！',ja:'四方の風よ、舞え！',theme:'gust'},
  kasumi:  {line:'愿此间只余一色。',ja:'どうか、ひと色に。',theme:'ward'},
  arata:   {line:'这一球，瞄准全中。',ja:'狙うはストライク。',theme:'thunder'},
  sera:    {line:'这把就打个大的！',ja:'でっかいの、いくで！',theme:'flame'},
  awai:    {line:'星星，偷偷拐个弯！',ja:'お星さま、ちょっと寄り道！',theme:'orbit'},
  suzu:    {line:'热身结束，开火！',ja:'本番や、撃つで！',theme:'flame'},
  yuuko:   {line:'这对役牌先留着。',ja:'役牌は残すのよー。',theme:'bloom'},
  hiroe:   {line:'听得宽，才够爽！',ja:'待ちは広くてナンボや！',theme:'thunder'},
  kinue:   {line:'中间的空位交给我！',ja:'真ん中は任せて！',theme:'gust'},
  kyouko:  {line:'攻还是守，算算看。',ja:'押すか引くか、計算や。',theme:'vision'},
  shiromi: {line:'好麻烦，选哪张呢？',ja:'だるい…どれ切ろう。',theme:'time'},
  aislinn: {line:'还差一笔，连起来！',ja:'あと一筆、つなげ！',theme:'ink'},
  kurumi:  {line:'这口可不给你吃！',ja:'チーはさせないよ！',theme:'ward'},
  sae:     {line:'盯住你，封印！',ja:'逃がさない、封印！',theme:'ward'},
  toyone:  {line:'等等我，我也要追！',ja:'待って、私も追っかける！',theme:'orbit'},
  hajime:  {line:'别眨眼，首尾互换！',ja:'見てて、上と下を交換！',theme:'fortune'},
  tomoki:  {line:'检索所有进张。',ja:'受け入れ、全件検索。',theme:'vision'},
  takami:  {line:'该到收获的时候了。',ja:'そろそろ、収穫です。',theme:'bloom'},
  seiko:   {line:'鱼儿，来咬钩吧！',ja:'お魚さん、食いつけ！',theme:'tide'},
  izumi:   {line:'先抢一步再说！',ja:'一歩先に行くで！',theme:'thunder'},
  hiroko:  {line:'你的习惯，我记下了。',ja:'その癖、覚えたで。',theme:'vision'},
  miharu:  {line:'留一张，以防万一。',ja:'念のため、一枚。',theme:'ink'},
  sumiyo:  {line:'这张字牌，再等等。',ja:'この字牌、もう少し。',theme:'frost'},
  seika:   {line:'再往上，爬一级！',ja:'もう一段、上へ！',theme:'bloom'},
  satomi:  {line:'前排的，往后挪挪！',ja:'先頭さん、後ろへどうぞ！',theme:'time'},
  kaori:   {line:'这次也拜托好运啦！',ja:'運の神様、今回も！',theme:'fortune'},
  mutsuki: {line:'两头，我都等得起。',ja:'両面で、気長に待つ。',theme:'tide'}
};

// Deterministic environment layers for the skill stage. Geometry uses screen
// coordinates and a normalized timeline, independent of frame rate and skip.
const SkillNature = (() => {
  const {sin,cos,abs,PI}=Math, tau=2*PI;
  const clamp=n=>Math.max(0,Math.min(1,n));
  const loop=n=>n-Math.floor(n);
  const ease=t=>1-(1-clamp(t))**3;
  const noise=(seed,i)=>loop(sin((seed%8191)*11+i*173.34)*43758.55);
  function ramp(gradient,...colors){
    colors.forEach((value,i)=>gradient.addColorStop(i/(colors.length-1),value));
    return gradient;
  }
  function glow(c,x,y,r,color){
    c.fillStyle=ramp(c.createRadialGradient(x,y,0,x,y,r),color,color.slice(0,7)+'00');
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function dot(c,x,y,r,color){
    c.beginPath();c.arc(x,y,r,0,tau);
    c.fillStyle=color;c.fill();
  }
  function stroke(c,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function shard(c,x,y,length,halfWidth,angle,light,shadow){
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(0,-length);c.lineTo(halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=light;c.fill();
    c.beginPath();c.moveTo(0,-length);c.lineTo(-halfWidth,0);c.lineTo(0,length*.66);
    c.fillStyle=shadow;c.fill();c.restore();
  }
  function petal(c,x,y,s,a,depth,color){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s*depth);
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(-.62,-.65,-.25,-1.22,-.07,-1.02);
    c.lineTo(.015,-.88);c.lineTo(.105,-1.04);
    c.bezierCurveTo(.43,-1.14,.57,-.42,0,0);
    c.fillStyle=color;c.fill();c.restore();
  }
  function blossom(c,x,y,s,a){
    for(let i=0;i<5;i++)petal(c,x,y,s,a+i*tau/5,.91,i%2?'#fba7c9':'#ffd7de');
    dot(c,x,y,s*.38,'#db4d7b');
    dot(c,x,y,s*.19,'#ffe7ab');
  }
  function bloom({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const u=ease(4*t);
    glow(c,x-r*.47,y-r*.62,r*1.64,'#ff458955');
    // The branches enter from offstage. Blossoms open from base to tip.
    c.save();
    c.translate(Math.min(x-r*(tall?1.14:1.36),r*.42),y-r*(tall ? .736 : .61));
    c.rotate(.07*sin(t*5));c.scale(r,r);
    c.beginPath();c.moveTo(-.87,.34);c.quadraticCurveTo(-.16,.18,.21,.07);
    c.lineTo(.03,-.55);c.lineTo(.28,.02);c.lineTo(.75,-.12);
    c.lineTo(1.44,.02);c.lineTo(.75,-.07);c.lineTo(.5,.035);
    c.lineTo(.76,.36);c.lineTo(.44,.05);c.lineTo(-.8,.52);
    c.fillStyle='#380f30';c.fill();stroke(c,'#fd9aa767',.006);
    for(let i=0;i<17;i++){
      const k=i/17, n=noise(seed,i);
      blossom(c,k*1.66-.21,.21-.33*sin(k*2.5)+n*.15,
        (.04+.064*n)*ease(5*t+.35-k),n*5+t*.38);
    }
    blossom(c,.03,-.41,.14*u,t*.3);
    blossom(c,.67,.27,.097*u,-t*.18);
    c.restore();
    // Silk filaments wrap around the focal point, then break up into petals.
    c.save();c.translate(x,y);c.rotate(-.4);c.scale(1,.6);
    for(let j=0;j<7;j++){
      const a=t*1.9+j*.042;
      c.beginPath();c.ellipse(0,0,r*(1.53+j*.035),r*(1.18-j*.03),0,a,a+4.52);
      stroke(c,j===3?'#ffdce36c':'#ff91bb32',r*(j%3?.003:.014));
    }
    c.restore();
    for(let i=0;i<65;i++){
      const n=noise(seed,2*i), f=noise(seed,2*i+1), k=loop(n+t*(.31+f*.22));
      const px=k*(w+r)-r*.5,py=(.04+f)*h+r*(.19*sin(k*6+f*8)-k*.57);
      const s=r*(.015+.077*n*n);
      c.globalAlpha=(.4+.55*f)*clamp(Math.min(k,1-k)*15)*(.35+.65*u);
      petal(c,px,py,s,k*11+n*12,.13+.89*abs(sin(f*8+t*8)),i%3?i%2?'#fff0e8':'#fd779f':accent);
    }
    c.globalAlpha=1;
  }
  function tide({ctx:c,w,h,t,x,y,r,accent,seed,tall}){
    const mx=x-r*(tall ? .4 : .47),my=y-r*(tall ? .81 : .57)+r*.08*(1-ease(2.1*t));
    const radius=r*(.26+.047*ease(4*t)),horizon=y+r*.47;
    glow(c,mx,my,r*1.74,'#4b7aed66');
    glow(c,mx,my,r*.71,accent+'57');
    for(let i=0;i<60;i++){
      const n=noise(seed,i);
      dot(c,n*w,noise(seed,i+60)*horizon,r*(.0015+.003*n),
        i%3?'#b5edff83':'#fff8f5bb');
    }
    c.save();
    c.beginPath();c.arc(mx,my,radius,0,tau);
    c.fillStyle=ramp(c.createLinearGradient(0,my-radius,0,my+radius),
      '#fff5d2f5','#ccdffff0','#adaae98c');
    c.fill();stroke(c,'#fffada',r*.004);c.clip();
    for(let i=0;i<27;i++){
      const px=(noise(seed,i)*2-1)*radius,py=(noise(seed,i+50)*2-1)*radius;
      dot(c,mx+px,my+py,radius*(.03+noise(seed,i+16)*.22),'#5741a315');
    }
    c.restore();
    for(let i=0;i<5;i++){
      const px=mx+(.3*t-1+noise(seed,i)*1.92)*r,py=my+(.38-.64*noise(seed,i+7))*r;
      c.beginPath();c.moveTo(px-r*.62,py);c.quadraticCurveTo(px,py-r*.055,px+.72*r,py);
      c.fillStyle='#b9dcff58';c.fill();
    }
    const water=ramp(c.createLinearGradient(0,horizon,0,h),'#65c6ed88','#2a5699ab','#11183deb');
    c.fillStyle=water;c.fillRect(0,horizon,w,h-horizon);
    for(let i=0;i<7;i++){
      const shade=i/7;
      const y0=horizon+(h-horizon)*shade**1.3;
      const amp=r*(.01+.062*shade);
      c.beginPath();c.moveTo(0,y0);
      for(let j=0;j<=54;j++){
        const px=j*w/54,a=px/r;
        c.lineTo(px,y0+amp*(sin(a*4.1+2*i-t*5)+.55*sin(a*7.5+t*7-i)+.18*cos(a*13-t*4)));
      }
      stroke(c,'#98e7ff8a',r*.004);
      c.lineTo(w,h);c.lineTo(0,h);c.fillStyle='#11174940';c.fill();
    }
    for(let i=0;i<70;i++){
      const n=noise(seed,i),d=loop(noise(seed,i+70)+.2*t);
      const px=mx+r*(n-.5)*(.23+d*.86)+r*.053*sin(d*28-5*t);
      const py=horizon+(h-horizon)*d;
      c.beginPath();c.moveTo(px,py);c.lineTo(px+r*(.015+n*.22),py);
      stroke(c,i%3?'#bceeff8c':'#fff8eaba',.7+r*d*.006);
    }
    for(let i=0;i<18;i++){
      const d=loop(noise(seed+4,i)-t*.45);
      c.beginPath();c.arc(noise(seed,i)*w,d*h,r*(.009+.019*noise(seed+1,i)),0,tau);
      stroke(c,'#d2efff5a',.9);
    }
  }
  function frost({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.71,'#4bcef44e');
    c.save();c.translate(x,y);c.rotate(t*.51-.35);
    const s=r*(.74+.32*ease(3.2*t));
    c.scale(s,s);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.beginPath();c.moveTo(0,.24);c.lineTo(0,1.14);
      for(const v of [-1,1]){
        c.moveTo(0,.72);c.lineTo(v*.205,.88);
        c.moveTo(0,.85);c.lineTo(v*.102,.956);
        c.moveTo(0,.55);c.lineTo(v*.32,.73);c.lineTo(v*.48,.58);
        c.moveTo(0,.48);c.lineTo(v*.19,.34);c.lineTo(v*.31,.34);
      }
      stroke(c,'#69d2ff42',.035);
      stroke(c,'#e1faff94',.006);
      shard(c,0,1.09,.083,.04,0,'#ddfeffe6','#79c6ff8d');
      shard(c,.42,.73,.25,.064,-PI/6,accent+'82','#7fe6ff53');
    }
    c.restore();
    // Sharp prismatic facets travel outward along the snowflake's rays.
    for(let i=0;i<50;i++){
      const m=noise(seed,i),a=noise(seed,i+51)*tau+t*.09;
      const d=loop(noise(seed,i+12)+t*.56);
      const px=x+sin(a)*r*(.47+1.52*d),py=y+cos(a)*r*(.47+1.52*d);
      const s=r*(.014+.133*m*m);
      c.globalAlpha=sin(PI*d);
      shard(c,px,py,s,s*.36*(.35+abs(sin(7*t+i))),-a,'#c6f8ffb7',accent+'6d');
    }
    c.globalAlpha=1;
    for(let i=0;i<29;i++){
      const k=loop(noise(seed,i+94)+.29*t);
      dot(c,w*noise(seed,i+3)+r*.075*sin(t*5+i),h*k,r*(.003+.007*noise(seed,i)),'#e1f6ffb9');
    }
  }
  function flame({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,h,r*1.84,'#ff380395');
    glow(c,x-r,y,r,'#ff872c46');
    // Separate, folded tongues of fire lean in the direction of the rush.
    for(let i=0;i<24;i++){
      const n=noise(seed,i),f=noise(seed,i+42),k=loop(n+t*.85);
      const px=(i/22-.05)*w,py=h+r*.15;
      const length=(.34+.74*f)*r*(1.32+sin(PI*k)*.55);
      const width=(.05+.19*n)*r;
      const bend=sin(k*tau+i*5)*.19*r;
      const rise=py-length;
      c.beginPath();c.moveTo(px-width,py);
      c.bezierCurveTo(px-width+2*bend,py-length*.48,px-width*.92,rise+length*.42,px+r*.28+bend,rise);
      c.bezierCurveTo(px+r*.03,rise+length*.37,px+bend,rise+length*.8,px+width*1.54,rise+length*.49);
      c.quadraticCurveTo(px+width*.8,rise+length*.73,px+width,py);
      c.fillStyle=ramp(c.createLinearGradient(0,rise,0,py),'#f42e0f32','#ff501da6','#ffc15e');
      c.fill();stroke(c,i%2?'#ffb44176':'#f9371438',r*.004);
    }
    for(let i=0;i<77;i++){
      const n=noise(seed,i),m=noise(seed,i+77),k=loop(n+t*(.5+m*.5));
      const px=m*w+r*(k*.5+.06*sin(k*13+i)),py=h*(1-k);
      c.globalAlpha=sin(k*PI);
      shard(c,px,py,r*(.006+.044*n*n),r*.006,.3+.27*sin(i+7*t),'#ffdfa3',i%2?'#ff8f39':accent);
    }
    c.globalAlpha=1;
  }
  function thunder({ctx:c,w,h,t,x,y,r,accent,seed}){
    const rush=ease(t*4.2);
    glow(c,x,y,r*1.54,'#7562ed72');
    c.save();c.translate(x,y);
    const limit=Math.hypot(w,h);
    for(let i=0;i<84;i++){
      const angle=i*2.4+noise(seed,i)*.08;
      const d=loop(noise(seed,i+21)+t*.77);
      const inner=r*(.72+d*1.3);
      c.beginPath();c.moveTo(cos(angle)*inner,sin(angle)*inner);
      c.lineTo(cos(angle+.007)*limit,sin(angle+.007)*limit);
      c.lineTo(cos(angle)*limit,sin(angle)*limit);
      c.fillStyle=i%3?'#b795ff2e':'#fff1b369';c.fill();
    }
    c.rotate(.18*t);
    // Stable topology avoids random full-screen flashes from frame to frame.
    for(let i=0;i<7;i++){
      c.rotate(tau/7);
      const offset=noise(seed,i)*.42;
      c.beginPath();c.moveTo(0,r*(.31+offset));
      for(let j=0;j<16;j++){
        const d=r*(.36+offset+j*.114*rush);
        const dx=r*((noise(seed+17*i,j)-.5)*.32+sin(t*9+j+i)*.047);
        c.lineTo(dx,d);
        if(j%5===3){
          c.lineTo(dx-r*.18,d+r*.17);
          c.lineTo(dx-r*.114,d+r*.185);
          c.lineTo(dx-r*.25,d+r*.32);
          c.moveTo(dx,d);
        }
      }
      c.lineJoin='round';
      c.lineCap='round';
      const power=.69+.28*cos(i*2+t*8);
      stroke(c,'#9273ff38',r*.072*power);
      stroke(c,i%2?accent+'b3':'#ffd788ae',r*.021*power);
      stroke(c,'#ffffebe6',r*.008*power);
      glow(c,0,r*(.31+offset),r*.15,'#fbd0ff5c');
      const d=r*(.59+offset+loop(t*.77+i*.3)*1.56);
      shard(c,0,d,r*.065,r*.01,.4,'#ffefb9','#fcfcf8');
    }
    c.beginPath();c.arc(0,0,r*(.48+.16*rush),-t*4-.92,PI*1.23-t*4);
    stroke(c,'#ffcd7a54',r*.008);
    c.restore();
  }
  function gust({ctx:c,w,h,t,x,y,r,accent,seed}){
    glow(c,x,y,r*1.76,'#43e5cb45');
    const fill=ramp(c.createLinearGradient(0,0,w*.73,0),accent+'0a','#95ffe896','#99e7ff14');
    for(let band=0;band<3;band++){
      const k=band-1;
      const center=y+r*(k*.8+.13*sin(4*t+band));
      for(let j=0;j<5;j++){
        const mid=center+r*(j-2)*.075;
        const end=mid-r*(.71+.18*sin(6*t+j*.4));
        const px=x+r*.35*cos(t*4+band);
        c.beginPath();c.moveTo(-r,mid+r*.24);
        c.bezierCurveTo(px-r*.25,mid-r*1.27,px,mid+r*1.49,w+r,end);
        if(!j){
          c.bezierCurveTo(px,mid+r*1.53,px-r*.25,mid-r*1.03,-r,mid+r*.24);
          c.fillStyle=fill;c.fill();
        }
        stroke(c,j===1?accent+'ab':'#dcfff955',r*(j===1 ? .007 : .003));
      }
    }
    // Curved feather vanes, with a pale central rachis and a split tip.
    for(let i=0;i<22;i++){
      const n=noise(seed,i),d=loop(n+t*.79);
      const px=d*(w+r)-r*.5,py=noise(seed,i+74)*h+r*(.19*sin(d*7+i)-d*.45+.25);
      const s=r*(.025+.114*noise(seed,i+33));
      c.save();c.translate(px,py);c.rotate(.47*sin(d*7+i)-.32);
      c.scale(s,s*(.25+abs(sin(d*8+i))));c.globalAlpha=.72;
      c.beginPath();c.moveTo(-1,.36);c.bezierCurveTo(-.67,-.18,.27,-.63,1,-.28);
      c.quadraticCurveTo(.72,-.04,.33,.03);c.lineTo(.1,-.04);c.lineTo(.2,.07);
      c.quadraticCurveTo(-.34,.09,-1,.36);c.fillStyle=i%3?'#ddfff2':accent;c.fill();
      c.beginPath();c.moveTo(-1.23,.53);c.quadraticCurveTo(-.48,-.12,.81,-.245);
      stroke(c,'#88d8d4',.052);c.restore();
    }
  }
  return {bloom,tide,frost,flame,thunder,gust};
})();

// Time is normalised by the cut-in player. All geometry is local to a 300-unit
// radius, so the same choreography works in a tall or a wide viewport.
const SkillMagic = (() => {
  const {PI, sin, cos, max, min, abs, floor} = Math, tau = 2 * PI;
  const frac = n => n - floor(n);
  const sample = (seed,n) => frac(sin((seed % 65521) * .119 + n * 71.07) * 8751.31);
  const enter = t => 1 - Math.pow(max(0,1 - t * 4),3);
  function stage({ctx:c,x,y,r},rotation=0){
    c.translate(x,y);
    c.scale(r/300,r/300);
    c.rotate(rotation);
    c.lineJoin='round';
    return c;
  }
  function ring(c,r,stroke,width=1,a=0,b=tau){
    c.beginPath(); c.arc(0,0,r,a,b);
    c.strokeStyle=stroke; c.lineWidth=width; c.stroke();
  }
  function halo(c,x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2);
  }
  function diamond(c,x,y,r,color){
    c.fillStyle=color;
    c.beginPath();
    c.moveTo(x-r*.85,y); c.lineTo(x-r*.16,y-r*.16);
    c.lineTo(x,y-r*1.4); c.lineTo(x+r*.16,y-r*.16);
    c.lineTo(x+r*.85,y); c.lineTo(x+r*.16,y+r*.16);
    c.lineTo(x,y+r*1.4); c.lineTo(x-r*.16,y+r*.16);
    c.fill();
  }
  function marks(c,count,rad,len,thick,color,offset=0){
    c.save(); c.rotate(offset); c.fillStyle=color;
    for(let i=0;i<count;i++){
      c.fillRect(-thick*.5,-rad,thick,len);
      c.rotate(tau/count);
    }
    c.restore();
  }
  const roman=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
  function time(f){
    const {t,seed}=f, q=enter(t);
    const c=stage(f,-.06-.18*t+.34*(1-q));
    const zoom=.8+.18*q+.03*t;
    c.scale(zoom,zoom);
    halo(c,0,0,405,'#66d7ff46');
    ring(c,353,'#ddab6875',1);
    ring(c,332,'#a7fff45c',1);
    marks(c,96,335,4,2,'#fffac765',-t);
    ring(c,313,'#bb701776',10);
    ring(c,315,'#ffe395c0',2.5);
    ring(c,308,'#ffe39599');
    marks(c,120,304,7,1.6,'#fae6ae85');
    marks(c,12,305,17,3.5,'#fffbd3bc');
    ring(c,244,'#ffda8590',1.4);
    ring(c,236,'#ffe4b66e',3.2);
    ring(c,220,'#ffd57835');
    c.fillStyle='#fff3c5ba'; c.font='28px Georgia,serif';
    c.textAlign='center'; c.textBaseline='middle';
    c.save();
    for(let i=0;i<12;i++){
      c.fillText(roman[i],0,-267);
      diamond(c,0,-238,6,'#fff5b6ce');
      c.rotate(PI/6);
    }
    c.restore();
    for(let i=0;i<3;i++){
      const angle=tau*(i/3)+t*1.7;
      ring(c,332,'#a2faff91',2.5,angle-.85,angle);
      diamond(c,332*cos(angle),332*sin(angle),10,'#c9ffffe8');
    }
    const rotation = .26*(seed%18)-tau*(.39*q+.78*t+.05*sin(t*5));
    for(const [a,len,width,color] of [[rotation/5+1.7,174,7,'#ffdb8ae0'],[rotation,269,4,'#bbffffdc']]){
      c.save(); c.rotate(a);
      c.fillStyle=color;
      c.beginPath(); c.moveTo(0,49); c.lineTo(width,3); c.lineTo(width*.58,-len+29);
      c.lineTo(width*1.7,-len+33); c.lineTo(0,-len);
      c.lineTo(-width*1.7,-len+33); c.lineTo(-width*.58,-len+29); c.lineTo(-width,3);
      c.closePath(); c.fill(); c.restore();
    }
    ring(c,19,'#ffedbaad',4); ring(c,9,'#bdffffdd',8);
  }

  function vision(f){
    const {t,seed,ctx:c,w,h}=f, q=enter(t);
    // Streaks of encoded numbers, drifting at different depths behind the reticle.
    const step=max(23,f.r/10);
    c.fillStyle='#50c6ff27';
    for(let i=0;i<w;i+=step)c.fillRect(i,0,.6,h);
    for(let j=0;j<h;j+=step)c.fillRect(0,j,w,.6);
    c.font='bold '+max(11,step*.4)+'px monospace';
    for(let i=0;i<14;i++){
      const xx=sample(seed,13*i+3)*w;
      const yy=frac(sample(seed,i+4)+t*(.5+.55*sample(seed,i)))*(h+step*4)-step*4;
      c.fillStyle='#54d5ff4a';
      for(let j=0;j<5;j++){
        const code=((i*1453+j*789+floor(6*t)*71+seed)>>>0).toString(2);
        c.fillText(code.slice(-5),xx,yy+j*step*.68);
      }
    }
    stage(f);
    halo(c,0,0,389,'#2783ff59');
    const aperture=245+85*(1-q)-18*t;
    ring(c,aperture,'#77e4ff85',2);
    marks(c,84,aperture+10,6,1.8,'#9cfdff99',t*.8);
    for(let i=0;i<4;i++){
      const a=i*PI/2+.18+.15*sin(t*6), b=i*PI/2-.88*t;
      ring(c,aperture+24,'#53bbff95',8,a,a+.68);
      ring(c,aperture+24,'#f3ffffaf',8,a+.7,a+.78);
      ring(c,aperture-15,'#86faff91',2,b,b+1.2);
      c.save();c.rotate(i*PI/2);
      c.fillStyle='#abffffc2'; c.fillRect(-1,-aperture-41,2,66);
      c.fillStyle='#6fe6ffa8'; c.fillRect(-200,-200,35,4); c.fillRect(-200,-200,4,35);
      c.restore();
    }
    c.save();
    c.rotate(-.29);
    const scan=-370+t*795, band=c.createLinearGradient(0,scan-97,0,scan);
    band.addColorStop(0,'#01dfff00');band.addColorStop(1,'#37edff45');
    c.fillStyle=band; c.fillRect(-720,scan-97,1440,97);
    c.fillStyle='#91f5ffbc'; c.fillRect(-720,scan,1440,1.7);
    c.restore();
  }

  function wheelTile(c,index){
    c.fillStyle='#df941ba8'; c.fillRect(-21,-27,45,60);
    c.fillStyle='#ffedabdd'; c.fillRect(-23,-30,45,60);
    c.fillStyle='#6d2708'; c.fillRect(-19,-26,37,52);
    if(index%3===0){
      c.strokeStyle='#ffe4a6'; c.lineWidth=2.5;
      c.strokeRect(-13,-6,25,14); c.fillStyle='#ffce6b';c.fillRect(-2,-19,3.5,38);
    } else if(index%3===1) {
      ring(c,13,'#ffdb74',2.5); ring(c,9,'#ef9960',2);
      diamond(c,0,0,5,'#fff3a3');
    } else {
      c.fillStyle='#f2cc6d';
      for(const d of [-1,1]){
        c.fillRect(d*9-2,-15,4,31);c.fillRect(d*9-4,-3,8,5);
      }
      c.fillStyle='#ffefc0';c.fillRect(-2,-20,4,40);c.fillRect(-4,-4,8,6);
    }
  }
  function fortune(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f);
    halo(c,0,0,500,'#f997285c');
    c.save();c.rotate(t*.17);
    const rays=c.createRadialGradient(0,0,110,0,0,690);
    rays.addColorStop(0,'#ffdf7a00'); rays.addColorStop(.36,'#ffbf4430'); rays.addColorStop(1,'#fcb94e00');
    c.fillStyle=rays;
    for(let i=0;i<58;i++){
      c.rotate(tau/58);
      const breadth=6+sample(seed,i)*26;
      c.beginPath();c.moveTo(-1,-125); c.lineTo(breadth,-690); c.lineTo(-12,-690); c.fill();
    }
    c.restore();
    const radius=289-(1-q)*104+sin(t*5)*7;
    ring(c,radius,'#efb33952',45);ring(c,radius-33,'#ffd58e9a',1.5);
    ring(c,radius+33,'#ffebafb5',2);ring(c,radius+39,'#ffcb588e');
    c.rotate(-(1-q)*.62+t*.46);
    for(let i=0;i<10;i++){
      c.rotate(tau/10);
      c.save();c.translate(0,-radius);
      c.rotate(.12*sin(i+t*6));
      c.scale(.24+.76*abs(cos(i*.56+t*3)),1);
      wheelTile(c,(seed+i)>>>0);c.restore();
      const angle=.1*PI;
      const xx=sin(angle)*radius, yy=-cos(angle)*radius;
      halo(c,xx,yy,28,'#ffce4fb9');
      diamond(c,xx,yy,7+5*abs(sin(t*8+i)),'#fff8bded');
    }
  }

  function ward(f){
    const {seed,t}=f,q=enter(t);
    const c=stage(f,-.48*(1-q)+.13*t);
    const radius=275+(1-q)*115;
    halo(c,0,0,455,'#fb234540');
    ring(c,radius,'#e9223b8a',18);ring(c,radius+10,'#ffd090bc',2);
    ring(c,radius+18,'#ff595a91',2);ring(c,radius-13,'#ffb988cf',2);
    marks(c,84,radius+8,16,3,'#ffb38388',-t*.24);
    c.save();c.rotate(-.32*t);
    for(let j=0;j<2;j++){
      c.beginPath();c.moveTo(0,-radius);
      for(let i=1;i<=3;i++)c.lineTo(sin(i*tau/3)*radius,-cos(i*tau/3)*radius);
      c.strokeStyle='#f0264485';c.lineWidth=9;c.stroke();
      c.strokeStyle='#ffd1a6ac';c.lineWidth=1.7;c.stroke();
      c.rotate(PI/3);
    }
    c.restore();
    ring(c,radius*.48,'#ff613478',4);ring(c,radius*.45,'#ffbd9d85',1.5);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      c.save();c.translate(0,-radius-13*sin(t*6+i));
      c.rotate(sin(i*2+t*5)*.13);
      c.fillStyle='#ffe9bde3';c.fillRect(-18,-51,36,106);
      c.strokeStyle='#ad142b';c.lineWidth=1.4;c.strokeRect(-14,-47,28,98);
      c.fillStyle='#b52a2a';
      c.fillRect(-8,-38,16,3);c.fillRect(-6,-32,12,2);
      c.beginPath();c.moveTo(0,-28);c.lineTo(-10,-17);c.lineTo(8,-12);c.lineTo(-8,6);
      c.lineTo(9,1);c.lineTo(-8,25);c.lineTo(8,20);c.stroke();
      c.fillRect(-1,-40,2,67);c.strokeRect(-7,30,14,14);
      c.fillRect((seed+i)%2?-5:2,32,3,10); c.restore();
    }
    for(let i=0;i<24;i++){
      const u=frac(sample(seed,i)+t*.35);
      c.fillStyle='#ff7858a1';
      c.fillRect(-430+sample(seed,i+22)*935,490-u*1040,2,7+22*sample(seed,i+59));
    }
  }

  function orbit(f){
    const {ctx:c,t,w,h,seed,accent}=f;
    for(let i=0;i<116;i++){
      const sx=sample(seed,2*i)*w, sy=sample(seed,2*i+1)*h;
      const pulse=.72+.28*sin(t*8+i);
      if(i%8===0)diamond(c,sx,sy,(3+sample(seed,i)*6)*pulse,'#fff5f0c0');
      else{c.fillStyle=i%3?'#ccedffbe':'#ffd5ddbc';c.fillRect(sx,sy,2*pulse,2*pulse);}
    }
    stage(f,-.42);
    halo(c,-90,50,490,'#7f4af65c');halo(c,62,106,330,'#1769ff70');
    for(let i=0;i<5;i++){
      const radius=230+i*71, yRatio=.42+i*.055;
      const a=(i*2.38+t*2.86+.56*enter(t)+sample(seed,i)*.69);
      c.rotate(.13);
      c.save();c.scale(1,yRatio);
      ring(c,radius,'#aba0ff60',2);
      ring(c,radius,'#bcceff99',4,a-1.03,a);
      ring(c,radius,'#ffead777',9,a-.26,a);
      c.restore();
      const xx=radius*cos(a),yy=yRatio*radius*sin(a);
      halo(c,xx,yy,69,i%2?accent+'c0':'#71c2fff1');
      diamond(c,xx,yy,16-i,'#fff8dc');
    }
    for(let i=0;i<7;i++){
      const xx=-860+1750*frac(sample(seed,i+26)+t*.82),yy=-540+sample(seed,i+83)*1050;
      const g=c.createLinearGradient(xx-188,yy,xx,yy);
      g.addColorStop(0,'#a586ff00');g.addColorStop(1,'#fffbdabe');
      c.fillStyle=g;c.fillRect(xx-188,yy,188,2);
      diamond(c,xx,yy,6,'#f4ffff');
    }
  }

  function ink(f){
    const {t,seed,accent}=f;
    const c=stage(f,-.23+t*.09);
    const sweep=1-Math.pow(1-min(1,t*1.75),3);
    halo(c,-16,0,460,'#a2d9ea45');
    // Vary the thickness and radius along an open brush stroke. Dry bristles
    // at the outside of the spiral leave irregular unpainted strips.
    const start=-PI*.77;
    c.fillStyle='#0b101edf';
    c.beginPath();
    for(let i=0;i<=120;i++){
      const p=i<60?1:-1, u=i<60?i/60:(120-i)/60;
      const a=start+tau*u*sweep*.96;
      const taper=Math.pow(1-u,.55)*min(1,u*14);
      const radius=282-58*u+8*sin(3*a)+p*taper*(62+9*sin(5*a)+4*sin(15*a));
      c.lineTo(radius*cos(a),radius*sin(a));
    }
    c.fill();
    c.lineCap='round';
    for(let i=1;i<17;i++){
      const depth=i%2?1:-1;
      const offset=depth*(22+sample(seed,i)*32);
      const length=(.76+sample(seed,i+40)*.21)*sweep*tau;
      c.beginPath();
      for(let j=0;j<=45;j++){
        const u=j/45, a=start+length*u;
        const radius=282-58*u+offset*(1.1-u*.59)+9*sin(3*a+i*.28);
        c.lineTo(radius*cos(a),radius*sin(a));
      }
      c.strokeStyle=i%4===1?'#dfffff8a':i%4===3?accent+'8a':'#151627be';
      c.lineWidth=1.1+sample(seed,i+80)*5;c.stroke();
    }
    for(let i=0;i<85;i++){
      const u=sample(seed,2*i),a=start+tau*u;
      if(u>sweep)continue;
      const v=t-u*.25, radius=253+sample(seed,i+47)*(90+224*v);
      const xx=cos(a)*radius,yy=sin(a)*radius;
      const size=1+Math.pow(sample(seed,i+75),5)*16;
      c.fillStyle=i%7===0?'#ff6b5aae':i%4===0?'#d3fffba1':'#080c1dd9';
      c.beginPath();c.ellipse(xx,yy,size*(1.9-v*.56),size*.81,a,0,tau);c.fill();
    }
    c.rotate(-.27);
    c.fillStyle='#fe6151b0';
    c.beginPath();c.moveTo(-585,167);
    c.quadraticCurveTo(-274,179,195,105);c.quadraticCurveTo(-155,191,-585,167);c.fill();
  }

  return {time,vision,fortune,ward,orbit,ink};
})();

// Score each character separately. The instrument sets the attack, decay and
// overtone, the rhythm gives note onsets, and each number is a MIDI pitch.
const SkillSound=(()=>{
  const instruments={
    harp:   ['sine',.008,.53,2.01,.15],
    reed:   ['triangle',.066,.55,2.00,.055],
    glass:  ['sine',.014,.66,2.71,.10],
    mallet: ['sine',.005,.32,3.03,.115],
    strings:['triangle',.025,.42,1.01,.23],
    chime:  ['sine',.023,.63,1.502,.21],
    bell:   ['sine',.006,.57,2.43,.17],
    synth:  ['triangle',.009,.37,2.00,.10]
  };
  const rhythm={
    lift:[.05,.21,.35,.62], skip:[.06,.145,.44,.535],
    drift:[.09,.38,.68],   race:[.04,.13,.22,.32,.56],
    pulse:[.04,.25,.46,.67],cascade:[.025,.135,.28,.47,.72],
    arc:[.07,.18,.39,.49,.74], pause:[.065,.18,.65]
  };
  const scores={
    saki:   ['harp','cascade',62,69,74,78,81],
    nodoka: ['synth','pulse',76,72,79,84],
    yuuki:  ['strings','race',62,69,71,74,81],
    koromo: ['chime','drift',74,69,62],
    hisa:   ['mallet','pause',69,70,76],
    mako:   ['reed','pulse',67,62,65,60],
    mihoko: ['glass','lift',65,72,77,81],
    kana:   ['strings','arc',62,57,69,74,76],
    shizuno:['bell','drift',55,62,67],
    ako:    ['mallet','race',74,79,74,83,86],
    kuro:   ['bell','cascade',60,67,72,76,84],
    yuu:    ['reed','drift',64,67,72],
    teru:   ['glass','arc',76,71,65,71,76],
    sumire: ['mallet','pause',76,76,64],
    toki:   ['bell','pulse',81,76,72,69],
    ryuuka: ['harp','skip',67,74,69,76],
    touka:  ['strings','lift',60,64,67,79],
    momoko: ['glass','pause',74,73,66],
    yumi:   ['strings','pulse',71,67,64,76],
    jun:    ['reed','arc',69,65,60,65,72],
    komaki: ['chime','cascade',62,67,69,74,72],
    tomoe:  ['harp','drift',69,76,74],
    haru:   ['mallet','skip',72,72,79,79],
    hatsumi:['reed','lift',67,69,74,72],
    kasumi: ['chime','drift',60,67,72],
    arata:  ['mallet','cascade',72,69,67,64,52],
    sera:   ['strings','lift',55,62,67,74],
    awai:   ['glass','arc',76,83,78,71,88],
    suzu:   ['synth','race',55,60,62,65,72],
    yuuko:  ['harp','skip',65,69,72,69],
    hiroe:  ['synth','skip',67,72,76,84],
    kinue:  ['harp','pause',69,76,72],
    kyouko: ['mallet','arc',71,67,69,65,62],
    shiromi:['chime','pause',67,65,69],
    aislinn:['harp','lift',72,79,76,84],
    kurumi: ['mallet','pause',74,67,55],
    sae:    ['bell','pulse',66,60,59,54],
    toyone: ['strings','cascade',57,64,69,72,76],
    hajime: ['bell','skip',67,79,79,67],
    tomoki: ['synth','race',72,76,79,83,86],
    takami: ['reed','lift',60,65,69,72],
    seiko:  ['mallet','arc',72,69,62,69,81],
    izumi:  ['synth','race',64,71,76,78,83],
    hiroko: ['mallet','pulse',67,71,74,71],
    miharu: ['harp','pulse',76,72,69,67],
    sumiyo: ['chime','pause',57,64,69],
    seika:  ['harp','cascade',64,66,68,71,76],
    satomi: ['mallet','lift',72,67,64,79],
    kaori:  ['glass','race',72,81,79,76,84],
    mutsuki:['reed','skip',60,67,72,67]
  };

  // Short filtered bursts share one repeatable noise sample per context.
  // Generating audio never consumes the match's random-number stream.
  const buffers=new WeakMap();
  function noise(ctx){
    if(buffers.has(ctx))return buffers.get(ctx);
    const buffer=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    let seed=1031;
    for(let i=0;i<samples.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      samples[i]=seed/2147483648-1;
    }
    buffers.set(ctx,buffer);
    return buffer;
  }
  const hz=note=>440*Math.pow(2,(note-69)/12);
  let active;
  function stop(){
    if(!active)return;
    const {ctx,out,sources}=active;
    active=null;
    if(ctx.state==='closed')return;
    const t=ctx.currentTime;
    // Fade this cue only. Speech, discard and settlement audio use other buses.
    const level=out.gain.value;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(level,t);
    out.gain.linearRampToValueAtTime(0,t+.024);
    for(const src of sources){
      try{src.stop(t+.03)}catch{/* Already ended on older WebKit. */}
    }
  }
  function play(ctx,character,{blocked=false,speed=1,voiced=false}={}){
    stop();
    const id=character?.id,score=scores[id];
    if(!ctx?.createGain||ctx.state==='closed'||!Array.isArray(score))return;
    const theme=SKILL_LINES[id].theme;
    const [instrument,pattern,...notes]=score;
    const [wave,attack,tail,ratio,harmonic]=instruments[instrument];
    const scale=speed>=2 ? .67 : 1;
    const start=ctx.currentTime+.014;
    const out=ctx.createGain(),scene=ctx.createGain();
    const cue=active={ctx,out,sources:[]};
    try{
      out.gain.value=voiced ? .44 : .81;
      // Keep the cue's attack, then make space for quieter syllables.
      if(voiced){
        out.gain.setValueAtTime(.44,start);
        out.gain.linearRampToValueAtTime(.34,start+.09*scale);
      }
      out.connect(ctx.destination);
      scene.connect(out);
      // A single, subdued early reflection. No feedback or long reverb tails.
      const echo=ctx.createDelay(),wet=ctx.createGain();
      echo.delayTime.value=.102*scale;
      wet.gain.value=.16;
      scene.connect(echo).connect(wet).connect(out);
      let last,latest=0;
      function shape(source,signal,at,len,level,rise,pan,channel){
        const t=start+at*scale,d=len*scale,end=t+d;
        const env=ctx.createGain();
        env.gain.setValueAtTime(0,t);
        env.gain.linearRampToValueAtTime(level,t+Math.min(rise*scale,d*.3));
        env.gain.exponentialRampToValueAtTime(level*.36,t+d*.47);
        env.gain.exponentialRampToValueAtTime(.00001,end);
        signal.connect(env);
        if(ctx.createStereoPanner&&pan){
          const stereo=ctx.createStereoPanner();
          stereo.pan.value=pan;
          env.connect(stereo).connect(channel);
        }else env.connect(channel);
        source.start(t);
        // Keep the destination connected for the final reflection.
        source.stop(end+.12*scale);
        cue.sources.push(source);
        if(end>latest){last=source;latest=end}
      }
      function tone(at,len,from,to,level,pan=0,type='sine',rise=.008,channel=scene){
        const source=ctx.createOscillator();
        source.type=type;
        source.frequency.setValueAtTime(from,start+at*scale);
        if(from!==to)source.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        shape(source,source,at,len,level,rise,pan,channel);
      }
      function sweep(at,len,from,to,gain,rise,pan=0,channel=scene){
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
        source.buffer=noise(ctx);
        filter.type='bandpass';filter.Q.value=1.2;
        filter.frequency.setValueAtTime(from,start+at*scale);
        filter.frequency.exponentialRampToValueAtTime(to,start+(at+len)*scale);
        source.connect(filter);
        shape(source,filter,at,len,gain,rise,pan,channel);
      }
      const base=hz(notes[0]);
      switch(theme){
        case 'bloom':
          sweep(0,.77,630,3600,.071,.20,-.24);
          tone(.42,.65,base*2,base*2.02,.017,.36,'sine',.15);
          break;
        case 'tide':
          sweep(0,.92,340,1260,.099,.26,-.37);
          sweep(.38,.79,1070,320,.076,.19,.38);
          tone(.055,.18,base*.57,base*1.33,.04);
          break;
        case 'frost':
          for(const [i,f] of [1.5,2.25,3].entries())
            tone(.115*i,.24,base*f,base*f*.98,.021-i*.004,i%2 ? .5 : -.44);
          sweep(.1,.46,3000,1050,.049,.013);
          break;
        case 'flame':
          sweep(0,.54,195,1550,.16,.08);
          sweep(.26,.64,830,220,.126,.13);
          tone(.135,.34,base,base*.36,.046,0,'triangle');
          break;
        case 'thunder':
          sweep(.015,.29,2250,240,.152,.005);
          tone(.08,.34,202,81,.051,0,'triangle');
          sweep(.133,.51,387,154,.144,.04,.3);
          break;
        case 'orbit':
          tone(.035,.96,base*.5,base*.503,.039,-.38,'sine',.18);
          tone(.17,.93,base*.75,base*.754,.032,.38,'sine',.21);
          break;
        case 'vision':
          tone(0,.23,base*.5,base*2,.023,-.42,'sine',.024);
          for(const t of [.22,.302])tone(t,.09,base*1.5,base*1.5,.026,.4);
          break;
        case 'time':
          for(const i of [0,1,2,3]){
            const at=.04+i*.21,pan=i%2 ? .39 : -.39;
            sweep(at,.07,2500,900,.084,.003,pan);
            tone(at,.08,i%2?1210:980,460,.025,pan);
          }
          break;
        case 'ward':
          tone(0,.73,base*.75,base*.736,.053,0,'triangle',.012);
          tone(.05,.79,base*1.514,base*1.5,.023,.44,'sine',.06);
          sweep(.38,.30,460,1940,.082,.075);
          break;
        case 'gust':
          sweep(0,.65,450,2100,.096,.15,-.56);
          sweep(.29,.69,1750,380,.082,.16,.56);
          tone(.22,.52,base,base*1.5,.019,.33,'sine',.14);
          break;
        case 'fortune':
          for(const [i,at] of [.03,.26,.42,.51].entries()){
            tone(at,.19,base*2.01,base*2,.023-i*.004,i%2 ? .36 : -.32);
            sweep(at,.065,1710,800,.062,.003);
          }
          break;
        case 'ink':
          sweep(.035,.31,2350,710,.082,.053,-.28);
          sweep(.24,.44,600,2460,.065,.078,.32);
          tone(.41,.22,base*.8,base*.33,.036);
          break;
      }
      notes.forEach((note,i)=>{
        const at=rhythm[pattern][i];
        if(blocked&&at>.40)return;
        const f=hz(note),pan=(i/(notes.length-1)-.5)*.74;
        const final=i===notes.length-1;
        const level=i===0 ? .068 : final ? .062 : .049;
        tone(at,final?tail+.14:tail,f,f,level,pan,wave,attack);
        tone(at,tail*.72,f*ratio,f*ratio,level*harmonic,-pan,'sine',attack*.8);
      });
      if(blocked){
        scene.gain.setValueAtTime(1,start+.39*scale);
        scene.gain.linearRampToValueAtTime(0,start+.46*scale);
        sweep(.394,.23,2240,320,.15,.004,0,out);
        tone(.405,.36,332,118,.067,0,'triangle',.004,out);
        tone(.50,.44,216,155,.044,0,'sine',.016,out);
      }
      last.onended=()=>{
        if(active===cue)active=null;
        out.disconnect();
      };
    }catch{
      // Unsupported audio nodes must never interrupt play.
      out.disconnect();
      active=null;
    }
  }
  return {play,stop};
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
    if(cache.has(key))return cache.get(key);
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
  function endSample(status){
    const update=sample;
    sample=null;
    update?.(status);
  }
  function stop(){
    serial++;
    SkillSound.stop();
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
  return {prepare,play,audition,stop};
})();

// A single stage is shared by live play and the gallery. It never mutates the hand.
const SkillScene=(()=>{
  const themes={...SkillMagic,...SkillNature};
  const colors={
    bloom:['#4a132c','#ff7d9a'],tide:['#102856','#6cdfff'],frost:['#24426d','#9ee9ff'],
    flame:['#5f171b','#ff9857'],thunder:['#502248','#ffcf60'],gust:['#0d4246','#87f5d0'],
    time:['#35205c','#d0a3ff'],vision:['#082d51','#5cfaff'],fortune:['#542f0a','#ffd05d'],
    ward:['#551321','#ff6966'],orbit:['#221545','#aa9aff'],ink:['#172730','#a2e2ed']
  };
  let current=null;
  function compose(c,blocked,duration,preview){
    const {theme,line,ja}=SKILL_LINES[c.id];
    const reading=preview&&app.preferences.voiceLanguage==='ja'?'<span class="sc-reading" lang="ja">'+ja+'</span>':'';
    const [base,glow]=colors[theme], el=document.createElement('dialog');
    el.id='skillScene';
    el.setAttribute('aria-labelledby','skillHeadline');
    el.setAttribute('aria-describedby','skillDialogue');
    el.dataset.theme=theme;
    el.dataset.duration=duration;
    el.dataset.motion=app.motionEnabled?'full':'still';
    const values={base,glow,accent:c.color,length:duration+'ms'};
    for(const [k,v] of Object.entries(values))el.style.setProperty('--sc-'+k,v);
    el.innerHTML='<div class="sc-stage">'+
      '<canvas class="sc-horizon" aria-hidden="true"></canvas>'+
      '<div class="sc-focus"><div class="skill-actor">'+characterPortrait(c)+'</div></div>'+
      '<div class="sc-glass"></div><div class="sc-ray"></div><div class="sc-flare"></div>'+
      '<div class="sc-dust" aria-hidden="true"></div>'+
      '<div class="sc-bounds" aria-hidden="true"></div>'+
      '<div class="sc-wordmark">'+
        '<div class="sc-cast"><span>'+c.school+'</span><b>'+c.name+'</b></div>'+
        '<h2 id="skillHeadline" aria-label="'+c.skill+'">'+Array.from(c.skill,(letter,i)=>
          '<span aria-hidden="true" style="--i:'+i+'">'+letter+'</span>').join('')+'</h2>'+
        '<div class="sc-rule" aria-hidden="true"><i></i><i></i><i></i></div>'+
        '<p id="skillDialogue">「'+line+'」'+reading+'</p>'+
        (blocked?'<p class="sc-blocked">被「'+blocked+'」抵消</p>':'')+
      '</div>'+
      '<div class="sc-tag">'+(preview?'技能预览':'技能发动')+'</div>'+
      '<button type="button" class="sc-skip" autofocus>跳过 <svg viewBox="0 0 22 16" aria-hidden="true"><path d="M2 2L9 8 2 14M11 2L18 8 11 14" stroke="currentColor" stroke-width="2.5" fill="none"/></svg></button>'+
      '<div class="sc-time"></div></div>';
    const dust=el.querySelector('.sc-dust');
    for(let i=0;i<21;i++){
      const part=document.createElement('i');
      part.style.cssText='--x:'+((i*47+12)%101)+'%;--y:'+((i*31+21)%102)+'%;--sz:'+(i%4+1)+'px;--delay:'+(-i*.053*duration)+'ms';
      dust.append(part);
    }
    const img=el.querySelector('img');
    img.addEventListener('error',()=>{
      const avif=el.querySelector('source');
      if(avif)avif.remove();
      else img.hidden=true;
    });
    return el;
  }
  function paint(scene,c){
    const {el}=scene;
    const canvas=el.querySelector('canvas');
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const theme=SKILL_LINES[c.id].theme;
    const f={ctx,accent:c.color,seed:ROSTER.findIndex(p=>p.id===c.id)+1};
    function fit(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      const scale=Math.min(devicePixelRatio||1,1.6,Math.sqrt(1280000/Math.max(1,w*h)));
      canvas.width=Math.max(1,Math.ceil(w*scale));
      canvas.height=Math.max(1,Math.ceil(h*scale));
      ctx.setTransform(scale,0,0,scale,0,0);
      const tall=h>w*1.12;
      Object.assign(f,{w,h,tall,r:Math.min(w,h)*.42,x:w*(tall ? .44 : .32),y:h*(tall ? .67 : .41)});
    }
    function draw(t){
      f.t=t;
      ctx.clearRect(0,0,f.w,f.h);
      ctx.save();
      try{themes[theme](f);}finally{ctx.restore();}
    }
    fit();
    const start=performance.now();
    let last=-Infinity;
    function animate(now){
      if(scene!==current)return;
      if(now-last>=31){
        last=now;
        draw(Math.max(0,Math.min(1,(now-start)/scene.duration)));
      }
      scene.raf=requestAnimationFrame(animate);
    }
    scene.resize=()=>{fit();if(el.dataset.motion==='still')draw(.48);};
    window.addEventListener('resize',scene.resize);
    if(el.dataset.motion==='still')draw(.48);
    else animate(start);
  }
  function finish(scene,advance){
    if(!scene || current!==scene)return;
    current=null;
    clearTimeout(scene.timeout);
    cancelAnimationFrame(scene.raf);
    if(scene.resize)window.removeEventListener('resize',scene.resize);
    if(scene.el?.open)scene.el.close();
    scene.el?.remove();
    SkillAudio.stop();
    if(advance)scene.onEnd?.();
  }
  function cancel(){finish(current,false)}
  function play(c,{speed=1,blocked='',preview=false,onEnd}={}){
    if(current)return;
    const duration=preview?2680:speed===2?1700:2240;
    const scene=current={onEnd,duration};
    const start=performance.now();
    const skip=()=>finish(scene,true);
    // Even if effects are unavailable, the next action must always run once.
    scene.timeout=setTimeout(skip,duration);
    try{
      const el=scene.el=compose(c,blocked,duration,preview);
      el.addEventListener('click',e=>{e.stopPropagation();skip();});
      el.addEventListener('cancel',e=>{e.preventDefault();skip();});
      el.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(['Escape',' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)skip();}
      });
      document.body.appendChild(el);
      el.showModal();
      // Let a long line finish at its own pace. A missing or cancelled clip
      // never holds the table, and a manual skip always releases it at once.
      function hold(remaining){
        const total=Math.ceil(performance.now()-start+remaining);
        if(current!==scene||total<=scene.duration)return;
        scene.duration=total;
        el.dataset.duration=total;
        el.style.setProperty('--sc-length',total+'ms');
        clearTimeout(scene.timeout);
        scene.timeout=setTimeout(skip,remaining);
      }
      SkillAudio.play(c,{speed,blocked,duration,hold});
      paint(scene,c);
    }catch{
      if(!scene.el?.open)skip();
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();});
  window.addEventListener('pagehide',cancel);
  new MutationObserver(()=>{
    if(current&&!app.motionEnabled&&current.el?.dataset.motion==='full')finish(current,true);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
  return {play,cancel,get active(){return !!current;}};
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
  // The HTML, CSS and JS render first. All art stays on demand until explicitly cached.
  window.addEventListener('load', register, {once: true});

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
      '<div class="guide-entry"><strong>离线游玩</strong><p>保存全部角色立绘、中日双语配音、六套场景和手部素材，约 3.8 MB。</p>' +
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
