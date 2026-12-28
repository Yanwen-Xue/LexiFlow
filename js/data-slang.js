// 40 high-frequency everyday English slang, idioms, and phrasal expressions
// Designed for natural daily communication, workplace conversations, and IELTS Speaking Band 7.5+

export const BUILTIN_SLANG = [
  {
    id: 'sl-break-the-ice',
    expr: 'break the ice',
    tag: '社交习语',
    meaningZh: '打破僵局，破冰，缓和初次见面的尴尬气氛',
    literal: '字面：打破冰面 → 源自破冰船为后续船只开辟航道',
    exampleEn: 'He told a quick joke at the start of the workshop to break the ice.',
    exampleZh: '他在研讨会一开始讲了个小笑话来活跃气氛、打破僵局。',
    usageTip: '雅思口语聊聚会、新同学、团队合作时非常加分。'
  },
  {
    id: 'sl-on-the-same-page',
    expr: 'on the same page',
    tag: '职场高频',
    meaningZh: '达成共识，想法一致，信息同步',
    literal: '字面：翻到同一页 → 大家看的是同一页内容，步调一致',
    exampleEn: 'Let’s have a quick five-minute sync so everyone is on the same page.',
    exampleZh: '我们花五分钟快速对齐一下，确保大家想法一致。',
    usageTip: '开会、协作项目时最地道的表达，比 we agree 更自然。'
  },
  {
    id: 'sl-play-it-by-ear',
    expr: 'play it by ear',
    tag: '日常口语',
    meaningZh: '随机应变，见机行事，看情况再定',
    literal: '字面：凭耳朵即兴演奏（不看乐谱）→ 不提前定死计划',
    exampleEn: 'The weather forecast looks uncertain, so let’s just play it by ear tomorrow.',
    exampleZh: '天气预报不太准，明天咱们就看情况随机应变吧。',
    usageTip: '约周末活动、旅行计划时超高频！'
  },
  {
    id: 'sl-call-it-a-day',
    expr: 'call it a day',
    tag: '日常 / 职场',
    meaningZh: '今天就到这里吧，收工，下班',
    literal: '字面：把今天叫停 → 结束当天的工作或学习',
    exampleEn: 'We’ve finished all the main tasks—let’s call it a day and grab dinner.',
    exampleZh: '主要任务都搞定了——咱们今天就收工去吃晚饭吧。',
    usageTip: '晚上收工也可以说 call it a night。'
  },
  {
    id: 'sl-bite-the-bullet',
    expr: 'bite the bullet',
    tag: '常用习语',
    meaningZh: '硬着头皮去做，咬紧牙关面对（不得不做的难事）',
    literal: '字面：咬住子弹 → 旧时战地医疗无麻醉，伤员咬子弹忍痛',
    exampleEn: 'I hated public speaking, but I bit the bullet and volunteered to present.',
    exampleZh: '我以前很怕公开演讲，但还是硬着头皮主动报名上台了。',
    usageTip: '雅思口语 Part 2 描述“克服困难的经历”绝佳表达。'
  },
  {
    id: 'sl-cut-corners',
    expr: 'cut corners',
    tag: '职场 / 雅思',
    meaningZh: '偷工减料，走捷径（导致质量下降）',
    literal: '字面：拐弯时抄近道切角 → 省略必要步骤',
    exampleEn: 'Never cut corners on safety checks just to meet a tight deadline.',
    exampleZh: '千万别为了赶截止日期在安全检查上偷工减料。',
    usageTip: '既可用于日常口语，也可用于雅思口语与讨论类话题。'
  },
  {
    id: 'sl-hit-the-nail',
    expr: 'hit the nail on the head',
    tag: '常用习语',
    meaningZh: '一针见血，说中要害，完全准确',
    literal: '字面：一锤子正好砸在钉子帽上 → 精准命中要点',
    exampleEn: 'You hit the nail on the head—the real issue is communication, not budget.',
    exampleZh: '你一针见血——真正的问题是沟通，而不是预算。',
    usageTip: '赞同别人精准分析时的满分地道回应。'
  },
  {
    id: 'sl-under-the-weather',
    expr: 'under the weather',
    tag: '日常口语',
    meaningZh: '身体有点不舒服，略感不适（如感冒、没精神）',
    literal: '字面：在恶劣天气下 → 旧时海员晕船躲到甲板下避风浪',
    exampleEn: 'I’m feeling a bit under the weather today, so I’ll work from home.',
    exampleZh: '我今天有点不太舒服，就在家办公了。',
    usageTip: '比 I am sick 更委婉、更地道，常用于请假或解释状态不佳。'
  },
  {
    id: 'sl-no-brainer',
    expr: 'a no-brainer',
    tag: '美式俚语',
    meaningZh: '不用动脑子的决定，显而易见的明智之选',
    literal: '字面：不需要大脑的事 → 太划算/太明显，闭眼选就行',
    exampleEn: 'With a 50% student discount, joining the gym was a total no-brainer.',
    exampleZh: '有学生五折优惠，办这张健身卡简直闭眼冲。',
    usageTip: '形容性价比极高或显而易见的选择时非常自然。'
  },
  {
    id: 'sl-low-key',
    expr: 'low-key',
    tag: '现代俚语',
    meaningZh: '低调的；隐隐地、有点儿（年轻人超高频）',
    literal: '字面：低调的音阶 → 形容不张扬，或在口语中当副词“暗暗有点”',
    exampleEn: 'We kept my birthday dinner pretty low-key, just five close friends.',
    exampleZh: '我的生日晚餐办得很低调，就叫了五个好朋友。',
    usageTip: '年轻人也常说 “I’m low-key excited”（我心里暗暗有点期待）。'
  },
  {
    id: 'sl-touch-base',
    expr: 'touch base',
    tag: '职场高频',
    meaningZh: '简短联系一下，碰个头，同步近况',
    literal: '字面：触碰垒包（源自棒球）→ 回来短暂报个平安/同步情况',
    exampleEn: 'I’m just calling to touch base about our travel plans for next week.',
    exampleZh: '我打个电话就是简单跟你碰一下下周的出行计划。',
    usageTip: '发英文邮件或 Slack 消息时最常用的开场表达。'
  },
  {
    id: 'sl-silver-lining',
    expr: 'silver lining',
    tag: '常用习语',
    meaningZh: '黑暗中的一线希望，不幸中的万幸，好的一面',
    literal: '字面：乌云镶着的银边（Every cloud has a silver lining）',
    exampleEn: 'Missing the train was annoying, but the silver lining was finding that great ramen shop.',
    exampleZh: '错过了火车挺烦的，但因祸得福发现了那家超棒的拉面馆。',
    usageTip: '雅思口语描述“糟糕经历的转折”时特别加分。'
  },
  {
    id: 'sl-burn-midnight-oil',
    expr: 'burn the midnight oil',
    tag: '学习 / 职场',
    meaningZh: '挑灯夜战，熬夜学习或加班',
    literal: '字面：半夜点油灯 → 熬夜用功',
    exampleEn: 'She’s been burning the midnight oil all week to finish her thesis draft.',
    exampleZh: '为了赶完论文初稿，她这周天天挑灯夜战。',
    usageTip: '类似的更口语说法是 pull an all-nighter（通宵熬夜）。'
  },
  {
    id: 'sl-wing-it',
    expr: 'wing it',
    tag: '地道俚语',
    meaningZh: '临场发挥，没准备就硬上，即兴应付',
    literal: '字面：像在舞台侧翼（wings）临时看台词上场演戏',
    exampleEn: 'I didn’t have time to rehearse my speech, so I just had to wing it.',
    exampleZh: '我没时间排练演讲，只好临场即兴发挥了。',
    usageTip: '非常生动地道，母语者日常高频使用。'
  },
  {
    id: 'sl-get-ball-rolling',
    expr: 'get the ball rolling',
    tag: '职场 / 日常',
    meaningZh: '启动某事，先迈出第一步，让事情运转起来',
    literal: '字面：让球先滚起来 → 开启一个项目或话题',
    exampleEn: 'Let’s set up the shared folder today to get the ball rolling.',
    exampleZh: '咱们今天先把共享文件夹建好，让项目先启动起来。',
    usageTip: '开会推进进度时非常自然。'
  },
  {
    id: 'sl-keep-posted',
    expr: 'keep someone posted',
    tag: '日常 / 职场',
    meaningZh: '随时告知最新进展，保持同步',
    literal: '字面：不断把最新消息张贴通知给对方',
    exampleEn: 'Thanks for looking into it—please keep me posted once you hear back.',
    exampleZh: '谢谢你帮忙跟进——一有回复请随时告诉我。',
    usageTip: '邮件结尾和日常聊天结尾的万能地道句！'
  },
  {
    id: 'sl-go-extra-mile',
    expr: 'go the extra mile',
    tag: '职场 / 雅思',
    meaningZh: '加倍努力，做得比预期更周到',
    literal: '字面：多走一英里 → 付出额外心血',
    exampleEn: 'The hotel staff really went the extra mile to help us recover our lost luggage.',
    exampleZh: '酒店员工真的特别用心，竭尽全力帮我们找回了丢失的行李。',
    usageTip: '雅思口语夸赞服务人员、老师或朋友时极佳。'
  },
  {
    id: 'sl-hang-in-there',
    expr: 'hang in there',
    tag: '日常口语',
    meaningZh: '坚持住，别放弃，挺过去',
    literal: '字面：紧紧抓着别松手 → 鼓励身处困难中的朋友',
    exampleEn: 'I know exam week is brutal, but hang in there—you’re almost done!',
    exampleZh: '我知道考试周太折磨人了，但坚持住——马上就熬过去了！',
    usageTip: '安慰朋友时的暖心口语。'
  },
  {
    id: 'sl-wrap-up',
    expr: 'wrap up',
    tag: '职场 / 日常',
    meaningZh: '收尾，总结结束（会议、任务、项目）',
    literal: '字面：打包封箱 → 完成最后收尾工作',
    exampleEn: 'We have five minutes left, so let’s wrap up with the action items.',
    exampleZh: '还剩五分钟，咱们总结一下待办事项就结束吧。',
    usageTip: '日常也可以说 “Let me wrap up this email”（我把这封邮件写完收个尾）。'
  },
  {
    id: 'sl-figure-out',
    expr: 'figure out',
    tag: '日常超高频',
    meaningZh: '弄明白，想出办法，解决',
    literal: '字面：推算出来 → 搞清楚原因或找到对策',
    exampleEn: 'Don’t worry—we’ll figure out a way to fix the schedule.',
    exampleZh: '别担心——咱们总能想出办法把日程调整好。',
    usageTip: '口语中比 solve 或 understand 自然十倍。'
  },
  {
    id: 'sl-catch-up',
    expr: 'catch up',
    tag: '日常超高频',
    meaningZh: '叙旧聊天；赶上（进度、睡眠）',
    literal: '字面：追上来 → 补上错过的近况或进度',
    exampleEn: 'It’s been ages! We should grab coffee and catch up sometime this week.',
    exampleZh: '好久不见了！这周咱们找时间喝杯咖啡叙叙旧吧。',
    usageTip: '也常说 catch up on sleep（补觉）、catch up on work（赶工作）。'
  },
  {
    id: 'sl-steep-learning-curve',
    expr: 'steep learning curve',
    tag: '学习 / 职场',
    meaningZh: '学习曲线陡峭，上手难度大、需要快速学很多东西',
    literal: '字面：坡度很陡的学习曲线 → 初期门槛高但成长快',
    exampleEn: 'Switching to a new programming language had a steep learning curve at first.',
    exampleZh: '刚转到一门新编程语言时，一开始上手难度挺大的。',
    usageTip: '雅思口语谈新工作、新技能时非常地道的表达。'
  },
  {
    id: 'sl-spill-the-beans',
    expr: 'spill the beans',
    tag: '日常俚语',
    meaningZh: '说漏嘴，泄露秘密，坦白交代',
    literal: '字面：把豆子打翻一地 → 源自古希腊用豆子秘密投票，打翻就暴露结果',
    exampleEn: 'Come on, spill the beans—where are you taking her for your anniversary?',
    exampleZh: '快老实交代——纪念日你打算带她去哪儿？',
    usageTip: '朋友间八卦、聊惊喜时的俏皮口语。'
  },
  {
    id: 'sl-piece-of-cake',
    expr: 'a piece of cake',
    tag: '日常习语',
    meaningZh: '小菜一碟，轻而易举',
    literal: '字面：一块蛋糕 → 像吃蛋糕一样轻松愉快',
    exampleEn: 'After practicing for two months, the driving test felt like a piece of cake.',
    exampleZh: '练了两个月之后，驾照考试感觉小菜一碟。',
    usageTip: '口语里也很常用 a walk in the park 表示同样意思。'
  },
  {
    id: 'sl-vibe',
    expr: 'good vibes / vibe with',
    tag: '现代俚语',
    meaningZh: '氛围感好；和某人很合拍、聊得来',
    literal: '源自 vibration（震动频率）→ 气场、氛围、同频共振',
    exampleEn: 'This little bookstore has such cozy vibes—I could spend all afternoon here.',
    exampleZh: '这家小书店的氛围感太舒服了——我能在这儿待一下午。',
    usageTip: '和人合得来可以说 “We really vibe well together”。'
  },
  {
    id: 'sl-ghost',
    expr: 'ghost someone',
    tag: '现代俚语',
    meaningZh: '突然断联、已读不回、人间蒸发',
    literal: '字面：像幽灵一样消失 → 不解释直接不回消息',
    exampleEn: 'The recruiter seemed enthusiastic during the interview, then completely ghosted me.',
    exampleZh: '面试时招聘官看起来挺热情的，结果之后直接音信全无了。',
    usageTip: '现代欧美求职、社交聊天中极其高频。'
  },
  {
    id: 'sl-fomo',
    expr: 'FOMO (fear of missing out)',
    tag: '现代俚语',
    meaningZh: '错失恐惧症（总怕错过好玩的事、热点或机会）',
    literal: '首字母缩写：Fear Of Missing Out',
    exampleEn: 'Checking social media late at night just gives me unnecessary FOMO.',
    exampleZh: '深夜刷社交媒体只会给我带来没必要的错失焦虑。',
    usageTip: '雅思口语聊社交媒体与年轻人压力时的绝佳现代词汇！'
  },
  {
    id: 'sl-rain-check',
    expr: 'take a rain check',
    tag: '日常口语',
    meaningZh: '改天再约，这次先欠着（礼貌推迟邀请）',
    literal: '字面：领一张雨票 → 棒球赛因雨取消时发给观众改日再看的凭证',
    exampleEn: 'I’m swamped tonight—can I take a rain check on dinner and see you Friday?',
    exampleZh: '我今晚实在忙不过来——晚饭能改天再约吗，周五见怎么样？',
    usageTip: '礼貌拒绝邀约又不伤感情的满分表达。'
  },
  {
    id: 'sl-swamped',
    expr: 'swamped / snowed under',
    tag: '日常 / 职场',
    meaningZh: '忙得不可开交，被工作淹没了',
    literal: '字面：陷入沼泽 / 被大雪埋住 → 任务堆积如山',
    exampleEn: 'Sorry for the late reply—I’ve been completely swamped with deadlines this week.',
    exampleZh: '抱歉回晚了——这周各种截止日期把我忙翻了。',
    usageTip: '比 I am very busy 生动自然得多！'
  },
  {
    id: 'sl-in-the-long-run',
    expr: 'in the long run',
    tag: '日常 / 雅思',
    meaningZh: '从长远来看，长远而言',
    literal: '字面：在长跑过程中 → 看长期结果而非短期得失',
    exampleEn: 'Buying quality walking shoes costs more upfront, but saves money in the long run.',
    exampleZh: '买双好走路的鞋前期贵点，但从长远来看反而更省钱。',
    usageTip: '雅思口语和写作均通用的高频高分短语。'
  },
  {
    id: 'sl-get-out-of-hand',
    expr: 'get out of hand',
    tag: '日常习语',
    meaningZh: '失控，变得难以收拾',
    literal: '字面：脱离手掌控制 → 局面失控',
    exampleEn: 'Our renovation budget quickly got out of hand once we started changing tiles.',
    exampleZh: '一旦开始换瓷砖，我们的装修预算很快就超支失控了。',
    usageTip: '描述开销、争吵、情况恶化时非常常用。'
  },
  {
    id: 'sl-rule-of-thumb',
    expr: 'rule of thumb',
    tag: '日常 / 职场',
    meaningZh: '经验法则，粗略实用的标准',
    literal: '字面：大拇指法则 → 古人用拇指宽度粗略测量长度',
    exampleEn: 'As a rule of thumb, arrive at the airport at least two hours before international flights.',
    exampleZh: '按经验法则，国际航班至少提前两小时到机场。',
    usageTip: '给出实用建议时的地道开场白。'
  },
  {
    id: 'sl-up-in-the-air',
    expr: 'up in the air',
    tag: '日常口语',
    meaningZh: '悬而未决，还没最终定下来',
    literal: '字面：还悬在半空中没落地 → 尚未敲定',
    exampleEn: 'Our summer vacation dates are still up in the air until my boss approves leave.',
    exampleZh: '在老板批假之前，我们暑假出行日期还没定下来。',
    usageTip: '比 not decided yet 更自然地道。'
  },
  {
    id: 'sl-on-the-fence',
    expr: 'on the fence',
    tag: '日常 / 雅思',
    meaningZh: '犹豫不决，持观望态度，拿不定主意',
    literal: '字面：骑在篱笆墙上，还没决定跳向哪一边',
    exampleEn: 'I’m still on the fence about whether to study abroad next year.',
    exampleZh: '关于明年要不要出国读书，我还在犹豫不决。',
    usageTip: '雅思口语表达中立或纠结态度时特别好用。'
  },
  {
    id: 'sl-back-to-square-one',
    expr: 'back to square one',
    tag: '日常习语',
    meaningZh: '回到原点，一切从头再来',
    literal: '字面：退回到棋盘第一格 → 之前的努力作废，重头开始',
    exampleEn: 'The client rejected our prototype, so we’re back to square one.',
    exampleZh: '客户否决了我们的原型方案，我们只好从头再来了。',
    usageTip: '讲项目波折或生活小挫折时非常生动。'
  },
  {
    id: 'sl-bless-in-disguise',
    expr: 'a blessing in disguise',
    tag: '雅思 / 日常',
    meaningZh: '塞翁失马，因祸得福',
    literal: '字面：伪装起来的祝福 → 表面是坏事，结果却带来好处',
    exampleEn: 'Not getting that first job turned out to be a blessing in disguise.',
    exampleZh: '没拿到第一份工作的 offer，结果反而因祸得福。',
    usageTip: '雅思口语 Part 2 高分收尾金句。'
  },
  {
    id: 'sl-make-ends-meet',
    expr: 'make ends meet',
    tag: '雅思 / 日常',
    meaningZh: '勉强维持生计，收支相抵',
    literal: '字面：让两头（收入与支出）刚好接上',
    exampleEn: 'With rising rents, many young graduates struggle to make ends meet in big cities.',
    exampleZh: '随着房租上涨，许多年轻毕业生在大城市勉强维持收支平衡。',
    usageTip: '雅思大作文与口语聊生活成本、住房问题时极实用。'
  },
  {
    id: 'sl-once-in-a-blue-moon',
    expr: 'once in a blue moon',
    tag: '日常习语',
    meaningZh: '千载难逢，极少发生，难得一见',
    literal: '字面：蓝月亮出现一次（一个公历月出现两次满月，很罕见）',
    exampleEn: 'I only eat fast food once in a blue moon when I’m traveling.',
    exampleZh: '我极少吃快餐，也就出差旅行时偶尔吃一次。',
    usageTip: '雅思口语 Part 1 回答频率题（How often do you...?）替代 rarely 的绝佳高分表达！'
  },
  {
    id: 'sl-get-the-hang-of',
    expr: 'get the hang of',
    tag: '日常口语',
    meaningZh: '掌握窍门，摸到门道，上手熟练了',
    literal: '字面：摸清工具的手感与平衡点',
    exampleEn: 'Using chopsticks felt awkward at first, but she quickly got the hang of it.',
    exampleZh: '一开始用筷子有点别扭，但她很快就掌握窍门了。',
    usageTip: '聊学做饭、学英语、学乐器时超级常用。'
  },
  {
    id: 'sl-no-sweat',
    expr: 'no sweat',
    tag: '美式俚语',
    meaningZh: '没问题，小事一桩，不用客气',
    literal: '字面：连汗都不用出 → 轻松搞定 / 别客气',
    exampleEn: '“Thanks for helping me carry these boxes!” — “No sweat, anytime!”',
    exampleZh: '“谢谢你帮我搬这些箱子！”——“小事一桩，随时找我！”',
    usageTip: '回应感谢或接下小请求时比 You’re welcome 更亲切随意。'
  }
];
