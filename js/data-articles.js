// 14 rich bilingual IELTS Academic passages (7) & Daily/Slang dialogues (7)
// Each article includes keyWords preview chips and interactive comprehension questions.

export const BUILTIN_ARTICLES = [
  // ==================== 雅思阅读与学术主题 (7篇) ====================
  {
    id: 'art-ielts-cities',
    title: 'Designing Resilient and Sustainable Cities',
    titleZh: '设计有韧性且可持续的未来城市',
    category: 'ielts',
    tag: 'IELTS 阅读 · 城市与环境',
    readTime: '3 min',
    summary: '探讨城市如何通过绿色基建与公共交通缓解热岛效应并缩小城乡差距。',
    keyWords: ['unprecedented', 'deteriorate', 'mitigate', 'allocate', 'pragmatic', 'resilient', 'disparity'],
    paragraphs: [
      { en: 'Rapid urbanization has brought unprecedented economic growth, yet it has also placed enormous pressure on local ecosystems. Without careful planning, air quality can deteriorate rapidly and traffic congestion worsens.', zh: '快速的城市化带来了史无前例的经济增长，但也给当地生态系统带来了巨大压力。如果没有周密的规划，空气质量可能迅速恶化，交通拥堵也会加剧。' },
      { en: 'To mitigate these challenges, many municipalities now allocate funds toward sustainable public transit and urban green spaces. Expanding cycle lanes and planting shade trees are pragmatic ways to alleviate heat islands and make neighborhoods more livable.', zh: '为了缓解这些挑战，许多市政府现在将资金拨给可持续公共交通和城市绿地。扩建自行车道和种植遮荫树是缓解热岛效应、让社区更宜居的务实之举。' },
      { en: 'Ultimately, a resilient city does more than survive climate shocks; it fosters a sense of belonging and reduces the disparity between wealthier districts and underserved communities.', zh: '归根结底，一座有韧性的城市不仅能经受住气候冲击，更能培养归属感，并缩小富裕城区与欠发达社区之间的差距。' },
      { en: 'Copenhagen and Melbourne offer persuasive blueprints: by redesigning stormwater plazas that double as skateparks during dry weeks and retention basins during cloudbursts, planners turn flood protection into everyday civic joy.', zh: '哥本哈根与墨尔本提供了令人信服的蓝图：通过设计兼具“晴天滑板广场、暴雨蓄水池”双重功能的雨水广场，规划师将防洪工程转化为日常城市乐趣。' },
      { en: 'Crucially, citizen participation determines whether these policies endure. When residents help decide where pocket parks and shaded bus stops go, green infrastructure is cared for rather than resented as a top-down mandate.', zh: '关键在于市民参与决定了这些政策能否长久。当居民共同决定口袋公园和遮荫公交站的选址时，绿色基建会得到悉心爱护，而非被视为自上而下的生硬指令。' }
    ],
    quiz: [
      { q: 'According to the passage, what is one pragmatic way to alleviate urban heat islands?', options: ['Building wider highways for private cars', 'Planting shade trees and expanding urban green spaces', 'Moving all offices out of the city center'], answer: 1, explanation: '第二段明确提到 “Expanding cycle lanes and planting shade trees are pragmatic ways to alleviate heat islands”。' },
      { q: 'What does a resilient city achieve beyond surviving climate shocks?', options: ['It fosters belonging and reduces regional disparity', 'It eliminates all public transit costs', 'It stops population growth completely'], answer: 0, explanation: '第三段指出有韧性的城市还能培养归属感并缩小不同城区之间的差距。' }
    ]
  },
  {
    id: 'art-ielts-learning',
    title: 'Why Spaced Repetition Boosts Cognitive Retention',
    titleZh: '为什么间隔重复能大幅提升认知记忆',
    category: 'ielts',
    tag: 'IELTS 阅读 · 教育与心理',
    readTime: '3 min',
    summary: '结合实证研究解释为什么分散复习比考前突击更符合大脑记忆规律。',
    keyWords: ['consensus', 'cognitive', 'empirical', 'compelling', 'catalyst', 'autonomous', 'retain', 'profound'],
    paragraphs: [
      { en: 'There is a broad consensus among cognitive scientists that cramming before an exam rarely produces lasting knowledge. Empirical studies show that the brain strengthens neural pathways when it retrieves information just before forgetting it.', zh: '认知科学家普遍达成共识：考前突击很少能形成持久的知识。实证研究表明，当大脑在即将遗忘某条信息前主动回忆它时，神经通路会得到显著强化。' },
      { en: 'This compelling finding has acted as a catalyst for modern language apps. By spacing reviews over increasing intervals, autonomous learners can retain hundreds of words with far less cognitive load.', zh: '这一令人信服的发现成为了现代语言学习软件的催化剂。通过按递增的时间间隔安排复习，自主学习者可以用低得多的认知负荷长久记住数百个单词。' },
      { en: 'Although some trial and error is inevitable at first, combining spaced flashcards with authentic reading can have a profound impact on both fluency and confidence.', zh: '尽管一开始难免会有一些试错，但将间隔闪卡与地道阅读相结合，能够对语言流利度和自信心产生深远的影响。' },
      { en: 'Equally important is the "testing effect": actively forcing yourself to recall a word’s meaning or spell it from memory produces far stronger retention than passively highlighting pages in a textbook.', zh: '同样重要的是“提取测试效应”：主动逼迫自己回忆词义或凭记忆拼写单词，比在课本上被动划重点能产生牢固得多的记忆。' },
      { en: 'Over several months, words encountered across news articles, podcasts, and real conversations knit together into an intuitive mental lexicon—freeing attention from vocabulary lookup so you can focus on nuance and argument.', zh: '几个月后，在新闻外刊、播客和真实对话中反复遇见的词汇会编织成直觉化的心理词典——让你摆脱查词负担，专注品味语境细节与逻辑表达。' }
    ],
    quiz: [
      { q: 'When does the brain most effectively strengthen neural pathways according to empirical studies?', options: ['When rereading notes ten times in one night', 'When retrieving information right before forgetting it', 'When listening passively while asleep'], answer: 1, explanation: '第一段指出，当大脑在快要遗忘前主动提取回忆时，神经通路强化最明显。' }
    ]
  },
  {
    id: 'art-ielts-tech',
    title: 'Finding Balance in a Ubiquitous Digital World',
    titleZh: '在无处不在的数字世界中寻找平衡',
    category: 'ielts',
    tag: 'IELTS 阅读 · 科技与生活',
    readTime: '3 min',
    summary: '分析智能手机普及带来的利弊，以及如何建立清晰务实的数字习惯。',
    keyWords: ['ubiquitous', 'incentive', 'distract', 'scrutinize', 'ambiguous', 'fluctuate', 'coherent', 'viable'],
    paragraphs: [
      { en: 'Digital devices have become ubiquitous in nearly every sphere of daily life, from remote offices to neighborhood cafés. While instant connectivity offers obvious incentives for productivity, constant notifications can distract attention and leave people feeling overwhelmed.', zh: '从远程办公室到街区咖啡馆，数字设备在日常生活的几乎每个领域都已无处不在。虽然即时连接为提升效率提供了明显动力，但源源不断的通知会分散注意力，让人感到不堪重负。' },
      { en: 'Researchers who scrutinize screen habits note that ambiguous boundaries between work and rest make it harder to unwind in the evening. As a result, mental fatigue tends to fluctuate alongside notification volume.', zh: '仔细研究屏幕使用习惯的研究人员指出，工作与休息之间模棱两可的界限会让人在晚上更难放松。因此，精神疲劳往往会随着通知数量的增减而波动。' },
      { en: 'Setting a coherent digital routine—such as keeping phones out of the bedroom—is a simple, viable step toward deeper focus and better sleep.', zh: '建立一套连贯的数字作息——比如不把手机带进卧室——是迈向更深度专注和更优质睡眠的简单且切实可行的一步。' },
      { en: 'Behavioral economists point out that willpower alone rarely defeats interfaces engineered to capture attention. Changing the physical environment—disabling non-human alerts, switching the screen to grayscale after nine, or leaving the phone in another room—works far more reliably.', zh: '行为经济学家指出，单靠意志力很难战胜精心设计来抢夺注意力的界面。改变物理环境——关闭非真人通知、晚上九点后开启屏幕灰度模式或把手机留在另一间房——要可靠得多。' },
      { en: 'When people reclaim even one uninterrupted hour each evening for reading, walking, or face-to-face conversation, they frequently report lower anxiety and noticeably sharper concentration the following morning.', zh: '当人们每晚哪怕只夺回一小时不受打扰的时间用来阅读、散步或面对面交流，他们往往会感到焦虑减轻，次日清晨的专注力也明显更敏锐。' }
    ],
    quiz: [
      { q: 'What makes it harder for people to unwind in the evening?', options: ['Working in a café during the day', 'Ambiguous boundaries between work and rest', 'Lack of internet speed at home'], answer: 1, explanation: '第二段提到工作与休息之间模糊的边界使人晚上更难放松。' }
    ]
  },
  {
    id: 'art-ielts-energy',
    title: 'Overcoming Intermittency in Renewable Energy',
    titleZh: '破解可再生能源的间歇性难题',
    category: 'ielts',
    tag: 'IELTS 阅读 · 能源与科技',
    readTime: '3 min',
    summary: '雅思高频能源话题：探讨电池储能与智能电网如何推动清洁能源普及。',
    keyWords: ['propel', 'intermittent', 'concede', 'paradigm', 'progressive', 'impose', 'viable'],
    paragraphs: [
      { en: 'Solar and wind power have propelled the global energy transition forward, yet critics often point out one major limitation: both sources are intermittent. Sunlight fades at dusk and wind speeds fluctuate unpredictably.', zh: '太阳能和风能推动了全球能源转型，但批评者常指出一大局限：两者都具有间歇性。阳光在黄昏消退，风速也会不可预测地波动。' },
      { en: 'Even skeptics now concede that rapid advances in grid-scale battery storage are changing the paradigm. By storing surplus electricity during peak production and releasing it at night, utilities can maintain a reliable power supply.', zh: '如今连怀疑论者也承认，电网级电池储能的快速发展正在改变这一范式。通过在发电高峰储存多余电力并在夜间释放，电力公司能够维持稳定可靠的供电。' },
      { en: 'Combined with progressive policies that impose carbon pricing on fossil fuels, clean energy is rapidly becoming the most economically viable choice worldwide.', zh: '结合对化石燃料征收碳定价的渐进式政策，清洁能源正迅速成为全球最具经济可行性的选择。' }
    ],
    quiz: [
      { q: 'How do grid-scale batteries help solve the intermittency of solar and wind power?', options: ['By generating wind artificially at night', 'By storing surplus electricity and releasing it when needed', 'By replacing all solar panels with nuclear plants'], answer: 1, explanation: '第二段说明电池在高峰期储存富余电力并在夜间释放，从而保证稳定供电。' }
    ]
  },
  {
    id: 'art-ielts-media',
    title: 'Media Literacy in the Age of Algorithms',
    titleZh: '算法时代的媒介素养',
    category: 'ielts',
    tag: 'IELTS 阅读 · 媒体与社会',
    readTime: '3 min',
    summary: '探讨信息过载时代如何辨别可信信源、避免被算法操纵观点。',
    keyWords: ['disseminate', 'exacerbate', 'provoke', 'nuance', 'manipulate', 'advocate', 'credible', 'retrospect'],
    paragraphs: [
      { en: 'Social media platforms allow anyone to disseminate news within seconds, yet this speed can exacerbate the spread of misinformation. Emotional headlines frequently provoke outrage and receive far more clicks than nuanced reporting.', zh: '社交媒体平台让任何人都能在几秒内传播新闻，但这种速度也可能加剧虚假信息的扩散。情绪化标题往往更容易激起愤怒，比细致入微的报道获得多得多的点击量。' },
      { en: 'Because recommendation engines can subtly manipulate what users see, educators strongly advocate teaching media literacy in secondary schools. Students learn to scrutinize claims and cross-check facts against credible sources.', zh: '由于推荐算法可能会悄然操纵用户看到的内容，教育工作者强烈提倡在中学教授媒介素养。学生们学会仔细审查说法，并与多个可信信源交叉核实事实。' },
      { en: 'In retrospect, treating critical reading as a core civic skill may prove just as essential as traditional mathematics or science.', zh: '回过头来看，将批判性阅读视为核心公民技能，可能与传统数学或科学同样不可或缺。' }
    ],
    quiz: [
      { q: 'Why do educators advocate teaching media literacy in schools?', options: ['To encourage students to write emotional headlines', 'To help students scrutinize claims and verify credible sources', 'To ban all teenagers from using smartphones'], answer: 1, explanation: '第二段指出媒介素养教育旨在教会学生仔细审查说法并核对可信信源。' }
    ]
  },
  {
    id: 'art-ielts-biodiversity',
    title: 'Rewilding Wetlands to Protect Urban Biodiversity',
    titleZh: '湿地再野化与城市生物多样性保护',
    category: 'ielts',
    tag: 'IELTS 阅读 · 生态与自然',
    readTime: '3 min',
    summary: '雅思高频生态议题：湿地修复如何同时遏制生物多样性流失并防洪抗旱。',
    keyWords: ['biodiversity', 'degrade', 'indigenous', 'infrastructure', 'regenerate', 'extensive', 'contend'],
    paragraphs: [
      { en: 'For decades, coastal marshes were drained to make room for roads and ports, severely degrading indigenous habitats and accelerating biodiversity loss. Yet ecologists now contend that restoring these wetlands is far cheaper than building concrete flood walls.', zh: '几十年来，沿海沼泽被排干用于修建道路和港口，严重破坏了本土栖息地并加速了生物多样性流失。然而生态学家如今主张，修复这些湿地比修建混凝土防洪墙要便宜得多。' },
      { en: 'Healthy wetlands act as natural green infrastructure: their extensive root systems absorb storm surges, filter urban runoff, and regenerate fish nurseries that support local communities.', zh: '健康的湿地充当着天然的绿色基础设施：其庞大的根系能吸收风暴潮、过滤城市径流，并让支撑当地社区的鱼类繁殖场重获新生。' },
      { en: 'When cities synchronize conservation with public park design, boardwalks and bird-watching towers allow residents to experience nature without disrupting fragile wildlife.', zh: '当城市将生态保护与公共公园设计同步结合时，木栈道和观鸟塔能让居民在不惊扰脆弱野生动物的前提下亲近自然。' }
    ],
    quiz: [
      { q: 'Why do ecologists favor restoring wetlands over concrete flood walls?', options: ['Wetlands are cheaper and provide multiple ecological benefits', 'Concrete cannot be built near coastlines', 'Wetlands eliminate all rainfall in cities'], answer: 0, explanation: '第一、二段指出修复湿地成本更低，且能吸收风暴潮、过滤径流并恢复生态。' }
    ]
  },
  {
    id: 'art-ielts-sleep',
    title: 'Chronic Sleep Debt and Cognitive Performance',
    titleZh: '长期睡眠不足与认知表现',
    category: 'ielts',
    tag: 'IELTS 阅读 · 健康与神经科学',
    readTime: '3 min',
    summary: '探讨蓝光、慢性睡眠债对记忆巩固与情绪调节的深远影响。',
    keyWords: ['chronic', 'manifest', 'induce', 'correlate', 'conducive', 'repercussion', 'intervene'],
    paragraphs: [
      { en: 'Modern work culture often glorifies late-night productivity, yet neuroscientists warn that chronic sleep deprivation quietly manifests as slower reaction times and impaired judgment.', zh: '现代职场文化常美化熬夜加班，但神经科学家警告称，长期睡眠不足会悄然表现为反应变慢和判断力受损。' },
      { en: 'Exposure to bright screens before bed delays sleep-inducing hormones, and fragmented rest strongly correlates with higher stress levels. Over years, these habits can carry serious metabolic repercussions.', zh: '睡前接触明亮屏幕会延迟促眠激素分泌，而碎片化睡眠与更高的压力水平密切相关。日积月累，这些习惯会带来严重的代谢后果。' },
      { en: 'Creating a dark, cool bedroom environment conducive to deep sleep—and intervening early when work schedules disrupt rest—remains one of the highest-return health habits available.', zh: '营造昏暗凉爽、有利于深度睡眠的卧室环境，并在工作排期打乱作息时尽早干预，依然是回报率最高的健康习惯之一。' }
    ],
    quiz: [
      { q: 'How does evening screen exposure affect sleep according to the passage?', options: ['It speeds up deep sleep cycles', 'It delays sleep-inducing hormones', 'It has no measurable biological effect'], answer: 1, explanation: '第二段明确指出睡前接触强光屏幕会延迟促眠激素分泌（delays sleep-inducing hormones）。' }
    ]
  },

  // ==================== 日常交流、俚语与情景对话 (7篇) ====================
  {
    id: 'art-daily-slang-chat',
    title: 'Weekend Plans: Everyday Slang & Idioms in Action',
    titleZh: '周末约局：把地道英语俚语用进真实对话',
    category: 'daily',
    tag: '日常与俚语 · 朋友聊天',
    readTime: '2 min',
    summary: '一篇对话自然串联 swamped、play it by ear、no-brainer、take a rain check、vibe 等高频地道表达！',
    keyWords: ['swamped', 'unwind', 'spontaneous', 'recommend', 'packed', 'laid-back'],
    paragraphs: [
      { en: 'Chloe: Hey Sam! Long time no see—let’s catch up! How’s work treating you?', zh: '克洛伊：嗨山姆！好久不见——咱们叙叙旧吧！最近工作怎么样？' },
      { en: 'Sam: Honestly, I’ve been completely swamped all week, so I’m ready to call it a day and unwind. I was even feeling a bit under the weather on Tuesday.', zh: '山姆：说实话，这周忙翻了，我现在只想早点收工放松一下。周二的时候我还有点不太舒服呢。' },
      { en: 'Chloe: Hang in there! A friend recommended a laid-back rooftop café with great vibes. Getting out for fresh air sounds like a no-brainer to me.', zh: '克洛伊：坚持住！有朋友推荐了一家氛围超棒、很悠闲的露台咖啡馆。出去透透气在我看来简直闭眼冲。' },
      { en: 'Sam: Count me in! The forecast is still up in the air though, so if it rains we can just play it by ear and split some ramen indoors. Tonight’s my treat!', zh: '山姆：算我一个！不过天气预报还拿不准，要是下雨咱们就随机应变，去室内分吃拉面吧。今晚我请客！' }
    ],
    quiz: [
      { q: 'What does Sam mean by “let’s play it by ear”?', options: ['Listen to live music at the café', 'Decide what to do flexibly depending on the weather', 'Cancel the weekend plan completely'], answer: 1, explanation: 'play it by ear 意思是“看情况随机应变”，这里指如果下雨就临时改去室内吃拉面。' }
    ]
  },
  {
    id: 'art-daily-cafe',
    title: 'Catching Up at a Cozy Corner Café',
    titleZh: '在街角温馨咖啡馆叙旧',
    category: 'daily',
    tag: '日常交流 · 朋友聊天',
    readTime: '2 min',
    summary: '地道口语对话：聊聊工作通勤、解压方式与周末计划。',
    keyWords: ['cozy', 'refreshing', 'unwind', 'commute', 'overwhelmed', 'procrastinate', 'itinerary'],
    paragraphs: [
      { en: 'Maya: Thanks for meeting me here! This café has such a cozy atmosphere, and the smell of fresh coffee is instantly refreshing.', zh: '玛雅：谢谢你来这儿见我！这家咖啡馆的氛围太惬意了，新鲜咖啡的香气一下子就让人精神一振。' },
      { en: 'Liam: I’m glad you like it. Honestly, I needed a place to unwind. My morning commute was packed all week, and I felt a bit overwhelmed by deadlines.', zh: '利亚姆：很高兴你喜欢。说实话，我正需要个地方放松一下。这一周早上通勤都挤得不行，截止日期也把我压得有点喘不过气。' },
      { en: 'Maya: I totally get that. When I start to procrastinate from stress, I take a spontaneous walk in the park without my phone. By the way, would you recommend their iced oat latte?', zh: '玛雅：我完全懂。每当我因为压力开始拖延时，我就会不带手机去公园来场即兴散步。对了，你推荐他们家的冰燕麦拿铁吗？' },
      { en: 'Liam: I highly recommend it! Let’s grab two and talk about our weekend itinerary.', zh: '利亚姆：强烈推荐！我们各点一杯，然后聊聊周末行程吧。' }
    ],
    quiz: [
      { q: 'What does Maya do when stress makes her procrastinate?', options: ['She takes a spontaneous walk in the park without her phone', 'She drinks three cups of espresso', 'She works overtime until midnight'], answer: 0, explanation: '第三段中 Maya 说她会不带手机去公园来场即兴散步。' }
    ]
  },
  {
    id: 'art-daily-restaurant',
    title: 'Ordering Food, Allergies, and Splitting the Bill',
    titleZh: '海外餐厅点单、忌口询问与 AA 结账',
    category: 'daily',
    tag: '日常交流 · 餐厅点单',
    readTime: '2 min',
    summary: '出国吃饭必用场景：询问过敏原、推荐招牌菜、打包剩菜与平摊账单。',
    keyWords: ['craving', 'allergic', 'authentic', 'appetizing', 'leftovers', 'split'],
    paragraphs: [
      { en: 'Server: Good evening! Are you ready to order, or do you need a few more minutes to browse the menu?', zh: '服务员：晚上好！您准备好点菜了吗，还是需要再多看几分钟菜单？' },
      { en: 'Noah: I’ve got a huge craving for something authentic and spicy. Could you check if the curry has peanuts? My friend here is allergic to nuts.', zh: '诺亚：我特别馋地道带辣味的菜。能帮忙确认一下咖喱里含不含花生吗？我朋友对坚果过敏。' },
      { en: 'Server: No sweat—our red curry is completely nut-free and very appetizing. The portions are generous, so you might even have leftovers.', zh: '服务员：没问题——我们的红咖喱完全不含坚果而且非常开胃。分量很足，您可能还会吃剩打包呢。' },
      { en: 'Noah: Awesome, let’s get that and two bowls of jasmine rice, and we’ll split the bill at the end.', zh: '诺亚：太棒了，那就来一份红咖喱配两碗茉莉香米饭，最后我们平摊结账。' }
    ],
    quiz: [
      { q: 'Why does Noah ask about peanuts in the curry?', options: ['He dislikes the taste of peanuts', 'His friend is allergic to nuts', 'Peanuts cost extra money'], answer: 1, explanation: '第二段 Noah 说明他的朋友对坚果过敏（allergic to nuts）。' }
    ]
  },
  {
    id: 'art-daily-travel',
    title: 'Planning a Flexible Weekend Getaway',
    titleZh: '规划一次轻松灵活的周末短途游',
    category: 'daily',
    tag: '日常交流 · 旅行出行',
    readTime: '2 min',
    summary: '学习如何在旅行讨论中自然使用行程安排、美食推荐与折中表达。',
    keyWords: ['compromise', 'punctual', 'authentic', 'versatile', 'scenic', 'hesitate', 'grateful'],
    paragraphs: [
      { en: 'Traveling with friends works best when everyone stays open to compromise. Some travelers prefer a punctual schedule with every museum booked in advance, while others enjoy wandering into authentic local markets.', zh: '和朋友一起旅行，最好的状态就是大家都愿意互相妥协。有些旅行者喜欢准时紧凑的日程，提前订好每个博物馆；而另一些人则喜欢随性逛逛地道的本地市集。' },
      { en: 'Before packing, choose versatile clothes that handle sudden weather changes. A light jacket and comfortable sneakers will carry you smoothly from a scenic morning train ride to an evening waterfront dinner.', zh: '打包行李前，选几件能应对天气突变的百搭衣物。一件轻便外套和一双舒适的运动鞋，就能陪你从风景优美的早班火车一路逛到海滨晚餐。' },
      { en: 'Most importantly, don’t hesitate to ask locals for advice—you’ll often be grateful for the hidden gems they recommend.', zh: '最重要的是，别不好意思向当地人请教——你往往会很感激他们推荐的宝藏小店。' }
    ],
    quiz: [
      { q: 'Why does the passage suggest packing versatile clothes?', options: ['To handle sudden weather changes and different activities smoothly', 'Because airlines prohibit heavy luggage', 'To match local fashion trends'], answer: 0, explanation: '第二段提到百搭衣物能应对天气突变并适应从早到晚的不同行程。' }
    ]
  },
  {
    id: 'art-daily-hotel',
    title: 'Checking In at a Boutique Hotel Abroad',
    titleZh: '在海外精品酒店办理入住',
    category: 'daily',
    tag: '日常交流 · 酒店与出行',
    readTime: '2 min',
    summary: '真实出国旅行场景对话：免费早餐、饮食需求、时差与周边推荐。',
    keyWords: ['straightforward', 'complimentary', 'jet lag', 'accommodate', 'nutritious', 'layover'],
    paragraphs: [
      { en: 'Receptionist: Good afternoon and welcome! Checking in is straightforward—may I see your passport? By the way, your room comes with complimentary breakfast and high-speed Wi-Fi.', zh: '前台：下午好，欢迎光临！办理入住非常简单——请出示您的护照好吗？顺便一提，您的房费包含免费早餐和高速 Wi-Fi。' },
      { en: 'Guest: That’s wonderful, thank you. After a long layover and a ten-hour flight, I’m still recovering from jet lag. Could the kitchen accommodate a vegetarian breakfast tomorrow morning?', zh: '客人：太好了，谢谢。经历了漫长的转机和十小时飞行，我还在倒时差。请问明天早上厨房能安排素食早餐吗？' },
      { en: 'Receptionist: Of course! Our staff will gladly prepare a nutritious vegetarian plate for you. Feel free to unwind in the rooftop lounge, and don’t hesitate to ask if you need a scenic walking map.', zh: '前台：当然可以！我们的员工很乐意为您准备一份营养丰富的素食餐盘。您可以先去屋顶休息室放松一下，如果需要风景散步地图请随时告诉我们。' }
    ],
    quiz: [
      { q: 'What is included for free with the guest’s room?', options: ['Airport limousine transfer', 'Complimentary breakfast and high-speed Wi-Fi', 'Free spa massage'], answer: 1, explanation: '第一段前台明确提到 complimentary breakfast and high-speed Wi-Fi。' }
    ]
  },
  {
    id: 'art-daily-work',
    title: 'Polite and Effective Workplace Communication',
    titleZh: '礼貌而高效的职场沟通技巧',
    category: 'daily',
    tag: '日常交流 · 职场实用',
    readTime: '2 min',
    summary: '涵盖开会守时、协商排期、建设性反馈与表达感谢的实用英语表达。',
    keyWords: ['punctual', 'negotiate', 'reschedule', 'constructive', 'clarify', 'rapport', 'feedback'],
    paragraphs: [
      { en: 'Clear communication at work starts with respecting each other’s time. Being punctual for meetings and making sure everyone is on the same page beforehand helps the whole team stay focused.', zh: '职场中的清晰沟通始于尊重彼此的时间。开会准时并提前确保大家想法同步，能让整个团队保持专注。' },
      { en: 'When priorities clash, try to negotiate realistic timelines or reschedule non-urgent calls rather than saying yes to everything and risking burnout. Offering constructive feedback and clarifying expectations early prevents unnecessary hassle later.', zh: '当任务优先级冲突时，试着协商切合实际的时间表，或把非紧急通话改期，而不是全盘答应最后导致职业倦怠。尽早给出建设性反馈并澄清预期，能避免日后不必要的麻烦。' },
      { en: 'Finally, a thoughtful note showing you are grateful for a teammate’s help builds lasting rapport across the whole team.', zh: '最后，发一条体贴简短的消息表达对同事帮助的感激，能在整个团队中建立持久融洽的默契。' }
    ],
    quiz: [
      { q: 'What should you do when work priorities clash?', options: ['Say yes to every request immediately', 'Negotiate realistic timelines or reschedule non-urgent calls', 'Cancel all team meetings for a month'], answer: 1, explanation: '第二段建议协商现实的时间表或改期非紧急通话。' }
    ]
  },
  {
    id: 'art-daily-weekend',
    title: 'Recharging on a Mindful Sunday',
    titleZh: '在专注当下的周日给自己充满电',
    category: 'daily',
    tag: '日常交流 · 生活方式',
    readTime: '2 min',
    summary: '地道日常表达：办杂事、逛集市、烹饪美食与恢复精力。',
    keyWords: ['errand', 'hassle', 'budget-friendly', 'vibrant', 'mindful', 'recharge', 'enrich'],
    paragraphs: [
      { en: 'After a busy week of work, I like to finish my errands on Saturday morning so Sunday stays completely hassle-free. Sleeping in without an alarm is a budget-friendly luxury anyone can enjoy.', zh: '忙完一周工作后，我喜欢在周六上午把杂事都办完，让周日完全省心无忧。不用定闹钟睡个懒觉，是人人都能享受的零成本小确幸。' },
      { en: 'Around noon, I visit the vibrant farmers’ market to pick up fresh vegetables and cook something appetizing at home. Being mindful while cooking helps me recharge far better than scrolling through social feeds.', zh: '中午左右，我会去充满活力的农夫市集买些新鲜蔬菜，回家做一顿色香味俱全的饭菜。做饭时专注当下，比刷社交媒体更能帮我恢复精力。' },
      { en: 'By Sunday evening, a short walk and a few chapters of a good book enrich my mood and leave me adaptable and ready for Monday.', zh: '到了周日傍晚，散一会儿步、读几章好书能让心情格外充实，让我以从容灵活的状态迎接周一。' }
    ],
    quiz: [
      { q: 'Why does the author finish errands on Saturday morning?', options: ['Because shops are closed on Sunday', 'To keep Sunday completely hassle-free for recharging', 'To prepare for a business trip'], answer: 1, explanation: '第一段说明把杂事放在周六上午办完，是为了让周日完全省心无忧。' }
    ]
  }
];
