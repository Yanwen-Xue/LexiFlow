import { BUILTIN_ARTICLES as BASE_ARTICLES } from './data-articles.js';
import { EXTRA_ARTICLES } from './data-articles-extra.js';
import { WORD_ROOTS } from './data-roots.js';
import { BUILTIN_SLANG } from './data-slang.js';
import { store, getTodayKey } from './store.js';
import { speakText, playAudioFile, stopSpeaking, isRecognitionSupported, startRecognition } from './speech.js';
import { checkAiStatus, askAi, AI_PROVIDERS, AI_SCENARIOS, getProviderKey } from './ai.js';

const BUILTIN_ARTICLES = [...BASE_ARTICLES, ...EXTRA_ARTICLES];

const ui = {
  tab: 'vocab',
  vocabFilter: store.state.settings.track || 'all',
  vocabMode: 'flashcard',
  cardFlipped: false,
  lastRatedQuality: null, // null | 0 | 1 | 2
  requeue: [], // [{ id, wait }] MaiMemo in-session consolidation queue
  currentWordId: null,
  quizAnswered: null,
  quizOptions: [],
  spellingFeedback: null,
  rootSearch: '',
  rootKind: 'all',
  slangSearch: '',
  slangTag: 'all',
  listenMode: 'free',
  listenFilter: store.state.settings.track || 'all',
  listenIndex: 0,
  listenPool: [],
  listenHint: false,
  listenResult: null,
  freeSentence: 'Consistency beats intensity when learning a new language.',
  freeListening: false,
  freeRecResult: null,
  shadowListening: false,
  shadowResult: null,
  activeRecognition: null,
  drawerOpen: false,
  readingFilter: store.state.settings.track || 'all',
  activeArticleId: null,
  showZhInReader: true,
  isPlayingArticle: false,
  articleQuizAnswers: {},
  aiSubTab: 'chat',
  aiStatus: { checked: false, connected: false, models: [], qwenModels: [], error: '' },
  aiScenarioId: store.state.settings.track === 'daily' ? 'daily-cafe' : 'ielts-speaking',
  aiMessages: [],
  aiBusy: false,
  aiVoiceListening: false,
  aiWritingInput: '',
  aiWritingResult: '',
  aiGenTopic: '',
  aiGenResult: '',
  wordbookSearch: '',
  wordbookScope: 'saved',
  wordbookLimit: 50
};

let deferredInstallPrompt = null;

const contentEl = document.getElementById('app-content');
const pageTitleEl = document.getElementById('page-title');
const pageKickerEl = document.getElementById('page-kicker');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitleEl = document.getElementById('modal-title');
const modalBodyEl = document.getElementById('modal-body');
const drawerBackdrop = document.getElementById('settings-drawer-backdrop');
const drawerBodyEl = document.getElementById('settings-drawer-body');
const toastEl = document.getElementById('toast');

function openSettingsDrawer() {
  ui.drawerOpen = true;
  renderSettingsDrawer();
  drawerBackdrop.classList.remove('hidden');
}

function closeSettingsDrawer() {
  ui.drawerOpen = false;
  drawerBackdrop.classList.add('hidden');
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 2600);
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Format multi-POS Chinese definitions into crisp MaiMemo-style structured rows
function formatMeaningHtml(rawZh = '', fallbackPos = '') {
  const clean = String(rawZh || '').trim();
  if (!clean) return '';
  // Split before POS markers like "n.", "v.", "vt.", "vi.", "adj.", "adv.", "prep.", "conj.", "pron.", "int.", "phr."
  const parts = clean
    .replace(/\s*[；;]\s*(?=(?:n|v|vt|vi|adj|adv|prep|conj|pron|int|phr|art|num)\.)/gi, '\n')
    .replace(/\s+(?=(?:n|v|vt|vi|adj|adv|prep|conj|pron|int|phr)\.\s*[\u4e00-\u9fa5])/gi, '\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  return `<div class="meaning-list">${parts
    .map((line) => {
      const m = line.match(/^([a-z]+\.(?:\/[a-z]+\.)?)\s*(.+)$/i);
      const pos = m ? m[1] : fallbackPos;
      const body = m ? m[2] : line;
      return `<div class="meaning-row">${pos ? `<span class="pos-tag">${escapeHtml(pos)}</span>` : ''}<span>${escapeHtml(body)}</span></div>`;
    })
    .join('')}</div>`;
}

function openModal(title, html) {
  modalTitleEl.textContent = title;
  modalBodyEl.innerHTML = html;
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
}

function speak(text, onEnd) {
  const { accent, rate } = store.state.settings;
  speakText(text, { accent, rate, onEnd });
}

function syncHeaderAndTheme() {
  const { accent, theme, track } = store.state.settings;
  document.documentElement.setAttribute('data-theme', theme);
  const trackLabel = track === 'ielts' ? '雅思 IELTS' : track === 'daily' ? '日常与俚语' : '雅思与日常';
  const accentLabel = accent === 'en-GB' ? '英音' : '美音';
  if (pageKickerEl) {
    pageKickerEl.textContent = `LEXIFLOW · ${trackLabel} · ${accentLabel}`;
  }
  document.querySelectorAll('[data-track]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.track === (track || 'all'));
  });

  const stats = store.getStats();
  const pct = Math.min(100, Math.round((stats.todayTotal / Math.max(1, stats.dailyGoal)) * 100));
  const miniEl = document.getElementById('sidebar-mini-progress');
  if (miniEl) {
    miniEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;font-weight:700;">
        <span>今日 ${stats.todayTotal}/${stats.dailyGoal}</span>
        <span>${stats.streak} 天</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
    `;
  }
}

const TAB_META = {
  vocab: ['学习', 'LEXIFLOW · 抗遗忘背词'],
  wordbook: ['我的词库', 'LEXIFLOW · 词库与俚语'],
  listening: ['朗读与口语', 'LEXIFLOW · 任意句朗读与识别'],
  reading: ['双语阅读', 'LEXIFLOW · 雅思与日常短文'],
  ai: ['AI 陪练', 'LEXIFLOW · 多模型外教']
};

function setGlobalTrack(track) {
  store.updateSettings({ track });
  ui.vocabFilter = track;
  ui.currentWordId = null;
  ui.listenFilter = track;
  ui.listenPool = [];
  ui.listenResult = null;
  ui.readingFilter = track;
  ui.activeArticleId = null;
  if (track === 'ielts') resetAiScenario('ielts-speaking');
  else if (track === 'daily') resetAiScenario('daily-cafe');
  const labels = { all: '全部学习模式', ielts: '🎓 雅思专攻模式', daily: '💬 日常对话与俚语模式' };
  showToast(`已切换为：${labels[track] || track}`);
  render();
}

function setTab(tab) {
  stopSpeaking();
  ui.isPlayingArticle = false;
  if (ui.activeRecognition) {
    try { ui.activeRecognition.stop(); } catch {}
    ui.activeRecognition = null;
    ui.shadowListening = false;
    ui.freeListening = false;
    ui.aiVoiceListening = false;
  }
  if (tab === 'stats') {
    openSettingsDrawer();
    return;
  }
  if (tab === 'roots' || tab === 'slang') {
    ui.wordbookScope = tab;
    tab = 'wordbook';
  }
  ui.tab = tab;
  const [title] = TAB_META[tab] || TAB_META.vocab;
  pageTitleEl.textContent = title;

  document.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === tab);
  });

  if (tab === 'ai') {
    if (!ui.aiMessages.length) resetAiScenario(ui.aiScenarioId);
    if (!ui.aiStatus.checked) refreshQwenStatus(false);
  }
  render();
}

function speakExampleAudio(folder, id, text, rateOverride = null) {
  const rate = rateOverride ?? store.state.settings.rate;
  const url = `./audio/${folder}/${id}.mp3`;
  playAudioFile(url, {
    rate,
    onFail: () => speakText(text, { accent: store.state.settings.accent, rate })
  });
}

async function refreshQwenStatus(showNotice = true, livePing = false) {
  const status = await checkAiStatus(store.state.settings, livePing);
  ui.aiStatus = { checked: true, ...status };
  if (store.state.settings.aiProvider === 'ollama' && status.connected && status.models?.length && !status.models.includes(store.state.settings.qwenModel)) {
    const autoPick = status.recommended || status.models[0];
    if (autoPick) store.updateSettings({ qwenModel: autoPick });
  }
  if (showNotice) {
    const pName = AI_PROVIDERS[store.state.settings.aiProvider]?.name || 'AI';
    showToast(status.connected ? `连接成功：${pName}` : `${status.error || '请检查 AI 配置'}`);
  }
  if (ui.drawerOpen) renderSettingsDrawer();
  if (ui.tab === 'ai') render();
}

function resetAiScenario(scenarioId) {
  const sc = AI_SCENARIOS.find((s) => s.id === scenarioId) || AI_SCENARIOS[0];
  ui.aiScenarioId = sc.id;
  ui.aiMessages = [{ role: 'assistant', content: sc.opener }];
}

function getActiveModelLabel() {
  const s = store.state.settings;
  if (s.aiProvider === 'ollama') return `本地 Ollama (${s.qwenModel})`;
  const p = AI_PROVIDERS[s.aiProvider] || AI_PROVIDERS.doubao;
  return `${p.name.replace(/^[^\s]+\s*/, '')} (${s.cloudModel || p.defaultModel})`;
}

async function openQwenWordDeepDive(wordObj) {
  const wordText = typeof wordObj === 'string' ? wordObj : wordObj.word;
  const modelLabel = getActiveModelLabel();
  openModal(
    `🤖 AI 深度精讲：${wordText}`,
    `<div style="padding:20px 0;text-align:center;color:var(--text-muted);">正在调用 <b>${escapeHtml(modelLabel)}</b> 生成词根拆解、雅思写作句与日常口语例句...</div>`
  );
  try {
    const reply = await askAi({
      settings: store.state.settings,
      messages: [
        { role: 'system', content: '你是一位精通雅思与地道日常口语的英语词汇老师。请用清晰简洁的中文+英文结构回答，不要废话。' },
        { role: 'user', content: `请深度精讲英文单词 "${wordText}"：\n1. 核心词根词缀与记忆联想\n2. 雅思高频替换词与避坑提醒\n3. 1个雅思写作高分例句（附中文）\n4. 1个日常交流地道口语句子（附中文）` }
      ],
      temperature: 0.6
    });
    store.logAiPractice();
    modalBodyEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
        <span class="badge">${escapeHtml(modelLabel)}</span>
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(wordText)}">🔊 朗读单词</button>
      </div>
      <div class="ai-response-box" style="margin-top:0;">${escapeHtml(reply)}</div>
    `;
  } catch (err) {
    modalBodyEl.innerHTML = `
      <div class="detail-section" style="margin-top:0;border-color:var(--danger);">
        <div style="font-weight:700;color:var(--danger);margin-bottom:6px;">暂未连接到 AI 模型</div>
        <div style="font-size:13.5px;">${escapeHtml(err.message)}</div>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin-top:12px;">
        你可以前往 <b>「数据与设置」</b> 选择 <b>豆包 / Gemini / 阿里云 Qwen / DeepSeek</b> 并填入 API Key，或在电脑运行本地 Ollama。
      </p>
    `;
  }
}

function getCurrentVocabWord() {
  const { queue } = store.getStudyQueue(ui.vocabFilter);
  if (!queue.length) return null;
  let word = queue.find((w) => w.id === ui.currentWordId);
  if (!word) {
    word = queue[0];
    ui.currentWordId = word.id;
    ui.cardFlipped = false;
    ui.quizAnswered = null;
    ui.spellingFeedback = null;
    prepareQuizOptions(word);
  }
  return word;
}

function advanceVocabWord(excludeId = null) {
  // Decrement MaiMemo in-session re-queue counters
  ui.requeue.forEach((r) => { r.wait -= 1; });
  const readyIdx = ui.requeue.findIndex((r) => r.wait <= 0 && r.id !== excludeId);
  let next = null;
  if (readyIdx >= 0) {
    const [picked] = ui.requeue.splice(readyIdx, 1);
    next = store.getWordById(picked.id);
  }
  if (!next) {
    const { queue } = store.getStudyQueue(ui.vocabFilter);
    if (!queue.length) { ui.currentWordId = null; return; }
    next = queue.find((w) => w.id !== excludeId) || queue[0];
  }
  ui.currentWordId = next.id;
  ui.cardFlipped = false;
  ui.lastRatedQuality = null;
  ui.quizAnswered = null;
  ui.spellingFeedback = null;
  prepareQuizOptions(next);
  if (store.state.settings.autoSpeak) speak(next.word);
}

function prepareQuizOptions(target) {
  if (!target) { ui.quizOptions = []; return; }
  const all = store.getAllVocab().filter((w) => w.id !== target.id);
  const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, 3);
  ui.quizOptions = [target, ...shuffled].sort(() => Math.random() - 0.5);
}

function renderVocab() {
  const { due, unseen, queue } = store.getStudyQueue(ui.vocabFilter);
  const word = getCurrentVocabWord();
  const isSaved = word ? store.isInWordbook(word.id) : false;
  const stats = store.getStats();
  const dailyPct = Math.min(100, Math.round((stats.todayTotal / Math.max(1, stats.dailyGoal)) * 100));

  const compactBar = `
    <div class="scroll-bar">
      <div class="pill-group">
        ${[['flashcard', '背词'], ['choice', '选义'], ['spelling', '拼写']].map(([val, label]) => `<button class="pill ${ui.vocabMode === val ? 'active' : ''}" data-action="vocab-mode" data-val="${val}">${label}</button>`).join('')}
      </div>
      <button class="chip-btn ${ui.vocabFilter === 'wordbook' ? 'active' : ''}" data-action="vocab-filter" data-val="${ui.vocabFilter === 'wordbook' ? (store.state.settings.track || 'all') : 'wordbook'}">生词 ${store.state.wordbook.length}</button>
      <button class="chip-btn ${ui.vocabFilter === 'mistakes' ? 'active' : ''}" data-action="vocab-filter" data-val="${ui.vocabFilter === 'mistakes' ? (store.state.settings.track || 'all') : 'mistakes'}">错题 ${store.state.mistakes.length}</button>
      <button class="chip-btn" data-tab="roots">词根</button>
    </div>
  `;

  if (!word) {
    contentEl.innerHTML = `${compactBar}<div class="zen-card" style="justify-content:center;align-items:center;text-align:center;"><h3 style="margin:0 0 8px;">本组词池已学完</h3><p style="color:var(--text-muted);margin:0 0 18px;font-size:13.5px;">切回全部词库继续探索吧</p><button class="btn btn-primary" data-action="vocab-filter" data-val="all">返回全部词库</button></div>`;
    return;
  }

  const mem = store.getWordMemoryInfo(word.id);
  const ukPhon = word.phoneticUK || '';
  const usPhon = word.phoneticUS || '';
  let bodyHtml = '';

  if (ui.vocabMode === 'flashcard') {
    bodyHtml = `
      <div class="zen-card">
        <div>
          <div class="zen-meta">
            <span>今日 ${stats.todayTotal}/${stats.dailyGoal} · 待复习 ${due.length}${ui.requeue.length ? ` · 回炉 ${ui.requeue.length}` : ''}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span>${escapeHtml(mem.statusLabel)}${mem.retentionPct ? ` ${mem.retentionPct}%` : ''}</span>
              <button class="ghost-pill" data-action="toggle-wordbook" data-id="${word.id}" title="收藏" style="color:${isSaved ? 'var(--primary)' : 'var(--text-muted)'};">${isSaved ? '★' : '☆'}</button>
            </div>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${dailyPct}%"></div></div>

          ${!ui.cardFlipped ? `
            <div class="zen-hero">
              <div style="margin-bottom:8px;">
                <span class="badge ${word.category === 'daily' ? 'badge-daily' : ''}">${escapeHtml(word.level || word.category)}</span>
              </div>
              <h2 class="word-main" data-action="speak-word" data-text="${escapeHtml(word.word)}">${escapeHtml(word.word)}</h2>
              <div class="zen-phonetic">
                <button class="phon-btn" data-action="speak-accent" data-accent="en-GB" data-text="${escapeHtml(word.word)}">英 ${escapeHtml(ukPhon || '发音')}</button>
                <button class="phon-btn" data-action="speak-accent" data-accent="en-US" data-text="${escapeHtml(word.word)}">美 ${escapeHtml(usPhon || ukPhon || '发音')}</button>
              </div>
              ${word.exampleEn ? `<p class="zen-hint-sentence" data-action="speak-example" data-id="${word.id}" data-text="${escapeHtml(word.exampleEn)}">${escapeHtml(word.exampleEn)}</p>` : ''}
            </div>
          ` : `
            <div class="zen-hero compact">
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                <h2 class="word-main" style="font-size:30px;" data-action="speak-word" data-text="${escapeHtml(word.word)}">${escapeHtml(word.word)}</h2>
                <button class="ghost-pill" data-action="qwen-word" data-word="${escapeHtml(word.word)}">AI 精讲</button>
              </div>
              <div class="zen-phonetic" style="justify-content:flex-start;margin-top:8px;">
                <button class="phon-btn" data-action="speak-accent" data-accent="en-GB" data-text="${escapeHtml(word.word)}">英 ${escapeHtml(ukPhon || '发音')}</button>
                <button class="phon-btn" data-action="speak-accent" data-accent="en-US" data-text="${escapeHtml(word.word)}">美 ${escapeHtml(usPhon || ukPhon || '发音')}</button>
              </div>
            </div>

            <div class="zen-section">
              <div class="section-kicker"><span>释义</span></div>
              ${formatMeaningHtml(word.meaningZh, word.pos)}
              ${word.meaningEn ? `<div style="font-size:12.5px;color:var(--text-muted);margin-top:6px;">${escapeHtml(word.meaningEn)}</div>` : ''}
            </div>

            <div class="zen-section">
              <div class="section-kicker"><span>词根与助记</span></div>
              <div style="font-size:13.5px;color:var(--text-secondary);line-height:1.65;">${escapeHtml(word.root)}</div>
            </div>

            ${(word.collocations && word.collocations.length) || (word.synonyms && word.synonyms.length) ? `
              <div class="zen-section">
                <div class="section-kicker"><span>搭配与替换</span></div>
                <div class="collocation-list">
                  ${(word.collocations || []).map((c) => `<span class="collocation-tag">${escapeHtml(c)}</span>`).join('')}
                  ${(word.synonyms || []).map((s) => `<span class="collocation-tag" style="color:var(--primary);">${escapeHtml(s)}</span>`).join('')}
                </div>
              </div>
            ` : ''}

            ${word.exampleEn ? `
              <div class="zen-section">
                <div class="section-kicker">
                  <span>双语例句</span>
                  <button class="ghost-pill" data-action="speak-example" data-id="${word.id}" data-text="${escapeHtml(word.exampleEn)}">朗读</button>
                </div>
                <div style="font-size:14.5px;color:var(--text);line-height:1.65;">${escapeHtml(word.exampleEn)}</div>
                <div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(word.exampleZh || '')}</div>
              </div>
            ` : ''}
          `}
        </div>

        <div>
          ${!ui.cardFlipped ? `
            <div style="text-align:center;margin-bottom:4px;">
              <button class="chip-btn" data-action="flip-card">查看释义与词根</button>
            </div>
            <div class="maimemo-actions">
              <button class="mm-btn mm-forgot" data-action="mm-rate" data-q="0"><span>不认识</span><small>回炉重背</small></button>
              <button class="mm-btn mm-vague" data-action="mm-rate" data-q="1"><span>模糊</span><small>稍后巩固</small></button>
              <button class="mm-btn mm-know" data-action="mm-rate" data-q="2"><span>认识</span><small>+${escapeHtml(mem.nextHint)}</small></button>
            </div>
          ` : ui.lastRatedQuality === null ? `
            <div class="maimemo-actions">
              <button class="mm-btn mm-forgot" data-action="mm-commit" data-q="0"><span>不认识</span><small>回炉重背</small></button>
              <button class="mm-btn mm-vague" data-action="mm-commit" data-q="1"><span>模糊</span><small>稍后巩固</small></button>
              <button class="mm-btn mm-know" data-action="mm-commit" data-q="2"><span>认识</span><small>+${escapeHtml(mem.nextHint)}</small></button>
            </div>
          ` : `
            <div style="display:flex;gap:10px;margin-top:12px;">
              ${ui.lastRatedQuality === 2 ? `<button class="btn btn-danger" style="flex:1;" data-action="mm-oops">记错了</button>` : ''}
              <button class="btn btn-primary" style="flex:2.2;padding:12px;" data-action="vocab-next">下一个</button>
            </div>
          `}
        </div>
      </div>
    `;
  } else if (ui.vocabMode === 'choice') {
    if (!ui.quizOptions.length) prepareQuizOptions(word);
    bodyHtml = `
      <div class="card">
        <div class="word-header">
          <div>
            <span class="badge">${escapeHtml(word.level || word.category)} ${escapeHtml(word.pos)}</span>
            <h2 class="word-main">${escapeHtml(word.word)}</h2>
            <div class="phonetic-row">
              <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(word.word)}">🔊 听发音 ${escapeHtml(ukPhon)}</button>
            </div>
          </div>
          <button class="btn btn-sm ${isSaved ? 'btn-primary' : ''}" data-action="toggle-wordbook" data-id="${word.id}">${isSaved ? '★ 已收藏' : '☆ 收藏'}</button>
        </div>
        <div class="quiz-options">
          ${ui.quizOptions.map((opt) => {
            let cls = 'quiz-option';
            if (ui.quizAnswered) {
              if (opt.id === word.id) cls += ' correct';
              else if (opt.id === ui.quizAnswered) cls += ' wrong';
            }
            return `<button class="${cls}" data-action="quiz-choose" data-id="${opt.id}" ${ui.quizAnswered ? 'disabled' : ''}>${escapeHtml(opt.meaningZh)}</button>`;
          }).join('')}
        </div>
        ${ui.quizAnswered ? `<div class="root-box" style="margin-top:12px;"><div class="detail-label">🌱 词根解析</div><div>${escapeHtml(word.root)}</div></div><div style="margin-top:12px;display:flex;justify-content:flex-end;"><button class="btn btn-primary" data-action="vocab-next">下一题 →</button></div>` : ''}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge">${escapeHtml(word.level || word.category)} ${escapeHtml(word.pos)}</span>
          <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(word.word)}">🔊 听发音</button>
        </div>
        ${formatMeaningHtml(word.meaningZh, word.pos)}
        <div class="root-box" style="margin-bottom:12px;"><div class="detail-label">🌱 词根提示</div><div style="font-size:13px;">${escapeHtml(word.root)}</div></div>
        <form id="spelling-form" style="display:flex;gap:8px;flex-wrap:wrap;">
          <input class="text-input" id="spelling-input" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="输入英文拼写（首字母：${escapeHtml(word.word[0])}...）" style="flex:1;min-width:180px;" />
          <button class="btn btn-primary" type="submit">核对</button>
        </form>
        ${ui.spellingFeedback ? `
          <div class="detail-section" style="margin-top:12px;border-color:${ui.spellingFeedback.ok ? 'var(--success)' : 'var(--danger)'};">
            <div style="font-weight:700;color:${ui.spellingFeedback.ok ? 'var(--success)' : 'var(--danger)'};">${ui.spellingFeedback.ok ? '✅ 拼写完全正确！' : `❌ 正确拼写：${escapeHtml(word.word)}（已入错题）`}</div>
            <div style="margin-top:10px;"><button class="btn btn-primary btn-sm" data-action="vocab-next">下一个 →</button></div>
          </div>
        ` : ''}
      </div>
    `;
  }

  contentEl.innerHTML = compactBar + bodyHtml;
}

function renderRoots() {
  const q = ui.rootSearch.trim().toLowerCase();
  const list = WORD_ROOTS.filter((r) => {
    const kindOk = ui.rootKind === 'all' || (r.kind || 'root') === ui.rootKind;
    const qOk = !q || r.root.toLowerCase().includes(q) || r.meaning.toLowerCase().includes(q) || r.tip.toLowerCase().includes(q) || r.words.some((w) => w.toLowerCase().includes(q));
    return kindOk && qOk;
  });

  const rootCnt = WORD_ROOTS.filter((r) => (r.kind || 'root') === 'root').length;
  const preCnt = WORD_ROOTS.filter((r) => r.kind === 'prefix').length;
  const sufCnt = WORD_ROOTS.filter((r) => r.kind === 'suffix').length;

  contentEl.innerHTML = `
    <div class="toolbar">
      <div class="pill-group">
        <button class="pill ${ui.rootKind === 'all' ? 'active' : ''}" data-action="root-kind" data-val="all">全部 (${WORD_ROOTS.length})</button>
        <button class="pill ${ui.rootKind === 'root' ? 'active' : ''}" data-action="root-kind" data-val="root">核心词根 (${rootCnt})</button>
        <button class="pill ${ui.rootKind === 'prefix' ? 'active' : ''}" data-action="root-kind" data-val="prefix">高频前缀 (${preCnt})</button>
        <button class="pill ${ui.rootKind === 'suffix' ? 'active' : ''}" data-action="root-kind" data-val="suffix">高频后缀 (${sufCnt})</button>
      </div>
      <input class="text-input" id="root-search-input" value="${escapeHtml(ui.rootSearch)}" placeholder="搜索词根/词缀（如 tain, pre-, -able）或单词..." style="max-width:340px;padding:8px 12px;font-size:14px;" />
    </div>
    <div class="roots-grid">
      ${list.map((r) => `
        <div class="card" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <h3 style="margin:0;font-size:20px;color:var(--primary);">${escapeHtml(r.root)}</h3>
            <span class="badge">${escapeHtml(r.origin)}</span>
          </div>
          <div style="font-weight:700;font-size:15px;">核心含义：${escapeHtml(r.meaning)}</div>
          ${r.formula ? `<div style="font-size:12.5px;color:var(--primary);font-weight:600;">📐 构词公式：${escapeHtml(r.formula)}</div>` : ''}
          <div class="root-box" style="margin-top:0;font-size:13px;">${escapeHtml(r.tip)}</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:4px;">
            ${r.words.map((w) => `<button class="word-chip ${store.findWordByText(w) ? 'in-bank' : ''}" data-action="lookup-word" data-word="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderSlang() {
  const q = ui.slangSearch.trim().toLowerCase();
  const tags = ['all', '日常口语', '现代俚语', '职场高频', '常用习语', '日常 / 雅思'];
  const list = BUILTIN_SLANG.filter((s) => {
    const tagOk = ui.slangTag === 'all' || s.tag.includes(ui.slangTag) || (ui.slangTag === '日常口语' && /日常|社交/.test(s.tag));
    const qOk =
      !q ||
      s.expr.toLowerCase().includes(q) ||
      s.meaningZh.toLowerCase().includes(q) ||
      s.exampleEn.toLowerCase().includes(q);
    return tagOk && qOk;
  });

  contentEl.innerHTML = `
    <div class="toolbar">
      <div class="pill-group">
        ${tags.map((t) => `<button class="pill ${ui.slangTag === t ? 'active' : ''}" data-action="slang-tag" data-val="${t}">${t === 'all' ? `全部 (${BUILTIN_SLANG.length})` : t}</button>`).join('')}
      </div>
      <input class="text-input" id="slang-search-input" value="${escapeHtml(ui.slangSearch)}" placeholder="搜索俚语、习语或中文意思..." style="max-width:280px;padding:8px 12px;font-size:14px;" />
    </div>

    <div class="roots-grid">
      ${list.map((s) => `
        <div class="card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
              <h3 style="margin:0;font-size:19px;color:var(--primary);">${escapeHtml(s.expr)}</h3>
              <span class="badge badge-daily">${escapeHtml(s.tag)}</span>
            </div>
            <div style="font-weight:700;font-size:15px;margin-top:6px;">${escapeHtml(s.meaningZh)}</div>
            <div class="root-box" style="margin-top:8px;font-size:12.5px;">💡 ${escapeHtml(s.literal)}</div>
            <div class="detail-section" style="margin-top:8px;padding:10px 12px;">
              <div style="font-size:14px;font-weight:500;">${escapeHtml(s.exampleEn)}</div>
              <div style="font-size:12.5px;color:var(--text-muted);margin-top:3px;">${escapeHtml(s.exampleZh)}</div>
            </div>
            <div style="font-size:12.5px;color:var(--text-muted);margin-top:6px;">📌 ${escapeHtml(s.usageTip)}</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(s.expr)}">读短语</button>
            <button class="btn btn-sm" data-action="speak-slang-ex" data-id="${s.id}" data-text="${escapeHtml(s.exampleEn)}">读例句</button>
            <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(s.expr)}">🤖 Qwen 精讲</button>
            <button class="btn btn-sm" data-action="save-slang-to-wb" data-id="${s.id}">⭐ 存入生词本</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function ensureListenPool() {
  let pool = store.getAllVocab().filter((w) => w.exampleEn);
  if (ui.listenFilter === 'ielts') pool = pool.filter((w) => w.category === 'ielts');
  else if (ui.listenFilter === 'daily') pool = pool.filter((w) => w.category === 'daily');
  else if (ui.listenFilter === 'mistakes') pool = pool.filter((w) => store.state.mistakes.includes(w.id));

  if (!ui.listenPool.length || ui.listenPool._filter !== ui.listenFilter) {
    ui.listenPool = pool;
    ui.listenPool._filter = ui.listenFilter;
    ui.listenIndex = 0;
  }
  if (!ui.listenPool.length) return null;
  if (ui.listenIndex >= ui.listenPool.length) ui.listenIndex = 0;
  return ui.listenPool[ui.listenIndex];
}

function compareTextWords(target, input) {
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
  const tWords = norm(target);
  const iWords = norm(input);
  let matches = 0;
  const html = tWords.map((tw, idx) => {
    const ok = iWords[idx] === tw || iWords.includes(tw);
    if (ok) matches += 1;
    return `<span class="${ok ? 'diff-ok' : 'diff-miss'}">${escapeHtml(tw)}</span>`;
  }).join(' ');
  const score = tWords.length ? Math.round((matches / tWords.length) * 100) : 0;
  return { html, score };
}

function renderListening() {
  const item = ensureListenPool();
  const { accent, rate } = store.state.settings;

  const topControls = `
    <div class="scroll-bar">
      <div class="pill-group">
        ${[['free', '随写随读与识别'], ['shadow', '例句跟读'], ['word', '单词听写'], ['sentence', '例句精听']].map(([val, label]) => `<button class="pill ${ui.listenMode === val ? 'active' : ''}" data-action="listen-mode" data-val="${val}">${label}</button>`).join('')}
      </div>
    </div>
  `;

  if (ui.listenMode === 'free') {
    const presets = [
      'Consistency beats intensity when learning a new language.',
      'Could I get an iced oat latte with less ice, please?',
      'Sustainable urban planning can significantly mitigate traffic congestion.',
      'No worries, let us touch base again next Monday.'
    ];
    contentEl.innerHTML = `
      ${topControls}
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">
          <span class="badge badge-lime">${accent === 'en-GB' ? '英式自然语音' : '美式自然语音'} · ${rate}x</span>
          <button class="text-action" data-action="free-clear">清空</button>
        </div>
        <textarea class="textarea" id="free-sentence-input" rows="4" placeholder="输入或粘贴任意英文句子（或直接点下方麦克风说出你想练的英语）...">${escapeHtml(ui.freeSentence)}</textarea>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;">
          <button class="btn btn-primary" data-action="free-speak">自然朗读</button>
          <button class="btn" data-action="free-speak-slow">0.75x 慢速</button>
          <button class="btn btn-lime" data-action="free-rec-start">${ui.freeListening ? '正在聆听，点击停止...' : '语音识别 / 跟读'}</button>
          <button class="btn btn-soft" data-action="free-ai-polish">AI 润色此句</button>
        </div>
        ${ui.freeRecResult ? `
          <div class="detail-section" style="margin-top:14px;">
            <div class="detail-label">语音识别结果${ui.freeRecResult.score !== null ? ` · 匹配度 ${ui.freeRecResult.score}%` : ''}</div>
            <div style="font-size:15px;font-weight:600;margin-bottom:6px;">${escapeHtml(ui.freeRecResult.transcript)}</div>
            ${ui.freeRecResult.html ? `<div style="font-size:14px;line-height:1.7;">逐词对比：${ui.freeRecResult.html}</div>` : ''}
            <div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" data-action="speak-word" data-text="${escapeHtml(ui.freeRecResult.transcript)}">回听识别句</button>
              <button class="btn btn-sm btn-soft" data-action="free-use-transcript" data-text="${escapeHtml(ui.freeRecResult.transcript)}">填入上方编辑</button>
            </div>
          </div>
        ` : ''}
        <div style="margin-top:16px;">
          <div class="detail-label" style="margin-bottom:8px;">快速试读例句</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${presets.map((p, i) => `<button class="word-chip" data-action="free-preset" data-text="${escapeHtml(p)}">例句 ${i + 1}</button>`).join('')}
          </div>
        </div>
      </div>
    `;
    return;
  }

  const subToolbar = `
    <div class="toolbar">
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <select class="select-input" id="listen-filter-select" style="width:auto;padding:7px 12px;font-size:13px;">
          <option value="all" ${ui.listenFilter === 'all' ? 'selected' : ''}>全部词库</option>
          <option value="ielts" ${ui.listenFilter === 'ielts' ? 'selected' : ''}>雅思 IELTS</option>
          <option value="daily" ${ui.listenFilter === 'daily' ? 'selected' : ''}>日常交流</option>
          <option value="mistakes" ${ui.listenFilter === 'mistakes' ? 'selected' : ''}>易错词专项</option>
        </select>
        <button class="btn btn-sm" data-action="listen-shuffle">随机</button>
      </div>
    </div>
  `;

  if (!item) {
    contentEl.innerHTML = `${topControls}${subToolbar}<div class="card" style="text-align:center;padding:36px;">当前筛选条件下暂无听力题，请切换到「全部词库」。</div>`;
    return;
  }

  const targetText = ui.listenMode === 'word' ? item.word : item.exampleEn;
  contentEl.innerHTML = `
    ${topControls}${subToolbar}
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <span class="badge">${escapeHtml(item.level || item.category)} · 第 ${ui.listenIndex + 1} / ${ui.listenPool.length} 题</span>
        <span style="font-size:12.5px;color:var(--text-muted);">${accent === 'en-GB' ? '英式英语' : '美式英语'} · ${rate}x</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">
        <button class="btn btn-primary" data-action="${ui.listenMode === 'word' ? 'speak-word' : 'speak-example'}" data-id="${item.id}" data-text="${escapeHtml(targetText)}">自然朗读</button>
        <button class="btn" data-action="${ui.listenMode === 'word' ? 'speak-slow' : 'speak-example-slow'}" data-id="${item.id}" data-text="${escapeHtml(targetText)}">0.7x 慢速</button>
        <button class="btn" data-action="listen-toggle-hint">${ui.listenHint ? '隐藏提示' : '中文与词根'}</button>
      </div>
      ${ui.listenHint ? `<div class="root-box" style="margin-bottom:16px;"><div class="detail-label">中文与词根提示</div><div><b>${escapeHtml(ui.listenMode === 'word' ? item.meaningZh : item.exampleZh)}</b></div><div style="font-size:13px;margin-top:4px;">词根：${escapeHtml(item.root)}</div></div>` : ''}
      ${ui.listenMode === 'shadow' ? `
        <div class="detail-section" style="margin-bottom:14px;">
          <div class="detail-label">跟读原文</div>
          <div style="font-size:17px;font-weight:600;margin-bottom:4px;">${escapeHtml(item.exampleEn)}</div>
          <div style="font-size:13.5px;color:var(--text-muted);">${escapeHtml(item.exampleZh)}</div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-lime" data-action="shadow-start">${ui.shadowListening ? '正在聆听，点击停止...' : '开始跟读识别'}</button>
          <button class="btn" data-action="listen-next">下一句 →</button>
        </div>
        ${ui.shadowResult ? `<div class="detail-section" style="margin-top:14px;"><div class="detail-label">识别结果 · 匹配度 ${ui.shadowResult.score}%</div><div style="font-size:15px;margin-bottom:6px;">你读的是：<b>${escapeHtml(ui.shadowResult.transcript)}</b></div><div style="font-size:14px;">逐词对比：${ui.shadowResult.html}</div></div>` : ''}
      ` : `
        <form id="dictation-form">
          <div class="form-group">
            <label for="dictation-input">听音输入你听到的${ui.listenMode === 'word' ? '单词' : '英文句子'}：</label>
            <textarea class="textarea" id="dictation-input" rows="${ui.listenMode === 'word' ? 2 : 3}" placeholder="点击上方播放音频，然后在这里输入..."></textarea>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button class="btn btn-primary" type="submit">核对答案</button>
            <button class="btn" type="button" data-action="listen-next">跳过 / 下一题 →</button>
          </div>
        </form>
        ${ui.listenResult ? `
          <div class="detail-section" style="margin-top:16px;border-color:${ui.listenResult.score >= 85 ? 'var(--success)' : 'var(--warning)'};">
            <div style="font-weight:700;margin-bottom:6px;color:${ui.listenResult.score >= 85 ? 'var(--success)' : 'var(--warning)'};">${ui.listenResult.score === 100 ? '完全正确' : `准确率：${ui.listenResult.score}%`}</div>
            <div style="font-size:15px;margin-bottom:6px;">标准答案：${ui.listenResult.html}</div>
            <div style="font-size:13px;color:var(--text-muted);">中文：${escapeHtml(ui.listenMode === 'word' ? item.meaningZh : item.exampleZh)}</div>
          </div>
        ` : ''}
      `}
    </div>
  `;
}

// Match multi-word slang/idioms FIRST (longest-first), then individual clickable words
const SLANG_PATTERNS = BUILTIN_SLANG.map((s) => {
  const baseExpr = s.expr.split(/\s*\/\s*|\s*\(/)[0].trim();
  return { id: s.id, expr: baseExpr, re: new RegExp(`\\b${baseExpr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi') };
}).filter((p) => p.expr.length >= 4).sort((a, b) => b.expr.length - a.expr.length);

function findArticleSlangs(art) {
  const full = art.paragraphs.map((p) => p.en).join(' ');
  const found = [];
  for (const p of SLANG_PATTERNS) {
    p.re.lastIndex = 0;
    if (p.re.test(full)) {
      const obj = BUILTIN_SLANG.find((s) => s.id === p.id);
      if (obj && !found.some((x) => x.id === obj.id)) found.push(obj);
    }
  }
  return found;
}

function tokenizeWordsOnly(segment) {
  return segment.replace(/([A-Za-z’'-]+)/g, (token) => {
    const clean = token.replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
    if (!clean) return escapeHtml(token);
    const known = store.findWordByText(clean);
    return `<span class="${known ? 'clickable-word known-vocab' : 'clickable-word'}" data-action="lookup-word" data-word="${escapeHtml(clean)}">${escapeHtml(token)}</span>`;
  });
}

function tokenizeParagraph(text) {
  const placeholders = [];
  let work = text;
  for (const p of SLANG_PATTERNS) {
    p.re.lastIndex = 0;
    work = work.replace(p.re, (match) => {
      const idx = placeholders.length;
      placeholders.push(`<span class="clickable-slang" data-action="lookup-slang" data-id="${p.id}" title="点击查看地道俚语解析">${escapeHtml(match)}</span>`);
      return `@@SLANG_${idx}@@`;
    });
  }
  const tokenized = work.split(/(@@SLANG_\d+@@)/g).map((part) => {
    const m = part.match(/^@@SLANG_(\d+)@@$/);
    return m ? placeholders[Number(m[1])] : tokenizeWordsOnly(part);
  });
  return tokenized.join('');
}

function openSlangLookupModal(slangId) {
  const s = BUILTIN_SLANG.find((x) => x.id === slangId);
  if (!s) return;
  speak(s.expr);
  openModal(`🔥 地道俚语：${s.expr}`, `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
      <span class="badge badge-daily">${escapeHtml(s.tag)}</span>
      <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(s.expr)}">读短语</button>
      <button class="btn btn-sm" data-action="speak-slang-ex" data-id="${s.id}" data-text="${escapeHtml(s.exampleEn)}">读例句</button>
      <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(s.expr)}">🤖 AI精讲</button>
    </div>
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">真实含义</div><div style="font-weight:700;font-size:16px;">${escapeHtml(s.meaningZh)}</div></div>
    <div class="root-box"><div class="detail-label">💡 字面来源</div><div style="font-size:13.5px;">${escapeHtml(s.literal)}</div></div>
    <div class="detail-section"><div class="detail-label">地道例句</div><div style="font-size:14.5px;font-weight:500;">${escapeHtml(s.exampleEn)}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(s.exampleZh)}</div></div>
    <p style="font-size:13px;color:var(--text-muted);margin:10px 0 12px;">📌 ${escapeHtml(s.usageTip)}</p>
    <button class="btn btn-primary btn-block" data-action="save-slang-to-wb" data-id="${s.id}">⭐ 存入生词本复习</button>
  `);
}

function renderReading() {
  if (ui.activeArticleId) {
    const art = BUILTIN_ARTICLES.find((a) => a.id === ui.activeArticleId);
    if (!art) { ui.activeArticleId = null; return renderReading(); }
    const isRead = store.state.readArticles.includes(art.id);
    const fontSize = store.state.settings.readerFontSize || 'md';

    contentEl.innerHTML = `
      <div class="toolbar">
        <button class="btn btn-sm" data-action="reading-back">← 返回短文列表</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <div class="pill-group">${[['sm', '小'], ['md', '中'], ['lg', '大']].map(([val, lbl]) => `<button class="pill ${fontSize === val ? 'active' : ''}" data-action="reader-font" data-val="${val}">${lbl}</button>`).join('')}</div>
          <button class="btn btn-sm" data-action="reading-toggle-zh">${ui.showZhInReader ? '🙈 隐藏中文' : '👁️ 显示双语'}</button>
          <button class="btn btn-sm btn-soft" data-action="reading-play-all">${ui.isPlayingArticle ? '⏹️ 停止朗读' : '🔊 朗读全文'}</button>
          <button class="btn btn-sm ${isRead ? '' : 'btn-primary'}" data-action="reading-mark-done" data-id="${art.id}">${isRead ? '✅ 已打卡' : '✓ 完成阅读打卡'}</button>
        </div>
      </div>
      <div class="card reader-size-${fontSize}">
        <span class="badge ${art.category === 'daily' ? 'badge-daily' : ''}">${escapeHtml(art.tag)} · ${escapeHtml(art.readTime)}</span>
        <h2 style="margin:10px 0 4px;">${escapeHtml(art.title)}</h2>
        <p style="margin:0 0 12px;color:var(--text-muted);font-size:14px;">${escapeHtml(art.titleZh)} · 点击任意英文单词可听发音、查词根、调用 Qwen 精讲并收藏</p>
        ${art.keyWords && art.keyWords.length ? `
          <div class="detail-section" style="margin:0 0 14px;padding:10px 12px;">
            <div class="detail-label" style="margin-bottom:6px;">🔑 本文核心词汇 & 🔥 地道俚语（点击查解析）</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${findArticleSlangs(art).map((s) => `<button class="word-chip slang-chip" data-action="lookup-slang" data-id="${s.id}">🔥 ${escapeHtml(s.expr)}</button>`).join('')}
              ${art.keyWords.map((kw) => `<button class="word-chip in-bank" data-action="lookup-word" data-word="${escapeHtml(kw)}">${escapeHtml(kw)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
        ${art.paragraphs.map((p, idx) => `
          <div class="reader-paragraph">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);">段落 ${idx + 1}</span>
              <button class="btn btn-sm" data-action="speak-word" data-text="${escapeHtml(p.en)}">🔊 朗读本段</button>
            </div>
            <p class="reader-en">${tokenizeParagraph(p.en)}</p>
            ${ui.showZhInReader ? `<p class="reader-zh">${escapeHtml(p.zh)}</p>` : ''}
          </div>
        `).join('')}
        ${art.quiz && art.quiz.length ? `
          <div class="detail-section" style="margin-top:20px;">
            <div class="detail-label">📝 阅读理解自测</div>
            ${art.quiz.map((qItem, qIdx) => {
              const key = `${art.id}-${qIdx}`;
              const picked = ui.articleQuizAnswers[key];
              return `
                <div style="margin-top:12px;">
                  <div style="font-weight:700;font-size:14.5px;margin-bottom:8px;">Q${qIdx + 1}. ${escapeHtml(qItem.q)}</div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    ${qItem.options.map((opt, oIdx) => {
                      let cls = 'quiz-option';
                      if (picked !== undefined) {
                        if (oIdx === qItem.answer) cls += ' correct';
                        else if (oIdx === picked) cls += ' wrong';
                      }
                      return `<button class="${cls}" data-action="article-quiz" data-key="${key}" data-idx="${oIdx}" ${picked !== undefined ? 'disabled' : ''}>${String.fromCharCode(65 + oIdx)}. ${escapeHtml(opt)}</button>`;
                    }).join('')}
                  </div>
                  ${picked !== undefined ? `<div style="margin-top:8px;font-size:13px;color:var(--text-muted);">💡 解析：${escapeHtml(qItem.explanation)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  const filtered = BUILTIN_ARTICLES.filter((a) => ui.readingFilter === 'all' || a.category === ui.readingFilter);
  contentEl.innerHTML = `
    <div class="toolbar">
      <div class="pill-group">${[['all', `全部短文 (${BUILTIN_ARTICLES.length})`], ['ielts', `雅思阅读 (${BUILTIN_ARTICLES.filter((a) => a.category === 'ielts').length})`], ['daily', `日常与俚语 (${BUILTIN_ARTICLES.filter((a) => a.category === 'daily').length})`]].map(([val, label]) => `<button class="pill ${ui.readingFilter === val ? 'active' : ''}" data-action="reading-filter" data-val="${val}">${label}</button>`).join('')}</div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <span style="font-size:13px;color:var(--text-muted);">已读 ${store.state.readArticles.length} / ${BUILTIN_ARTICLES.length} 篇</span>
        <button class="btn btn-sm btn-soft" data-action="reading-ai-new">✨ 让 Qwen 再写一篇</button>
      </div>
    </div>
    <div class="article-grid">
      ${filtered.map((art) => {
        const done = store.state.readArticles.includes(art.id);
        return `
          <div class="card article-card" data-action="open-article" data-id="${art.id}">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;">
                <span class="badge ${art.category === 'daily' ? 'badge-daily' : ''}">${escapeHtml(art.tag)}</span>
                <span style="font-size:12px;color:var(--text-muted);">${done ? '✅ 已读' : art.readTime}</span>
              </div>
              <h3 style="margin:0 0 6px;font-size:17px;">${escapeHtml(art.title)}</h3>
              <div style="font-size:14px;font-weight:600;color:var(--primary);margin-bottom:8px;">${escapeHtml(art.titleZh)}</div>
              <p style="margin:0;font-size:13px;color:var(--text-muted);">${escapeHtml(art.summary)}</p>
            </div>
            <div style="font-size:13px;font-weight:700;color:var(--primary);">开始阅读与测验 →</div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function renderAiTutor() {
  const s = store.state.settings;
  const provider = s.aiProvider || 'doubao';
  const pInfo = AI_PROVIDERS[provider] || AI_PROVIDERS.doubao;
  const { connected, error } = ui.aiStatus;
  const activeScenario = AI_SCENARIOS.find((sc) => sc.id === ui.aiScenarioId) || AI_SCENARIOS[0];
  const modelLabel = getActiveModelLabel();

  const statusBar = `
    <div class="ai-status-bar">
      <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0;flex:1;">
        <span style="white-space:nowrap;"><span class="status-dot ${connected ? 'online' : 'offline'}"></span><b>${connected ? 'AI 就绪' : '待配置'}</b></span>
        <span style="color:var(--text-muted);font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${connected ? escapeHtml(modelLabel) : escapeHtml(error || pInfo.keyHint)}</span>
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;width:100%;margin-top:4px;">
        <select class="select-input" id="ai-provider-quick-select" style="flex:1;min-width:140px;padding:6px 10px;font-size:12.5px;">
          ${Object.values(AI_PROVIDERS).map((p) => `<option value="${p.id}" ${p.id === provider ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
        </select>
        <button class="btn btn-sm" data-action="ai-check-status">检测</button>
        <button class="btn btn-sm btn-soft" data-action="open-settings">配置 Key</button>
      </div>
    </div>
  `;

  const subNav = `
    <div class="scroll-bar">
      <div class="pill-group">
        ${[['chat', '情景口语'], ['writing', '作文批改'], ['generator', '定制短文']].map(([val, label]) => `<button class="pill ${ui.aiSubTab === val ? 'active' : ''}" data-action="ai-subtab" data-val="${val}">${label}</button>`).join('')}
      </div>
    </div>
  `;

  let bodyHtml = '';
  if (ui.aiSubTab === 'chat') {
    bodyHtml = `
      <div class="card">
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <select class="select-input" id="ai-scenario-select" style="max-width:320px;font-size:14px;">${AI_SCENARIOS.map((s) => `<option value="${s.id}" ${s.id === activeScenario.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}</select>
          <button class="btn btn-sm" data-action="ai-reset-chat">🔄 重新开始对话</button>
        </div>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">${escapeHtml(activeScenario.desc)}</p>
        <div class="chat-box" id="ai-chat-box">
          ${ui.aiMessages.map((m, idx) => `<div class="chat-msg ${m.role}"><div>${escapeHtml(m.content)}</div>${m.role === 'assistant' ? `<div style="margin-top:8px;"><button class="btn btn-sm" data-action="speak-ai-msg" data-idx="${idx}">🔊 朗读英文部分</button></div>` : ''}</div>`).join('')}
          ${ui.aiBusy ? `<div class="chat-msg assistant" style="color:var(--text-muted);">🤖 ${escapeHtml(modelLabel)} 正在思考回复...</div>` : ''}
        </div>
        <form id="ai-chat-form" style="display:flex;gap:8px;flex-wrap:wrap;">
          <input class="text-input" id="ai-chat-input" style="flex:1;min-width:200px;" placeholder="用英文回复外教（也可点击右侧麦克风直接说英语）..." ${ui.aiBusy ? 'disabled' : ''} />
          ${isRecognitionSupported() ? `<button class="btn" type="button" data-action="ai-voice-input" ${ui.aiBusy ? 'disabled' : ''}>${ui.aiVoiceListening ? '⏹️ 停止说话' : '🎙️ 语音输入'}</button>` : ''}
          <button class="btn btn-primary" type="submit" ${ui.aiBusy ? 'disabled' : ''}>发送</button>
        </form>
      </div>
    `;
  } else if (ui.aiSubTab === 'writing') {
    bodyHtml = `
      <div class="card">
        <h3 style="margin:0 0 6px;">✍️ 雅思作文 / 日常英文句子精批</h3>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">输入你写的英语句子或雅思段落，本地 Qwen 将为你估算雅思分数段、逐句改错，并给出 Band 7.5+ 地道升级版。</p>
        <form id="ai-writing-form">
          <div class="form-group"><textarea class="textarea" id="ai-writing-input" rows="5" placeholder="例如：Nowadays, many people think smartphone is very convenient, but it also make people feel tired and waste many time...">${escapeHtml(ui.aiWritingInput)}</textarea></div>
          <button class="btn btn-primary" type="submit" ${ui.aiBusy ? 'disabled' : ''}>${ui.aiBusy ? '🤖 本地 Qwen 批改中...' : '🚀 让 Qwen 批改并润色'}</button>
        </form>
        ${ui.aiWritingResult ? `<div class="ai-response-box">${escapeHtml(ui.aiWritingResult)}</div>` : ''}
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="card">
        <h3 style="margin:0 0 6px;">✨ AI 定制双语阅读短文</h3>
        <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">输入任意你感兴趣的话题（或一键用你的生词本出题），让本地 Qwen 为你量身定制一篇雅思或日常双语短文。</p>
        <form id="ai-gen-form" style="display:flex;gap:10px;flex-wrap:wrap;">
          <input class="text-input" id="ai-gen-topic" value="${escapeHtml(ui.aiGenTopic)}" style="flex:1;min-width:220px;" placeholder="例如：AI in healthcare / 在伦敦点咖啡 / 环保与城市交通" />
          <button class="btn btn-soft" type="button" data-action="ai-gen-from-wordbook" ${ui.aiBusy ? 'disabled' : ''}>⭐ 用我的生词本出短文</button>
          <button class="btn btn-primary" type="submit" ${ui.aiBusy ? 'disabled' : ''}>${ui.aiBusy ? '生成中...' : '✨ 生成双语短文'}</button>
        </form>
        ${ui.aiGenResult ? `<div style="margin-top:12px;"><button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(ui.aiGenResult.replace(/[\u4e00-\u9fa5]/g, ''))}">🔊 朗读英文内容</button></div><div class="ai-response-box">${escapeHtml(ui.aiGenResult)}</div>` : ''}
      </div>
    `;
  }

  contentEl.innerHTML = statusBar + subNav + bodyHtml;
  const chatBox = document.getElementById('ai-chat-box');
  if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
}

function openWordLookupModal(rawWord) {
  const found = store.findWordByText(rawWord);
  speak(found ? found.word : rawWord);

  if (found) {
    const saved = store.isInWordbook(found.id);
    openModal(`${found.word} (${found.pos})`, `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <span style="color:var(--text-muted);">${escapeHtml(found.phoneticUK || '')} / ${escapeHtml(found.phoneticUS || '')}</span>
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(found.word)}">🔊 朗读</button>
        <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(found.word)}">🤖 Qwen 精讲</button>
        <button class="btn btn-sm ${saved ? 'btn-primary' : ''}" data-action="toggle-wordbook-modal" data-id="${found.id}">${saved ? '★ 已在生词本' : '☆ 加入生词本'}</button>
      </div>
      <div class="detail-section"><div class="detail-label">词义详解</div>${formatMeaningHtml(found.meaningZh, found.pos)}${found.meaningEn ? `<div style="font-size:13px;color:var(--text-muted);margin-top:5px;">${escapeHtml(found.meaningEn)}</div>` : ''}</div>
      <div class="root-box"><div class="detail-label">🌱 词根词缀</div><div style="font-size:14px;">${escapeHtml(found.root)}</div></div>
      ${found.exampleEn ? `<div class="detail-section"><div class="detail-label">例句</div><div style="font-size:14px;">${escapeHtml(found.exampleEn)}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(found.exampleZh || '')}</div></div>` : ''}
    `);
  } else {
    openModal(`查词：${rawWord}`, `
      <p style="margin-top:0;color:var(--text-muted);font-size:14px;">该词暂未收录在离线核心词库中，已为你朗读发音。你可以用本地 Qwen 深度精讲，或直接保存到个人生词本：</p>
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(rawWord)}">🔊 再听发音</button>
        <button class="btn btn-sm btn-primary" data-action="qwen-word" data-word="${escapeHtml(rawWord)}">🤖 让 Qwen 精讲此词</button>
      </div>
      ${renderAddWordFormHtml(rawWord)}
    `);
  }
}

function renderAddWordFormHtml(prefillWord = '') {
  return `
    <form id="add-word-form">
      <div class="form-group"><label>英文单词 *</label><input class="text-input" name="word" required value="${escapeHtml(prefillWord)}" placeholder="例如：eloquent" /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <div class="form-group"><label>词性</label><input class="text-input" name="pos" placeholder="例如：adj." /></div>
        <div class="form-group"><label>分类</label><select class="select-input" name="category"><option value="ielts">雅思 IELTS</option><option value="daily">日常交流</option></select></div>
      </div>
      <div class="form-group"><label>中文释义 *</label><input class="text-input" name="meaningZh" required placeholder="例如：雄辩的，有口才的" /></div>
      <div class="form-group"><label>词根词缀 / 助记</label><input class="text-input" name="root" placeholder="例如：e- (出) + loqu (说) + -ent → 出口成章的" /></div>
      <div class="form-group"><label>英文例句</label><input class="text-input" name="exampleEn" placeholder="可选：输入一个例句" /></div>
      <div class="form-group"><label>例句中文翻译</label><input class="text-input" name="exampleZh" placeholder="可选" /></div>
      <button class="btn btn-primary btn-block" type="submit">保存到我的生词本</button>
    </form>
  `;
}

function openBulkImportModal() {
  openModal('📥 批量导入自定义词表', `
    <p style="margin-top:0;font-size:13.5px;color:var(--text-muted);">每行一个单词，使用 <code>|</code> 或逗号分隔，格式：<b>单词 | 中文释义 | 词根解析(可选) | 英文例句(可选)</b></p>
    <form id="bulk-import-form">
      <div class="form-group"><label>导入分类</label><select class="select-input" name="category"><option value="ielts">雅思 IELTS</option><option value="daily">日常交流</option></select></div>
      <div class="form-group"><label>粘贴词表内容</label><textarea class="textarea" name="rawText" rows="7" required placeholder="eloquent | 雄辩的，有口才的 | e-(出)+loqu(说)+-ent | She gave an eloquent speech.&#10;meticulous | 一丝不苟的，细致的 | met-(恐惧/小心) | He is meticulous about grammar."></textarea></div>
      <button class="btn btn-primary btn-block" type="submit">一键批量导入到生词本</button>
    </form>
  `);
}

function renderWordbook() {
  const all = store.getAllVocab();
  const scopeBar = `
    <div class="scroll-bar">
      <div class="pill-group">
        <button class="pill ${ui.wordbookScope === 'saved' ? 'active' : ''}" data-action="wb-scope" data-val="saved">生词本 (${store.state.wordbook.length})</button>
        <button class="pill ${ui.wordbookScope === 'all' ? 'active' : ''}" data-action="wb-scope" data-val="all">全部 (${all.length})</button>
        <button class="pill ${ui.wordbookScope === 'mistakes' ? 'active' : ''}" data-action="wb-scope" data-val="mistakes">错题 (${store.state.mistakes.length})</button>
        <button class="pill ${ui.wordbookScope === 'slang' ? 'active' : ''}" data-action="wb-scope" data-val="slang">俚语 (${BUILTIN_SLANG.length})</button>
        <button class="pill ${ui.wordbookScope === 'roots' ? 'active' : ''}" data-action="wb-scope" data-val="roots">词根 (${WORD_ROOTS.length})</button>
      </div>
    </div>
  `;

  if (ui.wordbookScope === 'slang') {
    contentEl.innerHTML = scopeBar + '<div id="wb-sub-container"></div>';
    const sub = document.getElementById('wb-sub-container');
    const prevEl = contentEl.innerHTML;
    renderSlang();
    contentEl.innerHTML = scopeBar + contentEl.innerHTML;
    return;
  }
  if (ui.wordbookScope === 'roots') {
    renderRoots();
    contentEl.innerHTML = scopeBar + contentEl.innerHTML;
    return;
  }

  const q = ui.wordbookSearch.trim().toLowerCase();
  const baseList = ui.wordbookScope === 'saved' ? all.filter((w) => store.isInWordbook(w.id)) : ui.wordbookScope === 'mistakes' ? all.filter((w) => store.state.mistakes.includes(w.id)) : all;
  const list = q ? baseList.filter((w) => w.word.toLowerCase().includes(q) || w.meaningZh.toLowerCase().includes(q) || (w.root || '').toLowerCase().includes(q)) : baseList;
  const shownList = list.slice(0, ui.wordbookLimit);
  const remaining = list.length - shownList.length;

  const speakerSvg = `<svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`;

  contentEl.innerHTML = `
    ${scopeBar}
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;">
      <span style="font-size:15px;font-weight:700;">${ui.wordbookScope === 'saved' ? '我的生词' : ui.wordbookScope === 'mistakes' ? '易错词' : '全部词汇'}</span>
      <div style="display:flex;gap:8px;align-items:center;">
        ${store.state.wordbook.length > 0 ? `<button class="text-action" style="color:var(--primary);font-weight:600;" data-action="study-wordbook">背生词</button>` : ''}
        <button class="text-action" data-action="open-bulk-import">批量导入</button>
        <button class="text-action" style="color:var(--primary);font-weight:600;" data-action="open-add-word">＋ 添加</button>
      </div>
    </div>
    <div style="margin-bottom:14px;"><input class="text-input" id="wb-search-input" value="${escapeHtml(ui.wordbookSearch)}" placeholder="搜索单词、释义或分类" /></div>
    ${list.length === 0 ? `<div class="card" style="text-align:center;padding:36px 16px;"><p style="margin:0 0 14px;color:var(--text-muted);">这里还没有词条。你可以从学习或阅读中收藏，或点击上方添加自定义单词。</p><button class="btn btn-primary" data-action="open-add-word">＋ 添加单词</button></div>` : `
      <div class="word-list">
        ${shownList.map((w) => {
          const saved = store.isInWordbook(w.id);
          const isCustom = w.id.startsWith('custom-');
          const prog = store.state.progress[w.id];
          const statusCls = !prog ? 'badge' : prog.interval >= 6 ? 'badge badge-daily' : 'badge badge-lime';
          const statusText = !prog ? '未学习' : prog.interval >= 6 ? '已掌握' : '学习中';
          const catTag = w.category === 'daily' ? '日常表达' : '雅思核心';
          return `
            <div class="word-card-clean">
              <div class="word-card-main" data-action="lookup-word" data-word="${escapeHtml(w.word)}">
                <div class="word-card-title">${escapeHtml(w.word)}</div>
                <div class="word-card-sub">
                  <span>${escapeHtml(w.meaningZh.split(/[；;]/)[0])}</span>
                  <span class="badge">${escapeHtml(w.level || catTag)}</span>
                </div>
              </div>
              <div class="word-card-right">
                <span class="${statusCls}">${statusText}</span>
                <div class="word-card-actions">
                  <button class="speaker-circle" data-action="speak-word" data-text="${escapeHtml(w.word)}" title="自然朗读">${speakerSvg}</button>
                  ${isCustom
                    ? `<button class="text-action danger" data-action="delete-custom" data-id="${w.id}">删除</button>`
                    : `<button class="text-action" data-action="toggle-wordbook" data-id="${w.id}">${saved ? '移出' : '收藏'}</button>`
                  }
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      ${remaining > 0 ? `<div style="text-align:center;margin-top:16px;"><button class="btn btn-soft" data-action="wb-load-more">加载更多（还有 ${remaining} 词）</button></div>` : ''}
    `}
  `;
}

function renderSettingsDrawer() {
  if (!drawerBodyEl) return;
  const stats = store.getStats();
  const { accent, rate, dailyGoal, autoSpeak, theme, track, ollamaUrl, qwenModel } = store.state.settings;
  const curProvider = store.state.settings.aiProvider || 'deepseek';
  const curInfo = AI_PROVIDERS[curProvider] || AI_PROVIDERS.deepseek;

  const heatCells = [];
  for (let i = 20; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = getTodayKey(d);
    const log = store.state.dailyLogs[key];
    const total = log ? (log.reviewed || 0) + (log.listening || 0) + (log.reading || 0) + (log.ai || 0) : 0;
    const lvl = total === 0 ? '' : total < 5 ? 'heat-1' : total < dailyGoal ? 'heat-2' : 'heat-3';
    heatCells.push(`<div class="heat-cell ${lvl}" title="${key}：完成 ${total} 次学习">${d.getDate()}</div>`);
  }

  drawerBodyEl.innerHTML = `
    <div class="drawer-section">
      <div class="drawer-section-title">学习轨道与语言</div>
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);margin-bottom:10px;">
        <button class="pill ${(track || 'all') === 'all' ? 'active' : ''}" data-track="all">全部</button>
        <button class="pill ${track === 'ielts' ? 'active' : ''}" data-track="ielts">雅思</button>
        <button class="pill ${track === 'daily' ? 'active' : ''}" data-track="daily">日常</button>
      </div>
      <select class="select-input" id="lang-switcher" style="padding:8px 12px;font-size:13px;">
        <option value="en" selected>English · 英语（已启用）</option>
        <option value="ja">日本語 · 即将支持</option>
        <option value="es">Español · 即将支持</option>
      </select>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">发音与外观</div>
      <div class="form-group"><label>默认口音</label><select class="select-input" id="set-accent"><option value="en-GB" ${accent === 'en-GB' ? 'selected' : ''}>英式英语 (UK)</option><option value="en-US" ${accent === 'en-US' ? 'selected' : ''}>美式英语 (US)</option></select></div>
      <div class="form-group"><label>默认语速</label><select class="select-input" id="set-rate"><option value="0.75" ${rate === 0.75 ? 'selected' : ''}>0.75x 慢速</option><option value="1" ${rate === 1 ? 'selected' : ''}>1.0x 常速</option><option value="1.2" ${rate === 1.2 ? 'selected' : ''}>1.2x 较快</option></select></div>
      <div class="form-group"><label>界面主题</label><select class="select-input" id="set-theme"><option value="light" ${theme === 'light' ? 'selected' : ''}>浅色护眼</option><option value="dark" ${theme === 'dark' ? 'selected' : ''}>深色夜间</option></select></div>
      <div class="form-group"><label>每日目标（次）</label><input class="text-input" type="number" min="5" max="200" id="set-daily-goal" value="${dailyGoal}" /></div>
      <label style="display:inline-flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;"><input type="checkbox" id="set-auto-speak" ${autoSpeak ? 'checked' : ''} /> 切词时自动朗读</label>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">AI 外教模型配置</div>
      <div class="form-group">
        <label>AI 服务商</label>
        <select class="select-input" id="set-ai-provider">
          ${Object.values(AI_PROVIDERS).map((p) => `<option value="${p.id}" ${p.id === curProvider ? 'selected' : ''}>${escapeHtml(p.name)}</option>`).join('')}
        </select>
      </div>
      ${curProvider === 'ollama' ? `
        <div class="form-group"><label>Ollama 地址</label><input class="text-input" id="set-ollama-url" value="${escapeHtml(ollamaUrl)}" placeholder="http://127.0.0.1:11434" /></div>
        <div class="form-group"><label>本地模型名称</label><input class="text-input" id="set-qwen-model" value="${escapeHtml(qwenModel)}" placeholder="qwen2.5:7b" /></div>
      ` : `
        <div class="form-group"><label>API Key（仅存本机）</label><input class="text-input" type="password" id="set-cloud-key" value="${escapeHtml(getProviderKey(store.state.settings, curProvider))}" placeholder="粘贴 API Key (如 sk-...)" /></div>
        <div class="form-group"><label>模型名称</label><input class="text-input" id="set-cloud-model" value="${escapeHtml(store.state.settings.cloudModel || curInfo.defaultModel)}" /></div>
        <div class="form-group"><label>API Base URL</label><input class="text-input" id="set-cloud-url" value="${escapeHtml(store.state.settings.cloudBaseUrl || curInfo.baseUrl)}" /></div>
      `}
      <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:10px;">${escapeHtml(curInfo.keyHint)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" data-action="ai-live-test">保存并测试连接</button>
        <button class="btn btn-sm" data-action="ai-setup-guide">本地指南</button>
      </div>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">学习统计</div>
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-value">${stats.streak} 天</div><div class="stat-label">连续打卡</div></div>
        <div class="stat-card"><div class="stat-value">${stats.todayTotal}/${stats.dailyGoal}</div><div class="stat-label">今日进度</div></div>
        <div class="stat-card"><div class="stat-value">${stats.mastered}</div><div class="stat-label">已掌握词汇</div></div>
        <div class="stat-card"><div class="stat-value">${stats.accuracy}%</div><div class="stat-label">综合正确率</div></div>
      </div>
      <div class="heatmap">${heatCells.join('')}</div>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">数据备份与管理</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button class="btn btn-sm btn-primary" data-action="export-data">导出备份</button>
        <label class="btn btn-sm" style="cursor:pointer;">导入恢复<input type="file" accept="application/json,.json" id="import-file-input" style="display:none;" /></label>
        <button class="btn btn-sm" data-action="open-install-guide">安装指南</button>
        <button class="btn btn-sm btn-danger" data-action="reset-progress">重置进度</button>
      </div>
    </div>
  `;
}

function handleInstallClick() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') showToast('已开始安装 LexiFlow！');
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal('安装 LexiFlow 到电脑和手机', `
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">💻 Windows / macOS 电脑安装</div><p style="margin:4px 0 0;font-size:14px;">双击 <code>start.bat</code> 后在 <b>Chrome / Edge</b> 中访问 <code>http://localhost:3456</code>，点击地址栏右侧 <b>「安装应用」</b> 图标即可安装为独立桌面软件。</p></div>
    <div class="detail-section"><div class="detail-label">📱 手机访问与安装（还能共享电脑的本地 Qwen！）</div><p style="margin:4px 0 0;font-size:14px;"><b>同 Wi-Fi 使用（带本地 Qwen AI）：</b>手机打开 <code>start.bat</code> 窗口显示的局域网地址 <code>http://192.168.x.x:3456</code>，手机即可直接调用你电脑上的 Qwen 外教！<br/><b>随时随地离线安装为 App：</b>将本文件夹拖入 Cloudflare Pages / Netlify / GitHub Pages 生成 HTTPS 链接，iPhone 用 Safari「添加到主屏幕」，安卓用 Chrome「安装应用」。</p></div>
  `);
}

function openQwenSetupGuide() {
  openModal('🤖 本地 Qwen 大模型一键配置指南', `
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">第 1 步：一键安装 Ollama 并拉取 Qwen</div><p style="margin:4px 0 0;font-size:14px;">直接双击项目目录中的 <b><code>setup-qwen.bat</code></b>，脚本会自动检测并安装 Ollama，并让你选择拉取：<br/>• <code>qwen2.5:7b</code>（推荐，英语教学与雅思批改效果极佳）<br/>• <code>qwen2.5:3b</code>（轻量极速，普通轻薄本也能流畅运行）<br/>• <code>qwen2.5:14b</code>（高阶旗舰，适合 16GB+ 显存/大内存）</p></div>
    <div class="detail-section"><div class="detail-label">第 2 步：启动 LexiFlow 并自动连接</div><p style="margin:4px 0 0;font-size:14px;">双击 <b><code>start.bat</code></b> 启动本软件。LexiFlow 内置了本地代理，<b>电脑端和同 Wi-Fi 手机端</b>都无需配置跨域，点击「🔄 检测连接」即可直接开始与本地 Qwen 对话！</p></div>
  `);
}

function render() {
  syncHeaderAndTheme();
  if (ui.tab === 'vocab') renderVocab();
  else if (ui.tab === 'listening') renderListening();
  else if (ui.tab === 'reading') renderReading();
  else if (ui.tab === 'ai') renderAiTutor();
  else if (ui.tab === 'wordbook') renderWordbook();
  if (ui.drawerOpen) renderSettingsDrawer();
}

document.addEventListener('click', async (e) => {
  const trackBtn = e.target.closest('[data-track]');
  if (trackBtn) { setGlobalTrack(trackBtn.dataset.track); return; }

  const navBtn = e.target.closest('[data-tab]');
  if (navBtn) { setTab(navBtn.dataset.tab); return; }

  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;

  if (action === 'open-settings') openSettingsDrawer();
  else if (action === 'free-speak') {
    const txt = (document.getElementById('free-sentence-input')?.value ?? ui.freeSentence).trim();
    if (!txt) { showToast('请先输入或说出任意英文句子'); return; }
    ui.freeSentence = txt;
    speak(txt);
  } else if (action === 'free-speak-slow') {
    const txt = (document.getElementById('free-sentence-input')?.value ?? ui.freeSentence).trim();
    if (!txt) { showToast('请先输入或说出任意英文句子'); return; }
    ui.freeSentence = txt;
    speakText(txt, { accent: store.state.settings.accent, rate: 0.72 });
  } else if (action === 'free-clear') {
    ui.freeSentence = ''; ui.freeRecResult = null; render();
  } else if (action === 'free-preset') {
    ui.freeSentence = el.dataset.text || '';
    ui.freeRecResult = null;
    render();
    speak(ui.freeSentence);
  } else if (action === 'free-use-transcript') {
    ui.freeSentence = el.dataset.text || '';
    render();
  } else if (action === 'free-ai-polish') {
    const txt = (document.getElementById('free-sentence-input')?.value ?? ui.freeSentence).trim();
    if (!txt) { showToast('请先输入一句英文'); return; }
    ui.freeSentence = txt;
    ui.aiWritingInput = txt;
    ui.aiSubTab = 'writing';
    setTab('ai');
  } else if (action === 'free-rec-start') {
    if (ui.freeListening && ui.activeRecognition) { ui.activeRecognition.stop(); ui.freeListening = false; render(); return; }
    const targetTxt = (document.getElementById('free-sentence-input')?.value ?? ui.freeSentence).trim();
    ui.freeSentence = targetTxt;
    ui.freeListening = true; ui.freeRecResult = null; render();
    ui.activeRecognition = startRecognition({
      accent: store.state.settings.accent,
      onResult: ({ transcript }) => {
        if (targetTxt) {
          const cmp = compareTextWords(targetTxt, transcript);
          ui.freeRecResult = { transcript, score: cmp.score, html: cmp.html };
        } else {
          ui.freeSentence = transcript;
          ui.freeRecResult = { transcript, score: null, html: '' };
        }
        store.logListening(true, 'free-speech');
        render();
      },
      onError: (msg) => showToast(msg),
      onEnd: () => { ui.freeListening = false; ui.activeRecognition = null; render(); }
    });
  } else if (action === 'speak-word') speak(el.dataset.text);
  else if (action === 'speak-example') speakExampleAudio('examples', el.dataset.id, el.dataset.text);
  else if (action === 'speak-example-slow') speakExampleAudio('examples', el.dataset.id, el.dataset.text, 0.72);
  else if (action === 'speak-slang-ex') speakExampleAudio('slang', el.dataset.id, el.dataset.text);
  else if (action === 'speak-accent') speakText(el.dataset.text, { accent: el.dataset.accent, rate: store.state.settings.rate });
  else if (action === 'speak-slow') speakText(el.dataset.text, { accent: store.state.settings.accent, rate: 0.7 });
  else if (action === 'qwen-word') openQwenWordDeepDive(el.dataset.word);
  else if (action === 'lookup-slang') openSlangLookupModal(el.dataset.id);
  else if (action === 'vocab-filter') { ui.vocabFilter = el.dataset.val; ui.currentWordId = null; render(); }
  else if (action === 'vocab-mode') { ui.vocabMode = el.dataset.val; ui.cardFlipped = false; ui.lastRatedQuality = null; ui.quizAnswered = null; ui.spellingFeedback = null; render(); }
  else if (action === 'flip-card') { ui.cardFlipped = true; render(); }
  else if (action === 'mm-rate' || action === 'mm-commit') {
    const q = Number(el.dataset.q);
    const word = getCurrentVocabWord();
    if (word) {
      const res = store.reviewWord(word.id, q);
      if (q === 0) {
        ui.requeue.push({ id: word.id, wait: 3 });
        showToast('已加入本轮回炉重背（3词后再次巩固）');
      } else if (q === 1) {
        ui.requeue.push({ id: word.id, wait: 5 });
        showToast(`已记录模糊 · 本轮5词后巩固，下次 ${res.interval} 天后`);
      } else {
        showToast(`记忆巩固！下次抗遗忘复习：${res.interval} 天后`);
      }
      if (action === 'mm-rate') {
        ui.cardFlipped = true;
        ui.lastRatedQuality = q;
        render();
      } else {
        advanceVocabWord(word.id);
        render();
      }
    }
  } else if (action === 'mm-oops') {
    const word = getCurrentVocabWord();
    if (word) {
      store.reviewWord(word.id, 0);
      ui.requeue.push({ id: word.id, wait: 3 });
      showToast('已撤回并加入本轮回炉重背');
      advanceVocabWord(word.id);
      render();
    }
  } else if (action === 'quiz-choose') {
    const chosenId = el.dataset.id;
    const word = getCurrentVocabWord();
    if (!word) return;
    ui.quizAnswered = chosenId;
    store.reviewWord(word.id, chosenId === word.id ? 2 : 0);
    speak(word.word);
    render();
  } else if (action === 'vocab-next') { advanceVocabWord(ui.currentWordId); render(); }
  else if (action === 'toggle-wordbook') { showToast(store.toggleWordbook(el.dataset.id) ? '已收藏到生词本' : '已从生词本移除'); render(); }
  else if (action === 'toggle-wordbook-modal') {
    const added = store.toggleWordbook(el.dataset.id);
    el.textContent = added ? '★ 已在生词本' : '☆ 加入生词本';
    el.classList.toggle('btn-primary', added);
    showToast(added ? '已收藏到生词本' : '已从生词本移除');
    syncHeaderAndTheme();
  } else if (action === 'listen-mode') { ui.listenMode = el.dataset.val; ui.listenResult = null; ui.shadowResult = null; render(); }
  else if (action === 'listen-toggle-hint') { ui.listenHint = !ui.listenHint; render(); }
  else if (action === 'listen-next') {
    ui.listenIndex = (ui.listenIndex + 1) % Math.max(1, ui.listenPool.length);
    ui.listenHint = false; ui.listenResult = null; ui.shadowResult = null; render();
    const nextItem = ensureListenPool();
    if (nextItem) speak(ui.listenMode === 'word' ? nextItem.word : nextItem.exampleEn);
  } else if (action === 'listen-shuffle') {
    ui.listenPool = [...ui.listenPool].sort(() => Math.random() - 0.5);
    ui.listenPool._filter = ui.listenFilter;
    ui.listenIndex = 0; ui.listenHint = false; ui.listenResult = null; ui.shadowResult = null; render();
  } else if (action === 'shadow-start') {
    if (ui.shadowListening && ui.activeRecognition) { ui.activeRecognition.stop(); ui.shadowListening = false; render(); return; }
    const item = ensureListenPool();
    if (!item) return;
    ui.shadowListening = true; ui.shadowResult = null; render();
    ui.activeRecognition = startRecognition({
      accent: store.state.settings.accent,
      onResult: ({ transcript }) => { const cmp = compareTextWords(item.exampleEn, transcript); ui.shadowResult = { transcript, ...cmp }; store.logListening(cmp.score >= 70, item.id); render(); },
      onError: (msg) => showToast(msg),
      onEnd: () => { ui.shadowListening = false; ui.activeRecognition = null; render(); }
    });
  } else if (action === 'reading-filter') { ui.readingFilter = el.dataset.val; render(); }
  else if (action === 'open-article') { ui.activeArticleId = el.dataset.id; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (action === 'reading-back') { stopSpeaking(); ui.isPlayingArticle = false; ui.activeArticleId = null; render(); }
  else if (action === 'reader-font') { store.updateSettings({ readerFontSize: el.dataset.val }); render(); }
  else if (action === 'reading-toggle-zh') { ui.showZhInReader = !ui.showZhInReader; render(); }
  else if (action === 'reading-play-all') {
    if (ui.isPlayingArticle) { stopSpeaking(); ui.isPlayingArticle = false; render(); return; }
    const art = BUILTIN_ARTICLES.find((a) => a.id === ui.activeArticleId);
    if (!art) return;
    ui.isPlayingArticle = true; render();
    const audioUrl = `./audio/articles/${art.id}.mp3`;
    const onDone = () => { ui.isPlayingArticle = false; render(); };
    playAudioFile(audioUrl, {
      rate: store.state.settings.rate,
      onEnd: onDone,
      onFail: () => speak(art.paragraphs.map((p) => p.en).join(' '), onDone)
    });
  } else if (action === 'reading-mark-done') { store.logArticleRead(el.dataset.id); showToast('阅读打卡成功！'); render(); }
  else if (action === 'article-quiz') { ui.articleQuizAnswers[el.dataset.key] = Number(el.dataset.idx); render(); }
  else if (action === 'lookup-word') openWordLookupModal(el.dataset.word);
  else if (action === 'ai-subtab') { ui.aiSubTab = el.dataset.val; render(); }
  else if (action === 'ai-check-status') refreshQwenStatus(true, true);
  else if (action === 'ai-live-test') {
    const pid = document.getElementById('set-ai-provider')?.value || store.state.settings.aiProvider || 'deepseek';
    const patch = { aiProvider: pid };
    if (pid === 'ollama') {
      const u = document.getElementById('set-ollama-url')?.value.trim();
      const m = document.getElementById('set-qwen-model')?.value.trim();
      if (u) patch.ollamaUrl = u;
      if (m) patch.qwenModel = m;
    } else {
      const k = document.getElementById('set-cloud-key')?.value.trim() || '';
      const m = document.getElementById('set-cloud-model')?.value.trim();
      const u = document.getElementById('set-cloud-url')?.value.trim();
      patch.cloudApiKey = k;
      patch.apiKeys = { ...(store.state.settings.apiKeys || {}), [pid]: k };
      if (m) patch.cloudModel = m;
      if (u) patch.cloudBaseUrl = u;
    }
    store.updateSettings(patch);
    showToast('正在实测连接，请稍候...');
    await refreshQwenStatus(true, true);
  }
  else if (action === 'ai-setup-guide') openQwenSetupGuide();
  else if (action === 'ai-reset-chat') { resetAiScenario(ui.aiScenarioId); render(); }
  else if (action === 'speak-ai-msg') {
    const msg = ui.aiMessages[Number(el.dataset.idx)];
    if (msg) { const eng = msg.content.split(/💡|表达点评|地道小贴士|实用表达|职场加分/)[0].trim(); speak(eng || msg.content); }
  } else if (action === 'ai-voice-input') {
    if (ui.aiVoiceListening && ui.activeRecognition) { ui.activeRecognition.stop(); ui.aiVoiceListening = false; render(); return; }
    ui.aiVoiceListening = true; render();
    ui.activeRecognition = startRecognition({
      accent: store.state.settings.accent,
      onResult: ({ transcript }) => { const inputEl = document.getElementById('ai-chat-input'); if (inputEl) inputEl.value = transcript; },
      onError: (msg) => showToast(msg),
      onEnd: () => { ui.aiVoiceListening = false; ui.activeRecognition = null; const curVal = document.getElementById('ai-chat-input')?.value || ''; render(); const inputEl = document.getElementById('ai-chat-input'); if (inputEl && curVal) inputEl.value = curVal; }
    });
  } else if (action === 'ai-gen-from-wordbook') {
    const words = store.state.wordbook.slice(0, 8).map((id) => store.getWordById(id)?.word).filter(Boolean);
    const topic = words.length ? `请自然融入以下单词：${words.join(', ')}` : '请融入几个雅思高频学术词汇（如 sustainable, mitigate, resilient, pragmatic）';
    ui.aiGenTopic = topic;
    await runAiArticleGenerator(topic);
  } else if (action === 'root-kind') { ui.rootKind = el.dataset.val; render(); }
  else if (action === 'reading-ai-new') { ui.aiSubTab = 'generator'; setTab('ai'); }
  else if (action === 'wb-load-more') { ui.wordbookLimit += 60; renderWordbook(); }
  else if (action === 'slang-tag') { ui.slangTag = el.dataset.val; render(); }
  else if (action === 'save-slang-to-wb') {
    const s = BUILTIN_SLANG.find((x) => x.id === el.dataset.id);
    if (s) {
      store.addCustomWord({
        word: s.expr,
        pos: 'idiom/slang',
        category: 'daily',
        level: s.tag,
        meaningZh: s.meaningZh,
        root: s.literal,
        exampleEn: s.exampleEn,
        exampleZh: s.exampleZh
      });
      showToast(`已将俚语「${s.expr}」加入生词本！`);
    }
  } else if (action === 'wb-scope') { ui.wordbookScope = el.dataset.val; ui.wordbookLimit = 50; render(); }
  else if (action === 'study-wordbook') { ui.vocabFilter = 'wordbook'; ui.currentWordId = null; setTab('vocab'); }
  else if (action === 'open-add-word') openModal('添加自定义单词', renderAddWordFormHtml(''));
  else if (action === 'open-bulk-import') openBulkImportModal();
  else if (action === 'delete-custom') { if (confirm('确定要删除这个自定义单词吗？')) { store.deleteCustomWord(el.dataset.id); showToast('已删除自定义单词'); render(); } }
  else if (action === 'export-data') {
    const blob = new Blob([store.exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `lexiflow-backup-${getTodayKey()}.json`; a.click();
    URL.revokeObjectURL(url); showToast('备份文件已导出！');
  } else if (action === 'reset-progress') {
    if (confirm('确定要清空学习打卡与记忆进度吗？（自定义词条与设置会保留）')) { store.resetProgress(); showToast('学习进度已重置'); render(); }
  } else if (action === 'open-install-guide') handleInstallClick();
});

async function runAiArticleGenerator(topic) {
  ui.aiBusy = true; ui.aiGenResult = ''; render();
  try {
    const reply = await askAi({
      settings: store.state.settings,
      messages: [
        { role: 'system', content: '你是专业的雅思与英语阅读老师。请写一篇约 150-200 词的高质量英文短文，分段呈现，并在每段英文后附自然流畅的中文翻译，最后列出 5 个核心词汇的词根与释义。' },
        { role: 'user', content: `请根据以下主题或要求生成一篇双语学习短文：${topic}` }
      ],
      temperature: 0.75
    });
    ui.aiGenResult = reply; store.logAiPractice();
  } catch (err) {
    ui.aiGenResult = `❌ 生成失败：${err.message}\n\n请前往「数据与设置」检查豆包 / Gemini / 本地 Ollama 配置。`;
  } finally {
    ui.aiBusy = false; render();
  }
}

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'spelling-form') {
    e.preventDefault();
    const inputEl = document.getElementById('spelling-input');
    const word = getCurrentVocabWord();
    if (!word || !inputEl) return;
    const typed = inputEl.value.trim().toLowerCase();
    const ok = typed === word.word.toLowerCase();
    ui.spellingFeedback = { ok, typed };
    store.reviewWord(word.id, ok ? 2 : 0);
    speak(word.word);
    render();
  } else if (e.target.id === 'dictation-form') {
    e.preventDefault();
    const inputEl = document.getElementById('dictation-input');
    const item = ensureListenPool();
    if (!item || !inputEl) return;
    const target = ui.listenMode === 'word' ? item.word : item.exampleEn;
    ui.listenResult = compareTextWords(target, inputEl.value);
    store.logListening(ui.listenResult.score >= 85, item.id);
    render();
  } else if (e.target.id === 'add-word-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const word = String(fd.get('word') || '').trim();
    const meaningZh = String(fd.get('meaningZh') || '').trim();
    if (!word || !meaningZh) return;
    store.addCustomWord({ word, pos: fd.get('pos'), category: fd.get('category'), meaningZh, root: fd.get('root'), exampleEn: fd.get('exampleEn'), exampleZh: fd.get('exampleZh') });
    closeModal(); showToast(`已添加「${word}」到生词本`); render();
  } else if (e.target.id === 'bulk-import-form') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const count = store.bulkImportWords(fd.get('rawText'), fd.get('category'));
    closeModal(); showToast(count > 0 ? `成功批量导入 ${count} 个单词到生词本！` : '未识别到有效词条，请检查格式'); render();
  } else if (e.target.id === 'ai-chat-form') {
    e.preventDefault();
    const text = document.getElementById('ai-chat-input')?.value.trim();
    if (!text || ui.aiBusy) return;
    ui.aiMessages.push({ role: 'user', content: text });
    ui.aiBusy = true; render();
    try {
      const scenario = AI_SCENARIOS.find((s) => s.id === ui.aiScenarioId) || AI_SCENARIOS[0];
      const reply = await askAi({
        settings: store.state.settings,
        messages: [{ role: 'system', content: scenario.system }, ...ui.aiMessages.slice(-10)],
        temperature: 0.7
      });
      ui.aiMessages.push({ role: 'assistant', content: reply });
      store.logAiPractice();
      if (store.state.settings.autoSpeak) {
        const eng = reply.split(/💡|表达点评|地道小贴士|实用表达|职场加分/)[0].trim();
        if (eng) speak(eng);
      }
    } catch (err) {
      ui.aiMessages.push({ role: 'assistant', content: `⚠️ AI 请求失败：${err.message}\n请前往「数据与设置」选择豆包 / Gemini / 阿里云 Qwen 并填入 API Key，或在电脑运行本地 Ollama。` });
    } finally {
      ui.aiBusy = false; render();
    }
  } else if (e.target.id === 'ai-writing-form') {
    e.preventDefault();
    const text = document.getElementById('ai-writing-input')?.value.trim() || '';
    if (!text || ui.aiBusy) return;
    ui.aiWritingInput = text; ui.aiBusy = true; ui.aiWritingResult = ''; render();
    try {
      const reply = await askAi({
        settings: store.state.settings,
        messages: [
          { role: 'system', content: '你是资深雅思写作考官。请对用户的英文内容进行专业批改，按以下结构输出：\n1. 预估雅思分数与整体评价\n2. 逐句语法与搭配修正\n3. 高分词汇与句型升级建议（Band 7.5+）\n4. 润色后的地道版本' },
          { role: 'user', content: text }
        ],
        temperature: 0.5
      });
      ui.aiWritingResult = reply; store.logAiPractice();
    } catch (err) {
      ui.aiWritingResult = `❌ 批改失败：${err.message}\n\n请前往「数据与设置」配置豆包 / Gemini / 本地 Ollama。`;
    } finally {
      ui.aiBusy = false; render();
    }
  } else if (e.target.id === 'ai-gen-form') {
    e.preventDefault();
    const topic = document.getElementById('ai-gen-topic')?.value.trim() || 'Sustainable urban life';
    ui.aiGenTopic = topic;
    await runAiArticleGenerator(topic);
  }
});

document.addEventListener('input', (e) => {
  if (e.target.id === 'wb-search-input') {
    ui.wordbookSearch = e.target.value; renderWordbook();
    const el = document.getElementById('wb-search-input');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'free-sentence-input') {
    ui.freeSentence = e.target.value;
  } else if (e.target.id === 'root-search-input') {
    ui.rootSearch = e.target.value; renderWordbook();
    const el = document.getElementById('root-search-input');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'slang-search-input') {
    ui.slangSearch = e.target.value; renderWordbook();
    const el = document.getElementById('slang-search-input');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  } else if (e.target.id === 'set-cloud-key') {
    const pid = store.state.settings.aiProvider || 'deepseek';
    const k = e.target.value.trim();
    store.updateSettings({ cloudApiKey: k, apiKeys: { ...(store.state.settings.apiKeys || {}), [pid]: k } });
  } else if (e.target.id === 'set-cloud-model') {
    store.updateSettings({ cloudModel: e.target.value.trim() });
  } else if (e.target.id === 'set-cloud-url') {
    store.updateSettings({ cloudBaseUrl: e.target.value.trim() });
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'lang-switcher') {
    if (e.target.value !== 'en') {
      const name = e.target.value === 'ja' ? '日语 (日本語)' : '西班牙语 (Español)';
      showToast(`${name} 语言包已预留架构，后续随时为你一键扩展！当前保持英语模式。`);
      e.target.value = 'en';
    }
    return;
  }
  if (e.target.id === 'listen-rate-select') { store.updateSettings({ rate: Number(e.target.value) }); showToast(`朗读语速已设为 ${e.target.value}x`); }
  else if (e.target.id === 'listen-filter-select') { ui.listenFilter = e.target.value; ui.listenPool = []; ui.listenResult = null; render(); }
  else if (e.target.id === 'ai-scenario-select') { resetAiScenario(e.target.value); render(); }
  else if (e.target.id === 'ai-provider-quick-select' || e.target.id === 'set-ai-provider') {
    const pid = e.target.value;
    const info = AI_PROVIDERS[pid] || AI_PROVIDERS.deepseek;
    const patch = { aiProvider: pid };
    if (pid !== 'ollama') {
      patch.cloudBaseUrl = info.baseUrl;
      patch.cloudModel = info.defaultModel;
      patch.cloudApiKey = getProviderKey(store.state.settings, pid);
    }
    store.updateSettings(patch);
    showToast(`已切换 AI：${info.name}`);
    refreshQwenStatus(false, false);
    render();
  }
  else if (e.target.id === 'set-cloud-key') {
    const pid = store.state.settings.aiProvider || 'deepseek';
    const k = e.target.value.trim();
    store.updateSettings({ cloudApiKey: k, apiKeys: { ...(store.state.settings.apiKeys || {}), [pid]: k } });
    refreshQwenStatus(false, false);
  }
  else if (e.target.id === 'set-cloud-model') store.updateSettings({ cloudModel: e.target.value.trim() });
  else if (e.target.id === 'set-cloud-url') store.updateSettings({ cloudBaseUrl: e.target.value.trim() });
  else if (e.target.id === 'set-ollama-url') store.updateSettings({ ollamaUrl: e.target.value.trim() || 'http://127.0.0.1:11434' });
  else if (e.target.id === 'set-qwen-model') store.updateSettings({ qwenModel: e.target.value.trim() || 'qwen2.5:7b' });
  else if (e.target.id === 'set-daily-goal') { store.updateSettings({ dailyGoal: Math.max(5, Math.min(200, Number(e.target.value) || 20)) }); render(); }
  else if (e.target.id === 'set-accent') { store.updateSettings({ accent: e.target.value }); syncHeaderAndTheme(); }
  else if (e.target.id === 'set-rate') store.updateSettings({ rate: Number(e.target.value) });
  else if (e.target.id === 'set-theme') { store.updateSettings({ theme: e.target.value }); syncHeaderAndTheme(); }
  else if (e.target.id === 'set-auto-speak') store.updateSettings({ autoSpeak: e.target.checked });
  else if (e.target.id === 'import-file-input') {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { store.importBackup(String(reader.result)); showToast('备份恢复成功！'); render(); }
      catch (err) { showToast(err.message || '导入失败，请检查文件格式'); }
    };
    reader.readAsText(file);
  }
});

document.getElementById('btn-open-settings')?.addEventListener('click', openSettingsDrawer);
document.getElementById('btn-open-settings-side')?.addEventListener('click', openSettingsDrawer);
document.getElementById('drawer-close')?.addEventListener('click', closeSettingsDrawer);
drawerBackdrop?.addEventListener('click', (e) => { if (e.target === drawerBackdrop) closeSettingsDrawer(); });
document.getElementById('modal-close').addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (e) => { if (e.target === modalBackdrop) closeModal(); });

document.addEventListener('keydown', (e) => {
  if (ui.tab !== 'vocab' || ui.vocabMode !== 'flashcard') return;
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (!modalBackdrop.classList.contains('hidden')) return;
  const word = getCurrentVocabWord();
  if (!word) return;
  if (e.code === 'Space') { e.preventDefault(); if (!ui.cardFlipped) { ui.cardFlipped = true; render(); } }
  else if (e.key.toLowerCase() === 'r') speak(word.word);
  else if (ui.cardFlipped && ['1', '2', '3', '4'].includes(e.key)) {
    const prevId = word.id;
    store.reviewWord(word.id, Number(e.key) - 1);
    advanceVocabWord(prevId);
    render();
  }
});

window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredInstallPrompt = e; });

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW registration skipped:', err));
  });
}

render();
store.loadExtendedVocab().then((cnt) => {
  if (cnt > 0) render();
});
