// 12 Cambridge IELTS Academic Reading & Authentic IELTS Listening (Section 1-4) Passages

export const IELTS_EXAM_ARTICLES = [
  // ==================== 6 篇雅思真题风格学术阅读 ====================
  {
    id: 'ielts-r-01',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 2',
    readTime: '4 分钟',
    title: 'Urban Heat Islands and Green Roof Architecture',
    titleZh: '城市热岛效应与绿色屋顶建筑',
    summary: '剑桥雅思高频环境建筑题材：探讨密集城市吸热机制与植被屋顶的降温及雨水滞留效益。',
    keyWords: ['mitigate', 'impervious', 'evapotranspiration', 'resilient', 'insulation', 'ambient'],
    paragraphs: [
      {
        en: 'Modern metropolitan areas consistently record higher temperatures than surrounding rural regions, a phenomenon known as the urban heat island effect. Dark asphalt roads and concrete facades absorb solar radiation throughout the day and release it slowly after sunset, keeping nighttime ambient temperatures elevated.',
        zh: '现代大都市的气温持续高于周边乡村地区，这一现象被称为城市热岛效应。深色沥青道路与混凝土外立面在白天吸收太阳辐射，日落后缓慢释放，使夜间环境温度居高不下。'
      },
      {
        en: 'To mitigate these thermal extremes, municipal planners increasingly promote green roofs—engineered layers of soil and drought-tolerant vegetation installed atop commercial buildings. Through shading and evapotranspiration, vegetated surfaces can lower roof temperatures by up to 30 degrees Celsius during peak summer afternoons.',
        zh: '为缓解这种极端高温，市政规划者越来越多地推广绿色屋顶——即安装在商业建筑顶部的工程化土壤与耐旱植被层。通过遮荫与蒸散作用，植被表面在盛夏午后可将屋顶温度降低多达30摄氏度。'
      },
      {
        en: 'Beyond cooling, green roofs provide substantial stormwater management benefits. Whereas conventional impervious rooftops channel heavy rainfall directly into overwhelmed drainage pipes, vegetated substrates absorb a large fraction of precipitation, reducing flash-flood risks while extending the lifespan of underlying waterproofing membranes.',
        zh: '除降温外，绿色屋顶还带来显著的雨水管理效益。传统不透水屋顶会将暴雨直接排入不堪重负的排水管网，而植被基质能吸收大量降水，既降低内涝风险，又延长底层防水卷材的使用寿命。'
      },
      {
        en: 'Ecological surveys in Zurich, Toronto, and Singapore reveal that even modest rooftop meadows act as stepping-stone habitats for native bees, butterflies, and migratory birds. By connecting fragmented urban parks vertically, vegetated roofs restore pollination corridors that had largely vanished from concrete downtown districts.',
        zh: '苏黎世、多伦多和新加坡的生态调查表明，哪怕面积不大的屋顶草甸也能为本土蜜蜂、蝴蝶和候鸟充当“踏脚石”栖息地。通过垂直串联碎片化的城市公园，植被屋顶恢复了在钢筋水泥市中心几乎消失的授粉廊道。'
      },
      {
        en: 'Nevertheless, widespread adoption faces structural and financial hurdles. Older buildings often lack the load-bearing capacity to support saturated soil, requiring costly steel reinforcement, while upfront installation expenses remain two to three times higher than those of conventional bitumen roofs.',
        zh: '尽管如此，大规模推广仍面临结构与资金障碍。老旧建筑往往缺乏承载饱水土壤的承重能力，需要昂贵的钢结构加固，而且前期安装费用仍是传统沥青屋顶的两到三倍。'
      },
      {
        en: 'To bridge this gap, forward-looking municipalities combine mandatory bylaws for new commercial developments with property-tax rebates and stormwater fee reductions. When evaluated over a forty-year lifecycle—factoring in lower summer cooling bills and deferred roof replacement—green roofs consistently outperform traditional alternatives.',
        zh: '为弥合这一差距，富有远见的市政当局将新建商业项目的强制法规与房产税减免及雨水费优惠结合起来。如果放在40年全生命周期内评估——计入更低的夏季制冷电费与延后的屋顶翻新成本——绿色屋顶的综合回报持续优于传统方案。'
      }
    ],
    quiz: [
      {
        q: 'According to the passage, why do nighttime temperatures remain high in cities?',
        options: [
          'Urban vegetation releases stored heat after dark.',
          'Concrete and asphalt slowly emit solar energy absorbed during the day.',
          'Drainage pipes trap warm air beneath the streets.'
        ],
        answer: 1,
        explanation: '第一段明确指出深色沥青与混凝土白天吸收太阳辐射并在日落后缓慢释放。'
      },
      {
        q: 'Which additional advantage of green roofs is mentioned in paragraph 3?',
        options: [
          'They completely eliminate the need for air conditioning.',
          'They absorb rainfall and protect waterproofing layers.',
          'They reduce construction costs compared with flat concrete roofs.'
        ],
        answer: 1,
        explanation: '第三段提到植被基质能吸收大量降水并延长底层防水卷材寿命。'
      }
    ]
  },
  {
    id: 'ielts-r-02',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 1',
    readTime: '4 分钟',
    title: 'The Marine Chronometer and the Longitude Problem',
    titleZh: '航海钟与经度难题',
    summary: '剑桥雅思经典科技史题材：讲述18世纪约翰·哈里森如何用精密机械攻克海上经度定位难题。',
    keyWords: ['longitude', 'chronometer', 'navigation', 'friction', 'compensate', 'precision'],
    paragraphs: [
      {
        en: 'For centuries, sailors could determine their latitude by measuring the angle of the sun or stars, yet calculating longitude at sea remained notoriously unreliable. Without knowing exact east–west position, merchant fleets and naval vessels frequently ran aground on uncharted reefs, prompting the British Parliament to offer a substantial cash prize in 1714.',
        zh: '数个世纪以来，水手可以通过测量太阳或星辰的角度确定纬度，但在海上计算经度却一直极不可靠。由于无法掌握准确的东西向位置，商船与军舰屡屡在未知暗礁搁浅，促使英国议会在1714年悬赏巨额奖金。'
      },
      {
        en: 'Leading astronomers assumed the solution lay in complex lunar-distance tables, but a self-taught Yorkshire carpenter named John Harrison pursued a mechanical approach. Because the Earth rotates 15 degrees every hour, a clock keeping exact home-port time would allow mariners to calculate longitude simply by comparing local noon with reference time.',
        zh: '主流天文学家认为解决方案在于复杂的月距表，但一位自学成才的约克郡木匠约翰·哈里森却选择了机械路径。由于地球每小时自转15度，只要有一台精准保持母港时间的时钟，海员只需对比当地正午与参考时间即可算出经度。'
      },
      {
        en: 'Designing a timepiece immune to pitching decks, humidity, and temperature swings took Harrison three decades. His fourth model, H4, resembled an oversized pocket watch fitted with diamond bearings to minimize friction and a bimetallic strip to compensate for thermal expansion, achieving remarkable precision during its 1761 Atlantic trial.',
        zh: '设计一台不受甲板颠簸、湿度和温差影响的计时器耗费了哈里森三十年。他的第四代模型 H4 宛如一块超大怀表，配有钻石轴承以减小摩擦，并用双金属片补偿热胀冷缩，在1761年的大西洋海试中展现出惊人精度。'
      },
      {
        en: 'Upon arriving in Jamaica after eighty-one days at sea, H4 had lost only five seconds—corresponding to a navigational error of barely one nautical mile, far surpassing the Parliament’s strictest threshold. Yet the Board of Longitude, dominated by rival astronomers, hesitated to award the full prize, demanding that another watchmaker prove the design could be replicated.',
        zh: '在海上航行81天抵达牙买加后，H4 仅慢了5秒——对应的航海定位误差不足一海里，远超议会最严苛的标准。然而由竞争对手天文学家主导的经度委员会却迟迟不肯颁发全额奖金，要求另一位制表师证明该设计可被复制。'
      },
      {
        en: 'Larcum Kendall’s faithful copy, K1, later accompanied Captain James Cook across the Pacific and proved so dependable that Cook affectionately called it his "never-failing guide." Only after King George III personally intervened in 1773 did an eighty-year-old Harrison finally receive recognition, laying the foundation for modern global navigation and standardized time zones.',
        zh: '拉库姆·肯德尔制作的忠实复制品 K1 后来随詹姆斯·库克船长横渡太平洋，表现极其可靠，被库克亲切地称为“永不失灵的向导”。直到1773年乔治三世国王亲自干预，八十岁高龄的哈里森才最终获得认可，为现代全球航海与标准时区奠定了基石。'
      }
    ],
    quiz: [
      {
        q: 'Why did John Harrison believe a precise clock could solve the longitude problem?',
        options: [
          'It could measure the angle of the noon sun automatically.',
          'The difference between local noon and home-port time reveals east–west distance.',
          'Mechanical clocks were unaffected by ocean currents.'
        ],
        answer: 1,
        explanation: '第二段指出地球每小时自转15度，对比当地正午与母港参考时间即可计算经度。'
      }
    ]
  },
  {
    id: 'ielts-r-03',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 3',
    readTime: '4 分钟',
    title: 'Bilingualism and Cognitive Reserve Across the Lifespan',
    titleZh: '双语能力与全生命周期认知储备',
    summary: '剑桥雅思高频脑科学与心理学题材：剖析双语切换对大脑执行控制与抗衰老的影响。',
    keyWords: ['cognitive', 'executive', 'suppress', 'onset', 'resilience', 'empirical'],
    paragraphs: [
      {
        en: 'For much of the twentieth century, educators worried that raising children with two languages might cause linguistic confusion and delay academic progress. Modern neuroimaging studies, however, have overturned this assumption, revealing that both language systems remain simultaneously active in a bilingual brain even when only one is spoken.',
        zh: '在20世纪的大部分时间里，教育者曾担心用两种语言抚养孩子会导致语言混淆并拖慢学业。然而，现代神经影像研究推翻了这一假设，揭示即使只说一种语言，双语者大脑中的两套语言系统也同时处于激活状态。'
      },
      {
        en: 'To prevent interference, bilingual speakers must continuously select the intended vocabulary while suppressing the competing language. This constant mental workout strengthens the brain’s executive control network—the same neural circuitry responsible for task switching, selective attention, and conflict resolution in non-linguistic settings.',
        zh: '为防止干扰，双语者必须持续选择目标词汇并抑制另一套竞争语言。这种持续的脑力锻炼强化了大脑的执行控制网络——正是这套神经回路负责非语言情境下的任务切换、选择性注意与冲突解决。'
      },
      {
        en: 'Clinical records further suggest that lifelong bilingualism contributes to cognitive reserve, enabling aging brains to cope more effectively with age-related pathology. While bilingualism does not prevent physical brain changes, empirical evidence indicates that symptoms of dementia tend to appear several years later in active bilinguals than in comparable monolinguals.',
        zh: '临床记录进一步表明，终身双语使用有助于建立认知储备，使衰老的大脑能更有效地应对年龄相关的病变。尽管双语不能阻止大脑的生理变化，但实证研究表明，活跃双语者出现痴呆症状的时间往往比条件相当的单语者晚数年。'
      },
      {
        en: 'Crucially, researchers emphasize that these structural benefits are not restricted to cradle bilinguals. Adults who commit to regular second-language study also exhibit measurable increases in grey-matter density within regions linked to working memory and auditory processing, provided they engage with the language actively rather than passively memorizing isolated lists.',
        zh: '关键在于，研究者强调这些结构性益处并不局限于自幼接触双语的人群。坚持规律学习第二语言的成年人，只要主动运用语言而非被动死记孤立词表，其与工作记忆和听觉处理相关脑区的灰质密度同样会出现可测量的增长。'
      },
      {
        en: 'At the same time, psychologists warn against exaggerating a uniform "bilingual advantage." Socioeconomic status, educational attainment, and how frequently a speaker switches languages in daily life all modulate cognitive outcomes—making bilingualism best understood not as a magic pill, but as one of the richest forms of lifelong mental engagement.',
        zh: '与此同时，心理学家也提醒不要夸大千篇一律的“双语优势”。社会经济地位、受教育程度以及日常生活中切换语言的频率都会调节认知结果——因此，把双语能力理解为最丰富的终身脑力参与方式之一，而非包治百病的灵丹妙药，才更为科学。'
      }
    ],
    quiz: [
      {
        q: 'What mechanism is thought to strengthen executive control in bilinguals?',
        options: [
          'Memorizing twice as many grammar rules during childhood.',
          'Constantly selecting one active language while inhibiting the other.',
          'Using separate hemispheres for reading and speaking.'
        ],
        answer: 1,
        explanation: '第二段说明持续选择目标语言并抑制竞争语言的脑力训练强化了执行控制网络。'
      }
    ]
  },
  {
    id: 'ielts-r-04',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 2',
    readTime: '4 分钟',
    title: 'Vertical Farming: Promise and Practical Constraints',
    titleZh: '垂直农业：前景与现实制约',
    summary: '剑桥雅思高频农业科技题材：客观权衡室内水培农场在节水、零农药与高能耗之间的取舍。',
    keyWords: ['hydroponic', 'arable', 'yield', 'viability', 'subsidize', 'staple'],
    paragraphs: [
      {
        en: 'As global urbanization shrinks arable land and erratic weather disrupts open-field harvests, vertical farming has attracted growing investment. By stacking hydroponic trays inside climate-controlled warehouses, operators can grow leafy greens year-round using up to 95 percent less water than conventional agriculture and virtually zero chemical pesticides.',
        zh: '随着全球城市化压缩耕地面积、多变天气扰乱露天收成，垂直农业吸引了越来越多投资。通过在恒温仓库内层叠水培托盘，运营者可全年种植叶菜，用水量比传统农业减少多达95%，且几乎不使用化学农药。'
      },
      {
        en: 'Locating farms close to urban supermarkets also shortens supply chains, cutting transport emissions and preserving freshness. Yet critics caution that replacing free sunlight with artificial LED arrays demands immense electrical energy, making commercial viability heavily dependent on cheap renewable power.',
        zh: '将农场建在城市超市附近还能缩短供应链、减少运输排放并保持新鲜度。然而批评者提醒，用人工 LED 灯光替代免费阳光会消耗巨大电能，使商业可行性高度依赖廉价的可再生能源。'
      },
      {
        en: 'Consequently, agricultural economists view vertical farming not as a wholesale replacement for traditional fields—which remain indispensable for calorie-dense staple crops like wheat, rice, and maize—but as a complementary system suited to high-value herbs and perishable produce.',
        zh: '因此，农业经济学家并不认为垂直农业会全面取代传统农田（小麦、水稻、玉米等高热量主粮仍离不开农田），而是将其视为适合高价值香草与易腐蔬果的互补体系。'
      },
      {
        en: 'Recent engineering breakthroughs are steadily narrowing the energy gap. Automated sensors now tailor light spectra and nutrient concentrations to each growth stage, while waste heat captured from nearby data centres or district-heating grids can warm indoor greenhouses during winter months at minimal extra cost.',
        zh: '近期的工程突破正在稳步缩小能耗差距。自动化传感器如今能针对每个生长阶段精准调节光谱与营养液浓度，而从附近数据中心或区域供热管网回收的余热，可在冬季以极低额外成本为室内温室保温。'
      },
      {
        en: 'In land-scarce city-states such as Singapore and arid Gulf nations that import over eighty percent of their food, even partial self-sufficiency in fresh greens offers strategic resilience against global shipping shocks and extreme weather along distant agricultural corridors.',
        zh: '在新加坡这类土地稀缺的城市国家以及逾八成粮食依赖进口的干旱海湾国家，哪怕仅实现新鲜绿叶菜的部分自给，也能在面对全球航运冲击和遥远产区极端天气时提供关键的战略韧性。'
      }
    ],
    quiz: [
      {
        q: 'What is the main economic limitation of vertical farming highlighted in the text?',
        options: [
          'High water consumption in indoor warehouses.',
          'Heavy electricity costs required for artificial lighting.',
          'Consumer reluctance to buy pesticide-free vegetables.'
        ],
        answer: 1,
        explanation: '第二段指出用人工 LED 替代免费阳光耗电巨大，制约商业可行性。'
      }
    ]
  },
  {
    id: 'ielts-r-05',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 3',
    readTime: '4 分钟',
    title: 'Rethinking Ecological Collapse on Easter Island',
    titleZh: '重新审视复活节岛的生态演变',
    summary: '剑桥雅思经典考古与生态辩论题：对比传统“人类毁林论”与最新考古学关于鼠患和耐旱农业的新证据。',
    keyWords: ['deforestation', 'conventional', 'excavation', 'resilient', 'hypothesis', 'subsistence'],
    paragraphs: [
      {
        en: 'For decades, Easter Island—or Rapa Nui—served as a textbook cautionary tale of self-inflicted ecological collapse. According to the conventional narrative, early Polynesian settlers felled the island’s dense palm forests to transport massive stone statues, triggering soil erosion, famine, and social breakdown long before European contact.',
        zh: '几十年来，复活节岛（拉帕努伊岛）一直被当作人类自毁生态的教科书式警示案例。按照传统叙事，早期波利尼西亚定居者为搬运巨型石像砍光了岛上茂密的棕榈林，早在欧洲人到来前就引发了水土流失、饥荒和社会崩溃。'
      },
      {
        en: 'Recent archaeological excavations, however, have complicated this tidy hypothesis. Radiocarbon dating of gnawed palm seeds reveals that Polynesian rats, arriving as stowaways on early canoes, multiplied rapidly without natural predators and prevented palm trees from regenerating naturally.',
        zh: '然而，近年来的考古发掘让这一简洁假说变得复杂。对被啃咬棕榈种子的放射性碳测年显示，随早期独木舟偷渡上岛的波利尼西亚鼠在缺乏天敌的情况下迅速繁殖，阻止了棕榈树的自然再生。'
      },
      {
        en: 'Moreover, rather than descending into chaos, islanders adapted ingeniously to a treeless landscape by building rock gardens that trapped moisture and enriched volcanic soil. Many historians now argue that the sharpest demographic decline occurred only after nineteenth-century slave raids and introduced diseases devastated a previously resilient community.',
        zh: '此外，岛民并未陷入混乱，而是通过修建能够锁水并肥沃火山土壤的石园，巧妙适应了无树环境。许多历史学家如今认为，最剧烈的人口锐减其实发生在19世纪奴隶劫掠和外来疫病重创这一原本极具韧性的社区之后。'
      },
      {
        en: 'High-resolution satellite imaging and soil-chemistry analyses have recently confirmed how extensive this lithic-mulch agriculture actually was. By scattering weathered basalt stones across sweet-potato plots, farmers buffered daytime soil temperatures, reduced wind evaporation, and slowly leached essential mineral nutrients into the ground.',
        zh: '高分辨率卫星成像与土壤化学分析近期证实了这种石块覆盖农业的规模之广。通过在甘薯田间铺撒风化玄武岩碎石，农夫调节了白天的土壤温度、减少了风蚀蒸发，并让关键矿物质养分缓慢渗入土壤。'
      },
      {
        en: 'For contemporary environmental scientists, the revised story of Rapa Nui carries a subtler lesson than the old collapse myth. Human societies are neither inevitably destructive nor immune to external shocks; rather, ecological outcomes emerge from the interplay of invasive species, adaptive innovation, and geopolitical vulnerability.',
        zh: '对当代环境科学家而言，修正后的拉帕努伊岛历史比旧的“自我毁灭神话”蕴含着更微妙的启示。人类社会既非注定自我毁灭，也非对外部冲击免疫；相反，生态结局源于入侵物种、适应性创新与地缘脆弱性之间的相互作用。'
      }
    ],
    quiz: [
      {
        q: 'What new factor did radiocarbon dating of palm seeds uncover?',
        options: [
          'Volcanic eruptions destroyed the forests before humans arrived.',
          'Introduced rats ate palm seeds and hindered forest regeneration.',
          'Settlers abandoned statue carving to build rock gardens.'
        ],
        answer: 1,
        explanation: '第二段说明测年证据显示偷渡上岛的波利尼西亚鼠啃食种子，阻碍了棕榈树自然再生。'
      }
    ]
  },
  {
    id: 'ielts-r-06',
    category: 'ielts',
    tag: '雅思真题阅读 · Passage 2',
    readTime: '4 分钟',
    title: 'How Sleep Consolidates Fragile Memories',
    titleZh: '睡眠如何巩固脆弱的记忆',
    summary: '剑桥雅思高频睡眠与神经科学题材：解析慢波睡眠与快速眼动睡眠对记忆转移和情绪调节的分工。',
    keyWords: ['consolidate', 'fragile', 'deprivation', 'impair', 'retention', 'synchronize'],
    paragraphs: [
      {
        en: 'When we acquire new vocabulary or master a motor skill during the day, those initial memory traces remain fragile and vulnerable to interference. Neuroscientists now recognize that sleep is not a passive shutdown of the brain, but an active biological stage dedicated to stabilizing and integrating newly learned information.',
        zh: '当我们在白天习得新词汇或掌握一项运动技能时，最初的记忆痕迹依然脆弱且易受干扰。神经科学家如今认识到，睡眠并非大脑的被动关机，而是专门用于稳定和整合新学信息的主动生理阶段。'
      },
      {
        en: 'During deep slow-wave sleep, synchronized electrical ripples replay daytime neural firing patterns, gradually transferring facts from temporary storage in the hippocampus to long-term networks across the neocortex. Later in the night, rapid eye movement (REM) sleep links these memories with existing knowledge, fostering creative problem-solving.',
        zh: '在深度慢波睡眠期间，同步的电波脉冲会重放白天的神经放电模式，将事实信息从海马体的临时存储区逐步转移到大脑新皮层的长期网络中。夜深后的快速眼动（REM）睡眠则将这些记忆与已有知识关联，激发创造性解决问题的能力。'
      },
      {
        en: 'Experiments consistently show that even a single night of sleep deprivation can impair memory retention by up to 40 percent. For students preparing for demanding examinations, spacing study sessions across consecutive days with adequate rest proves far more effective than late-night cramming.',
        zh: '实验一致表明，哪怕仅熬夜一晚，记忆保持率就可能下降多达40%。对于备战高强度考试的学生而言，将学习分散在连续几天并保证充足休息，远比深夜突击死记硬背有效得多。'
      },
      {
        en: 'Beyond academic recall, nocturnal sleep performs an equally crucial emotional calibration. Functional MRI scans demonstrate that well-rested participants maintain strong communication between the prefrontal cortex and the amygdala, enabling calm, measured reactions to stress, whereas sleep-deprived brains exhibit up to 60 percent greater emotional reactivity.',
        zh: '除了学业记忆提取外，夜间睡眠还承担着同样关键的情绪校准功能。功能性磁共振扫描显示，休息充分的受试者前额叶皮层与杏仁核之间保持强连接，能冷静克制地应对压力，而睡眠不足的大脑情绪反应过度幅可达60%。'
      },
      {
        en: 'Practical sleep-hygiene research highlights two deceptively simple habits: maintaining consistent wake times—even on weekends—and dimming blue-rich screen light an hour before bed. Together, these cues anchor the body’s circadian rhythm, allowing both deep slow-wave and REM stages to unfold in their natural biological sequence.',
        zh: '实用的睡眠卫生研究强调两个看似简单的习惯：即使在周末也保持固定的起床时间，以及睡前一小时调暗富含蓝光的屏幕光线。这两项信号共同锚定人体的昼夜节律，让深度慢波睡眠与快速眼动阶段按自然生理顺序充分展开。'
      }
    ],
    quiz: [
      {
        q: 'What is the primary role of deep slow-wave sleep described in paragraph 2?',
        options: [
          'Erasing irrelevant emotional experiences from the neocortex.',
          'Transferring new facts from temporary hippocampal storage to long-term cortex networks.',
          'Replacing the need for spaced repetition during daytime study.'
        ],
        answer: 1,
        explanation: '第二段指出慢波睡眠通过重放神经模式，将记忆从海马体临时区转移至新皮层长期网络。'
      }
    ]
  },

  // ==================== 6 篇雅思真题听力场景精听 (Section 1 - 4) ====================
  {
    id: 'ielts-l-01',
    category: 'ielts',
    tag: '雅思听力真题 · Section 1',
    readTime: '3 分钟',
    title: 'IELTS Listening S1: Renting a Student Flat',
    titleZh: '雅思听力 S1：咨询租住学生公寓',
    summary: '剑桥雅思 Section 1 最高频租房对话：涵盖租金、押金、水电网包干、交通距离与看房预约。',
    keyWords: ['deposit', 'utilities', 'furnished', 'commute', 'available', 'lease'],
    paragraphs: [
      {
        en: 'Agent: Good morning, Greenway Lettings. How can I help you today? Student: Hi, I’m calling about the one-bedroom flat on Oakwood Avenue advertised on your website. Is it still available from the first of September?',
        zh: '中介：早上好，绿道租房中介，请问有什么可以帮您？学生：您好，我来咨询你们网站上刊登的橡木大道一居室公寓，9月1日起还可以租吗？'
      },
      {
        en: 'Agent: Yes, it is. The monthly rent is 850 pounds, which includes water and high-speed broadband, though electricity and heating are billed separately. It comes fully furnished with a desk, wardrobe, and washing machine.',
        zh: '中介：可以的。月租是850英镑，包含水费和高速宽带，但电费和暖气费另算。房间配齐了家具，有书桌、衣柜和洗衣机。'
      },
      {
        en: 'Student: That sounds reasonable. How far is it from the university campus, and what deposit is required? Agent: It’s a twelve-minute cycle ride along the river path. We ask for a refundable deposit equivalent to one month’s rent, and I can book you a viewing this Thursday at 2:30 p.m.',
        zh: '学生：听起来挺合理。离大学校园多远？需要交多少押金？中介：沿河边自行车道骑车12分钟就到。押金为一个月房租（退租可退），我可以为您预约本周四下午两点半看房。'
      },
      {
        en: 'Student: Thursday afternoon works perfectly for me. By the way, is there secure bicycle storage in the building, and what is the minimum contract length? Agent: Yes, there is a keycard-protected bike shed in the courtyard. Standard student leases run for twelve months, with an option to renew next summer.',
        zh: '学生：周四下午对我来说很合适。顺便问一下，楼里有安全的自行车停放处吗？最短租期是多久？中介：有的，庭院里有刷卡门禁的自行车棚。标准学生租约是12个月，明年夏天可选择续租。'
      }
    ],
    quiz: [
      {
        q: 'Which bills are INCLUDED in the £850 monthly rent?',
        options: [
          'Electricity and heating.',
          'Water and high-speed broadband.',
          'All utility bills and local tax.'
        ],
        answer: 1,
        explanation: '对话明确提到月租包含 water and high-speed broadband，电费和暖气另算。'
      }
    ]
  },
  {
    id: 'ielts-l-02',
    category: 'ielts',
    tag: '雅思听力真题 · Section 1',
    readTime: '3 分钟',
    title: 'IELTS Listening S1: Joining a Sports Centre',
    titleZh: '雅思听力 S1：办理社区运动中心会员',
    summary: '剑桥雅思 Section 1 经典办卡咨询：涵盖非高峰时段会员、学生折扣、游泳池与器材指导课。',
    keyWords: ['off-peak', 'membership', 'induction', 'facility', 'locker', 'discount'],
    paragraphs: [
      {
        en: 'Receptionist: Welcome to Westbridge Sports Centre. Are you looking to sign up for a monthly membership? Caller: Yes, I’m a postgraduate student and I mostly want to swim and use the gym on weekday mornings.',
        zh: '前台：欢迎致电西桥运动中心，您是想办理月度会员吗？来电者：是的，我是一名研究生，主要想在工作日早上游泳和去健身房。'
      },
      {
        en: 'Receptionist: In that case, our off-peak student plan would save you quite a bit. It costs 28 pounds per month and covers full access to the 25-metre pool, cardio room, and group yoga classes before 4 p.m. on weekdays.',
        zh: '前台：那样的话，我们的非高峰学生套餐能帮您省不少钱。每月28英镑，工作日下午4点前可无限使用25米泳池、有氧健身房和团体瑜伽课。'
      },
      {
        en: 'Caller: Great, is there any joining fee? Receptionist: We waive the joining fee for students if you bring your student ID. Just remember that all new members need to attend a free 20-minute gym induction before using the weight machines.',
        zh: '来电者：太好了，有入会费吗？前台：携带学生证可免入会费。不过请记得，所有新会员在使用力量器械前都必须参加一次免费的20分钟器材安全指导课。'
      }
    ],
    quiz: [
      {
        q: 'What must all new members complete before using the weight machines?',
        options: [
          'A medical fitness certificate from a doctor.',
          'A free 20-minute gym induction session.',
          'A one-off joining fee payment.'
        ],
        answer: 1,
        explanation: '前台明确提醒新会员需参加免费的 20-minute gym induction。'
      }
    ]
  },
  {
    id: 'ielts-l-03',
    category: 'ielts',
    tag: '雅思听力真题 · Section 2',
    readTime: '3 分钟',
    title: 'IELTS Listening S2: Botanical Gardens Visitor Guide',
    titleZh: '雅思听力 S2：城市植物园游客导览',
    summary: '剑桥雅思 Section 2 典型导览独白：涵盖路线方位、热带温室开放时间、临时维修与咖啡馆位置。',
    keyWords: ['conservatory', 'botanical', 'renovation', 'adjacent', 'guided', 'entrance'],
    paragraphs: [
      {
        en: 'Good morning everyone, and welcome to the Riverside Botanical Gardens. Before you explore on your own, let me give you a quick overview of today’s layout and a couple of schedule updates.',
        zh: '大家早上好，欢迎来到河畔植物园。在各位自由参观之前，让我快速介绍一下今天的园区布局和几项时间调整。'
      },
      {
        en: 'Directly ahead of the main entrance is the Victorian Glasshouse, which houses rare tropical orchids and giant water lilies. Please note that the East Rose Garden is closed for path renovation until Friday, so the shuttle bus will bypass that stop today.',
        zh: '正门正前方是维多利亚玻璃温室，内有珍稀热带兰花与巨型王莲。请注意，东玫瑰园因步道翻修关闭至周五，因此今天的观光巴士会跳过那一站。'
      },
      {
        en: 'If you’d like refreshments, the Lakeside Café sits adjacent to the Japanese Pavilion on the western side of the park. Free forty-minute guided walks depart from the visitor desk every hour on the hour until 3 p.m.',
        zh: '如果您需要茶点，湖畔咖啡馆就在园区西侧日式亭台旁边。免费的40分钟人工导览每逢整点从游客咨询台出发，最晚一班为下午3点。'
      }
    ],
    quiz: [
      {
        q: 'Why is the shuttle bus skipping the East Rose Garden today?',
        options: [
          'A private wedding is being held there.',
          'The footpaths are currently undergoing renovation.',
          'The roses have not bloomed yet this season.'
        ],
        answer: 1,
        explanation: '独白指出东玫瑰园因 path renovation 关闭至周五。'
      }
    ]
  },
  {
    id: 'ielts-l-04',
    category: 'ielts',
    tag: '雅思听力真题 · Section 2',
    readTime: '3 分钟',
    title: 'IELTS Listening S2: Coastal Wildlife Volunteering',
    titleZh: '雅思听力 S2：海岸野生动物保护区志愿者说明',
    summary: '剑桥雅思 Section 2 志愿者招募场景：涵盖工作内容、必备装备、轮班制度与注意事项。',
    keyWords: ['reserve', 'migrate', 'waterproof', 'monitor', 'habitat', 'shift'],
    paragraphs: [
      {
        en: 'Thank you all for signing up as weekend volunteers at the North Bay Coastal Reserve. Over the next two months, thousands of migratory seabirds will nest along these cliffs, so your help is vital for monitoring their habitat.',
        zh: '感谢大家报名成为北湾海岸保护区的周末志愿者。未来两个月，数以千计的迁徙海鸟将在这些悬崖筑巢，因此你们对栖息地的监测工作至关重要。'
      },
      {
        en: 'Morning shifts run from 8:30 to 12:30 and mainly involve logging bird sightings and clearing plastic debris from the shoreline. We supply binoculars, clipboards, and high-visibility vests, though you must bring your own waterproof boots and a warm jacket.',
        zh: '早班时间为8点半到12点半，主要负责记录鸟类目击情况并清理海岸线塑料垃圾。我们会提供望远镜、记录板和反光背心，但大家必须自备防水靴和保暖外套。'
      },
      {
        en: 'Finally, for both your safety and the birds’ wellbeing, please stay strictly behind the marked wooden ropes and avoid using flash photography anywhere near the nesting zones.',
        zh: '最后，为了大家的安全和鸟类福祉，请务必留在木质警戒绳后方，且在筑巢区附近严禁使用闪光灯拍照。'
      }
    ],
    quiz: [
      {
        q: 'Which items are volunteers required to bring themselves?',
        options: [
          'Binoculars and high-visibility vests.',
          'Waterproof boots and a warm jacket.',
          'Clipboards and plastic collection bags.'
        ],
        answer: 1,
        explanation: '保护区提供望远镜、记录板和反光背心，志愿者需自备防水靴与保暖外套。'
      }
    ]
  },
  {
    id: 'ielts-l-05',
    category: 'ielts',
    tag: '雅思听力真题 · Section 3',
    readTime: '4 分钟',
    title: 'IELTS Listening S3: Research Dissertation Tutorial',
    titleZh: '雅思听力 S3：导师与学生论文开题讨论',
    summary: '剑桥雅思 Section 3 经典学术讨论：探讨样本量、问卷偏差、文献综述范围与修改截止日期。',
    keyWords: ['methodology', 'sample', 'bias', 'narrow', 'literature', 'qualitative'],
    paragraphs: [
      {
        en: 'Tutor: Come in, Maya. I’ve read your draft proposal on household solar panel adoption. Your literature review is thorough, but I think your current research scope is slightly too broad for an undergraduate dissertation.',
        zh: '导师：请进，玛雅。我看了你关于家庭光伏板普及率的开题初稿。你的文献综述很扎实，但作为本科毕业论文，你目前的研究范围略微宽泛了些。'
      },
      {
        en: 'Maya: I wondered about that. Instead of surveying three different cities, should I narrow my focus to suburban homeowners in Bristol? Tutor: Definitely. That will give you time to combine your online survey with fifteen qualitative follow-up interviews.',
        zh: '玛雅：我也在纠结这个问题。与其调查三座不同城市，我是不是应该把范围缩小到布里斯托的郊区房主？导师：完全正确。这样你就有时间把线上问卷与15场定性深度访谈结合起来。'
      },
      {
        en: 'Maya: Good idea—that should also reduce selection bias in the survey responses. When should I submit the revised methodology chapter? Tutor: Email it to me by next Friday so we can clear ethics approval before the mid-term break.',
        zh: '玛雅：好主意——这样也能降低问卷回复中的样本选择偏差。修改后的方法论章节我什么时候交？导师：下周五前发我邮箱，方便我们在期中假前通过伦理审批。'
      }
    ],
    quiz: [
      {
        q: 'What change does the tutor recommend for Maya’s dissertation?',
        options: [
          'Expanding the survey to five major cities.',
          'Focusing on one city and adding qualitative interviews.',
          'Rewriting the entire literature review from scratch.'
        ],
        answer: 1,
        explanation: '导师同意缩小到布里斯托一城，并补充15场定性访谈。'
      }
    ]
  },
  {
    id: 'ielts-l-06',
    category: 'ielts',
    tag: '雅思听力真题 · Section 4',
    readTime: '4 分钟',
    title: 'IELTS Listening S4: Microplastics in Marine Food Webs',
    titleZh: '雅思听力 S4：海洋食物网中的微塑料讲座',
    summary: '剑桥雅思 Section 4 典型大学学术独白：系统讲解微塑料来源、浮游生物摄取与新型过滤技术。',
    keyWords: ['microplastic', 'synthetic', 'ingest', 'accumulate', 'filtration', 'biodegradable'],
    paragraphs: [
      {
        en: 'In today’s marine biology lecture, we’re examining microplastics—plastic fragments smaller than five millimetres in diameter—and how they travel through oceanic food webs. Contrary to popular belief, these particles do not come solely from discarded bottles breaking down under sunlight.',
        zh: '在今天的海洋生物学讲座中，我们将探讨微塑料——直径小于5毫米的塑料碎片——以及它们如何在海洋食物网中迁移。与普遍认知不同，这些颗粒并非仅仅来自废弃塑料瓶在阳光下的分解。'
      },
      {
        en: 'A substantial share originates from synthetic textiles such as polyester and nylon, which shed thousands of microscopic fibres during domestic laundry cycles. Once washed into coastal waters, these fibres are easily ingested by filter-feeding organisms like mussels and zooplankton, accumulating upward in larger fish.',
        zh: '相当大一部分来源于涤纶和尼龙等合成纤维织物，它们在家庭洗衣过程中会脱落数千根微米级纤维。一旦随污水流入近海，这些纤维极易被贻贝和浮游动物等滤食生物摄取，并在更大型鱼类体内逐级富集。'
      },
      {
        en: 'Promising mitigation strategies now target the source rather than open-ocean cleanup. Several European countries have mandated built-in microfibre filtration units in new washing machines, while materials scientists are developing genuinely biodegradable marine polymers that break down safely in cold seawater.',
        zh: '颇具前景的缓解策略如今聚焦于源头治理而非远洋打捞。多个欧洲国家已强制要求新款洗衣机内置微纤维过滤装置，同时材料科学家也在研发能在冰冷海水中安全降解的真正可生物降解海洋聚合物。'
      },
      {
        en: 'To conclude today’s seminar, remember that solving microplastic pollution requires action at three distinct scales: industrial redesign of textiles, municipal upgrades to wastewater treatment plants, and everyday consumer shifts toward durable natural fabrics.',
        zh: '最后总结今天的研讨课，请记住治理微塑料污染需要在三个不同层面协同发力：纺织品的工业再设计、市政污水处理厂的升级改造，以及日常消费者向耐用天然织物的转变。'
      }
    ],
    quiz: [
      {
        q: 'According to the lecturer, what is a major overlooked source of marine microplastics?',
        options: [
          'Natural wood fibres washed down from mountain rivers.',
          'Microscopic fibres shed from synthetic clothes during laundry.',
          'Metal particles released by commercial fishing vessels.'
        ],
        answer: 1,
        explanation: '讲座第二段明确指出合成纤维衣物在洗衣时脱落的微米级纤维是重要来源。'
      }
    ]
  }
];
