// Japanese (日本語) & Spanish (Español) Comprehensive Language Packs for LexiFlow

export const LANG_PACKS = {
  ja: {
    code: 'ja',
    name: '日本語',
    speechLang: 'ja-JP',
    kicker: '日本語 · JLPT 与日常',
    vocab: [
      { id: 'ja-v1', word: '持続可能', phoneticUK: 'じぞくかのう (jizoku kanou)', pos: '形容动词', category: 'ielts', level: 'JLPT N2', meaningZh: '可持续的，可持续发展的', root: '持(保持) + 続(继续) + 可能(能够) → 长期维持下去的', exampleEn: '持続可能なエネルギーへの移行が急務となっている。', exampleZh: '向可持续能源的转型已成为当务之急。' },
      { id: 'ja-v2', word: '影響', phoneticUK: 'えいきょう (eikyou)', pos: '名词/自サ', category: 'ielts', level: 'JLPT N3', meaningZh: '影响，作用', root: '影(影子) + 響(回声) → 如影随形、一呼百应的波及效果', exampleEn: '気候変動は世界の農業に大きな影響を与えている。', exampleZh: '气候变化正对全球农业产生巨大影响。' },
      { id: 'ja-v3', word: '解決', phoneticUK: 'かいけつ (kaiketsu)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N3', meaningZh: '解决，处理', root: '解(解开) + 決(决断) → 解开难题并作出定夺', exampleEn: '対話を通じてこの問題を平和的に解決したい。', exampleZh: '希望通过对话和平解决这一问题。' },
      { id: 'ja-v4', word: '習慣', phoneticUK: 'しゅうかん (shuukan)', pos: '名词', category: 'daily', level: 'JLPT N4', meaningZh: '习惯，习俗', root: '習(反复学习) + 慣(惯常) → 反复练习形成的自然行为', exampleEn: '毎朝三十分早く起きる習慣をつけました。', exampleZh: '我养成了每天早起半小时的习惯。' },
      { id: 'ja-v5', word: '準備', phoneticUK: 'じゅんび (junbi)', pos: '名词/他サ', category: 'daily', level: 'JLPT N4', meaningZh: '准备，预备', root: '準(齐备) + 備(防备/配备) → 提前配齐所需', exampleEn: '明日のプレゼンの準備はもう終わりましたか。', exampleZh: '明天演讲的准备已经完成了吗？' },
      { id: 'ja-v6', word: '経験', phoneticUK: 'けいけん (keiken)', pos: '名词/他サ', category: 'daily', level: 'JLPT N4', meaningZh: '经验，经历', root: '経(经过) + 験(验证) → 亲身经历并验证过的体会', exampleEn: '海外で暮らした経験は人生の大きな財産になった。', exampleZh: '在海外生活的经历成了人生宝贵的财富。' },
      { id: 'ja-v7', word: '効率', phoneticUK: 'こうりつ (kouritsu)', pos: '名词', category: 'ielts', level: 'JLPT N2', meaningZh: '效率', root: '効(成效) + 率(比率) → 投入与产出的比率', exampleEn: '新しいツールを導入して仕事の効率が大幅に上がった。', exampleZh: '引入新工具后，工作效率大幅提升。' },
      { id: 'ja-v8', word: '雰囲気', phoneticUK: 'ふんいき (fun-iki)', pos: '名词', category: 'daily', level: 'JLPT N3', meaningZh: '氛围，气氛', root: '雰(雾气) + 囲(周围) + 気(气息) → 笼罩四周的空气与感觉', exampleEn: 'このカフェは静かで落ち着いた雰囲気が好きです。', exampleZh: '我很喜欢这家咖啡馆安静沉稳的氛围。' },
      { id: 'ja-v9', word: '工夫', phoneticUK: 'くふう (kufuu)', pos: '名词/自他サ', category: 'daily', level: 'JLPT N3', meaningZh: '下功夫，巧思，想办法改进', root: '工(巧匠) + 夫(人力) → 动脑筋想出巧妙办法', exampleEn: '限られた時間を有効に使うために色々工夫している。', exampleZh: '为了有效利用有限时间，我想了不少巧妙办法。' },
      { id: 'ja-v10', word: '納得', phoneticUK: 'なっとく (nattoku)', pos: '名词/自サ', category: 'ielts', level: 'JLPT N2', meaningZh: '理解并接受，信服', root: '納(纳入心里) + 得(领会) → 心里完全接受并信服', exampleEn: '詳しい説明を聞いて、ようやく理由に納得した。', exampleZh: '听了详细解释后，总算对原因心服口服了。' },
      { id: 'ja-v11', word: '余裕', phoneticUK: 'よゆう (yoyuu)', pos: '名词', category: 'daily', level: 'JLPT N3', meaningZh: '余地，宽裕，从容', root: '余(富余) + 裕(宽裕) → 时间、金钱或心态上的富余', exampleEn: '時間に余裕を持って駅へ向かったほうが安心だ。', exampleZh: '留出充裕的时间去车站会更安心。' },
      { id: 'ja-v12', word: '傾向', phoneticUK: 'けいこう (keikou)', pos: '名词', category: 'ielts', level: 'JLPT N2', meaningZh: '倾向，趋势', root: '傾(倾斜) + 向(朝向) → 事物偏向发展的方向', exampleEn: '近年、リモートワークを選ぶ若者が増える傾向にある。', exampleZh: '近年来，选择远程办公的年轻人呈现增长趋势。' },
      { id: 'ja-v13', word: '比較', phoneticUK: 'ひかく (hikaku)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N3', meaningZh: '比较，对比', root: '比(并排比照) + 較(较量衡量)', exampleEn: '二つの計画の費用と効果を比較してみましょう。', exampleZh: '让我们比较一下两个方案的成本和效果吧。' },
      { id: 'ja-v14', word: '確認', phoneticUK: 'かくにん (kakunin)', pos: '名词/他サ', category: 'daily', level: 'JLPT N3', meaningZh: '确认，核实', root: '確(确实) + 認(认明) → 核实无误', exampleEn: '出発前にパスポートと航空券をもう一度確認してください。', exampleZh: '出发前请再确认一遍护照和机票。' },
      { id: 'ja-v15', word: '充実', phoneticUK: 'じゅうじつ (juujitsu)', pos: '名词/自サ', category: 'daily', level: 'JLPT N2', meaningZh: '充实，丰富', root: '充(充满) + 実(果实/实在) → 内容饱满充实', exampleEn: '毎日少しずつ勉強して、充実した一年を過ごせた。', exampleZh: '每天学一点，度过了充实的一年。' },
      { id: 'ja-v16', word: '感謝', phoneticUK: 'かんしゃ (kansha)', pos: '名词/自サ', category: 'daily', level: 'JLPT N3', meaningZh: '感谢，感激', root: '感(感念) + 謝(道谢)', exampleEn: 'いつも支えてくれる家族と友人に心から感謝している。', exampleZh: '由衷感谢一直支持我的家人和朋友。' },
      { id: 'ja-v17', word: '節約', phoneticUK: 'せつやく (setsuyaku)', pos: '名词/他サ', category: 'daily', level: 'JLPT N3', meaningZh: '节约，节省', root: '節(节制) + 約(约束) → 节制开销', exampleEn: '電気や水を節約することは環境保護にもつながる。', exampleZh: '节水节电也有助于环境保护。' },
      { id: 'ja-v18', word: '改善', phoneticUK: 'かいぜん (kaizen)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N2', meaningZh: '改善，持续优化', root: '改(更改) + 善(更好) → 持续微调变好（著名管理理念 Kaizen）', exampleEn: '睡眠の質を改善するために寝る前のスマホをやめた。', exampleZh: '为了改善睡眠质量，我戒掉了睡前刷手机。' },
      { id: 'ja-v19', word: '相談', phoneticUK: 'そうだん (soudan)', pos: '名词/自他サ', category: 'daily', level: 'JLPT N4', meaningZh: '商量，咨询', root: '相(相互) + 談(交谈) → 找人商议讨论', exampleEn: '進路について先生に相談することにした。', exampleZh: '我决定就升学与职业方向咨询一下老师。' },
      { id: 'ja-v20', word: '表現', phoneticUK: 'ひょうげん (hyougen)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N3', meaningZh: '表达，表现', root: '表(显露于外) + 現(呈现)', exampleEn: '自分の考えを自然な日本語で表現できるようになりたい。', exampleZh: '希望能用自然的日语表达自己的想法。' },
      { id: 'ja-v21', word: '価値観', phoneticUK: 'かちかん (kachikan)', pos: '名词', category: 'ielts', level: 'JLPT N2', meaningZh: '价值观', root: '価値(价值) + 観(看法/观念)', exampleEn: '異なる文化に触れることで、自分の価値観が広がった。', exampleZh: '接触不同文化后，我的价值观变得更开阔了。' },
      { id: 'ja-v22', word: '約束', phoneticUK: 'やくそく (yakusoku)', pos: '名词/他サ', category: 'daily', level: 'JLPT N4', meaningZh: '约定，承诺', root: '約(契约) + 束(约束)', exampleEn: '友達と週末に京都へ行く約束をした。', exampleZh: '和朋友约好周末去京都。' },
      { id: 'ja-v23', word: '集中', phoneticUK: 'しゅうちゅう (shuuchuu)', pos: '名词/自他サ', category: 'daily', level: 'JLPT N3', meaningZh: '集中（注意力/资源）', root: '集(汇集) + 中(中心)', exampleEn: '図書館は静かなので勉強に集中しやすい。', exampleZh: '图书馆很安静，容易集中精力学习。' },
      { id: 'ja-v24', word: '調整', phoneticUK: 'ちょうせい (chousei)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N2', meaningZh: '调整，协调', root: '調(调和) + 整(整理整齐)', exampleEn: '会議の日程をメンバー全員に合わせて調整した。', exampleZh: '我根据所有成员的时间调整了会议日程。' },
      { id: 'ja-v25', word: '挑戦', phoneticUK: 'ちょうせん (chousen)', pos: '名词/自サ', category: 'daily', level: 'JLPT N2', meaningZh: '挑战，尝试新事物', root: '挑(挑起/勇于尝试) + 戦(迎战)', exampleEn: '失敗を恐れず、新しい分野に挑戦してみたい。', exampleZh: '不想害怕失败，打算挑战一下新领域。' },
      { id: 'ja-v26', word: '予約', phoneticUK: 'よやく (yoyaku)', pos: '名词/他サ', category: 'daily', level: 'JLPT N4', meaningZh: '预约，预订', root: '予(预先) + 約(约定)', exampleEn: '人気のレストランなので一週間前に予約しておいた。', exampleZh: '因为是人气餐厅，提前一周就订好位了。' },
      { id: 'ja-v27', word: '特徴', phoneticUK: 'とくちょう (tokuchou)', pos: '名词', category: 'ielts', level: 'JLPT N3', meaningZh: '特征，特点', root: '特(独特) + 徴(征兆/标志)', exampleEn: 'この地域の建築には木材を多く使う特徴がある。', exampleZh: '这一地区的建筑以大量使用木材为特点。' },
      { id: 'ja-v28', word: '継続', phoneticUK: 'けいぞく (keizoku)', pos: '名词/自他サ', category: 'ielts', level: 'JLPT N2', meaningZh: '继续，坚持，持续', root: '継(接续) + 続(延续) → 持续不断', exampleEn: '語学学習で最も大切なのは毎日継続することだ。', exampleZh: '语言学习中最重要的是每天坚持。' },
      { id: 'ja-v29', word: '丁寧', phoneticUK: 'ていねい (teinei)', pos: '形容动词', category: 'daily', level: 'JLPT N4', meaningZh: '礼貌的，细心的，认真的', root: '丁(叮嘱) + 寧(安稳周到) → 细致且有礼', exampleEn: '店員さんはとても丁寧に道順を教えてくれた。', exampleZh: '店员非常耐心有礼貌地给我指了路。' },
      { id: 'ja-v30', word: '柔軟', phoneticUK: 'じゅうなん (juunan)', pos: '形容动词', category: 'ielts', level: 'JLPT N1', meaningZh: '灵活的，柔软的，有弹性的', root: '柔(柔和) + 軟(软) → 思维或制度灵活变通', exampleEn: '変化の速い時代には柔軟な発想が求められる。', exampleZh: '在变化迅速的时代需要灵活的思维方式。' },
      { id: 'ja-v31', word: '把握', phoneticUK: 'はあく (haaku)', pos: '名词/他サ', category: 'ielts', level: 'JLPT N2', meaningZh: '把握，掌握（整体情况）', root: '把(抓住) + 握(握紧) → 牢牢掌握全局', exampleEn: 'まずは現場の状況を正確に把握する必要がある。', exampleZh: '首先需要准确掌握现场情况。' },
      { id: 'ja-v32', word: '魅力', phoneticUK: 'みりょく (miryoku)', pos: '名词', category: 'daily', level: 'JLPT N3', meaningZh: '魅力，吸引力', root: '魅(迷人) + 力(力量)', exampleEn: '四季折々の自然の美しさがこの街の魅力です。', exampleZh: '四季更迭的自然之美是这座城市的魅力所在。' },
      { id: 'ja-v33', word: '頼む', phoneticUK: 'たのむ (tanomu)', pos: '他动词', category: 'daily', level: 'JLPT N4', meaningZh: '拜托，请求；点餐', root: '和语核心动词：既可表拜托别人，也可表在餐厅点菜', exampleEn: 'すみません、アイスコーヒーを一つ頼みます。', exampleZh: '不好意思，我要点一杯冰咖啡。' },
      { id: 'ja-v34', word: '気づく', phoneticUK: 'きづく (kizuku)', pos: '自动词', category: 'daily', level: 'JLPT N3', meaningZh: '注意到，察觉到', root: '気(意识) + 付く(附着/触及) → 意识突然触及到', exampleEn: '電車を降りてから傘を忘れたことに気づいた。', exampleZh: '下电车后才察觉把伞忘在车上了。' },
      { id: 'ja-v35', word: '振り返る', phoneticUK: 'ふりかえる (furikaeru)', pos: '自他动', category: 'ielts', level: 'JLPT N2', meaningZh: '回头看；回顾反思', root: '振る(转动) + 返る(返回) → 转身回望过去', exampleEn: '一日の終わりに学んだことを軽く振り返る。', exampleZh: '在一天结束时轻轻回顾一下今天学到的内容。' },
      { id: 'ja-v36', word: '取り組む', phoneticUK: 'とりくむ (torikumu)', pos: '自动词', category: 'ielts', level: 'JLPT N2', meaningZh: '着手处理，致力于，认真投入', root: '取る(拿/抓) + 組む(组合/扭打) → 像相扑一样认真投入课题', exampleEn: 'チーム全体で新しいプロジェクトに取り組んでいる。', exampleZh: '整个团队正在全力投入新项目。' }
    ],
    slang: [
      { id: 'ja-s1', expr: 'なるほど', tag: '高频口语', meaningZh: '原来如此，怪不得，说得对', literal: '表示恍然大悟或高度赞同对方解释（注意对长辈/上司慎用，可改用おっしゃる通りです）', exampleEn: 'なるほど、そういう理由だったんですね！', exampleZh: '原来如此，是这个原因啊！', usageTip: '日常聊天、朋友讨论时极其高频，显得你在认真倾听。' },
      { id: 'ja-s2', expr: 'お疲れ様です', tag: '职场日常', meaningZh: '辛苦了；打招呼（上班/下班/发消息万能开场）', literal: '字面：您劳累了 → 日本社会最万能的问候语', exampleEn: 'お疲れ様です！今日の資料を送りました。', exampleZh: '辛苦了！我把今天的资料发您了。', usageTip: '从见面寒暄、结束工作到发工作邮件都能用。' },
      { id: 'ja-s3', expr: 'しょうがない', tag: '地道口语', meaningZh: '没办法，无可奈何（= 仕方がない）', literal: '字面：没有办法可做 → 豁达接受无法改变的事实', exampleEn: '雨が降ってきたから、しょうがないね。カフェに入ろう。', exampleZh: '下起雨来也没办法啦，进咖啡馆坐会儿吧。', usageTip: '日本文化中极具代表性的日常口语表达。' },
      { id: 'ja-s4', expr: 'もったいない', tag: '文化高频', meaningZh: '太可惜了，太浪费了', literal: '源自佛教“物尽其用”，对浪费食物、时间或才能表达惋惜', exampleEn: 'こんなにきれいな景色を見ずに帰るのはもったいないよ。', exampleZh: '没看这么美的风景就回去太可惜了。', usageTip: '吃饭剩菜、放弃好机会时都会自然脱口而出。' },
      { id: 'ja-s5', expr: 'よろしくお願いします', tag: '社交必备', meaningZh: '请多关照，拜托您了', literal: '初次见面、托付事情、发邮件结尾的礼貌百搭语', exampleEn: 'はじめまして、これからよろしくお願いします。', exampleZh: '初次见面，今后请多关照。', usageTip: '朋友之间可以简说成「よろしくね」。' },
      { id: 'ja-s6', expr: 'ちょうどいい', tag: '日常口语', meaningZh: '刚刚好，正合适', literal: 'ちょうど(恰好) + いい(好)', exampleEn: 'このくらいの温度が散歩にちょうどいいですね。', exampleZh: '这样的温度散步刚刚好呢。', usageTip: '试衣服、调空调、约时间都超好用。' },
      { id: 'ja-s7', expr: 'とりあえず', tag: '点餐/聊天', meaningZh: '先……吧，姑且，总之先', literal: '先拿起来 → 决定第一步时的口头禅', exampleEn: 'とりあえず、アイスコーヒーとサンドイッチにしよう。', exampleZh: '先点杯冰咖啡和三明治吧。', usageTip: '在居酒屋或咖啡馆点单时几乎必说。' },
      { id: 'ja-s8', expr: 'やっぱり', tag: '高频口语', meaningZh: '果然，还是，归根结底（正式：やはり）', literal: '证实预期或绕了一圈回到最初选择', exampleEn: '色々迷ったけど、やっぱりこれにします。', exampleZh: '纠结了半天，还是选这个吧。', usageTip: '日常口语极高频，常简读为「やっぱ」。' },
      { id: 'ja-s9', expr: '気をつけて', tag: '告别常用', meaningZh: '路上小心，多保重', literal: '気(注意力) + つける(附上) → 留神注意安全', exampleEn: 'もう遅いから、気をつけて帰ってね。', exampleZh: '很晚了，回去路上小心哦。', usageTip: '对长辈或客户说「お気をつけて」。' },
      { id: 'ja-s10', expr: '助かります', tag: '职场/生活', meaningZh: '帮大忙了，真是太感谢了', literal: '字面：得救了 → 比单纯说谢谢更有温度和具体感', exampleEn: '手伝ってくれて本当に助かります！', exampleZh: '您肯帮忙真是帮大忙了！', usageTip: '日语中极其自然高情商的致谢方式。' },
      { id: 'ja-s11', expr: 'なんとかなる', tag: '鼓励口语', meaningZh: '船到桥头自然直，总会有办法的', literal: 'なんとか(想点办法) + なる(变成)', exampleEn: '心配しすぎなくていいよ、きっとなんとかなるさ。', exampleZh: '别太担心啦，总会有办法的。', usageTip: '安慰自己或朋友时的暖心高频句。' },
      { id: 'ja-s12', expr: 'さすがですね', tag: '赞美高频', meaningZh: '不愧是您，真厉害', literal: '名副其实、不出所料地出色', exampleEn: '一ヶ月でこんなに話せるなんて、さすがですね！', exampleZh: '一个月就能说得这么好，真不愧是你！', usageTip: '夸赞朋友、同事的万能表达。' }
    ],
    roots: [
      { id: 'ja-r1', kind: 'root', root: '気（き）', origin: '核心汉字', meaning: '气息，心情，意识，氛围', formula: '気 + 动词/名词 → 构成数十个心理与状态高频词', tip: '「気」是日语最高产的心理词素。', words: ['雰囲気', '気づく', '気をつけて'] },
      { id: 'ja-r2', kind: 'root', root: '続（ぞく / つづ）', origin: '核心汉字', meaning: '延续，继续，不断', formula: '持続(持续) / 継続(坚持) / 手続き(手续)', tip: '表示时间或动作的连续不断。', words: ['持続可能', '継続'] },
      { id: 'ja-r3', kind: 'root', root: '約（やく）', origin: '核心汉字', meaning: '约定，节制，大约', formula: '予約(预约) / 約束(约定) / 節約(节约)', tip: '既有“契约承诺”之意，也有“收敛节约”之意。', words: ['予約', '約束', '節約'] },
      { id: 'ja-r4', kind: 'root', root: '確（かく / たし）', origin: '核心汉字', meaning: '确实，准确，坚定', formula: '確認(确认) / 確実(确实) / 正確(准确)', tip: '商务与考试极高频词素。', words: ['確認'] },
      { id: 'ja-r5', kind: 'root', root: '感（かん）', origin: '核心汉字', meaning: '感受，感动，心领', formula: '感謝(感谢) / 感想(感想) / 共感(共鸣)', tip: '与情感和知觉紧密相关。', words: ['感謝'] },
      { id: 'ja-r6', kind: 'root', root: '〜的（てき）', origin: '高频后缀', meaning: '……的，具有……性质的', formula: '名词 + 的(な/に) → 形容动词/副词', tip: '平和的(和平的)、効果的(有效的)、積極的(积极的)。', words: ['効率', '柔軟'] },
      { id: 'ja-r7', kind: 'root', root: '〜観（かん）', origin: '高频后缀', meaning: '……观，看待事物的角度', formula: '名词 + 観 → 价值/世界观', tip: '価値観(价值观)、人生観(人生观)、世界観(世界观)。', words: ['価値観'] },
      { id: 'ja-r8', kind: 'root', root: '〜込む（こむ）', origin: '复合动词后缀', meaning: '深入内部；充分投入做某事', formula: '动词连用形 + 込む', tip: '取り組む(认真投入)、申し込む(申请)、考え込む(陷入沉思)。', words: ['取り組む'] }
    ],
    articles: [
      {
        id: 'ja-a-01',
        category: 'daily',
        tag: '日语日常 · 东京咖啡馆',
        readTime: '3 分钟',
        title: '東京の静かなカフェで過ごす朝',
        titleZh: '在东京安静的咖啡馆度过清晨',
        summary: '地道日常情景：体验东京街角咖啡馆点单、氛围描写与慢节奏晨间习惯。',
        keyWords: ['雰囲気', '習慣', '頼む', '余裕', '充実'],
        paragraphs: [
          { en: '東京の住宅街を少し歩くと、木の香りがする小さなカフェが見つかります。平日の朝八時はまだお客さんも少なく、静かで落ち着いた雰囲気が広がっています。', zh: '在东京的住宅区走上几步，就能找到一家飘着木香的小咖啡馆。工作日的早上八点客人还不多，店里弥漫着安静沉稳的氛围。' },
          { en: 'カウンターで「おはようございます。ホットのカフェラテを一つ頼みます」と注文すると、店員さんがとても丁寧に笑顔で応えてくれます。', zh: '在吧台说一声“早上好，我要点一杯热拿铁”，店员就会非常礼貌地微笑回应。' },
          { en: '出勤前に三十分だけ時間に余裕を持って、本を読んだり日本語のノートを振り返ったりするのが最近の習慣になりました。', zh: '上班前留出三十分钟充裕的时间，读读书或回顾一下日语笔记，成了我最近的习惯。' },
          { en: '忙しい毎日の中でも、こうした小さな朝の時間があるだけで、一日がとても充実したものに感じられます。', zh: '即使在忙碌的日常里，只要有这样一段小小的晨间时光，就会觉得一整天都格外充实。' }
        ],
        quiz: [
          { q: '筆者はカフェで毎朝どんな習慣を続けていますか？', options: ['友達と長い電話をすること', '本を読んだりノートを振り返ったりすること', '仕事の会議を開くこと'], answer: 1, explanation: '第三段明确提到读书和回顾日语笔记。' }
        ]
      },
      {
        id: 'ja-a-02',
        category: 'ielts',
        tag: 'JLPT N2 · 社会与工作',
        readTime: '4 分钟',
        title: 'リモートワークが変える働き方と価値観',
        titleZh: '远程办公正在改变的工作方式与价值观',
        summary: 'JLPT N2 级别议论文：探讨远程办公如何提升效率、减少通勤并重塑年轻一代的生活观。',
        keyWords: ['傾向', '効率', '価値観', '工夫', '柔軟'],
        paragraphs: [
          { en: 'ここ数年、オフィスに通勤せず自宅やカフェで仕事をするリモートワークを選ぶ人が増える傾向にあります。満員電車のストレスが減り、自分のペースで作業に集中できる点が大きな魅力です。', zh: '近几年，不去办公室通勤、而是在家或咖啡馆远程办公的人呈现增加趋势。避开拥挤电车的压力、按自己节奏专注工作是一大魅力。' },
          { en: '一方で、同僚と直接顔を合わせる機会が減ったことで、ちょっとした相談や意思疎通が難しくなったという声も少なくありません。', zh: '另一方面，由于与同事面对面交流的机会减少，也有不少人表示日常随口商量和沟通变难了。' },
          { en: 'そのため、多くの企業ではオンライン会議と出社を組み合わせた柔軟な制度を導入し、チームの連携を保つための工夫を重ねています。', zh: '因此，许多企业引入了结合线上会议与到岗办公的灵活制度，不断想办法维持团队协作。' },
          { en: 'どこで働くかよりも、どれだけ効率よく成果を出し、仕事と私生活のバランスを保てるかという新しい価値観が社会全体に広がっています。', zh: '相比“在哪里工作”，“如何高效产出成果并平衡工作与私生活”的新价值观正在全社会普及。' }
        ],
        quiz: [
          { q: 'リモートワークの課題として挙げられているのは何ですか？', options: ['通勤時間が長くなること', '同僚とのちょっとした相談が難しくなること', '仕事の効率が必ず下がること'], answer: 1, explanation: '第二段提到面对面机会减少导致日常商量和沟通变难。' }
        ]
      },
      {
        id: 'ja-a-03',
        category: 'daily',
        tag: '日语旅行 · 京都漫步',
        readTime: '3 分钟',
        title: '秋の京都で出会った小さな発見',
        titleZh: '秋日京都偶遇的小发现',
        summary: '日本自由行情景：避开人潮、漫步京都古巷与茶屋的实用旅行表达。',
        keyWords: ['予約', '魅力', '丁寧', '感謝', '経験'],
        paragraphs: [
          { en: '十一月の京都は紅葉が最も美しい季節で、国内外から多くの旅行者が訪れます。人気の旅館やレストランは一ヶ月前に予約しておくと安心です。', zh: '十一月的京都是红叶最美的季节，来自海内外的游客络绎不绝。人气旅馆和餐厅提前一个月预约会更安心。' },
          { en: '有名な観光地も素晴らしいですが、少し細い路地に入ると、昔ながらの町家や静かな日本茶の専門店に出会うことができます。', zh: '著名景点固然精彩，但拐进小巷深处，便能偶遇古色古香的町家和安静的日本茶专卖店。' },
          { en: '店主の方がお茶の淹れ方を丁寧に教えてくださり、温かい抹茶と和菓子を味わいながら、旅の疲れがすっと消えていきました。', zh: '店主非常耐心地教我泡茶的方法，一边品尝温热的抹茶和和果子，旅途的疲惫瞬间一扫而空。' },
          { en: 'ガイドブックには載っていないこうした出会いと経験こそが、一人旅の本当の魅力だと実感しました。', zh: '我真切体会到，旅游攻略上没写出来的这些邂逅与经历，才是独自旅行真正的魅力。' }
        ],
        quiz: []
      },
      {
        id: 'ja-a-04',
        category: 'ielts',
        tag: 'JLPT N2 · 环保与生活',
        readTime: '4 分钟',
        title: '「もったいない」精神と持続可能な暮らし',
        titleZh: '“物尽其用”精神与可持续生活',
        summary: 'JLPT 阅读高频文化环保题材：从日本传统“もったいない”理念看现代循环经济与日常节约。',
        keyWords: ['持続可能', '節約', '改善', '継続', '取り組む'],
        paragraphs: [
          { en: '日本語の「もったいない」という言葉には、モノを大切にし、最後まで使い切るという深い敬意が込められています。この考え方は、現代の持続可能な社会づくりとも強く結びついています。', zh: '日语中的“もったいない”一词蕴含着珍惜物品、物尽其用的深厚敬意。这种理念与现代构建可持续社会的目标紧密相连。' },
          { en: '食品ロスの削減やマイバッグの利用など、一人ひとりの小さな節約行動でも、社会全体で継続すれば環境への負荷を大きく減らすことができます。', zh: '减少食物浪费、自备环保袋等看似微小的个人节约行动，只要全社会持续坚持，就能大幅减轻环境负担。' },
          { en: '最近では壊れた家電や服を修理して長く使うサービスも人気を集めており、若い世代も積極的に環境問題に取り組んでいます。', zh: '近年来，修理损坏家电和衣物以延长使用寿命的服务也备受欢迎，年轻一代正积极投身环保议题。' },
          { en: '暮らしの習慣を少しずつ改善していくことが、未来の地球を守る確かな一歩になるのです。', zh: '一点点改善日常习惯，正是守护未来地球的坚实一步。' }
        ],
        quiz: []
      }
    ]
  },

  es: {
    code: 'es',
    name: 'Español',
    speechLang: 'es-ES',
    kicker: 'ESPAÑOL · DELE 与日常',
    vocab: [
      { id: 'es-v1', word: 'sostenible', phoneticUK: '/sosteˈniβle/', pos: 'adj.', category: 'ielts', level: 'DELE B2', meaningZh: '可持续的，能维持的', root: 'sos-(下) + ten(握住，拉丁语 tenere) + -ible → 对应英语 sustainable', exampleEn: 'Necesitamos un modelo de transporte urbano más sostenible.', exampleZh: '我们需要一种更可持续的城市交通模式。' },
      { id: 'es-v2', word: 'cotidiano', phoneticUK: '/kotiˈðjano/', pos: 'adj.', category: 'daily', level: 'DELE B1', meaningZh: '日常的，每天的', root: '拉丁语 cotidianus (每日的) → 对应英语 quotidian', exampleEn: 'Pequeños cambios en la vida cotidiana marcan una gran diferencia.', exampleZh: '日常生活中的微小改变会带来巨大不同。' },
      { id: 'es-v3', word: 'aprovechar', phoneticUK: '/apɾoβeˈtʃaɾ/', pos: 'v.', category: 'daily', level: 'DELE B1', meaningZh: '充分利用，把握（机会/时间）', root: 'a- + provecho(益处) → 抓住好处充分利用', exampleEn: 'Quiero aprovechar el fin de semana para descansar y leer.', exampleZh: '我想好好利用周末休息和阅读。' },
      { id: 'es-v4', word: 'imprescindible', phoneticUK: '/impɾesθinˈdiβle/', pos: 'adj.', category: 'ielts', level: 'DELE B2', meaningZh: '必不可少的，不可或缺的', root: 'im-(不) + prescindir(舍弃) + -ible → 无法舍弃的', exampleEn: 'La práctica diaria es imprescindible para hablar con fluidez.', exampleZh: '每天练习对于流利口语而言必不可少。' },
      { id: 'es-v5', word: 'costumbre', phoneticUK: '/kosˈtumbɾe/', pos: 'n.f.', category: 'daily', level: 'DELE A2', meaningZh: '习惯，习俗', root: '拉丁语 consuetudo → 对应英语 custom', exampleEn: 'En España es costumbre cenar más tarde que en otros países.', exampleZh: '在西班牙，晚饭吃得比其他国家晚是一种习俗。' },
      { id: 'es-v6', word: 'desarrollo', phoneticUK: '/desaˈroʎo/', pos: 'n.m.', category: 'ielts', level: 'DELE B1', meaningZh: '发展，开发', root: 'des-(展开) + arrollar(卷起) → 把卷着的东西展开 → 发展', exampleEn: 'La educación impulsa el desarrollo económico y social.', exampleZh: '教育推动经济与社会发展。' },
      { id: 'es-v7', word: 'fluidez', phoneticUK: '/flwiˈðeθ/', pos: 'n.f.', category: 'ielts', level: 'DELE B2', meaningZh: '流利度，流畅', root: '拉丁语 fluere(流动) → 对应英语 fluency', exampleEn: 'Con constancia lograrás expresarte con mayor fluidez.', exampleZh: '只要坚持，你就能更流利地表达自己。' },
      { id: 'es-v8', word: 'confianza', phoneticUK: '/komˈfjanθa/', pos: 'n.f.', category: 'daily', level: 'DELE B1', meaningZh: '信任，信心', root: 'con-(全) + fid(相信) → 对应英语 confidence', exampleEn: 'Hablar en voz alta me dio mucha más confianza.', exampleZh: '大声开口说给了我更多信心。' },
      { id: 'es-v9', word: 'compartir', phoneticUK: '/kompaɾˈtiɾ/', pos: 'v.', category: 'daily', level: 'DELE A2', meaningZh: '分享，共同分担', root: 'com-(共) + partir(分) → 一起分 → 分享', exampleEn: 'Nos encanta compartir tapas con amigos después del trabajo.', exampleZh: '我们很喜欢下班后和朋友一起分享西班牙小吃。' },
      { id: 'es-v10', word: 'entorno', phoneticUK: '/enˈtoɾno/', pos: 'n.m.', category: 'ielts', level: 'DELE B2', meaningZh: '环境，周边氛围', root: 'en-(在) + torno(周围转一圈) → 周围环境', exampleEn: 'Un entorno tranquilo facilita la concentración.', exampleZh: '安静的环境有助于集中注意力。' },
      { id: 'es-v11', word: 'mejorar', phoneticUK: '/mexoˈɾaɾ/', pos: 'v.', category: 'daily', level: 'DELE A2', meaningZh: '改善，提高，好转', root: 'mejor(更好) + -ar → 使变得更好', exampleEn: 'Escuchar noticias cada mañana ayuda a mejorar la comprensión.', exampleZh: '每天早上听新闻有助于提高听力理解。' },
      { id: 'es-v12', word: 'desafío', phoneticUK: '/desaˈfi.o/', pos: 'n.m.', category: 'ielts', level: 'DELE B2', meaningZh: '挑战，难题', root: 'des- + fiar(信任) → 对应英语 challenge / defy', exampleEn: 'Aprender un tercer idioma es un desafío apasionante.', exampleZh: '学习第三门语言是一项令人兴奋的挑战。' },
      { id: 'es-v13', word: 'disfrutar', phoneticUK: '/disfɾuˈtaɾ/', pos: 'v.', category: 'daily', level: 'DELE A2', meaningZh: '享受，乐在其中', root: 'dis- + fruto(果实) → 享用收获的果实', exampleEn: 'Disfrutamos muchísimo del paseo por el centro histórico.', exampleZh: '我们非常享受在历史老城区的漫步。' },
      { id: 'es-v14', word: 'equilibrio', phoneticUK: '/ekiˈliβɾjo/', pos: 'n.m.', category: 'ielts', level: 'DELE B2', meaningZh: '平衡，均衡', root: 'equi-(相等) + libra(天平) → 对应英语 equilibrium', exampleEn: 'Buscar un equilibrio entre trabajo y descanso es fundamental.', exampleZh: '在工作和休息之间找到平衡至关重要。' },
      { id: 'es-v15', word: 'disponible', phoneticUK: '/dispoˈniβle/', pos: 'adj.', category: 'daily', level: 'DELE B1', meaningZh: '可用的，有空的', root: 'dis- + pon(放) + -ible → 随时可调配的', exampleEn: '¿Tiene una mesa disponible para dos personas junto a la ventana?', exampleZh: '请问靠窗还有两人桌吗？' },
      { id: 'es-v16', word: 'constancia', phoneticUK: '/konsˈtanθja/', pos: 'n.f.', category: 'ielts', level: 'DELE B2', meaningZh: '恒心，坚持不懈', root: 'con- + sta(站稳) → 对应英语 constancy / consistency', exampleEn: 'La constancia vale más que estudiar diez horas un solo día.', exampleZh: '持之以恒胜过单日苦读十小时。' },
      { id: 'es-v17', word: 'amable', phoneticUK: '/aˈmaβle/', pos: 'adj.', category: 'daily', level: 'DELE A2', meaningZh: '友善的，亲切的', root: 'am(爱) + -able → 对应英语 amiable', exampleEn: 'La gente de esta ciudad ha sido muy amable con nosotros.', exampleZh: '这座城市的人们对我们非常友善。' },
      { id: 'es-v18', word: 'iniciativa', phoneticUK: '/iniθjaˈtiβa/', pos: 'n.f.', category: 'ielts', level: 'DELE B2', meaningZh: '倡议，主动性', root: 'init-(开始) + -iva → 对应英语 initiative', exampleEn: 'La ciudad lanzó una nueva iniciativa para plantar más árboles.', exampleZh: '市政府发起了一项种植更多树木的新倡议。' },
      { id: 'es-v19', word: 'acordar', phoneticUK: '/akoɾˈðaɾ/', pos: 'v.', category: 'daily', level: 'DELE B1', meaningZh: '达成一致；acordarse de 记得', root: 'a- + cor(心，拉丁语 cor) → 记在心里 / 心意相合', exampleEn: '¿Te acuerdas del nombre de aquella cafetería en Madrid?', exampleZh: '你还记得马德里那家咖啡馆的名字吗？' },
      { id: 'es-v20', word: 'madrugar', phoneticUK: '/maðɾuˈɣaɾ/', pos: 'v.', category: 'daily', level: 'DELE B1', meaningZh: '早起', root: '拉丁语 maturus(早/成熟) → 动词化“起个大早”', exampleEn: 'Entre semana suelo madrugar para hacer ejercicio.', exampleZh: '工作日我通常早起锻炼身体。' },
      { id: 'es-v21', word: 'perspectiva', phoneticUK: '/peɾspekˈtiβa/', pos: 'n.f.', category: 'ielts', level: 'DELE B2', meaningZh: '视角，前景', root: 'per-(穿透) + spect(看) → 对应英语 perspective', exampleEn: 'Viajar solo te ofrece una perspectiva distinta del mundo.', exampleZh: '独自旅行会带给你看待世界的不同视角。' },
      { id: 'es-v22', word: 'conseguir', phoneticUK: '/konseˈɣiɾ/', pos: 'v.', category: 'daily', level: 'DELE A2', meaningZh: '获得，设法做到', root: 'con- + seguir(跟随) → 追随到底最终拿到', exampleEn: 'Por fin conseguí entradas para el concierto del sábado.', exampleZh: '我终于买到了周六音乐会的门票。' },
      { id: 'es-v23', word: 'innovación', phoneticUK: '/innoβaˈθjon/', pos: 'n.f.', category: 'ielts', level: 'DELE B2', meaningZh: '创新，革新', root: 'in- + nov(新) + -ción → 对应英语 innovation', exampleEn: 'La innovación tecnológica está transformando la medicina.', exampleZh: '技术创新正在改变医疗行业。' },
      { id: 'es-v24', word: 'sobremesa', phoneticUK: '/soβɾeˈmesa/', pos: 'n.f.', category: 'daily', level: '文化高频', meaningZh: '饭后留在餐桌旁聊天放松的时光', root: 'sobre(在…之上) + mesa(餐桌) → 西班牙特色慢生活文化词', exampleEn: 'Lo mejor del domingo es una larga sobremesa con la familia.', exampleZh: '周日最棒的就是饭后和家人围坐餐桌慢慢聊天。' }
    ],
    slang: [
      { id: 'es-s1', expr: 'No pasa nada', tag: '高频口语', meaningZh: '没关系，没事儿，别在意', literal: '字面：什么也没发生 → 西班牙语最高频安慰与回应语', exampleEn: 'Perdón por llegar tarde. — Tranquilo, no pasa nada.', exampleZh: '抱歉迟到了。——别担心，没事儿。', usageTip: '日常对话几乎每天都会用到，语气轻松友善。' },
      { id: 'es-s2', expr: '¡Qué guay!', tag: '西班牙俚语', meaningZh: '太酷了！真棒！（西班牙本土高频）', literal: '相当于英语 That’s so cool!（拉美常用 ¡Qué chévere! / ¡Qué padre!）', exampleEn: '¿Te vas a Barcelona este verano? ¡Qué guay!', exampleZh: '你今年夏天要去巴塞罗那？太酷了！', usageTip: '和年轻人聊天时极地道。' },
      { id: 'es-s3', expr: 'Vale', tag: '日常必备', meaningZh: '好的，行，没问题（= OK）', literal: '源自 valer（有价值/有效）→ 西班牙最常用“好的”', exampleEn: 'Nos vemos a las seis en la plaza, ¿vale?', exampleZh: '我们六点在广场见，好吗？', usageTip: '拉美地区常说「Dale」或「Está bien」。' },
      { id: 'es-s4', expr: 'Pan comido', tag: '常用习语', meaningZh: '小菜一碟，轻而易举', literal: '字面：吃掉的面包 → 相当于英语 piece of cake', exampleEn: 'Después de practicar tanto, el examen fue pan comido.', exampleZh: '练了这么多之后，这场考试简直小菜一碟。', usageTip: '形容事情非常简单时特别地道。' },
      { id: 'es-s5', expr: '¡Buen provecho!', tag: '餐桌礼仪', meaningZh: '请慢用，祝你好胃口', literal: '字面：好的益处 → 吃饭前或路过用餐者时致意', exampleEn: 'Aquí tiene su paella. ¡Buen provecho!', exampleZh: '您的海鲜饭来了，请慢用！', usageTip: '在西班牙和拉美非常礼貌且常见。' },
      { id: 'es-s6', expr: 'Me da igual', tag: '日常口语', meaningZh: '我无所谓，都可以', literal: '字面：对我来说都一样 → 相当于英语 I don’t mind', exampleEn: '¿Prefieres té o café? — Me da igual, lo que tú quieras.', exampleZh: '你想喝茶还是咖啡？——我都行，看你。', usageTip: '随和配合朋友决定时非常好用。' },
      { id: 'es-s7', expr: 'Estar en las nubes', tag: '常用习语', meaningZh: '走神了，在发呆，心不在焉', literal: '字面：人在云端里 → 魂游天外', exampleEn: 'Perdona, ¿qué dijiste? Hoy estoy un poco en las nubes.', exampleZh: '不好意思你刚说什么？我今天有点走神。', usageTip: '生动幽默，母语者极常用。' },
      { id: 'es-s8', expr: '¡A por todas!', tag: '鼓励口语', meaningZh: '全力以赴！冲吧！', literal: '字面：去拿下全部 → 考试、面试前打气必用', exampleEn: 'Mañana tienes la entrevista, ¡a por todas!', exampleZh: '明天你面试，全力以赴加油！', usageTip: '比单纯说加油更有力量感。' }
    ],
    roots: [
      { id: 'es-r1', kind: 'root', root: '-ción ↔ 英语 -tion', origin: '英西同源规律', meaning: '抽象名词后缀（几乎全部为阴性 la）', formula: 'innovación / educación / información / comunicación', tip: '懂英语的人瞬间解锁上千个西语高频名词：把英语 -tion 换成 -ción！', words: ['innovación'] },
      { id: 'es-r2', kind: 'root', root: '-ible / -able', origin: '英西同源后缀', meaning: '能够……的（与英语几乎完全同形）', formula: 'sostenible / disponible / imprescindible / amable', tip: '与英语 -ible/-able 同源，极易记忆。', words: ['sostenible', 'disponible', 'imprescindible', 'amable'] },
      { id: 'es-r3', kind: 'root', root: 'ten / tin', origin: '拉丁语 tenere', meaning: '握住，保持（与英语 tain 同源）', formula: 'sos-(下)+ten+ible → sostenible / mantener(维持)', tip: '英语 sustainable = 西语 sostenible，英语 maintain = 西语 mantener！', words: ['sostenible'] },
      { id: 'es-r4', kind: 'root', root: 'flu / fid', origin: '拉丁语词根', meaning: 'flu 流动 / fid 信任', formula: 'fluidez(流利) / confianza(信任与信心)', tip: '英语 fluency ↔ 西语 fluidez；英语 confidence ↔ 西语 confianza。', words: ['fluidez', 'confianza'] },
      { id: 'es-r5', kind: 'root', root: 'equi / spect', origin: '拉丁语词根', meaning: 'equi 相等 / spect 看', formula: 'equilibrio(平衡) / perspectiva(视角)', tip: '直接借助英语学术词根即可秒记西语 B2 词汇。', words: ['equilibrio', 'perspectiva'] },
      { id: 'es-r6', kind: 'root', root: 'des-（前缀）', origin: '拉丁语 dis-', meaning: '展开，去除，反向', formula: 'desarrollo(展开→发展) / desafío(挑战)', tip: '西班牙语高频构词前缀，对应英语 dis-/de-。', words: ['desarrollo', 'desafío'] }
    ],
    articles: [
      {
        id: 'es-a-01',
        category: 'daily',
        tag: '西语日常 · 马德里生活',
        readTime: '3 分钟',
        title: 'El arte de la sobremesa en España',
        titleZh: '西班牙餐桌上的“饭后慢聊”艺术',
        summary: '走进西班牙地道慢生活文化：认识 sobremesa、tapas 与朋友相聚的自然表达。',
        keyWords: ['sobremesa', 'costumbre', 'compartir', 'disfrutar', 'cotidiano'],
        paragraphs: [
          { en: 'Cuando visitas España por primera vez, una de las cosas que más sorprende es el ritmo tranquilo de las comidas. Nadie tiene prisa por pedir la cuenta en cuanto termina el plato principal.', zh: '第一次到访西班牙时，最令人惊讶的事情之一便是用餐的从容节奏。没有人会在吃完主菜后急着买单离开。' },
          { en: 'Después del postre comienza la famosa sobremesa: ese momento relajado en el que familiares y amigos permanecen sentados alrededor de la mesa, tomando café y conversando sin mirar el reloj.', zh: '甜点过后，著名的“sobremesa（饭后闲聊）”便开始了：家人朋友仍围坐在餐桌旁，喝着咖啡畅谈，从不急着看表。' },
          { en: 'Esta costumbre refleja un valor profundo de la vida cotidiana española: compartir tiempo de calidad con los demás es tan importante como la comida misma.', zh: '这一习俗折射出西班牙日常生活的深层价值观：与他人共享高质量的陪伴时光，与美食本身同样重要。' },
          { en: 'Si algún día viajas a Madrid o Sevilla, tómate una pausa, pide un café con leche y disfruta sin prisas de una auténtica sobremesa.', zh: '如果有一天你去马德里或塞维利亚旅行，不妨停下脚步，点一杯牛奶咖啡，不慌不忙地享受一次真正的饭后慢聊。' }
        ],
        quiz: [
          { q: '¿Qué es la «sobremesa» según el texto?', options: ['Un postre típico de Madrid.', 'El tiempo de conversación tranquila después de comer.', 'La costumbre de cenar muy temprano.'], answer: 1, explanation: '第二段说明 sobremesa 是饭后围坐餐桌喝咖啡聊天的放松时光。' }
        ]
      },
      {
        id: 'es-a-02',
        category: 'ielts',
        tag: 'DELE B2 · 城市与可持续',
        readTime: '4 分钟',
        title: 'Ciudades más verdes y movilidad sostenible',
        titleZh: '更绿色的城市与可持续出行',
        summary: 'DELE B2 高频环境与城市规划阅读：探讨巴塞罗那“超级街区”与绿色出行革新。',
        keyWords: ['sostenible', 'entorno', 'iniciativa', 'equilibrio', 'innovación'],
        paragraphs: [
          { en: 'En las últimas décadas, muchas capitales europeas han buscado soluciones creativas para reducir la contaminación acústica y mejorar la calidad del aire en sus barrios más densos.', zh: '近几十年来，许多欧洲首都都在寻找富有创意的方案，以降低高密度街区的噪音污染并改善空气质量。' },
          { en: 'Un ejemplo destacado es la iniciativa de las «supermanzanas» en Barcelona, que agrupa varias calles residenciales para limitar el tráfico privado y devolver el espacio público a peatones y ciclistas.', zh: '巴塞罗那的“超级街区”倡议便是杰出范例：它将多条居民街道整合，限制私家车通行，把公共空间归还给行人与骑行者。' },
          { en: 'Gracias a esta innovación urbana, antiguas intersecciones llenas de coches se han transformado en plazas con árboles, bancos y zonas de juego, creando un entorno más saludable y amable.', zh: '得益于这一城市创新，昔日车水马龙的十字路口摇身一变为种满树木、摆放长椅和游乐区的广场，营造出更健康友善的环境。' },
          { en: 'Alcanzar un equilibrio entre la movilidad moderna y el bienestar vecinal sigue siendo un desafío, pero demuestra que un futuro urbano sostenible es perfectamente posible.', zh: '在现代出行效率与邻里福祉之间找到平衡仍是一项挑战，但这证明可持续的城市未来完全可以实现。' }
        ],
        quiz: [
          { q: '¿Cuál es el objetivo principal de las «supermanzanas» en Barcelona?', options: ['Construir autopistas más rápidas en el centro.', 'Reducir el tráfico privado y devolver espacio a los peatones.', 'Aumentar el precio del transporte público.'], answer: 1, explanation: '第二段明确指出超级街区旨在限制私家车并将公共空间归还给行人与骑行者。' }
        ]
      },
      {
        id: 'es-a-03',
        category: 'daily',
        tag: '西语学习 · 方法与心得',
        readTime: '3 分钟',
        title: 'El secreto para hablar idiomas con confianza',
        titleZh: '自信开口说外语的秘诀',
        summary: '地道学习感悟：为什么坚持每天十分钟开口说比死记语法更有效。',
        keyWords: ['constancia', 'confianza', 'fluidez', 'imprescindible', 'mejorar'],
        paragraphs: [
          { en: 'Muchas personas estudian gramática durante años, pero sienten nervios en el momento de mantener una conversación real. El problema rara vez es la falta de vocabulario, sino el miedo a cometer errores.', zh: '许多人学了多年语法，但真正开口对话时依然紧张。问题很少出在词汇量不足，而在于害怕犯错。' },
          { en: 'Sin embargo, hablar desde el primer día es imprescindible para ganar confianza. Al principio las frases pueden ser sencillas, pero el cerebro aprende a reaccionar con naturalidad solo cuando practica en voz alta.', zh: '然而，从第一天起就开口说是建立信心必不可少的。起初句子可以很简单，但大脑只有在大声练习时才能学会自然反应。' },
          { en: 'Quince minutos al día de lectura, escucha activa y diálogo constante producen resultados mucho mejores que estudiar de forma intensiva solo una vez al mes.', zh: '每天十五分钟的阅读、精听与持续对话，远比一个月才突击学习一次效果好得多。' },
          { en: 'Recuerda que la fluidez no llega de la noche a la mañana: es el fruto de la curiosidad y la constancia cotidiana.', zh: '请记住，流利度不会一蹴而就：它是好奇心与日常坚持结出的果实。' }
        ],
        quiz: []
      }
    ]
  }
};
