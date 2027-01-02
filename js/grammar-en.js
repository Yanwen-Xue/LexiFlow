// English Sentence Grammar Pilot Analyzer (Crisp, Zero-Jargon Structural Notes)
// Automatically detects 14 high-value IELTS & daily grammar structures in any English sentence.

const GRAMMAR_RULES = [
  {
    test: /^(?:While|Whereas|Although|Even though)\b/i,
    tag: '让步对比结构',
    note: '句首用 While / Whereas / Although 先退一步承认次要事实，句子真正的观点重心在逗号后的主句。'
  },
  {
    test: /^To\s+[a-z]+\b[^,]{3,45},/i,
    tag: '不定式作目的状语',
    note: '句首 "To + 动词原形..., 主句" 开门见山交代目的（为了……），是雅思写作与学术表达最地道的高频句式。'
  },
  {
    test: /\bBy\s+[a-z]+ing\b/i,
    tag: '方式状语 (By + V-ing)',
    note: '"By + 动名词" 清晰交代达成主句结果的手段或路径（通过做某事……）。'
  },
  {
    test: /^Only\s+(?:after|when|by|if|in)\b[^,]+?\b(?:did|do|does|can|could|will|would|have|has|had)\b/i,
    tag: 'Only 句首部分倒装',
    note: '"Only + 时间/条件状语" 置于句首强调唯一前提，主句采用助动词提前的部分倒装（高分亮点句型）。'
  },
  {
    test: /,\s*[a-z]+ing\b[^.!?]{4,}/i,
    tag: '现在分词伴随/结果状语',
    note: '主句后接 ", V-ing..." 自然补充伴随动作或顺理成章产生的结果，省去冗长的 and 并列句。'
  },
  {
    test: /—[^—]{6,}—/,
    tag: '破折号插入同位/解释结构',
    note: '双破折号 "—...—" 在句中嵌入具体定义或补充说明，信息密度高且不影响主干阅读。'
  },
  {
    test: /\b(?:has|have)\s+(?:also\s+|already\s+|recently\s+|increasingly\s+)?been\s+[a-z]+(?:ed|en|wn|lt|pt)\b/i,
    tag: '现在完成时被动语态',
    note: '"has/have been + 过去分词" 强调从过去持续至今的客观状态或已被完成的动作。'
  },
  {
    test: /\b(?:has|have)\s+(?:also\s+|already\s+|long\s+|quietly\s+|gradually\s+)?[a-z]+(?:ed|en|wn|un)\b/i,
    tag: '现在完成时',
    note: '"has/have + 过去分词" 连接过去与现在，突出动作对当下造成的持续影响或累积结果。'
  },
  {
    test: /\bIt\s+is\s+[a-z-]+\s+(?:that|to\s+[a-z]+|for\s+)/i,
    tag: 'It 形式主语句型',
    note: '用形式主语 "It" 先亮出评价态度（It is + 形容词），再把真正的主语（to do / that 从句）后置，避免头重脚轻。'
  },
  {
    test: /,\s*which\s+/i,
    tag: '非限制性定语从句 (, which...)',
    note: '逗号后接 "which" 对前面名词或整句事实做补充说明（译为“这……”或“其中……”）。'
  },
  {
    test: /\b(?:that|which|who|where)\s+(?:[a-z]+\s+){0,2}(?:can|could|may|will|would|is|are|was|were|[a-z]+s|[a-z]+ed)\b/i,
    tag: '定语从句后置修饰',
    note: '用关系词引导从句紧跟在核心名词后作修饰限定；理解时可先抓主干，再看从句修饰哪个词。'
  },
  {
    test: /\b(?:Could|Would)\s+(?:you|I|we)\b/i,
    tag: '情态动词委婉礼貌语气',
    note: '用过去式情态词 Could / Would 代替 Can / Will，并不是表过去，而是让请求在口语中更地道得体。'
  },
  {
    test: /\bnot\s+(?:only|merely|solely|as)\b[^.!?]+?\bbut\s+(?:also|rather|as)\b/i,
    tag: '递进/取舍并列结构',
    note: '"not (only/as)... but (also/as)..." 先排除片面认知，再推向真正强调的核心判断。'
  },
  {
    test: /^[A-Z][a-z]+ing\s+[^,?.!]{3,}\s+(?:is|are|can|may|helps|makes|requires|remains|proves|allows)\b/,
    tag: '动名词短语作主语',
    note: '句首 "V-ing..." 把一整件事名词化当作句子主语，谓语动词通常用单数（如 is / helps / remains）。'
  }
];

export function analyzeEnglishGrammar(sentence = '') {
  const clean = String(sentence || '').trim();
  if (!clean || clean.length < 18 || !/[a-zA-Z]/.test(clean)) return [];
  const hits = [];
  for (const rule of GRAMMAR_RULES) {
    if (rule.test.test(clean)) {
      hits.push({ tag: rule.tag, note: rule.note });
      if (hits.length >= 2) break;
    }
  }
  if (!hits.length) {
    // Provide a concise clause-backbone tip for general sentences
    if (clean.includes(',')) {
      hits.push({
        tag: '主干与修饰拆分',
        note: '长句阅读技巧：先跳过逗号前后的介词短语（in / on / with / for...），直接定位主语与核心谓语动词。'
      });
    }
  }
  return hits;
}
