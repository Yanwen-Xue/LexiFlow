// 10 additional bilingual articles (5 IELTS + 5 Daily/Life dialogues) -> total 24 articles!

export const EXTRA_ARTICLES = [
  // ===== IELTS 扩展阅读 (5篇) =====
  {
    id: 'art-ielts-remote',
    title: 'How Hybrid Work Is Reshaping Urban Economics',
    titleZh: '混合办公如何重塑城市经济',
    category: 'ielts',
    tag: 'IELTS 阅读 · 经济与职场',
    readTime: '3 min',
    summary: '探讨远程与混合办公对市中心商业、郊区活力与公共交通收入的深远影响。',
    keyWords: ['catalyst', 'commute', 'infrastructure', 'revive', 'conventional', 'disrupt', 'adaptable'],
    paragraphs: [
      { en: 'The rapid expansion of hybrid work has disrupted conventional commuting patterns across major financial capitals. With office workers visiting downtown districts only two or three days a week, transit agencies have had to rethink fare structures and peak-hour schedules.', zh: '混合办公的迅速普及打破了主要金融都市传统的通勤模式。由于上班族每周只去市中心两三天，公共交通机构不得不重新思考票价结构和高峰期班次安排。' },
      { en: 'Yet this shift is not purely negative: residential suburbs have gained new economic vitality as local cafés, coworking hubs, and neighborhood markets capture daytime spending that once flowed exclusively to central business districts.', zh: '然而，这种转变并非全然负面：随着本地咖啡馆、共享办公空间和社区市集承接了过去完全流向中央商务区的日间消费，居住郊区获得了新的经济活力。' },
      { en: 'Urban economists contend that the most adaptable cities will convert surplus office towers into affordable housing and cultural venues, reviving downtown streets beyond standard nine-to-five hours.', zh: '城市经济学家主张，适应能力最强的城市将把过剩的写字楼改造为可负担住房和文化场馆，让市中心街道在朝九晚五之外也能重焕生机。' }
    ],
    quiz: [
      { q: 'How have residential suburbs benefited from hybrid work?', options: ['They attracted daytime spending at local cafés and markets', 'They eliminated all local taxes', 'They built more skyscrapers'], answer: 0, explanation: '第二段提到郊区本地咖啡馆、共享办公和市集获得了原本流向市中心的日间消费。' }
    ]
  },
  {
    id: 'art-ielts-ocean',
    title: 'Microplastics and the Fragility of Marine Food Webs',
    titleZh: '微塑料与海洋食物网的脆弱性',
    category: 'ielts',
    tag: 'IELTS 阅读 · 环境科学',
    readTime: '3 min',
    summary: '分析合成纤维与一次性塑料降解为微塑料后对海洋生态的级联影响。',
    keyWords: ['ubiquitous', 'degrade', 'dispose', 'empirical', 'mitigate', 'progressive', 'viable'],
    paragraphs: [
      { en: 'Synthetic plastics were once celebrated for their durability, yet that very property means discarded packaging does not vanish—it slowly degrades into microscopic fragments now ubiquitous from Arctic sea ice to deep-ocean trenches.', zh: '合成塑料曾因其耐用性备受赞誉，但正是这一特性意味着废弃包装不会消失——它们缓慢破碎成微米级碎片，如今从北极海冰到深海海沟已无处不在。' },
      { en: 'Empirical sampling shows that filter-feeding organisms mistake microplastics for plankton, transferring synthetic particles and adsorbed toxins upward through marine food webs.', zh: '实证采样表明，滤食性生物会将微塑料误认为浮游生物，从而把合成颗粒和吸附的毒素沿着海洋食物网向上传递。' },
      { en: 'To mitigate further accumulation, scientists advocate combining upstream packaging reductions, washing-machine microfiber filters, and economically viable biodegradable alternatives.', zh: '为了缓解进一步累积，科学家提倡将源头包装减量、洗衣机微纤维过滤装置以及具有经济可行性的可生物降解替代品结合起来。' }
    ],
    quiz: [
      { q: 'Why do microplastics enter marine food webs so easily?', options: ['Filter-feeding organisms mistake them for plankton', 'Fish prefer eating plastic over algae', 'Ocean currents dissolve plastic into salt'], answer: 0, explanation: '第二段明确指出滤食性生物会将微塑料误认为浮游生物（mistake microplastics for plankton）。' }
    ]
  },
  {
    id: 'art-ielts-aging',
    title: 'Demographic Aging and Redesigning Healthcare',
    titleZh: '人口老龄化与医疗体系的重塑',
    category: 'ielts',
    tag: 'IELTS 阅读 · 社会与医疗',
    readTime: '3 min',
    summary: '雅思高频社会议题：老龄化背景下预防医学、社区照护与远程医疗的作用。',
    keyWords: ['chronic', 'allocate', 'incentive', 'autonomous', 'alleviate', 'portable', 'pragmatic'],
    paragraphs: [
      { en: 'Rising life expectancy is one of modern medicine’s greatest triumphs, yet aging populations place growing demands on hospitals designed primarily for acute emergencies rather than long-term chronic care.', zh: '预期寿命延长是现代医学最伟大的成就之一，但人口老龄化正给原本主要为急性抢救而非长期慢性病护理设计的医院带来日益增长的压力。' },
      { en: 'Rather than waiting for costly hospitalizations, pragmatic health systems now allocate greater funding to preventive screening, community clinics, and portable home-monitoring sensors that help older adults live autonomously longer.', zh: '务实的医疗体系不再坐等昂贵的住院治疗，而是将更多资金拨给预防筛查、社区诊所以及便携式居家监测传感器，帮助老年人更长久地独立生活。' },
      { en: 'Providing financial incentives for geriatric training and caregiver support can further alleviate workforce shortages while preserving dignity for aging citizens.', zh: '为老年医学培训和照护者支持提供财政激励，能进一步缓解人手短缺，同时维护老年公民的尊严。' }
    ],
    quiz: [
      { q: 'What shift are pragmatic health systems making to cope with aging populations?', options: ['Closing all community clinics', 'Allocating more funding to preventive care and home monitoring', 'Reducing life expectancy targets'], answer: 1, explanation: '第二段指出务实的医疗系统正将更多资金投入预防筛查、社区诊所与便携式居家监测。' }
    ]
  },
  {
    id: 'art-ielts-ai-edu',
    title: 'Generative AI Tutors in Modern Classrooms',
    titleZh: '生成式 AI 导师进入现代课堂',
    category: 'ielts',
    tag: 'IELTS 阅读 · 教育与科技',
    readTime: '3 min',
    summary: '客观探讨 AI 个性化辅导的潜力与避免学生过度依赖的平衡之道。',
    keyWords: ['unprecedented', 'paradigm', 'foster', 'scrutinize', 'coherent', 'supervise', 'consensus'],
    paragraphs: [
      { en: 'Adaptive AI tools offer students unprecedented access to instant explanations, language practice, and individualized feedback—services once reserved for families who could afford private tutors.', zh: '自适应人工智能工具为学生提供了前所未有的即时讲解、语言练习与个性化反馈——这些服务过去只有请得起私教的家庭才能享有。' },
      { en: 'However, educators caution that outsourcing essays to automated tools can hollow out critical thinking. There is a growing consensus that schools should redesign assessments around oral defense, live problem-solving, and supervised drafts.', zh: '然而教育工作者警告称，把作文外包给自动化工具会掏空批判性思维。越来越多的人达成共识：学校应围绕口头答辩、现场解题和受监督的草稿过程重新设计考核方式。' },
      { en: 'Used thoughtfully as a sparring partner rather than a shortcut, AI can foster deeper curiosity while teachers focus on mentorship and nuanced human discussion.', zh: '如果审慎地将其作为思维切磋的伙伴而非偷懒捷径，AI 可以激发更深的好奇心，让教师专注于导师指导和细腻的人文讨论。' }
    ],
    quiz: [
      { q: 'How do educators suggest redesigning assessments in the AI era?', options: ['Banning all computers from schools', 'Focusing on oral defense, live problem-solving, and supervised drafts', 'Grading only multiple-choice quizzes'], answer: 1, explanation: '第二段提到学校应围绕口头答辩、现场解题和受监督的草稿过程重新设计考核。' }
    ]
  },
  {
    id: 'art-ielts-heritage',
    title: 'Balancing Historic Preservation with Urban Growth',
    titleZh: '在城市发展中平衡历史遗迹保护',
    category: 'ielts',
    tag: 'IELTS 阅读 · 文化与建筑',
    readTime: '3 min',
    summary: '探讨老城区如何在保护文化记忆的同时满足现代居住与商业需求。',
    keyWords: ['homogeneous', 'evoke', 'deteriorate', 'compromise', 'regenerate', 'viable', 'vibrant'],
    paragraphs: [
      { en: 'When fast-growing cities demolish historic quarters to erect glass towers, streetscapes risk becoming homogeneous and losing the architectural details that evoke collective memory.', zh: '当快速发展的城市拆除历史街区以建造玻璃摩天大楼时，城市街景面临变得千篇一律、失去唤起集体记忆的建筑细节的风险。' },
      { en: 'At the same time, freezing old districts like fragile museums can cause buildings to deteriorate if maintenance funds dry up or young residents are priced out.', zh: '与此同时，如果把老街区像脆弱博物馆一样完全冻结，一旦维护资金枯竭或年轻居民因房价高企搬离，建筑反而会破败。' },
      { en: 'Adaptive reuse offers a viable compromise: reinforcing historic facades while modernizing interiors for studios, bookshops, and apartments keeps heritage both financially self-sustaining and socially vibrant.', zh: '适应性再利用提供了切实可行的折中方案：在加固历史立面的同时对内部进行现代化改造，用作工作室、书店和公寓，让文化遗产既能在财务上自我维持，又在社区层面充满活力。' }
    ],
    quiz: [
      { q: 'What is “adaptive reuse” as described in the passage?', options: ['Tearing down old buildings for parking lots', 'Preserving historic facades while modernizing interiors for active use', 'Locking historic buildings so nobody can enter'], answer: 1, explanation: '第三段解释适应性再利用是保留加固历史立面，同时现代化改造内部以供当代生活和商业使用。' }
    ]
  },

  // ===== 日常交流与生活情景对话 (5篇) =====
  {
    id: 'art-daily-airport',
    title: 'Handling Flight Delays and Rebooking at the Airport',
    titleZh: '机场航班延误与改签实战对话',
    category: 'daily',
    tag: '日常交流 · 机场出行',
    readTime: '2 min',
    summary: '出国必备应急英语：询问延误原因、改签下一班、申请餐券与确认行李直挂。',
    keyWords: ['layover', 'reschedule', 'complimentary', 'courteous', 'straightforward', 'grateful'],
    paragraphs: [
      { en: 'Passenger: Excuse me, my connecting flight to Edinburgh was just delayed by three hours. Is there any chance I could reschedule onto an earlier flight?', zh: '乘客：打扰一下，我飞往爱丁堡的联程航班刚刚延误了三个小时。请问有可能帮我改签到更早一班吗？' },
      { en: 'Agent: Let me check for you right away. Good news—there’s one seat left on the 4:15 PM departure, and your checked luggage can transfer automatically.', zh: '地勤：我马上帮您查一下。好消息——下午4点15分那班还剩一个座位，您的托运行李也可以自动中转过去。' },
      { en: 'Passenger: That’s a huge relief—I’m so grateful! Also, since the delay was longer than two hours, do passengers get a complimentary meal voucher?', zh: '乘客：那真是松了一口气——太感谢您了！另外，因为延误超过了两小时，请问乘客有免费餐券吗？' },
      { en: 'Agent: Yes, here’s your new boarding pass and a café voucher. Gate B12 is a ten-minute walk—have a smooth flight!', zh: '地勤：有的，这是您的新登机牌和咖啡厅餐券。B12 登机口步行十分钟就到——祝您旅途顺利！' }
    ],
    quiz: [
      { q: 'What happens to the passenger’s checked luggage after rebooking?', options: ['They must pick it up and check in again', 'It transfers automatically to the 4:15 PM flight', 'It arrives the next morning'], answer: 1, explanation: '第二段地勤确认托运行李会自动转运（can transfer automatically）。' }
    ]
  },
  {
    id: 'art-daily-rent',
    title: 'Viewing an Apartment and Negotiating a Lease',
    titleZh: '海外看房与商谈租约细节',
    category: 'daily',
    tag: '日常交流 · 留学租房',
    readTime: '2 min',
    summary: '留学与海外工作高频对话：询问水电网费用、押金退还、通勤便利度与家具配置。',
    keyWords: ['commute', 'negotiate', 'budget-friendly', 'reliable', 'clarify', 'cozy'],
    paragraphs: [
      { en: 'Tenant: Thanks for showing me around! The living room gets great natural light, and the neighborhood feels really safe and cozy.', zh: '租客：谢谢你带我看房！客厅采光真好，街区感觉也很安全温馨。' },
      { en: 'Landlord: Glad you like it. It’s only a six-minute walk to the subway, so your morning commute should be super easy.', zh: '房东：很高兴你喜欢。走去地铁站只要六分钟，你早上通勤会非常轻松。' },
      { en: 'Tenant: Just to clarify, are water and high-speed internet included in the monthly rent, or are utilities billed separately?', zh: '租客：确认一下，月租里包含水费和高速宽带吗，还是水电网费单独算？' },
      { en: 'Landlord: Water and Wi-Fi are included, and electricity is metered separately. If you sign a twelve-month lease, I can offer a slightly more budget-friendly rate.', zh: '房东：水费和 Wi-Fi 包含在内，电费按表另算。如果你签十二个月租约，我可以在租金上给一点优惠。' }
    ],
    quiz: [
      { q: 'Which utility is billed separately according to the landlord?', options: ['Water', 'High-speed Wi-Fi', 'Electricity'], answer: 2, explanation: '第四段房东说明水费和 Wi-Fi 包含在房租里，电费按表另算（electricity is metered separately）。' }
    ]
  },
  {
    id: 'art-daily-clinic',
    title: 'Describing Symptoms at a Local Clinic',
    titleZh: '在诊所看病与描述身体症状',
    category: 'daily',
    tag: '日常交流 · 就医健康',
    readTime: '2 min',
    summary: '海外就医实用英语：表达喉咙痛、发烧、过敏史与询问用药说明。',
    keyWords: ['allergic', 'prescribe', 'chronic', 'reimburse', 'straightforward'],
    paragraphs: [
      { en: 'Doctor: Good morning. What brings you in today, and how long have you been feeling under the weather?', zh: '医生：早上好。今天哪里不舒服，这种状态持续多久了？' },
      { en: 'Patient: I’ve had a sore throat and a mild fever since Wednesday night, along with a dry cough that keeps me awake.', zh: '患者：从周三晚上开始我一直喉咙痛、有点低烧，还干咳得睡不好觉。' },
      { en: 'Doctor: Your lungs sound clear, so it looks like a viral upper respiratory infection. Are you allergic to any medications?', zh: '医生：听起来肺部很清晰，像是病毒性上呼吸道感染。你对什么药物过敏吗？' },
      { en: 'Patient: No known allergies. Could I also get an itemized receipt so my student insurance can reimburse the visit?', zh: '患者：目前没有已知过敏史。能帮我开一张明细收据吗，好让我用学生医保报销？' }
    ],
    quiz: [
      { q: 'Why does the patient ask for an itemized receipt?', options: ['To claim reimbursement from student insurance', 'To buy medicine at a supermarket', 'To show their landlord'], answer: 0, explanation: '第四段患者说明需要明细收据用于学生医保报销（reimburse the visit）。' }
    ]
  },
  {
    id: 'art-daily-hobby',
    title: 'Breaking the Ice at a Weekend Running Club',
    titleZh: '在周末跑团破冰交新朋友',
    category: 'daily',
    tag: '日常与俚语 · 兴趣社交',
    readTime: '2 min',
    summary: '海外交朋友实用口语：自然搭话、聊兴趣爱好、约下次活动。',
    keyWords: ['laid-back', 'down-to-earth', 'recharge', 'worthwhile', 'vibrant'],
    paragraphs: [
      { en: 'Alex: Hey, is this your first time joining the Saturday river run? I’m Alex—welcome to the group!', zh: '亚历克斯：嗨，这是你第一次参加周六沿河跑吗？我叫亚历克斯——欢迎加入！' },
      { en: 'Lin: Thanks! Yeah, I just moved here last month and wanted to meet some down-to-earth people outside of work.', zh: '林：谢谢！是的，我上个月刚搬来这儿，想在工作之外认识些接地气的新朋友。' },
      { en: 'Alex: You picked the right spot. Everyone here is super laid-back—we run at a conversational pace and always grab brunch afterward to recharge.', zh: '亚历克斯：你来对地方了。大家都很随和——我们按能边跑边聊的配速跑，跑完总是一起去吃早午餐补充能量。' },
      { en: 'Lin: That sounds awesome! I was a bit nervous at first, but showing up already feels totally worthwhile.', zh: '林：听起来太棒了！一开始我还有点紧张，但现在觉得来这一趟太值了。' }
    ],
    quiz: [
      { q: 'What does the running club usually do after finishing the run?', options: ['They compete in a sprint race', 'They grab brunch together to recharge', 'They go straight back to the office'], answer: 1, explanation: '第三段亚历克斯说大家跑完总是一起去吃早午餐恢复能量。' }
    ]
  },
  {
    id: 'art-daily-return',
    title: 'Returning an Item and Asking for a Refund',
    titleZh: '海外购物退换货与客服沟通',
    category: 'daily',
    tag: '日常交流 · 购物客服',
    readTime: '2 min',
    summary: '购物高频对话：礼貌说明尺码不合或瑕疵、出示小票、询问退款到账时间。',
    keyWords: ['refund', 'hassle', 'courteous', 'straightforward', 'portable'],
    paragraphs: [
      { en: 'Customer: Hi there, I bought this portable Bluetooth speaker online last week, but the charging port doesn’t seem to work properly. I’d like to return it for a full refund.', zh: '顾客：你好，我上周在网上买了这款便携蓝牙音箱，但充电口好像不太正常。我想退货并申请全额退款。' },
      { en: 'Staff: I’m really sorry for the hassle! Do you have your order confirmation email or receipt handy?', zh: '店员：非常抱歉给您带来麻烦！您手边有订单确认邮件或收据吗？' },
      { en: 'Customer: Yes, here’s the QR code on my phone. I kept the original box and cable too.', zh: '顾客：有的，这是我手机上的二维码。原装盒子和充电线我也都留着。' },
      { en: 'Staff: Perfect, that makes it super straightforward. Your refund is processed and should appear back on your card within three to five business days.', zh: '店员：太好了，这样办起来非常简单。您的退款已处理，三到五个工作日内会原路退回您的银行卡。' }
    ],
    quiz: [
      { q: 'How long will it take for the refund to appear on the customer’s card?', options: ['Immediately in cash', 'Within three to five business days', 'After thirty days'], answer: 1, explanation: '第四段店员说明退款将在三到五个工作日内退回银行卡。' }
    ]
  }
];
