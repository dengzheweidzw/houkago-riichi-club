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
