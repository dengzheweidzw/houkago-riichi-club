# 雀一下

《天才麻将少女》同人单机游戏。从 **10 所学校的 50 位雀士**中选出自己和三位电脑对手，在手机或电脑上打一桌日麻。你可以试着用宫永咲的「岭上之花」在开杠时摸进和牌张，也可以关闭全桌技能，专心打一场东风战。

**[在线游玩](https://dengzheweidzw.github.io/houkago-riichi-club/)** · **[下载离线版 HTML](https://github.com/dengzheweidzw/houkago-riichi-club/raw/refs/heads/main/offline.html)** · [角色图鉴](#角色图鉴) · [本桌规则](#本桌规则) · [从源码运行](#从源码运行)

![樱花社团室。宫永咲担任主选雀士，四个席位分别显示学校徽记和技能。](docs/images/lobby.webp)

## 开始第一局

- **直接开打**　点击「快速开局」，沿用大厅里显示的阵容和规则。第一次打开默认玩东风战，使用经典技能，对手为进阶难度。已有牌局时，按钮会变成「继续对局」。
- **自选对手**　点击大厅席位或「配置四席」，可以按学校、打法、姓名或技能名找人。搜「松实」能找到两姐妹，搜「岭上」能找到宫永咲。预览后确认入座，也可以随机选三位对手。
- **换种玩法**　打开「对局设置」调整赛制、技能和电脑难度。想试团体战，选择「团体战」再点「配置校队」，安排四校出场顺序。有未完的存档时，只有确认开新局才会替换进度。
- **出牌**　点一次手牌预览，点第二次或按「出牌」确认。可以吃、碰、杠、立直或和牌时，操作区会显示相应按钮。

第一次打日麻，推荐用**原村和**。摸牌后发动「数字演算」，就能看到推荐舍牌、向听数和有效进张。向听数为 0 表示听牌，展开「我的听口」可以查看在等哪些牌。

### 切换场景和牌桌

点大厅右上角的 **「场景」**，或在对局中打开 **「暂停 → 牌桌反馈 → 声音 → 场景」**。先点缩略图预览，再点「应用场景」。大厅背景、牌桌周围的环境和桌布配色一起更换，不影响手牌、牌山或对局进度。

- **固定场景**　可以选樱花社团室、黄昏放课后、雨夜教室、夏日合宿、冬日雪景或全国大赛。首次打开默认为樱花社团室。
- **跟随时间**　按设备当地时间切换。清晨 5 点是冬日雪景，8 点切至樱花社团室，15 点切至夏日合宿，17 点切至黄昏放课后，20 点起是雨夜教室。
- **随机换景**　每次新开对局都会换一个场景，包括全国大赛。继续存档时保持当前场景。

![六套场景的切换界面，正在预览雨夜教室。](docs/images/scenes.webp)

关闭牌桌动效或开启系统的减弱动态效果后，飘落的花瓣、雨雪和赛场彩纸会停止，场景图仍然保留。

### 场景音乐和环境音

首次打开默认静音。点大厅右上角的喇叭，或进入 **「对局设置 → 声音」** 开启游戏声音。对局中也可以从「暂停 → 牌桌反馈 → 声音」调整。场景音乐和环境音各有开关，共用一个音量滑块。把滑块调到 0 仍能听见出牌声和角色配音。

| 场景 | 曲名 | 场景 | 曲名 |
| --- | --- | --- | --- |
| 樱花社团室 | 樱风手帖 | 黄昏放课后 | 放课后圆舞曲 |
| 雨夜教室 | 玻璃雨 | 夏日合宿 | 山间萤火 |
| 冬日雪景 | 初雪来信 | 全国大赛 | 决胜之夏 |

试试在雨夜教室关掉音乐，只留雨声和牌声。重新打开音乐，立直后能听见节奏加快，东四局和大将战还有额外的低音伴奏。角色说话时背景音会自动降低。切到后台会暂停配乐。

### 查看动态立绘和技能演出

在「配置四席」里更换自己的雀士并确认入座，大厅主立绘、学校徽记和主题色会一起切换。点大厅主立绘旁的姓名，可以浏览当前阵容。

在「配置四席」里选中雀士，点预览图上的 **「立绘」** 打开大图。左右滑动、按方向键或点下方按钮，就能依次查看当前筛选结果。团体战里点队员头像，能按出场顺序浏览本校五人。关掉大图后，原来的选人和顺序保持不变。

轻触大图可以看到眨眼和点头。立直特写里目光会收紧，和牌时宫永咲会眯眼微笑，片冈优希会眨单眼。石户霞、文堂星夏保留原画里的闭眼神态。小卡只绘制局部表情，手机牌桌的小头像保持静态。

点大图下方的 **「技能预览」**，就能看这位雀士的全屏演出。首次打开游戏默认静音，点「声音关」打开声音，再选「中文」或「日语」。日语预览会同时显示日文台词和中文字幕。预览不消耗技能，也不会改动牌局。

**切换配音**　打开「对局设置 → 声音」，开启「游戏声音」和「技能语音」，在「配音语言」里选中文或日语。点「试听」可单独听自己所选雀士的台词。首次点技能预览时会短暂等待配音，准备期间再次点击可取消。实战不会为了等下载而延迟出牌。对局中也能通过「暂停 → 牌桌反馈」切换，从下一次技能发动起四家都用新配音，实战字幕保持中文。默认使用中文，浏览器会记住上次的选择。

**听听角色的语气**　点宫永咲的「技能预览」，听「岭上的花」后短暂的停顿。换成池田华菜，听她从反问转到反击，再试试东横桃子的低声提醒。技能发动时配乐会降低，2× 对局也保留台词的原速和音高。点击演出画面可以立即跳过。

![园城寺怜发动「一巡先见」，金色时钟在角色身后转动，画面下方显示台词。](docs/images/skill.webp)

- 50 位雀士都有专属音效，技能台词共收录 50 条普通话配音和 50 条日语配音。12 种特效主题随技能变化，例如宫永咲的「岭上之花」飘落花瓣，天江衣的「海底月影」泛起月光和水纹。
- 你和电脑发动主动技能时都会播放演出。点画面或按 Esc 跳过，电脑速度调到 2× 时演出也会缩短。遇到抵消会显示对手的技能名。
- 想快些出牌，可关闭 **全屏技能演出**，改用牌桌横幅。只想听音效，可单独关闭 **技能语音**，屏幕上仍会显示台词。

想让立绘保持静止，可在「对局设置 → 演出与反馈」或对局暂停菜单的「牌桌反馈」里单独关闭 **动态立绘**。开启系统的减弱动态效果后，游戏也会自动显示静态立绘。

### 选一桌适合自己的牌局

| 选项 | 玩法 |
| --- | --- |
| 标准 | 关闭全桌主动技能和被动特性，适合练习牌效和攻守。 |
| 经典 | 每名雀士每小局最多主动发动一次，部分效果会留到下一次摸牌或开杠。 |
| 超能力 | 保留主动技能。50 位雀士各有一项被动特性，在相应的巡目或牌况下自动触发。 |
| 休闲对手 | 偏向进攻，适合练习做牌。 |
| 进阶对手 | 兼顾牌效和防守，遇到立直会判断安全牌。 |
| 专家对手 | 结合点差、巡目和副露威胁决定进攻还是防守。 |

**技能如何影响摸牌**　当技能从数张候选牌里择优时，原本能自摸的牌会保留，也不会为了偏好的花色或宝牌而放弃向听数更好的自然摸牌。技能可能未命中或被抵消。例如，井上纯可以查看山顶的一张牌，再决定保留或送到山底。竹井久能比较宽听和窄听，按提示打成未见仅余 1 至 3 张的窄听，才会在下次摸牌寻找和牌张。

### 认识同桌的对手

50 位雀士各有电脑打法。**关闭技能后，打法差异依然保留。** 选人时搜「开局抢攻」可以找到片冈优希，搜「隐身默听」可以找到东横桃子。对局中点对手头像，也能查看她的打法。

| 赛前选人 | 同桌开场 | 终局试算 |
| --- | --- | --- |
| <img src="docs/images/style.webp" width="260" alt="选人页在技能下方标出宫永咲的电脑打法留刻求杠"> | <img src="docs/images/greeting.webp" width="260" alt="宫永咲和原村和在开场相约一起回家"> | <img src="docs/images/targets.webp" width="260" alt="落后首位 6200 点，选中东后试算五筒的自摸和各家荣和结果"> |

例如，同样是对手已立直、只剩两张五筒未见的嵌张听牌，姊带丰音更愿意追立，东横桃子有役时倾向默听。电脑会根据牌形、巡目、点差和难度调整选择。想复现这组牌局，可运行 `node tests/ai-personality.cjs`。

同校队友和特定搭档会在开场互相接话。立直、技能被抵消、放铳、夺冠和逆转也有各自的反应。共收录 492 条原创中文短句，随立绘显示，不播放额外配音。点「对局记录 → 本局对话」可回看本次进入牌局后的桌上对白。要关闭对白，进入「演出与反馈 → 角色对话」。

### 终局还差多少点

**一局战、东四局和团体战大将战**中，点牌桌左上角的皇冠和点差即可打开「终局点数」。查看期间对局暂停。

- **追分**　选定目标顺位，分别查看直击三家和自摸的点数门槛。已经领先时，改为列出放铳给各家会失去首位的最低点数。
- **试算**　选中能打入听牌的舍牌，再打开点差或点听口里的「试算顺位」。如果可以立直，还能切换「默听／立直」，逐张比较自摸和三家放铳后的净得点与顺位。试算不会替你出牌或宣言。
- **读表**　最低点数按计分档位计算，不限当前牌形。听口按自己的手牌和公開牌试算，考虑振听、明宝牌、本场、供托、庄闲及同点时的起家顺序。里宝牌和未来可能出现的一发等额外番数不提前计入。星号表示庄家连庄，当前顺位仍可能变化。

上图中你有 25,000 点，原村和有 31,200 点。直击她只需 3,200 点，荣和另外两家则至少需要 6,400 点。打东后听五筒，默听荣和能拿 5,200 点，**只有原村和放铳时才能靠荣和升至第一**。切换到立直试算，这手牌荣和达到满贯，三家中任意一家放铳都能逆转。

### 战绩、图鉴与复盘

| 校际团体战 | 关键舍牌复盘 | 个人战绩 |
| :---: | :---: | :---: |
| <img src="docs/images/teams.webp" width="260" alt="交换先锋和次锋的出场顺序"> | <img src="docs/images/review.webp" width="260" alt="回看第十一巡打六索后的听口和未见进张"> | <img src="docs/images/stats.webp" width="260" alt="清澄五位队员的和牌率和技能生效次数"> |

- **个人战绩** 会记录顺位、和牌、放铳、立直、副露、角色使用和技能生效情况，也能查看已达成的成就。
- **役种图鉴** 保留每个役首次和牌的牌型和累计次数。双倍役满与复合役满沿用牌桌的计分规则。
- **牌谱复盘** 保留最近 30 小局。在结算页或大厅回看事件记录、自己的关键舍牌和当时可见的桌面，试着换一张舍牌比较结果。复盘不会揭开对手暗牌。
- **同种子重赛** 从整场比赛的起点重新发牌。想和朋友各自挑战同一桌，可在设置里填相同的牌山种子，使用同一版本、阵容、顺序和规则。出牌、鸣牌和技能会改变后续牌局。留空则每场随机。

### 立直和和牌演出

立直时会闪过宣言者的短特写。自摸和荣和会展示和牌张、点数变化与番符，复合役满会逐项标出倍数。多家流局满贯时分别列出各家的点数变化。

![牌型测试中的东家自摸。字一色、大四喜和四暗刻单骑合计五倍役满。](docs/images/tsumo.webp)

点画面或按 Esc、空格、回车可以跳到结算明细。2× 对局会缩短演出。恢复存档不会重播，也不会重复结算。可在「演出与反馈」里单独关闭 **立直与和牌演出**，保留技能演出。

### 在线、离线与存档

网页版先显示大厅，同时请求当前场景和四位上桌雀士的立绘。牌桌脚本和样式在后台准备，若加载失败可点「重试」。打开场景选择器才会加载其余场景的缩略图，应用后再加载相应大图。其他雀士的立绘也会按需读取。开启声音和技能语音后，才按当前语言载入相关角色的配音。

网页缓存生效后，复访直接打开已校验的本地版本。新版本准备好时，大厅会提示刷新，对局中不会强制重载。首次访问仍取决于到 GitHub Pages 的网络状况。

想在断网后使用所有角色和配音，可在线时点大厅底部的「安装与缓存」→「缓存全部素材」，等到全部完成。浏览器支持时还可将游戏添加到主屏幕或桌面。

也可以直接下载 [offline.html](https://github.com/dengzheweidzw/houkago-riichi-club/raw/refs/heads/main/offline.html)。六套场景、立绘、牌面、音效、中日双语配音和动效全部包含在这个文件中，保存后用浏览器打开即可游玩。

**数据保存在当前浏览器。** 更换设备、浏览器、网址或离线文件位置前，请从大厅「存档管理」导出 JSON 备份。新环境中选择备份，核对内容后确认恢复。网页版和离线版可以互相迁移。旧版对局仍可继续，旧牌局没有种子和决策快照的部分无法还原。

## 牌桌上能做什么

木纹桌框配有金属包角，桌布带有细密的织纹。看桌边亮起的指示灯就能找到当前出牌方，立直棒和横放的宣言牌会标明立直状态。

![团体战先锋战。福路美穗子已立直，染谷真子选中一万，牌河里的同种牌随之高亮。](docs/images/table.webp)

| 想做什么 | 在哪里看、怎么用 |
| --- | --- |
| 看懂对手的舍牌 | 点选手牌，四家牌河里的同种牌会一并标出。立直者的牌河旁会持续显示立直棒。点头像或牌河可放大舍牌，区分摸切和手切，并查看副露及鸣牌来源。 |
| 比较听口再立直 | 选中一张能打入听牌的牌，可以预览舍牌后的待牌。宣言立直前还能查看未见张数和振听原因。「未见」扣除了自己的手牌及桌面明牌，也包括可能在对手手里的牌。 |
| 判断要不要鸣牌或跳过 | 可以荣和时，「跳过」旁会说明放过后的振听期限。吃、碰后，因食替规则本巡不能打出的手牌会标「禁」，操作区会解释原因。 |
| 发动或防备技能 | 经典和超能力模式中，每名雀士每小局可主动发动一次，通常在自己摸牌后、立直前使用。自己技能旁的「?」说明发动条件。点对手头像能查她本局是否发动过技能，展开技能名可看效果。臼泽塞的封印也会标出被锁定的席位。 |
| 减少重复点击 | 可分别设置自动和牌、不鸣牌和自动理牌。选择不鸣牌后，仍会保留荣和机会。关闭自动理牌可以自己调整手牌顺序。 |
| 用键盘打牌 | 左右方向键选牌，回车确认。R 准备立直，S 发动技能，W 和牌，P 跳过。可以和牌时，P 不会误跳过。Esc 取消选牌或打开暂停菜单。 |
| 和电脑练攻守 | 电脑会比较向听数和有效进张，遇到立直威胁会考虑现物，在终局结合点差决定是否立直。可以切换 1 倍或 2 倍速度。 |
| 看懂输赢 | 和牌结算列出和牌张、役种、番符、宝牌指示和四家点差。牌型得点、本场加点、供托分开列出，可展开查看各家实际支付。终场顺位下可逐局展开，回看和牌、放铳或流局，以及四家从局初到局末的持点变化。 |
| 调整牌桌反馈 | 四家从各自座位方向伸手出牌，牌落入牌河后松指收手，立直宣言牌会转为横放。大厅「对局设置」和暂停菜单「牌桌反馈」都能切换动效、音效和震动。关闭动效或开启系统减弱动态效果时直接显示落牌结果。震动需设备和浏览器支持。 |

## 本桌规则

- **个人战**　四人各 25,000 点起。一局战在第一次结算后结束，可设随机起庄或自己起庄。东风战由玩家起庄，从东一局打到东四局，可连庄，出现负分时提前结束。
- **校际团体战**　四所不同学校各带 100,000 点。每校五名队员按先锋、次锋、中坚、副将、大将顺序各打一小局。每局轮庄，点数和未领取的供托由下一位队员继承，不连庄，不因负分提前结束。大将战结束后按学校总分排名。
- **牌与鸣牌**　使用 136 张牌，无赤五，允许食断。吃牌只能吃上家，碰和明杠可用任一家舍牌，也支持暗杠、加杠、岭上摸牌和杠宝牌。
- **和牌与计分**　支持一般和牌形、七对子、国士无双。和牌至少需要一役，宝牌只增加番数。按番、符及庄闲关系结算，立直和牌可计里宝牌。多人同时可荣和时采用头跳，按摸牌顺序距放铳者最近的一家获胜。
- **双倍与复合役满**　国士无双十三面、四暗刻单骑、纯正九莲宝灯、大四喜各计 2 倍役满。单独达成其中一项时，闲家荣和得 64,000 点，庄家荣和得 96,000 点，本场和供托另计。独立役满的倍数相加，例如大四喜加字一色共 3 倍，再加四暗刻单骑共 5 倍。新和牌按此规则结算，旧存档中已结算牌局保留当时的点数。
- **振听**　如果自己打过当前的任一待牌，整手都只能自摸。放过可荣和的牌会临时振听，自己再次摸牌或鸣牌后解除。立直后放过则持续到本局结束。

<details>
<summary>展开流局、连庄与供托细则</summary>

- 荒牌时，若有人听牌也有人未听，由未听方合计支付 3,000 点给听牌方。东风战中庄家听牌则连庄。支持流局满贯，以及九种九牌、四风连打、四家立直和四杠散了四种途中流局。
- 东风战不延长到南场。东四局庄家和牌且结算后位居首位时直接结束。终场同点按起庄时的座次定顺位。
- 立直供托为 1,000 点。每本场荣和多收 300 点，自摸时三家各多付 100 点。终场仍留在桌上的供托归首位。

</details>

## 角色图鉴

每校五人。展开校名可查主动技能与超能力模式下的被动特性，点队员头像可以看完整立绘。选人页还能按「摸牌强化」「牌效进攻」「读牌情报」「防守控场」四种打法筛选。

想重现《全国篇》第二轮先锋战，可以让**片冈优希、上重漫、神代小莳、小濑川白望**同桌。在选人页点击一位雀士，电脑右侧、手机底部会显示她的立绘和技能说明。确认入座前可以随时保留原人选。

![赛前选人页，左侧是阵容和筛选结果，右侧预览宫永咲及技能「岭上之花」。](docs/images/roster.webp)

**读表提示**　下表写的是游戏内改编效果。「从山顶 4 张中寻找」指最多查看 4 张，若没有符合条件的牌，就照常摸第一张。「进张」指能降低向听数或直接和牌的牌。「门前清」指没有吃、碰或明杠，暗杠仍算门前清。「现物」是某家自己打过的同种牌，对该家可防荣和。「幺九牌」包括一、九数牌和全部字牌。

<details open>
<summary><strong>清澄高校</strong>　宫永咲、原村和、片冈优希、竹井久、染谷真子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/saki-mini.webp" width="48" height="48" alt="查看宫永咲立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/saki.avif)<br>宫永咲 | 岭上之花 | 发动后，下次开杠时从剩余岭上牌中优先摸取可和牌或更有利的一张。<br>**被动**　每次开杠补牌优选前两张岭上牌。每第 4 摸也有机会把暗刻补成四张。 |
| [<img src="assets/nodoka-mini.webp" width="48" height="48" alt="查看原村和立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/nodoka.avif)<br>原村和 | 数字演算 | 分析手牌与明牌，指出推荐舍牌，并显示打出后的向听数和有效牌张数。<br>**被动**　自己出牌时持续显示手牌向听数。 |
| [<img src="assets/yuuki-mini.webp" width="48" height="48" alt="查看片冈优希立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuuki.avif)<br>片冈优希 | 东场速攻 | 在自己的前三次舍牌前发动，下一次普通摸牌时从牌山顶三张中优先摸取有利牌。<br>**被动**　第 1、3 摸优先从山顶两张中找进张。 |
| [<img src="assets/hisa-mini.webp" width="48" height="48" alt="查看竹井久立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hisa.avif)<br>竹井久 | 恶待奇袭 | 比较窄听与宽听。按提示打成仅余 1 至 3 张未见的窄听时，下次普通摸牌从山顶三张中找自摸牌。<br>**被动**　自摸待牌仅余 1 至 3 张未见时，每第 3 摸从山顶两张中找和牌。 |
| [<img src="assets/mako-mini.webp" width="48" height="48" alt="查看染谷真子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mako.avif)<br>染谷真子 | 牌谱追忆 | 手中出现对手舍过的牌时，比较三家牌河，推荐对最多家属现物的舍牌。<br>**被动**　每第 3 摸提示对最多家安全的现物。 |

</details>

<details>
<summary><strong>阿知贺女子学院</strong>　高鸭稳乃、新子憧、松实玄、松实宥、鹭森灼</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/shizuno-mini.webp" width="48" height="48" alt="查看高鸭稳乃立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/shizuno.avif)<br>高鸭稳乃 | 深山结界 | 余牌不超过 56 张，且对手仍有技能可用或待生效时布下结界。抵消下一次对手发动的技能，或即将生效的对手摸牌技能。<br>**被动**　每次摸牌后识别已蓄势、等待摸牌技能生效的对手。 |
| [<img src="assets/ako-mini.webp" width="48" height="48" alt="查看新子憧立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/ako.avif)<br>新子憧 | 鸣牌连携 | 已有吃、碰或明杠时，分析合法舍牌和食断、役牌、染手等进攻路线，若能打入有役听牌，列出待牌。<br>**被动**　吃、碰后立即分析副露的做役路线。 |
| [<img src="assets/kuro-mini.webp" width="48" height="48" alt="查看松实玄立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kuro.avif)<br>松实玄 | 龙之宝库 | 下次普通摸牌从山顶六张吸引当前宝牌。有多张时优先选择有利牌，没有宝牌则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和明宝牌余张。<br>**被动**　每第 3 摸从山顶两张中寻找明宝牌。 |
| [<img src="assets/yuu-mini.webp" width="48" height="48" alt="查看松实宥立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuu.avif)<br>松实宥 | 暖色之风 | 下次普通摸牌从山顶五张选取有利的暖牌。暖牌为万子、中、135679筒与1579索。没有暖牌时照常摸牌。<br>**被动**　每第 4 摸从山顶两张中优选暖牌。 |
| [<img src="assets/arata-mini.webp" width="48" height="48" alt="查看鹭森灼立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/arata.avif)<br>鹭森灼 | 球道全中 | 下次普通摸牌从山顶至多五张寻找能与两张手牌新组成顺子或刻子的筒子。若有多张则优先有利牌，找不到时照常摸牌。<br>**被动**　每第 3 摸从山顶两张中找能成顺或成刻的筒子。 |

</details>

<details>
<summary><strong>永水女子高校</strong>　神代小莳、狩宿巴、泷见春、薄墨初美、石户霞</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/komaki-mini.webp" width="48" height="48" alt="查看神代小莳立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/komaki.avif)<br>神代小莳 | 梦中神降 | 门前清且持有至少五种幺九牌时发动。下次普通摸牌，从山顶至多五张中寻找自己手牌里还没有的幺九牌，没有则照常摸牌。<br>**被动**　门前每第 3 摸从山顶两张中补齐缺少的幺九牌。 |
| [<img src="assets/tomoe-mini.webp" width="48" height="48" alt="查看狩宿巴立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/tomoe.avif)<br>狩宿巴 | 祓禊观河 | 对手有明副露时，查看明副露组数最多的一家，优先推荐对其安全的现物，并在同向听下避开其副露的主要花色。<br>**被动**　每第 3 摸追踪明副露最多对手的主花色及现物。 |
| [<img src="assets/haru-mini.webp" width="48" height="48" alt="查看泷见春立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/haru.avif)<br>泷见春 | 黑糖成双 | 无副露或暗杠，且手牌里至少两种牌各有两张以上时发动。比较七对子向听和未见的配对进张，推荐舍牌并列出可配成对子的单张。<br>**被动**　未副露、未开杠时，每第 4 摸从山顶两张中优先配对。 |
| [<img src="assets/hatsumi-mini.webp" width="48" height="48" alt="查看薄墨初美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hatsumi.avif)<br>薄墨初美 | 北席风祭 | 下次普通摸牌在山顶至多三张中寻找客风牌，北家扩大为六张。优先把手里的客风对子凑成刻子，其次把单张凑成对子，没有客风则照常摸牌。<br>**被动**　每第 3 摸从山顶两张中寻找客风。坐北时改为每第 2 摸。 |
| [<img src="assets/kasumi-mini.webp" width="48" height="48" alt="查看石户霞立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kasumi.avif)<br>石户霞 | 一色结界 | 锁定当前手牌与副露中张数最多的数牌花色，并列按万、筒、索顺序。下次普通摸牌从山顶至多五张中优先摸取该花色的有利牌。<br>**被动**　每第 4 摸从山顶两张中优选自己当前最多的数牌花色。 |

</details>

<details>
<summary><strong>姬松高校</strong>　上重漫、真濑由子、爱宕洋榎、爱宕绢惠、末原恭子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/suzu-mini.webp" width="48" height="48" alt="查看上重漫立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/suzu.avif)<br>上重漫 | 热浪爆发 | 自己已舍过四张牌时可发动。下次普通摸牌从山顶至多四张中优先选能降低向听数的牌，没有进张则照常摸牌。<br>**被动**　第 6、10、14 摸从山顶两张中找进张。 |
| [<img src="assets/yuuko-mini.webp" width="48" height="48" alt="查看真濑由子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yuuko.avif)<br>真濑由子 | 役牌策应 | 手中有役牌对子，且同种牌仍有未见张数时，列出可碰的役牌及未见枚数，并推荐保留役牌对子的舍牌。吃碰后也可发动。<br>**被动**　每第 3 摸提示仍有未见张数的役牌对子及保留方案。 |
| [<img src="assets/hiroe-mini.webp" width="48" height="48" alt="查看爱宕洋榎立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hiroe.avif)<br>爱宕洋榎 | 浪速直取 | 能打入通常有役、未振听且仍有未见荣和张的听牌时，推荐未见荣和张数最多的舍牌并列出听口。门前和副露手都可用。<br>**被动**　每第 4 摸可听牌时，列出可荣和张数最多的有役听法。 |
| [<img src="assets/kinue-mini.webp" width="48" height="48" alt="查看爱宕绢惠立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kinue.avif)<br>爱宕绢惠 | 补位接应 | 手中有同花色的两张数牌，中间隔一张时可发动。下次普通摸牌从山顶至多四张中优先选能填入嵌张的有利牌，没有则照常摸牌。<br>**被动**　每第 3 摸从山顶两张中找能补全嵌张的牌。 |
| [<img src="assets/kyouko-mini.webp" width="48" height="48" alt="查看末原恭子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kyouko.avif)<br>末原恭子 | 攻守算盘 | 对手立直后，比较牌效舍牌与立直者本人牌河里的现物，显示两种打法的向听数和未见进张。有现物时优先推荐对更多立直者安全的一张。<br>**被动**　每第 4 摸遇到立直时对比进攻与防守两种舍牌。 |

</details>

<details>
<summary><strong>宫守女子高校</strong>　小濑川白望、爱丝琳·威夏尔特、鹿仓胡桃、臼泽塞、姊带丰音</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/shiromi-mini.webp" width="48" height="48" alt="查看小濑川白望立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/shiromi.avif)<br>小濑川白望 | 迷手择路 | 手里有两种以上可打的牌时，比较牌效最好的两种舍牌，分别显示向听数和未见进张枚数。<br>**被动**　每第 5 摸比较前两种牌效路线。 |
| [<img src="assets/aislinn-mini.webp" width="48" height="48" alt="查看爱丝琳·威夏尔特立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/aislinn.avif)<br>爱丝琳·威夏尔特 | 白板绘局 | 门前清时可发动。下次普通摸牌，从山顶至多四张中优先摸取能与手里两张数牌组成顺子的一张。没有则照常摸牌。<br>**被动**　门前每第 4 摸从山顶两张中寻找能成顺的数牌。 |
| [<img src="assets/kurumi-mini.webp" width="48" height="48" alt="查看鹿仓胡桃立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kurumi.avif)<br>鹿仓胡桃 | 直言截断 | 下家已有舍牌或面子时，根据手牌和明牌找出下家一定无法吃的舍牌，有候选才可发动。吃碰后也可用，仍须提防碰、杠和荣和。<br>**被动**　吃碰后列出一张下家无法吃的合法舍牌。 |
| [<img src="assets/sae-mini.webp" width="48" height="48" alt="查看臼泽塞立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sae.avif)<br>臼泽塞 | 独眼封印 | 优先锁定有摸牌技能待生效的对手，其次选还未立直、未用技能的对手。同条件按下家、对家、上家选取，仅抵消此人的下一次技能发动或摸牌技能生效。<br>**被动**　每次摸牌后提示封印优先锁定的目标。 |
| [<img src="assets/toyone-mini.webp" width="48" height="48" alt="查看姊带丰音立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/toyone.avif)<br>姊带丰音 | 先负追立 | 有对手立直后可发动。下次普通摸牌，从山顶至多四张中优先摸取能降低向听数的牌，有和牌优先。没有进张则照常摸牌。<br>**被动**　对手立直后，每第 3 摸从山顶两张中找进张。 |

</details>

<details>
<summary><strong>龙门渕高校</strong>　天江衣、龙门渕透华、井上纯、国广一、泽村智纪</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/koromo-mini.webp" width="48" height="48" alt="查看天江衣立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/koromo.avif)<br>天江衣 | 海底月影 | 牌山剩余 24 张以内时发动，下一次普通摸牌时从牌山顶至多四张中优先摸取有利牌。<br>**被动**　余牌 24 张以内每第 3 摸、12 张以内每第 2 摸优选山顶两张。 |
| [<img src="assets/touka-mini.webp" width="48" height="48" alt="查看龙门渕透华立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/touka.avif)<br>龙门渕透华 | 聚光舞台 | 门前清时提前查看第一张里宝牌指示牌，并获得兼顾牌效与保留潜在里宝牌的舍牌建议。<br>**被动**　每次门前摸牌后提示手牌中已有的明宝牌张数。 |
| [<img src="assets/jun-mini.webp" width="48" height="48" alt="查看井上纯立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/jun.avif)<br>井上纯 | 流势逆转 | 余牌至少两张时，先查看山顶牌，再决定保留原位或将它移至活牌山底。<br>**被动**　每第 4 摸预看下家预计摸到的牌。 |
| [<img src="assets/hajime-mini.webp" width="48" height="48" alt="查看国广一立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hajime.avif)<br>国广一 | 掌中变奏 | 活牌山至少剩两张时，查看并交换山顶和山底各一张牌。原来的山底牌会成为下一张普通摸牌。<br>**被动**　每第 5 摸预看当前活牌山底。 |
| [<img src="assets/tomoki-mini.webp" width="48" height="48" alt="查看泽村智纪立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/tomoki.avif)<br>泽村智纪 | 终端检索 | 按向听数和进张枚数推荐舍牌，并列出打出后能推进手牌的每一种牌及其未见枚数。<br>**被动**　每第 4 摸汇总牌效最优舍牌的全部有效牌。 |

</details>

<details>
<summary><strong>白糸台高校</strong>　宫永照、弘世堇、大星淡、涩谷尧深、亦野诚子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/teru-mini.webp" width="48" height="48" alt="查看宫永照立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/teru.avif)<br>宫永照 | 照魔镜 | 照见三位对手此刻的向听数，找出最接近和牌的一家，获得针对其牌河的舍牌建议。<br>**被动**　上局和牌后，开局首摸优选山顶两张。连和两局后再多看一张。 |
| [<img src="assets/sumire-mini.webp" width="48" height="48" alt="查看弘世堇立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sumire.avif)<br>弘世堇 | 精准瞄准 | 锁定点数刚好领先自己的对手，若无人领先则锁定分数最高的对手。列出手中对她的现物并推荐一张。<br>**被动**　每第 4 摸查找最接近的领先对手的现物，无人领先时查得分最高的对手。 |
| [<img src="assets/awai-mini.webp" width="48" height="48" alt="查看大星淡立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/awai.avif)<br>大星淡 | 星轨偏转 | 自己的前三次舍牌前，若山顶两张让下家的向听数不同，将对下家较不利的一张放到顶端并预看它。相同时保持原顺序，之后的鸣牌可能改变摸牌者。<br>**被动**　前 3 摸后提示山顶牌是否为明宝牌。 |
| [<img src="assets/takami-mini.webp" width="48" height="48" alt="查看涩谷尧深立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/takami.avif)<br>涩谷尧深 | 收获之时 | 自己已舍过三张牌时可发动。下次普通摸牌从山顶至多六张中寻找与自己前三张舍牌同种的牌，多种命中时优先有利牌。没有则照常摸牌。<br>**被动**　第 6、9、12、15 摸从山顶两张中找自己前三张舍牌的同种牌。 |
| [<img src="assets/seiko-mini.webp" width="48" height="48" alt="查看亦野诚子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/seiko.avif)<br>亦野诚子 | 垂钓连携 | 已有明副露时可发动，吃碰后也可用。下次普通摸牌时从山顶优先摸取有利牌。当时有一组明副露可看三张，两组可看四张，三组以上可看五张。<br>**被动**　有明副露时每第 4 摸优选山顶两张。 |

</details>

<details>
<summary><strong>千里山女子高校</strong>　园城寺怜、清水谷龙华、江口夕、二条泉、船久保浩子</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/toki-mini.webp" width="48" height="48" alt="查看园城寺怜立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/toki.avif)<br>园城寺怜 | 一巡先见 | 余牌至少四张时，预看无人鸣牌或改变牌山时自己下一巡的摸牌，并据此规划舍牌。<br>**被动**　每第 5 摸预看下一巡的预计摸牌，鸣牌与改动牌山会影响结果。 |
| [<img src="assets/ryuuka-mini.webp" width="48" height="48" alt="查看清水谷龙华立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/ryuuka.avif)<br>清水谷龙华 | 双巡读势 | 预览此刻牌山顶两张，推演接下来两家将摸到的牌，在同向听下建议切出与它们关联较少的牌。<br>**被动**　每第 6 摸预看下家与对家的预计摸牌。 |
| [<img src="assets/sera-mini.webp" width="48" height="48" alt="查看江口夕立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sera.avif)<br>江口夕 | 火力全开 | 能打入还有未见自摸和牌张的听牌时，比较各听口含明宝牌的最高自摸打点。打点相同时优先进张更多的听法，并提示舍牌振听。<br>**被动**　每第 3 摸可听牌时，试算自摸得点最高的听法。 |
| [<img src="assets/izumi-mini.webp" width="48" height="48" alt="查看二条泉立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/izumi.avif)<br>二条泉 | 抢先一步 | 在自己的前三次舍牌前可发动。下次普通摸牌时，从山顶至多四张中优先摸取能降低向听数的二至八数牌。没有则照常摸牌。<br>**被动**　第 2、4 摸从山顶两张中寻找能推进手牌的中张。 |
| [<img src="assets/hiroko-mini.webp" width="48" height="48" alt="查看船久保浩子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/hiroko.avif)<br>船久保浩子 | 对手档案 | 有对手已舍过三张牌时，统计舍牌最多那家的手切和摸切次数。有该家的现物就优先推荐，并在候选中比较牌效。<br>**被动**　每第 4 摸统计舍牌最多对手的手切和摸切。 |

</details>

<details>
<summary><strong>风越女子高校</strong>　福路美穗子、池田华菜、吉留未春、深堀纯代、文堂星夏</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/mihoko-mini.webp" width="48" height="48" alt="查看福路美穗子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mihoko.avif)<br>福路美穗子 | 开眼观局 | 观察领先对手手牌中最多的数牌花色及张数，建议避开该花色的高效率舍牌。<br>**被动**　每第 5 摸侦察领先对手的主要花色。 |
| [<img src="assets/kana-mini.webp" width="48" height="48" alt="查看池田华菜立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kana.avif)<br>池田华菜 | 逆境反击 | 处于末位且至少有一人领先时发动，允许并列末位。下次普通摸牌从山顶五张寻找最高打点的和牌，否则取较有利牌。<br>**被动**　落后首位至少 8,000 点时，每第 4 摸优选山顶两张。 |
| [<img src="assets/miharu-mini.webp" width="48" height="48" alt="查看吉留未春立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/miharu.avif)<br>吉留未春 | 现物笔记 | 读领先对手的牌河，找出既能在手里留下该家现物、又兼顾牌效的舍牌，并列出留下的现物。<br>**被动**　每第 3 摸提示可留给领先对手的现物。 |
| [<img src="assets/sumiyo-mini.webp" width="48" height="48" alt="查看深堀纯代立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/sumiyo.avif)<br>深堀纯代 | 稳手留字 | 手里有单张字牌且同种牌仍有未见张数时可发动。下次普通摸牌从山顶至多四张中优先摸取能把单张字牌凑成对子的一张。没有则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和可配对的字牌余张。<br>**被动**　每第 3 摸从山顶两张中寻找能补成字牌对子的牌。 |
| [<img src="assets/seika-mini.webp" width="48" height="48" alt="查看文堂星夏立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/seika.avif)<br>文堂星夏 | 逐级上攀 | 点数低于场上最高分时可发动。下次普通摸牌从山顶至多五张中寻找能把手中单张配成对子、同时降低向听数的牌。没有则照常摸牌。<br>**被动**　分数落后首位时，每第 3 摸从山顶两张中挑可推进手牌的对子。 |

</details>

<details>
<summary><strong>鹤贺学园</strong>　东横桃子、加治木由美、蒲原智美、妹尾佳织、津山睦月</summary>

| &emsp;&#8288;雀&#8288;士&#8288;&emsp; | &emsp;&#8288;技&#8288;能&#8288;&emsp; | 主动技能与被动特性 |
| --- | --- | --- |
| [<img src="assets/momoko-mini.webp" width="48" height="48" alt="查看东横桃子立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/momoko.avif)<br>东横桃子 | 隐形步 | 隐藏自己的下一张舍牌，使对手无法对它吃、碰或明杠。对手仍可正常荣和。<br>**被动**　第 6 摸后的舍牌自动隐身一次，仍可被荣和。 |
| [<img src="assets/yumi-mini.webp" width="48" height="48" alt="查看加治木由美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/yumi.avif)<br>加治木由美 | 破局读听 | 对手立直后，读出按摸牌顺序最近的立直者此刻全部待牌，并推荐手中避开这些待牌的舍牌。<br>**被动**　有对手立直后，每第 3 摸提示手中对其安全的现物。 |
| [<img src="assets/satomi-mini.webp" width="48" height="48" alt="查看蒲原智美立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/satomi.avif)<br>蒲原智美 | 车窗巡游 | 活牌山至少剩三张时，将山顶第一张移到第三位，再查看调整后的三张牌及其顺序。<br>**被动**　每第 5 摸预看当前牌山第三张牌。 |
| [<img src="assets/kaori-mini.webp" width="48" height="48" alt="查看妹尾佳织立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/kaori.avif)<br>妹尾佳织 | 新手奇运 | 手牌无副露、无暗杠时可发动。下次普通摸牌先在山顶至多三张中找可和牌的一张，再找能将幺九牌对子凑成刻子的一张。都没有则照常摸牌。照常摸牌且可自由舍牌时，若未自摸则提示牌效和可补刻的幺九牌余张。<br>**被动**　无副露、无暗杠时每第 4 摸从山顶两张中找和牌或幺九刻子。 |
| [<img src="assets/mutsuki-mini.webp" width="48" height="48" alt="查看津山睦月立绘">](https://dengzheweidzw.github.io/houkago-riichi-club/assets/mutsuki.avif)<br>津山睦月 | 静候两面 | 手里有两面搭子时可发动。下次普通摸牌从山顶至多四张中寻找能让两面搭子成顺的牌，例如手持三、四万可找二万或五万。没有则照常摸牌。<br>**被动**　每第 4 摸从山顶两张中找能补全两面搭子的牌。 |

</details>

## 从源码运行

修改源码或图片后，在仓库根目录运行以下命令，同时生成网页版与离线版。构建只使用 Python 3 的标准库。

```sh
python3 build.py
```

要在本地预览网页版，在同一目录运行 `python3 -m http.server 8000`，然后打开 [http://localhost:8000/](http://localhost:8000/)。GitHub Pages 使用相同的 [index.html](index.html) 入口，从 [web](web) 读取脚本与样式，从 [assets](assets) 按需读取图片。要测试离线版，把 [offline.html](offline.html) 单独放到另一个目录，断网后用浏览器打开即可。

角色资料在 [src/cast.js](src/cast.js)，电脑打法在 [src/styles-ai.js](src/styles-ai.js)，打牌流程与技能在 [src/game.js](src/game.js) 和 [src/tactical.js](src/tactical.js)，牌型与计分在 [src/rules.js](src/rules.js)。

[终局点数](src/targets.js)复用对局引擎的支付与顺位计算。[角色对白](src/banter.js)与[牌桌展示](src/situation.js)只根据公开事件和自家手牌更新，不读取对手暗牌，也不消耗洗牌随机数。

[技能演出](src/skill-scene.js) 由画布特效、动态立绘和字幕组成。各角色的[台词和主题](src/skill-lines.js)与[音效](src/skill-sound.js)按角色 ID 配置。50 位雀士共有 100 条技能台词录音，分为[中文](assets/voice)与[日语](assets/voice-ja)两套。使用 [Qwen3-TTS CustomVoice](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice) 的[量化模型](https://huggingface.co/onnx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice)和内置合成声线，按角色和语种分别指导表演，剪辑停顿并匹配响度。未使用动画原声或声优录音。游戏直接播放本地或按需加载的 MP3，无需安装语音模型。

动态立绘在 [src/portraits.js](src/portraits.js) 中分层绘制。添加角色时，请同时在 [src/portrait-rigs.js](src/portrait-rigs.js) 中标出轮廓、眼睛和眼镜、发梢等遮挡区域。动效直接使用当前立绘，角色列表的缩略图保持静态。

[场景音乐](src/music.js)使用 Web Audio 按乐谱实时合成，两种发行包都可离线播放。立直和[和牌演出](src/win-show.js)读取公开动作和已经结算的结果，不参与洗牌、决策或计分。

战绩、图鉴与备份逻辑在 [src/records.js](src/records.js)。构建脚本还会生成 [sw.js](sw.js)，按资源内容更新缓存版本。不要直接修改构建产物。

用 Node.js 运行全部回归测试，覆盖牌型、计分、技能、电脑决策、团体战、牌谱、备份、场景音乐、立绘与演出、分包加载、离线缓存和两种发行包。

```sh
for test in tests/*.cjs; do node "$test" || exit 1; done
```

要复现平衡性模拟，可运行以下命令。参数依次为东风战场数、种子、难度和技能模式。每组轮换座位，按角色列出打法、立直率、副露率、放铳率、平均顺位、和牌次数与技能生效情况。小样本结果只用于找出值得检查的机制。

```sh
node scripts/balance.cjs 100 club advanced super
```
