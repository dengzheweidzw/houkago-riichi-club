# 雀一下

《天才麻将少女》同人单机游戏。从 **10 所学校的 50 位雀士**中选出自己和三位电脑对手，在手机或电脑上打一桌日麻。你可以试着用宫永咲的「岭上之花」在开杠时摸进和牌张，也可以关闭全桌技能，专心打一场东风战。

**[在线游玩](https://dengzheweidzw.github.io/houkago-riichi-club/)** · **[下载离线版 HTML](https://github.com/dengzheweidzw/houkago-riichi-club/raw/refs/heads/main/offline.html)** · [角色图鉴](#角色图鉴) · [本桌规则](#本桌规则) · [从源码运行](#从源码运行)

![东一局实机截图。神代小莳打出九索立直。小濑川白望选中一索，左侧神代小莳牌河里的一索也随之高亮。](docs/images/table.webp)

## 开始第一局

1. 点大厅的 **「准备对局」**。想先练一手，可以在「对局设置」里把赛制改为「一局战」，也可以在这里关闭角色技能。
2. 先选自己的席位。选人页可以按学校和打法组合筛选，也能用雀士名或技能名搜索。展开学校菜单就能看到全部十校。在全员中搜「松实」能找到姐妹两人，搜「岭上」能找到宫永咲。点头像预览技能，再点 **「确认入座」**。另外三席可以自己指定，也可以随机分配对手。
3. 点 **「开始对局」**。轮到自己时，点一张手牌选中，再点一次或按「出牌」。能吃、碰、杠、立直或和牌时，操作区会出现对应按钮。

第一次打日麻，可以先选**原村和**。轮到自己摸牌后发动「数字演算」，会看到推荐舍牌、向听数和有效牌张数。向听数为 0 表示已经听牌；想知道具体等什么，展开手牌下方的「我的听口」。

**在线游玩**　打开网页版，先载入大厅和本桌四位雀士的立绘。在选人页浏览其他雀士时，再加载她们的立绘。

**离线游玩**　点击大厅底部的「下载离线版」，或从上方「下载离线版 HTML」保存 `offline.html`，用浏览器直接打开。50 位雀士的立绘、牌面和技能动效都在这一个文件里，断网也能开局。

对局进度和选人偏好保存在当前浏览器中。回到原来的网址或本地文件，点「继续对局」即可接着打。如果以前把离线版保存为 `index.html`，更新时请沿用原文件名和位置，以便浏览器找到旧存档。

## 牌桌上能做什么

| 想做什么 | 在哪里看、怎么用 |
| --- | --- |
| 看懂对手的舍牌 | 点选手牌，四家牌河里的同种牌会一并标出。立直者的牌河旁会持续显示立直棒。点头像或牌河可放大舍牌，区分摸切和手切，并查看副露及鸣牌来源。 |
| 比较听口再立直 | 选中一张能打入听牌的牌，可以预览舍牌后的待牌。宣言立直前还能查看未见张数和振听原因。「未见」扣除了自己的手牌及桌面明牌，也包括可能在对手手里的牌。 |
| 判断要不要鸣牌或跳过 | 可以荣和时，「跳过」旁会说明放过后的振听期限。吃、碰后，因食替规则本巡不能打出的手牌会标「禁」，操作区会解释原因。 |
| 发动或防备技能 | 每名雀士每小局可发动一次，通常在自己摸牌后、立直前使用。自己技能旁的「?」说明发动条件。点对手头像能查她本局是否发动过技能，展开技能名可看效果。臼泽塞的封印也会标出被锁定的席位。 |
| 和电脑练攻守 | 电脑会比较向听数和有效进张，遇到立直威胁会考虑现物，在终局结合点差决定是否立直。可以切换 1 倍或 2 倍速度。 |
| 看懂输赢 | 和牌结算列出和牌张、役种、番符、宝牌指示和四家点差。牌型得点、本场加点、供托分开列出，可展开查看各家实际支付。终场顺位下可逐局展开，回看和牌、放铳或流局，以及四家从局初到局末的持点变化。 |
| 调整牌桌反馈 | 四家从各自座位方向伸手出牌，牌落入牌河后松指收手，立直宣言牌会转为横放。大厅「对局设置」和暂停菜单「牌桌反馈」都能切换动效、音效和震动。关闭动效或开启系统减弱动态效果时直接显示落牌结果。震动需设备和浏览器支持。 |

## 本桌规则

- **赛制**　四人各 25,000 点起。一局战在第一次结算后结束，可设随机起庄或自己起庄。东风战由玩家起庄，从东一局打到东四局，可连庄；出现负分时提前结束。
- **牌与鸣牌**　使用 136 张牌，无赤五，允许食断。吃牌只能吃上家，碰和明杠可用任一家舍牌，也支持暗杠、加杠、岭上摸牌和杠宝牌。
- **和牌与计分**　支持一般和牌形、七对子、国士无双。和牌至少需要一役，宝牌只增加番数。按番、符及庄闲关系结算，立直和牌可计里宝牌。多人同时可荣和时采用头跳，按摸牌顺序距放铳者最近的一家获胜。
- **双倍与复合役满**　国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。单独达成其中一项时，闲家荣和得 64,000 点，庄家荣和得 96,000 点，本场和供托另计。独立役满的倍数相加，例如大四喜加字一色共 3 倍，再加四暗刻单骑共 5 倍。新和牌按此规则结算，旧存档中已结算牌局保留当时的点数。
- **振听**　如果自己打过当前的任一待牌，整手都只能自摸。放过可荣和的牌会临时振听，自己再次摸牌或鸣牌后解除。立直后放过则持续到本局结束。

<details>
<summary>展开流局、连庄与供托细则</summary>

- 荒牌时，若有人听牌也有人未听，由未听方合计支付 3,000 点给听牌方。庄家听牌则连庄。支持流局满贯，以及九种九牌、四风连打、四家立直和四杠散了四种途中流局。
- 东风战不延长到南场。东四局庄家和牌且结算后位居首位时直接结束。终场同点按起庄时的座次定顺位。
- 立直供托为 1,000 点。每本场荣和多收 300 点，自摸时三家各多付 100 点。终场仍留在桌上的供托归首位。

</details>

## 角色图鉴

每校五人。展开校名可以查技能，点队员头像可以看完整立绘。选人页还能按「摸牌强化」「牌效进攻」「读牌情报」「防守控场」四种打法筛选。

想重现《全国篇》第二轮先锋战，可以让**片冈优希、上重漫、神代小莳、小濑川白望**同桌。下图选中了宫守女子，点任意一位队员就能预览她的技能。

![宫守女子的选人界面，五名队员并排显示，当前正在预览爱丝琳的「白板绘局」。](docs/images/roster.webp)

**读表提示**　下表写的是游戏内改编效果。「从山顶 4 张中寻找」指最多查看 4 张，若没有符合条件的牌，就照常摸第一张。「进张」指能降低向听数或直接和牌的牌。「门前清」指没有吃、碰或明杠，暗杠仍算门前清。「现物」是某家自己打过的同种牌，对该家可防荣和。「幺九牌」包括一、九数牌和全部字牌。

<details open>
<summary><strong>清澄高校</strong>　宫永咲、原村和、片冈优希、竹井久、染谷真子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/saki-mini.webp" width="48" height="48" alt="查看宫永咲立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/saki.avif)<br>宫永咲 | 岭上之花 | 发动后留到自己下次开杠。补牌时从剩余岭上牌中优先摸可和的一张，其次选有助于自己手牌的一张。 |
| [<img src="assets/nodoka-mini.webp" width="48" height="48" alt="查看原村和立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/nodoka.avif)<br>原村和 | 数字演算 | 根据自己的手牌和桌上明牌推荐舍牌，显示打出后的向听数和有效牌总枚数。 |
| [<img src="assets/yuuki-mini.webp" width="48" height="48" alt="查看片冈优希立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuuki.avif)<br>片冈优希 | 东场速攻 | 自己尚未打出第 3 张牌时可发动。下次普通摸牌从山顶 3 张中优先摸有利牌。 |
| [<img src="assets/hisa-mini.webp" width="48" height="48" alt="查看竹井久立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hisa.avif)<br>竹井久 | 恶待奇袭 | 能打入仍有自摸进张的听牌时，找出未见待牌总枚数最少的听法，列出该打哪张、能等哪些牌。 |
| [<img src="assets/mako-mini.webp" width="48" height="48" alt="查看染谷真子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mako.avif)<br>染谷真子 | 牌谱追忆 | 手中有对手打过的牌时，比对三家牌河，推荐同时对最多家安全的现物。 |

</details>

<details>
<summary><strong>阿知贺女子学院</strong>　高鸭稳乃、新子憧、松实玄、松实宥、鹭森灼</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/shizuno-mini.webp" width="48" height="48" alt="查看高鸭稳乃立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/shizuno.avif)<br>高鸭稳乃 | 深山结界 | 余牌 56 张以内，且对手还有技能可发动或待生效时可用。抵消随后最先发动的对手技能，或最先要生效的对手摸牌技能。 |
| [<img src="assets/ako-mini.webp" width="48" height="48" alt="查看新子憧立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/ako.avif)<br>新子憧 | 鸣牌连携 | 已吃、碰或明杠时，推荐舍牌和断幺九、役牌、染手等做役路线。能打入有役听牌时列出待牌，刚吃碰后也能用。 |
| [<img src="assets/kuro-mini.webp" width="48" height="48" alt="查看松实玄立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kuro.avif)<br>松实玄 | 龙之宝库 | 下次普通摸牌从山顶 6 张中寻找当前的明宝牌，有多张时优先摸更有利于自己手牌的一张。 |
| [<img src="assets/yuu-mini.webp" width="48" height="48" alt="查看松实宥立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuu.avif)<br>松实宥 | 暖色之风 | 下次普通摸牌从山顶 5 张中寻找暖牌。暖牌包括所有万子、红中、1/3/5/6/7/9 筒和 1/5/7/9 索。 |
| [<img src="assets/arata-mini.webp" width="48" height="48" alt="查看鹭森灼立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/arata.avif)<br>鹭森灼 | 球道全中 | 下次普通摸牌从山顶 5 张中找筒子，要求这张筒子能和手里的两张牌凑成顺子或刻子。 |

</details>

<details>
<summary><strong>永水女子高校</strong>　神代小莳、狩宿巴、泷见春、薄墨初美、石户霞</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/komaki-mini.webp" width="48" height="48" alt="查看神代小莳立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/komaki.avif)<br>神代小莳 | 梦中神降 | 门前清且有至少 5 种幺九牌时可用。下次普通摸牌从山顶 5 张中寻找手里缺少的幺九牌。 |
| [<img src="assets/tomoe-mini.webp" width="48" height="48" alt="查看狩宿巴立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/tomoe.avif)<br>狩宿巴 | 祓禊观河 | 有对手吃、碰或明杠后，观察明副露组数最多的一家。优先打她的现物，向听数相同时避开其副露的主要花色。 |
| [<img src="assets/haru-mini.webp" width="48" height="48" alt="查看泷见春立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/haru.avif)<br>泷见春 | 黑糖成双 | 没有副露或暗杠，且至少两种牌各有两张以上时，按七对子路线推荐舍牌，列出哪些单张还能配对、各有几枚未见。 |
| [<img src="assets/hatsumi-mini.webp" width="48" height="48" alt="查看薄墨初美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hatsumi.avif)<br>薄墨初美 | 北席风祭 | 下次普通摸牌从山顶 3 张中找客风牌，自己坐北时扩大到 6 张。优先把客风对子凑成刻子，其次把单张凑成对子。 |
| [<img src="assets/kasumi-mini.webp" width="48" height="48" alt="查看石户霞立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kasumi.avif)<br>石户霞 | 一色结界 | 按手牌和副露的数牌总数锁定最多的花色，并列时按万、筒、索取先。下次普通摸牌从山顶 5 张中寻找该花色。 |

</details>

<details>
<summary><strong>姬松高校</strong>　上重漫、真濑由子、爱宕洋榎、爱宕绢惠、末原恭子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/suzu-mini.webp" width="48" height="48" alt="查看上重漫立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/suzu.avif)<br>上重漫 | 热浪爆发 | 自己已打出至少 4 张牌时可用。下次普通摸牌从山顶 4 张中寻找能降低向听数的牌。 |
| [<img src="assets/yuuko-mini.webp" width="48" height="48" alt="查看真濑由子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuuko.avif)<br>真濑由子 | 役牌策应 | 有役牌对子且同种牌还有未见张数时，推荐保留役牌对子的舍牌，列出还能碰哪些役牌、各有几枚未见。刚吃碰后也能用。 |
| [<img src="assets/hiroe-mini.webp" width="48" height="48" alt="查看爱宕洋榎立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hiroe.avif)<br>爱宕洋榎 | 浪速直取 | 有机会打入有役、未振听且仍有荣和张的听牌时，推荐未见荣和张总数最多的舍牌，并列出可荣和的牌。 |
| [<img src="assets/kinue-mini.webp" width="48" height="48" alt="查看爱宕绢惠立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kinue.avif)<br>爱宕绢惠 | 补位接应 | 手里有嵌张时，下次普通摸牌从山顶 4 张中寻找能填上中间空缺的牌，例如持二、四索时找三索。 |
| [<img src="assets/kyouko-mini.webp" width="48" height="48" alt="查看末原恭子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kyouko.avif)<br>末原恭子 | 攻守算盘 | 有对手立直后，对比进攻舍牌与防守现物各自的向听数和进张。有现物时优先推荐能同时防住更多立直者的一张。 |

</details>

<details>
<summary><strong>宫守女子高校</strong>　小濑川白望、爱丝琳·威夏尔特、鹿仓胡桃、臼泽塞、姊带丰音</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/shiromi-mini.webp" width="48" height="48" alt="查看小濑川白望立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/shiromi.avif)<br>小濑川白望 | 迷手择路 | 有至少两种合法舍牌时，把牌效最好的两种打法列在一起，分别显示舍牌、向听数和未见进张枚数。 |
| [<img src="assets/aislinn-mini.webp" width="48" height="48" alt="查看爱丝琳·威夏尔特立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/aislinn.avif)<br>爱丝琳·威夏尔特 | 白板绘局 | 门前清时可用。下次普通摸牌从山顶 4 张中寻找能与手里两张数牌凑成顺子的一张。 |
| [<img src="assets/kurumi-mini.webp" width="48" height="48" alt="查看鹿仓胡桃立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kurumi.avif)<br>鹿仓胡桃 | 直言截断 | 下家已有舍牌或面子时，推荐一张能确定下家吃不了的牌。刚吃碰后也可发动。这张舍牌仍有被碰、杠或荣和的可能。 |
| [<img src="assets/sae-mini.webp" width="48" height="48" alt="查看臼泽塞立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sae.avif)<br>臼泽塞 | 独眼封印 | 优先锁定有摸牌技能待生效的对手，其次选未立直且未用技能的对手。同条件按下家、对家、上家选取，抵消目标下一次发动的技能，或其下一次摸牌时生效的技能。 |
| [<img src="assets/toyone-mini.webp" width="48" height="48" alt="查看姊带丰音立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/toyone.avif)<br>姊带丰音 | 先负追立 | 有对手立直后，下次普通摸牌从山顶 4 张中寻找能降低向听数的牌，其中可和牌的优先。 |

</details>

<details>
<summary><strong>龙门渕高校</strong>　天江衣、龙门渕透华、井上纯、国广一、泽村智纪</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/koromo-mini.webp" width="48" height="48" alt="查看天江衣立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/koromo.avif)<br>天江衣 | 海底月影 | 余牌 24 张以内时可用。下次普通摸牌从山顶 4 张中优先摸有利于自己手牌的一张。 |
| [<img src="assets/touka-mini.webp" width="48" height="48" alt="查看龙门渕透华立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/touka.avif)<br>龙门渕透华 | 聚光舞台 | 门前清时提前看第一张里宝牌指示牌。在向听数相同的打法中，优先推荐能留下潜在里宝牌的舍牌。 |
| [<img src="assets/jun-mini.webp" width="48" height="48" alt="查看井上纯立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/jun.avif)<br>井上纯 | 流势逆转 | 活牌山至少剩 2 张时，将山顶一张送到山底，原本排在第二张的牌成为下一张普通摸牌。 |
| [<img src="assets/hajime-mini.webp" width="48" height="48" alt="查看国广一立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hajime.avif)<br>国广一 | 掌中变奏 | 活牌山至少剩 2 张时，交换山顶与山底的牌并查看两张牌。原本的山底牌现在排在最前。 |
| [<img src="assets/tomoki-mini.webp" width="48" height="48" alt="查看泽村智纪立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/tomoki.avif)<br>泽村智纪 | 终端检索 | 按向听数和进张推荐舍牌，再列出打出后每一种有效牌的名称和未见枚数。 |

</details>

<details>
<summary><strong>白糸台高校</strong>　宫永照、弘世堇、大星淡、涩谷尧深、亦野诚子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/teru-mini.webp" width="48" height="48" alt="查看宫永照立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/teru.avif)<br>宫永照 | 照魔镜 | 读出三名对手此刻各自的向听数。在向听数相同的舍牌中，优先打最接近和牌者的现物。 |
| [<img src="assets/sumire-mini.webp" width="48" height="48" alt="查看弘世堇立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sumire.avif)<br>弘世堇 | 精准瞄准 | 锁定分数比自己高且分差最小的对手，无人领先时选得分最高的对手。有该家的现物即可列出候选，并推荐牌效最好的一张。 |
| [<img src="assets/awai-mini.webp" width="48" height="48" alt="查看大星淡立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/awai.avif)<br>大星淡 | 星轨偏转 | 自己尚未打出第 3 张牌且余牌至少 2 张时，比较山顶两张对下家向听数的影响，让较不利的一张留在顶端并预看它。向听数相同则保留原顺序。 |
| [<img src="assets/takami-mini.webp" width="48" height="48" alt="查看涩谷尧深立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/takami.avif)<br>涩谷尧深 | 收获之时 | 自己已打出至少 3 张牌时可用。下次普通摸牌从山顶 6 张中寻找与自己前三张舍牌同种的牌。 |
| [<img src="assets/seiko-mini.webp" width="48" height="48" alt="查看亦野诚子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/seiko.avif)<br>亦野诚子 | 垂钓连携 | 有明副露时可用，刚吃碰后也能发动。下次普通摸牌时，若有 1 组明副露，从山顶 3 张中优先摸有利牌。有 2 组看 4 张，有 3 组及以上看 5 张。 |

</details>

<details>
<summary><strong>千里山女子高校</strong>　园城寺怜、清水谷龙华、江口夕、二条泉、船久保浩子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/toki-mini.webp" width="48" height="48" alt="查看园城寺怜立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/toki.avif)<br>园城寺怜 | 一巡先见 | 余牌至少 4 张时，预看自己下一巡预计摸到的一张，并据此安排本巡舍牌。鸣牌或其他改变牌山的技能可能改变结果。 |
| [<img src="assets/ryuuka-mini.webp" width="48" height="48" alt="查看清水谷龙华立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/ryuuka.avif)<br>清水谷龙华 | 双巡读势 | 余牌至少 2 张时，预看下家、对家按当前顺序会摸到的两张牌。在向听数相同的打法中，优先切与这两张牌关联较少的一张。 |
| [<img src="assets/sera-mini.webp" width="48" height="48" alt="查看江口夕立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sera.avif)<br>江口夕 | 火力全开 | 能打入仍有自摸进张的听牌时，推荐计入明宝牌后最高自摸打点的听法。同分时优先选未见进张更多的一边，并提示振听。 |
| [<img src="assets/izumi-mini.webp" width="48" height="48" alt="查看二条泉立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/izumi.avif)<br>二条泉 | 抢先一步 | 自己尚未打出第 3 张牌时可用。下次普通摸牌从山顶 4 张中寻找能降低向听数的二至八数牌。 |
| [<img src="assets/hiroko-mini.webp" width="48" height="48" alt="查看船久保浩子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hiroko.avif)<br>船久保浩子 | 对手档案 | 至少一名对手已舍 3 张牌时，统计舍牌最多那家的手切和摸切次数。有她的现物优先推荐，否则按牌效推荐舍牌。 |

</details>

<details>
<summary><strong>风越女子高校</strong>　福路美穗子、池田华菜、吉留未春、深堀纯代、文堂星夏</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/mihoko-mini.webp" width="48" height="48" alt="查看福路美穗子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mihoko.avif)<br>福路美穗子 | 开眼观局 | 看得分最高对手的暗手中哪门数牌最多、共有几张。在向听数相同的打法中，优先避开该花色。 |
| [<img src="assets/kana-mini.webp" width="48" height="48" alt="查看池田华菜立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kana.avif)<br>池田华菜 | 逆境反击 | 自己处于末位或并列末位时，下次普通摸牌从山顶 5 张中优先摸能和出最高打点的一张，否则选有利于自己手牌的一张。 |
| [<img src="assets/miharu-mini.webp" width="48" height="48" alt="查看吉留未春立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/miharu.avif)<br>吉留未春 | 现物笔记 | 若能在手里留下得分最高对手的现物，推荐兼顾牌效的舍牌，并列出留下哪些牌可在以后防守。 |
| [<img src="assets/sumiyo-mini.webp" width="48" height="48" alt="查看深堀纯代立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sumiyo.avif)<br>深堀纯代 | 稳手留字 | 手里有单张字牌且同种牌还有未见张数时，下次普通摸牌从山顶 4 张中寻找可将单张字牌配成对子的一张。 |
| [<img src="assets/seika-mini.webp" width="48" height="48" alt="查看文堂星夏立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/seika.avif)<br>文堂星夏 | 逐级上攀 | 自己点数低于场上最高分时，下次普通摸牌从山顶 5 张中寻找既能配成对子、又能降低向听数的一张。 |

</details>

<details>
<summary><strong>鹤贺学园</strong>　东横桃子、加治木由美、蒲原智美、妹尾佳织、津山睦月</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 发动条件与效果 |
| --- | --- | --- |
| [<img src="assets/momoko-mini.webp" width="48" height="48" alt="查看东横桃子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/momoko.avif)<br>东横桃子 | 隐形步 | 接下来自己打出的一张牌不能被吃、碰或明杠。对手仍可荣和。 |
| [<img src="assets/yumi-mini.webp" width="48" height="48" alt="查看加治木由美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yumi.avif)<br>加治木由美 | 破局读听 | 对手立直后，按下家、对家、上家的顺序选第一位立直者，读出她的全部待牌，并尽量推荐能避开这些牌的一张。 |
| [<img src="assets/satomi-mini.webp" width="48" height="48" alt="查看蒲原智美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/satomi.avif)<br>蒲原智美 | 车窗巡游 | 活牌山至少剩 3 张时，把山顶第一张移到第三位，再查看调整后山顶三张的摸牌顺序。 |
| [<img src="assets/kaori-mini.webp" width="48" height="48" alt="查看妹尾佳织立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kaori.avif)<br>妹尾佳织 | 新手奇运 | 没有副露或暗杠时，下次普通摸牌先在山顶 3 张中找可和牌的一张，其次找能把幺九牌对子补成刻子的一张。 |
| [<img src="assets/mutsuki-mini.webp" width="48" height="48" alt="查看津山睦月立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mutsuki.avif)<br>津山睦月 | 静候两面 | 手里有两面搭子时，下次普通摸牌从山顶 4 张中寻找能将搭子补成顺子的一张，例如持三、四万时找二万或五万。 |

</details>

## 从源码运行

修改源码或图片后，在仓库根目录运行以下命令，同时生成网页版与离线版。构建只使用 Python 3 的标准库。

```sh
python3 build.py
```

要在本地预览网页版，在同一目录运行 `python3 -m http.server 8000`，然后打开 [http://localhost:8000/](http://localhost:8000/)。GitHub Pages 使用相同的 [index.html](index.html) 入口，从 [web](web) 读取脚本与样式，从 [assets](assets) 按需读取图片。要测试离线版，把 [offline.html](offline.html) 单独放到另一个目录，断网后用浏览器打开即可。

角色资料在 [src/cast.js](src/cast.js)，打牌流程与技能在 [src/game.js](src/game.js) 和 [src/tactical.js](src/tactical.js)，牌型与计分在 [src/rules.js](src/rules.js)。

使用 Node.js 运行以下回归测试，可检查两种发行包、角色技能、结算点数、逐局回顾和存档恢复。

```sh
node tests/distributions.cjs
node tests/himematsu.cjs
node tests/roster-expansion.cjs
node tests/score-breakdown.cjs
node tests/yakuman-priority.cjs
node tests/match-recap.cjs
```
