// Foundational Pronunciation Guides for English (48 IPA), Japanese (五十音 & 特殊音), and Spanish (见词能读拼读规则)

export const PHONETICS_DATA = {
  en: {
    title: '英语 48 个国际音标（点击即读）',
    subtitle: '点击任意音标或右侧例词即可听标准真人发音',
    groups: [
      {
        name: '单元音（12 个 · 注意长短与口型大小）',
        items: [
          { sym: '/iː/', sample: 'see', tip: '嘴角向两侧微笑拉平，长音饱满', words: ['see', 'team', 'achieve'] },
          { sym: '/ɪ/', sample: 'sit', tip: '比 /iː/ 松弛短促，下巴微落', words: ['sit', 'habit', 'mitigate'] },
          { sym: '/e/', sample: 'bed', tip: '嘴微张约一指宽，舌尖抵下齿', words: ['bed', 'effort', 'trend'] },
          { sym: '/æ/', sample: 'cat', tip: '梅花音：嘴张大近两指，嘴角向两边拉', words: ['cat', 'apple', 'pragmatic'] },
          { sym: '/ɑː/', sample: 'calm', tip: '口腔打开放松，舌身平放发深沉长“啊”', words: ['calm', 'park', 'vast'] },
          { sym: '/ɒ/', sample: 'hot', tip: '双唇微圆前突，短促有力（美音常读 /ɑː/）', words: ['hot', 'cost', 'policy'] },
          { sym: '/ɔː/', sample: 'law', tip: '双唇收圆前突，长音浑厚', words: ['law', 'cause', 'allocate'] },
          { sym: '/ʊ/', sample: 'put', tip: '双唇微圆松弛，短促不撅嘴', words: ['put', 'book', 'look'] },
          { sym: '/uː/', sample: 'food', tip: '双唇收小而圆，长音清晰', words: ['food', 'rule', 'crucial'] },
          { sym: '/ʌ/', sample: 'cup', tip: '嘴自然半开，短促轻快发“阿”', words: ['cup', 'trust', 'subtle'] },
          { sym: '/ɜː/', sample: 'bird', tip: '舌身平抬居中，美音带自然卷舌 /ɜːr/', words: ['bird', 'work', 'urban'] },
          { sym: '/ə/', sample: 'about', tip: '央元音（最核心弱读音）：全身放松轻吐一声', words: ['about', 'support', 'consensus'] }
        ]
      },
      {
        name: '双元音（8 个 · 前重后轻、自然滑动）',
        items: [
          { sym: '/eɪ/', sample: 'day', tip: '由 /e/ 自然滑向 /ɪ/，口型由半开收小', words: ['day', 'change', 'sustain'] },
          { sym: '/aɪ/', sample: 'time', tip: '由饱满的 /a/ 滑向 /ɪ/', words: ['time', 'vital', 'thrive'] },
          { sym: '/ɔɪ/', sample: 'choice', tip: '由圆唇 /ɔ/ 滑向扁唇 /ɪ/', words: ['choice', 'voice', 'avoid'] },
          { sym: '/əʊ/', sample: 'go', tip: '英音 /əʊ/、美音 /oʊ/，最终收圆唇', words: ['go', 'focus', 'global'] },
          { sym: '/aʊ/', sample: 'now', tip: '由大口 /a/ 滑向圆唇 /ʊ/', words: ['now', 'doubt', 'profound'] },
          { sym: '/ɪə/', sample: 'clear', tip: '由 /ɪ/ 滑向央音 /ə/（美音滑向卷舌 /ɪr/）', words: ['clear', 'idea', 'severe'] },
          { sym: '/eə/', sample: 'care', tip: '由 /e/ 滑向 /ə/（美音 /er/）', words: ['care', 'share', 'aware'] },
          { sym: '/ʊə/', sample: 'pure', tip: '由 /ʊ/ 滑向 /ə/（现代口语常与 /ɔː/ 接近）', words: ['pure', 'tour', 'ensure'] }
        ]
      },
      {
        name: '清浊成对辅音（20 个 · 口型相同，清音送气、浊音震声带）',
        items: [
          { sym: '/p/ · /b/', sample: 'pay', tip: '双唇紧闭爆破：/p/ 送气不震声带，/b/ 声带震动', words: ['pay', 'bay', 'habit'] },
          { sym: '/t/ · /d/', sample: 'time', tip: '舌尖抵上齿龈弹开', words: ['time', 'deep', 'adapt'] },
          { sym: '/k/ · /g/', sample: 'key', tip: '舌后部抵软腭爆破', words: ['key', 'goal', 'cognitive'] },
          { sym: '/f/ · /v/', sample: 'view', tip: '上齿轻触下唇内侧送气摩擦（注意 /v/ 不要读成 /w/）', words: ['fine', 'view', 'viable'] },
          { sym: '/θ/ · /ð/', sample: 'think', tip: '咬舌音：舌尖轻触上下齿间吹气，切勿读成 /s/ 或 /z/', words: ['think', 'this', 'thrive'] },
          { sym: '/s/ · /z/', sample: 'see', tip: '上下齿靠近，气流从齿缝擦出', words: ['see', 'zoo', 'resilient'] },
          { sym: '/ʃ/ · /ʒ/', sample: 'she', tip: '双唇微撅前突，类似中文“嘘/日”但舌不卷太深', words: ['she', 'vision', 'measure'] },
          { sym: '/tʃ/ · /dʒ/', sample: 'change', tip: '双唇微撅的破擦音', words: ['change', 'judge', 'bridge'] },
          { sym: '/tr/ · /dr/', sample: 'try', tip: '双唇微圆，舌尖抵上齿龈后部', words: ['try', 'dream', 'trend'] },
          { sym: '/ts/ · /dz/', sample: 'cats', tip: '常见于名词复数或第三人称单数词尾', words: ['cats', 'needs', 'facts'] }
        ]
      },
      {
        name: '鼻音与近音（8 个 · 连读与语流关键）',
        items: [
          { sym: '/m/ · /n/ · /ŋ/', sample: 'sing', tip: '/m/ 闭双唇；/n/ 舌尖抵上齿龈；/ŋ/ 后鼻音舌根抬起', words: ['mind', 'nine', 'sing'] },
          { sym: '/h/', sample: 'hope', tip: '气流自由通过声门轻呵气，不要摩擦喉咙', words: ['hope', 'habit', 'coherent'] },
          { sym: '/l/', sample: 'light', tip: '词首清晰舌边音；词尾如 feel 舌尖抵上齿龈发暗 /l/', words: ['light', 'feel', 'vital'] },
          { sym: '/r/', sample: 'right', tip: '舌尖向上卷起但不触碰上颚，双唇微圆', words: ['right', 'rare', 'retain'] },
          { sym: '/j/ · /w/', sample: 'we', tip: '/j/ 同 yes 起始音；/w/ 双唇收圆迅速滑开（不咬下唇）', words: ['yes', 'we', 'unwind'] }
        ]
      }
    ]
  },

  ja: {
    title: '日语五十音图与发音基础（点击即读）',
    subtitle: '每个假名均标注「平假名 · 片假名 · 罗马音」，点击直接听日语真人发音',
    groups: [
      {
        name: '清音五十音（元音口型小而清晰，不拖长）',
        kanaGrid: [
          ['あ ア a', 'い イ i', 'う ウ u', 'え エ e', 'お オ o'],
          ['か カ ka', 'き キ ki', 'く ク ku', 'け ケ ke', 'こ コ ko'],
          ['さ サ sa', 'し シ shi', 'す ス su', 'せ セ se', 'そ ソ so'],
          ['た タ ta', 'ち チ chi', 'つ ツ tsu', 'て テ te', 'と ト to'],
          ['な ナ na', 'に ニ ni', 'ぬ ヌ nu', 'ね ネ ne', 'の ノ no'],
          ['は ハ ha', 'ひ ヒ hi', 'ふ フ fu', 'へ ヘ he', 'ほ ホ ho'],
          ['ま マ ma', 'み ミ mi', 'む ム mu', 'め メ me', 'も モ mo'],
          ['や ヤ ya', '', 'ゆ ユ yu', '', 'よ ヨ yo'],
          ['ら ラ ra', 'り リ ri', 'る ル ru', 'れ レ re', 'ろ ロ ro'],
          ['わ ワ wa', '', '', '', 'を ヲ o'],
          ['ん ン n', '', '', '', '']
        ],
        items: []
      },
      {
        name: '5 条核心发音规则（掌握即可拼读一切日文词）',
        items: [
          { sym: '浊音 · 半浊音', sample: 'がんばる', tip: '右上角加两点゛变浊音 (k→g, s→z, t→d, h→b)；加小圈゜变 p 行', words: ['元気', '準備', 'パン'] },
          { sym: '促音「っ」', sample: 'きっぷ', tip: '小号「っ」占一拍：憋住气流停顿一拍再爆破后面的辅音', words: ['納得', 'きっぷ', 'やっぱり'] },
          { sym: '长音规则', sample: 'コーヒー', tip: '元音拉长一拍（おう/おお 均读长 o；えい/ええ 均读长 e）', words: ['影響', '継続', 'コーヒー'] },
          { sym: '拗音（ゃゅょ）', sample: 'きょうと', tip: 'い段假名 + 小号 ゃ/ゅ/ょ 拼成一拍，如 きょ(kyo)、しゃ(sha)', words: ['京都', '習慣', '集中'] },
          { sym: '拨音「ん」', sample: 'かんしゃ', tip: '独立占一拍的鼻音，随后续音自然变为 m / n / ng', words: ['感謝', '雰囲気', '相談'] }
        ]
      }
    ]
  },

  es: {
    title: '西班牙语拼读规则（10 分钟学会见词能读）',
    subtitle: '西班牙语是拼读最规则的语言之一：记住以下发音，看到任何西语单词都能直接读准',
    groups: [
      {
        name: '5 个纯正元音（永远固定单一饱满发音，绝不弱化）',
        items: [
          { sym: 'a · e · i · o · u', sample: 'amigo', tip: 'a(啊) · e(诶) · i(衣) · o(哦) · u(乌)，每个元音口型清晰干脆', words: ['amigo', 'mesa', 'futuro'] }
        ]
      },
      {
        name: '特殊辅音发音（与英语最大的 7 处区别）',
        items: [
          { sym: 'h（永远不发音）', sample: 'hola', tip: '西语里的独立字母 h 完全静音：hola 读作 /ˈola/', words: ['hola', 'ahora', 'hábito'] },
          { sym: 'ñ（鼻音 ny）', sample: 'español', tip: '类似“尼”的舌面鼻音 /ɲ/，西语标志性字母', words: ['español', 'mañana', 'niño'] },
          { sym: 'll / y', sample: 'calle', tip: '读作类似英语 y (/ʝ/)，拉美部分地区略带摩擦感', words: ['calle', 'desarrollo', 'playa'] },
          { sym: 'j · ge / gi', sample: 'mejorar', tip: '清软腭擦音 /x/（类似汉语拼音 h 稍微靠后摩擦）', words: ['trabajo', 'mejorar', 'gente'] },
          { sym: 'r · rr（颤音）', sample: 'perro', tip: '词首 r 或双写 rr 发舌尖多击大舌音；词中单 r 轻弹一下', words: ['pero', 'perro', 'entorno'] },
          { sym: 'c / z · qu / gu', sample: 'gracias', tip: 'ce/ci/z 读咬舌 /θ/（拉美读 /s/）；que/qui 读 ke/ki（u 不发音）', words: ['gracias', 'confianza', 'equilibrio'] },
          { sym: 'b 与 v（完全同音）', sample: 'vivir', tip: '西语 b 和 v 发音完全相同：词首读 /b/，词中双唇轻擦 /β/', words: ['vale', 'vivir', 'amable'] }
        ]
      },
      {
        name: '重音规则（两条铁律锁定所有单词重音）',
        items: [
          { sym: '无重音符号时', sample: 'costumbre', tip: '① 以元音或 n / s 结尾：重音在倒数第 2 音节；② 其他辅音结尾：重音在最后 1 音节', words: ['costumbre', 'hablar', 'fluidez'] },
          { sym: '有重音符号（á é í ó ú）', sample: 'innovación', tip: '只要看到重音撇号，无条件直接重读带符号的那个音节！', words: ['innovación', 'desafío', 'café'] }
        ]
      }
    ]
  }
};
