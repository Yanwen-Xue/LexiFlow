import { BUILTIN_ARTICLES as BASE_ARTICLES } from './data-articles.js';
import { EXTRA_ARTICLES } from './data-articles-extra.js';
import { IELTS_EXAM_ARTICLES } from './data-articles-ielts.js';
import { WORD_ROOTS } from './data-roots.js';
import { PHONETICS_DATA } from './data-phonetics.js';
import { analyzeEnglishGrammar } from './grammar-en.js';
import { BUILTIN_SLANG } from './data-slang.js';
import { LANG_PACKS } from './data-lang-packs.js';
import { store, getTodayKey } from './store.js';
import { speakText, playAudioFile, stopSpeaking, isRecognitionSupported, startRecognition, startHoldRecognition } from './speech.js';
import { checkAiStatus, askAi, AI_PROVIDERS, AI_SCENARIOS, getProviderKey } from './ai.js';
import { getCachedOnlineArticles, isOnlineCacheStale, fetchOnlineArticles, lookupWordOnline } from './online-reader.js';

const BUILTIN_ARTICLES = [...IELTS_EXAM_ARTICLES, ...BASE_ARTICLES, ...EXTRA_ARTICLES];

function getActiveLang() {
  const l = store.state.settings.lang || 'en';
  return (l === 'ja' || l === 'es') ? l : 'en';
}

function getActiveSpeechLang() {
  const l = getActiveLang();
  if (l === 'ja') return 'ja-JP';
  if (l === 'es') return 'es-ES';
  return store.state.settings.accent || 'en-GB';
}

function getActiveRoots() {
  const l = getActiveLang();
  return l !== 'en' && LANG_PACKS[l] ? LANG_PACKS[l].roots : WORD_ROOTS;
}

function getDefaultFreeSentence(lang = getActiveLang()) {
  if (lang === 'ja') return '毎日少しずつ続けることが一番大切です。';
  if (lang === 'es') return 'La constancia es la clave para hablar con fluidez.';
  return 'Consistency beats intensity when learning a new language.';
}

function extractTargetSpeechFromAi(raw = '') {
  return String(raw || '')
    .split(/\n+\s*(?:💡|中文|小贴士|贴士|表达点评|地道小贴士|实用表达|职场加分|点评|解析|翻译|Tip[:：])/)[0]
    .trim();
}
function getActiveSlang() {
  const l = getActiveLang();
  return l !== 'en' && LANG_PACKS[l] ? LANG_PACKS[l].slang : BUILTIN_SLANG;
}

const AI_CHAT_STORAGE_KEY = 'lexiflow_ai_chat_v1';

function loadSavedAiChat() {
  try {
    const raw = localStorage.getItem(AI_CHAT_STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(-20) : [];
  } catch {
    return [];
  }
}

function saveAiChat(messages) {
  try {
    localStorage.setItem(AI_CHAT_STORAGE_KEY, JSON.stringify((messages || []).slice(-20)));
  } catch {}
}

const ui = {
  tab: 'vocab',
  vocabFilter: store.state.settings.track || 'all',
  vocabMode: 'context',
  cardFlipped: false,
  lastRatedQuality: null, // null | 0 | 1 | 2
  requeue: [], // [{ id, wait }] MaiMemo in-session consolidation queue
  currentWordId: null,
  quizAnswered: null,
  quizOptions: [],
  combo: 0,
  roundWords: [],
  roundComplete: false,
  roundNumber: 1,
  autoAdvanceTimer: null,
  spellingFeedback: null,
  spellingShowHint: false,
  rootSearch: '',
  rootKind: 'all',
  rootsSubMode: 'phonetics',
  slangSearch: '',
  slangTag: 'all',
  listenMode: 'free',
  listenFilter: store.state.settings.track || 'all',
  listenIndex: 0,
  listenPool: [],
  listenHint: false,
  listenResult: null,
  freeSentence: getDefaultFreeSentence(),
  freeListening: false,
  freeRecResult: null,
  shadowListening: false,
  shadowResult: null,
  activeRecognition: null,
  drawerOpen: false,
  readingFilter: 'all',
  activeArticleId: null,
  showZhInReader: true,
  isPlayingArticle: false,
  speakingParaIdx: -1,
  expandedGrammar: {},
  articleQuizAnswers: {},
  onlineArticles: getCachedOnlineArticles(getActiveLang()).articles,
  onlineLoading: false,
  onlineError: '',
  onlineTranslations: {},
  aiSubTab: 'chat',
  aiStatus: { checked: false, connected: false, models: [], qwenModels: [], error: '' },
  aiScenarioId: store.state.settings.track === 'daily' ? 'daily-cafe' : 'ielts-speaking',
  aiMessages: loadSavedAiChat(),
  aiInputDraft: '',
  aiVoiceMode: false,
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

// Lightweight XSS-safe Markdown formatter for AI replies (bold, inline code, headings)
function formatAiText(raw = '') {
  return escapeHtml(raw)
    .replace(/^###\s+(.+)$/gm, '<strong>$1</strong>')
    .replace(/^##\s+(.+)$/gm, '<strong>$1</strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code style="background:var(--surface-2);padding:1px 5px;border-radius:5px;font-size:0.9em;">$1</code>');
}

let pendingConfirmFn = null;
function openConfirmModal({ title, message, confirmLabel = '确定', danger = true, onConfirm }) {
  pendingConfirmFn = onConfirm;
  openModal(title, `
    <p style="margin:0 0 18px;font-size:14.5px;color:var(--text-secondary);line-height:1.6;">${escapeHtml(message)}</p>
    <div style="display:flex;gap:10px;justify-content:flex-end;">
      <button class="btn btn-sm" data-action="confirm-cancel">取消</button>
      <button class="btn btn-sm ${danger ? 'btn-danger' : 'btn-primary'}" data-action="confirm-ok">${escapeHtml(confirmLabel)}</button>
    </div>
  `);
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
  const { rate } = store.state.settings;
  speakText(text, { accent: getActiveSpeechLang(), rate, onEnd });
}

function syncHeaderAndTheme() {
  const { accent, theme, track } = store.state.settings;
  const lang = getActiveLang();
  document.documentElement.setAttribute('data-theme', theme);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#111113' : '#f7f7f5');
  if (pageKickerEl) {
    if (lang !== 'en' && LANG_PACKS[lang]) {
      pageKickerEl.textContent = `LEXIFLOW · ${LANG_PACKS[lang].kicker}`;
    } else {
      const trackLabel = track === 'ielts' ? '雅思 IELTS' : track === 'daily' ? '日常与俚语' : '雅思与日常';
      const accentLabel = accent === 'en-GB' ? '英音' : '美音';
      pageKickerEl.textContent = `LEXIFLOW · ${trackLabel} · ${accentLabel}`;
    }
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
  const labels = { all: '全部模式', ielts: '雅思模式', daily: '日常模式' };
  showToast(`已切换：${labels[track] || track}`);
  render();
}

function setTab(tab) {
  stopSpeaking();
  clearTimeout(ui.autoAdvanceTimer);
  ui.autoAdvanceTimer = null;
  ui.isPlayingArticle = false;
  ui.speakingParaIdx = -1;
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  document.body.classList.remove('keyboard-open');
  if (ui.drawerOpen) closeSettingsDrawer();
  if (!modalBackdrop.classList.contains('hidden')) closeModal();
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
    if (!ui.aiStatus.checked) refreshQwenStatus(false);
  }
  if (tab === 'reading' && navigator.onLine !== false && isOnlineCacheStale(getActiveLang()) && !ui.onlineLoading) {
    loadLiveArticles(false);
  }
  render();
  if (tab !== 'ai') window.scrollTo(0, 0);
}

function getAllArticles() {
  const l = getActiveLang();
  const builtins = l !== 'en' && LANG_PACKS[l] ? LANG_PACKS[l].articles : BUILTIN_ARTICLES;
  return [...ui.onlineArticles, ...builtins];
}

async function loadLiveArticles(force = false) {
  if (ui.onlineLoading) return;
  const lang = getActiveLang();
  ui.onlineLoading = true;
  ui.onlineError = '';
  if (ui.tab === 'reading') render();
  try {
    const res = await fetchOnlineArticles(force, lang);
    if (getActiveLang() === lang) {
      ui.onlineArticles = res.articles || [];
      if (res.error) ui.onlineError = res.error;
      else if (force) showToast(`已更新 ${ui.onlineArticles.length} 篇外刊长文`);
    }
  } catch (err) {
    ui.onlineError = err.message || '外刊拉取失败';
    if (force) showToast(ui.onlineError);
  } finally {
    ui.onlineLoading = false;
    if (ui.tab === 'reading') render();
  }
}

function speakExampleAudio(folder, id, text, rateOverride = null) {
  const rate = rateOverride ?? store.state.settings.rate;
  if (getActiveLang() !== 'en') {
    speakText(text, { accent: getActiveSpeechLang(), rate });
    return;
  }
  const url = `./audio/${folder}/${id}.mp3`;
  playAudioFile(url, {
    rate,
    onFail: () => speakText(text, { accent: getActiveSpeechLang(), rate })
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

async function openQwenWordDeepDive(wordObj, contextText = '') {
  const wordText = typeof wordObj === 'string' ? wordObj : wordObj.word;
  const modelLabel = getActiveModelLabel();
  openModal(
    `AI 精讲：${wordText}`,
    `<div style="padding:20px 0;text-align:center;color:var(--text-muted);">正在调用 <b>${escapeHtml(modelLabel)}</b> 生成解析...</div>`
  );
  try {
    const lang = getActiveLang();
    const langName = lang === 'ja' ? '日语' : lang === 'es' ? '西班牙语' : '英语';
    const ctxPrompt = contextText ? `\n该词出现在以下原句语境中，请重点解释它在这句话里的含义：\n"${contextText.slice(0, 360)}"\n` : '';
    const reply = await askAi({
      settings: store.state.settings,
      messages: [
        { role: 'system', content: `你是一位精通${langName}教学与地道口语的语言老师。请用清晰简洁的中文+${langName}结构回答，不要废话。` },
        { role: 'user', content: `请深度精讲${langName}词条 "${wordText}"：${ctxPrompt}\n1. 核心含义与构词/词根记忆联想\n2. 常见搭配与地道用法\n3. 1个自然例句（附中文）` }
      ],
      temperature: 0.6
    });
    store.logAiPractice();
    modalBodyEl.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:6px;">
        <span class="badge">${escapeHtml(modelLabel)}</span>
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(wordText)}">朗读单词</button>
      </div>
      <div class="ai-response-box" style="margin-top:0;">${formatAiText(reply)}</div>
    `;
  } catch (err) {
    modalBodyEl.innerHTML = `
      <div class="detail-section" style="margin-top:0;">
        <div style="font-weight:700;color:var(--danger);margin-bottom:6px;">暂未连接到 AI 模型</div>
        <div style="font-size:13.5px;">${escapeHtml(err.message)}</div>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin-top:12px;">
        请点击右上角设置按钮，配置 DeepSeek / 豆包 / Gemini / 通义千问的 API Key，或在电脑运行本地 Ollama。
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
  ui.spellingShowHint = false;
  prepareQuizOptions(next);
  if (store.state.settings.autoSpeak) speak(next.word);
}

function prepareQuizOptions(target) {
  if (!target) { ui.quizOptions = []; return; }
  const all = store.getAllVocab().filter((w) => w.id !== target.id);
  const shuffled = [...all].sort(() => Math.random() - 0.5).slice(0, 2);
  ui.quizOptions = [target, ...shuffled].sort(() => Math.random() - 0.5);
}

function recordRoundStep(word) {
  if (!word) return;
  if (!ui.roundWords.some((w) => w.id === word.id)) {
    ui.roundWords.push({ id: word.id, word: word.word, meaning: (word.meaningZh || '').split(/[；;，,]/)[0].slice(0, 14) });
  }
  if (ui.roundWords.length >= 5) {
    ui.roundComplete = true;
    store.addXp(25);
  }
}

function highlightTargetInSentence(sentence = '', word = '') {
  if (!sentence) return '';
  const escapedSent = escapeHtml(sentence);
  const cleanWord = String(word || '').trim();
  if (!cleanWord || cleanWord.length < 2) return escapedSent;
  const stem = cleanWord.length >= 5 && getActiveLang() === 'en' ? cleanWord.slice(0, cleanWord.length - 1) : cleanWord;
  const safeStem = stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = getActiveLang() === 'ja'
    ? new RegExp(`(${safeStem})`, 'g')
    : new RegExp(`(\\b${safeStem}[a-zA-ZÀ-ÖØ-öø-ÿ]*)`, 'gi');
  return escapedSent.replace(re, '<strong style="color:var(--text);text-decoration:underline;text-underline-offset:3px;">$1</strong>');
}

function renderEnglishGrammarHtml(sentence = '') {
  if (getActiveLang() !== 'en') return '';
  const notes = analyzeEnglishGrammar(sentence);
  if (!notes.length) return '';
  return `
    <div class="grammar-note">
      ${notes.map((n) => `<div><span class="grammar-tag">${escapeHtml(n.tag)}</span><span>${escapeHtml(n.note)}</span></div>`).join('')}
    </div>
  `;
}

function renderVocab() {
  const { due, unseen, queue } = store.getStudyQueue(ui.vocabFilter);
  const word = getCurrentVocabWord();
  const isSaved = word ? store.isInWordbook(word.id) : false;
  const stats = store.getStats();
  const lvl = store.getLevelInfo();
  const dailyPct = Math.min(100, Math.round((stats.todayTotal / Math.max(1, stats.dailyGoal)) * 100));

  const compactBar = `
    <div style="margin-bottom:12px;">
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
        ${[['context', '闯关'], ['flashcard', '闪卡'], ['spelling', '拼写']].map(([val, label]) => `<button class="pill ${ui.vocabMode === val ? 'active' : ''}" data-action="vocab-mode" data-val="${val}">${label}</button>`).join('')}
      </div>
      ${ui.vocabFilter === 'wordbook' || ui.vocabFilter === 'mistakes' ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;font-size:12.5px;color:var(--text-muted);"><span>${ui.vocabFilter === 'mistakes' ? '正在复习错题本' : '正在复习生词本'}</span><button class="text-action" style="color:var(--text);font-weight:600;" data-action="vocab-filter" data-val="${store.state.settings.track || 'all'}">返回全部词库</button></div>` : ''}
    </div>
  `;

  if (ui.roundComplete) {
    contentEl.innerHTML = `${compactBar}
      <div class="zen-card" style="justify-content:space-between;min-height:420px;">
        <div>
          <div class="zen-meta">
            <span>第 ${ui.roundNumber} 局通关 · +25 XP</span>
            <span>Lv.${lvl.level} ${escapeHtml(lvl.title)}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${lvl.pct}%"></div></div>
          <div style="text-align:center;padding:24px 0 18px;">
            <h2 style="margin:0 0 6px;font-size:24px;letter-spacing:-0.02em;">5 词轻松拿下</h2>
            <p style="margin:0;font-size:13.5px;color:var(--text-muted);">短局不累，立刻在真实对话里用出来才记得牢</p>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:20px;">
            ${ui.roundWords.map((rw) => `<button class="word-chip in-bank" data-action="speak-word" data-text="${escapeHtml(rw.word)}">${escapeHtml(rw.word)} <span style="opacity:0.65;font-weight:400;">${escapeHtml(rw.meaning)}</span></button>`).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="btn btn-primary btn-block" data-action="round-ai-story">用这 5 个词和 AI 实景聊 30 秒</button>
          <button class="btn btn-soft btn-block" data-action="round-next">再来一局（5 词 · 1 分钟）</button>
        </div>
      </div>
    `;
    return;
  }

  if (!word) {
    contentEl.innerHTML = `${compactBar}<div class="zen-card" style="justify-content:center;align-items:center;text-align:center;"><h3 style="margin:0 0 8px;">本组词池已学完</h3><p style="color:var(--text-muted);margin:0 0 18px;font-size:13.5px;">切回全部词库继续探索吧</p><button class="btn btn-primary" data-action="vocab-filter" data-val="all">返回全部词库</button></div>`;
    return;
  }

  const mem = store.getWordMemoryInfo(word.id);
  const { accent } = store.state.settings;
  const lang = getActiveLang();
  const activePhon = lang !== 'en'
    ? (word.phoneticUK || '')
    : (accent === 'en-US' ? (word.phoneticUS || word.phoneticUK || '') : (word.phoneticUK || word.phoneticUS || ''));
  const accentTag = lang === 'ja' ? '日' : lang === 'es' ? '西' : (accent === 'en-US' ? '美' : '英');
  const roundDotsHtml = `<div class="round-dots">${[0, 1, 2, 3, 4].map((i) => `<span class="round-dot ${i < ui.roundWords.length ? 'done' : i === ui.roundWords.length ? 'current' : ''}"></span>`).join('')}</div>`;
  let bodyHtml = '';

  if (ui.vocabMode === 'context') {
    if (!ui.quizOptions.length) prepareQuizOptions(word);
    const shortGloss = (raw = '') => String(raw).replace(/^[a-z]+\.(?:\/[a-z]+\.)?\s*/i, '').split(/[；;]/)[0].slice(0, 26);
    bodyHtml = `
      <div class="zen-card" style="min-height:440px;">
        <div>
          <div class="zen-meta">
            ${roundDotsHtml}
            <div style="display:flex;align-items:center;gap:10px;">
              ${ui.combo >= 2 ? `<span style="font-size:12px;font-weight:700;color:var(--text);">连击 ×${ui.combo}</span>` : `<span style="font-size:12px;color:var(--text-muted);">Lv.${lvl.level}</span>`}
              <button class="icon-btn" data-action="toggle-wordbook" data-id="${word.id}" title="收藏" style="color:${isSaved ? 'var(--primary)' : 'var(--text-muted)'};font-size:18px;">${isSaved ? '★' : '☆'}</button>
            </div>
          </div>

          <div style="padding:18px 0 14px;text-align:center;">
            <h2 class="word-main" style="font-size:34px;" data-action="speak-word" data-text="${escapeHtml(word.word)}">${escapeHtml(word.word)}</h2>
            <div class="zen-phonetic" style="margin-top:8px;">
              <button class="phon-btn" data-action="speak-word" data-text="${escapeHtml(word.word)}">${accentTag} ${escapeHtml(activePhon || '发音')}</button>
            </div>
            ${word.exampleEn ? `<p class="zen-hint-sentence" style="margin-top:14px;" data-action="speak-example" data-id="${word.id}" data-text="${escapeHtml(word.exampleEn)}">${highlightTargetInSentence(word.exampleEn, word.word)}</p>` : ''}
          </div>

          <div class="quiz-options-stack">
            ${ui.quizOptions.map((opt) => {
              let cls = 'quiz-option';
              if (ui.quizAnswered) {
                if (opt.id === word.id) cls += ' correct';
                else if (opt.id === ui.quizAnswered) cls += ' wrong';
              }
              return `<button class="${cls}" data-action="quiz-choose" data-id="${opt.id}" ${ui.quizAnswered ? 'disabled' : ''}>${escapeHtml(shortGloss(opt.meaningZh))}</button>`;
            }).join('')}
          </div>

          ${!ui.quizAnswered ? `
            <div style="text-align:center;margin-top:10px;">
              <button class="text-action" data-action="quiz-choose" data-id="__skip__">不确定 · 直接看巧记</button>
            </div>
          ` : `
            ${word.root ? `<div class="zen-section" style="margin-top:14px;"><div class="section-kicker"><span>词根巧记</span></div><div style="font-size:13.5px;color:var(--text-secondary);line-height:1.6;">${escapeHtml(word.root)}</div></div>` : ''}
            ${word.exampleZh ? `<div style="font-size:13px;color:var(--text-muted);margin-top:8px;">${escapeHtml(word.exampleZh)}</div>` : ''}
            ${renderEnglishGrammarHtml(word.exampleEn)}
            <div style="display:flex;gap:8px;margin-top:14px;">
              <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(word.word)}">AI 精讲</button>
              <button class="btn btn-primary" style="flex:1;" data-action="vocab-next">下一个</button>
            </div>
          `}
        </div>
      </div>
    `;
  } else if (ui.vocabMode === 'flashcard') {
    bodyHtml = `
      <div class="zen-card">
        <div>
          <div class="zen-meta">
            <span>今日 ${stats.todayTotal}/${stats.dailyGoal} · Lv.${lvl.level}${mem.retentionPct ? ` · 记忆 ${mem.retentionPct}%` : ''}</span>
            <button class="icon-btn" data-action="toggle-wordbook" data-id="${word.id}" title="收藏" style="color:${isSaved ? 'var(--primary)' : 'var(--text-muted)'};font-size:18px;">${isSaved ? '★' : '☆'}</button>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${dailyPct}%"></div></div>

          ${!ui.cardFlipped ? `
            <div class="zen-hero">
              <h2 class="word-main" data-action="speak-word" data-text="${escapeHtml(word.word)}">${escapeHtml(word.word)}</h2>
              <div class="zen-phonetic">
                <button class="phon-btn" data-action="speak-word" data-text="${escapeHtml(word.word)}">${accentTag} ${escapeHtml(activePhon || '发音')}</button>
              </div>
              ${word.exampleEn ? `<p class="zen-hint-sentence" data-action="speak-example" data-id="${word.id}" data-text="${escapeHtml(word.exampleEn)}">${highlightTargetInSentence(word.exampleEn, word.word)}</p>` : ''}
            </div>
          ` : `
            <div class="zen-hero compact">
              <div style="display:flex;align-items:baseline;justify-content:space-between;gap:8px;">
                <h2 class="word-main" style="font-size:30px;" data-action="speak-word" data-text="${escapeHtml(word.word)}">${escapeHtml(word.word)}</h2>
                <button class="text-action" style="color:var(--primary);font-weight:600;" data-action="qwen-word" data-word="${escapeHtml(word.word)}">AI 精讲</button>
              </div>
              <div class="zen-phonetic" style="justify-content:flex-start;margin-top:8px;">
                <button class="phon-btn" data-action="speak-word" data-text="${escapeHtml(word.word)}">${accentTag} ${escapeHtml(activePhon || '发音')}</button>
              </div>
            </div>

            <div class="zen-section">
              <div class="section-kicker"><span>释义</span></div>
              ${formatMeaningHtml(word.meaningZh, word.pos)}
            </div>

            ${word.root ? `
              <div class="zen-section">
                <div class="section-kicker"><span>词根助记</span></div>
                <div style="font-size:13.5px;color:var(--text-secondary);line-height:1.65;">${escapeHtml(word.root)}</div>
              </div>
            ` : ''}

            ${word.exampleEn ? `
              <div class="zen-section" style="cursor:pointer;" data-action="speak-example" data-id="${word.id}" data-text="${escapeHtml(word.exampleEn)}">
                <div class="section-kicker"><span>例句（点击朗读）</span></div>
                <div style="font-size:14.5px;color:var(--text);line-height:1.65;">${escapeHtml(word.exampleEn)}</div>
                <div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(word.exampleZh || '')}</div>
                ${renderEnglishGrammarHtml(word.exampleEn)}
              </div>
            ` : ''}
          `}
        </div>

        <div>
          ${!ui.cardFlipped ? `
            <div class="maimemo-actions">
              <button class="mm-btn mm-forgot" data-action="mm-rate" data-q="0"><span>不认识</span><small>看释义</small></button>
              <button class="mm-btn mm-vague" data-action="mm-rate" data-q="1"><span>模糊</span><small>看释义</small></button>
              <button class="mm-btn mm-know" data-action="mm-rate" data-q="2"><span>认识</span><small>直接下一个</small></button>
            </div>
          ` : `
            <div style="display:flex;gap:10px;margin-top:12px;">
              <button class="btn btn-primary" style="flex:1;padding:12px;" data-action="vocab-next">下一个</button>
            </div>
          `}
        </div>
      </div>
    `;
  } else {
    bodyHtml = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;">
          <span style="font-size:12.5px;color:var(--text-muted);">根据释义拼写单词</span>
          <button class="phon-btn" data-action="speak-word" data-text="${escapeHtml(word.word)}">听发音</button>
        </div>
        <div style="margin-bottom:14px;">${formatMeaningHtml(word.meaningZh, word.pos)}</div>
        ${word.root ? (ui.spellingShowHint
          ? `<div class="root-box" style="margin:0 0 14px;"><div class="detail-label">词根提示</div><div style="font-size:13.5px;">${escapeHtml(word.root)}</div></div>`
          : `<div style="margin-bottom:14px;"><button class="text-action" style="color:var(--text-secondary);text-decoration:underline;" data-action="spelling-show-hint">词根提示</button></div>`
        ) : ''}
        <form id="spelling-form" style="display:flex;gap:8px;flex-wrap:wrap;">
          <input class="text-input" id="spelling-input" value="${escapeHtml(ui.spellingFeedback ? ui.spellingFeedback.typed : '')}" ${ui.spellingFeedback ? 'readonly' : ''} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="输入拼写（首字符：${escapeHtml(word.word[0])}...）" style="flex:1;min-width:180px;" />
          <button class="btn btn-primary" type="submit">${ui.spellingFeedback ? '下一个' : '核对'}</button>
        </form>
        ${ui.spellingFeedback ? `
          <div class="detail-section" style="margin-top:14px;">
            <div style="font-weight:700;color:${ui.spellingFeedback.ok ? 'var(--success)' : 'var(--danger)'};">${ui.spellingFeedback.ok ? '拼写正确' : `正确拼写：${escapeHtml(word.word)}`}</div>
            ${!ui.spellingFeedback.ok && ui.spellingFeedback.typed ? `<div style="font-size:13px;color:var(--text-muted);margin-top:4px;">你输入的是：${escapeHtml(ui.spellingFeedback.typed)}</div>` : ''}
          </div>
        ` : ''}
      </div>
    `;
  }

  contentEl.innerHTML = compactBar + bodyHtml;
}

function buildRootsListHtml() {
  const q = ui.rootSearch.trim().toLowerCase();
  const list = getActiveRoots().filter((r) => {
    return (
      !q ||
      r.root.toLowerCase().includes(q) ||
      r.meaning.toLowerCase().includes(q) ||
      (r.formula || '').toLowerCase().includes(q) ||
      r.words.some((w) => w.toLowerCase().includes(q))
    );
  });
  if (!list.length) return `<div class="card" style="text-align:center;padding:30px;color:var(--text-muted);">未找到匹配的词根或派生词</div>`;
  return `
    <div class="roots-grid">
      ${list.map((r) => `
        <div class="card" style="display:flex;flex-direction:column;gap:8px;padding:16px 18px;">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
            <strong style="font-size:18px;color:var(--primary);">${escapeHtml(r.root)}</strong>
            <span style="font-size:11.5px;color:var(--text-muted);">${escapeHtml(r.origin)}</span>
          </div>
          <div style="font-size:14.5px;font-weight:600;color:var(--text);">${escapeHtml(r.meaning)}</div>
          ${r.formula ? `<div style="font-size:12px;color:var(--text-muted);">${escapeHtml(r.formula)}</div>` : ''}
          <div style="margin-top:4px;">
            <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:6px;">派生词汇</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${r.words.map((w) => {
                const found = store.findWordByText(w);
                const gloss = found ? found.meaningZh.replace(/^[a-z]+\.\s*/i, '').split(/[；;，,（(]/)[0].slice(0, 6) : '';
                return `<button class="word-chip ${found ? 'in-bank' : ''}" data-action="lookup-word" data-word="${escapeHtml(w)}">${escapeHtml(w)}${gloss ? ` <span style="opacity:0.7;font-weight:400;">${escapeHtml(gloss)}</span>` : ''}</button>`;
              }).join('')}
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function buildPhoneticsHtml() {
  const lang = getActiveLang();
  const data = PHONETICS_DATA[lang] || PHONETICS_DATA.en;
  return `
    <div style="font-size:12.5px;color:var(--text-muted);margin-bottom:12px;">${escapeHtml(data.subtitle)}</div>
    ${data.groups.map((grp) => `
      <div class="phon-group-title">${escapeHtml(grp.name)}</div>
      ${grp.kanaGrid ? `
        <div class="kana-grid">
          ${grp.kanaGrid.flat().map((cell) => {
            if (!cell) return `<div class="kana-cell empty"></div>`;
            const [hira, kata, romaji] = cell.split(' ');
            return `<button class="kana-cell" data-action="speak-word" data-text="${escapeHtml(hira)}"><b>${escapeHtml(hira)}</b><small>${escapeHtml(kata)} · ${escapeHtml(romaji)}</small></button>`;
          }).join('')}
        </div>
      ` : ''}
      ${grp.items && grp.items.length ? `
        <div class="phon-list">
          ${grp.items.map((it) => `
            <div class="phon-row">
              <button class="phon-sym" data-action="speak-word" data-text="${escapeHtml(it.sample)}">${escapeHtml(it.sym)}</button>
              <div class="phon-body">
                <div class="phon-tip">${escapeHtml(it.tip)}</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${it.words.map((w) => `<button class="word-chip" data-action="speak-word" data-text="${escapeHtml(w)}">${escapeHtml(w)}</button>`).join('')}
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    `).join('')}
  `;
}

function renderRoots() {
  const lang = getActiveLang();
  const phonLabel = lang === 'ja' ? '五十音基础' : lang === 'es' ? '拼读基础' : '音标基础';
  const rootLabel = lang === 'ja' ? '汉字构词' : lang === 'es' ? '同源词根' : '词根派生';
  contentEl.innerHTML = `
    <div style="margin-bottom:12px;">
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
        <button class="pill ${ui.rootsSubMode === 'phonetics' ? 'active' : ''}" data-action="roots-submode" data-val="phonetics">${phonLabel}</button>
        <button class="pill ${ui.rootsSubMode === 'roots' ? 'active' : ''}" data-action="roots-submode" data-val="roots">${rootLabel}</button>
      </div>
    </div>
    ${ui.rootsSubMode === 'phonetics'
      ? buildPhoneticsHtml()
      : `<div style="margin-bottom:14px;">
           <input class="text-input" id="root-search-input" value="${escapeHtml(ui.rootSearch)}" placeholder="搜索词根、词缀或派生词（共 ${getActiveRoots().length} 组）" />
         </div>
         <div id="roots-results-host">${buildRootsListHtml()}</div>`
    }
  `;
}

function buildSlangListHtml() {
  const q = ui.slangSearch.trim().toLowerCase();
  const list = getActiveSlang().filter((s) =>
    !q ||
    s.expr.toLowerCase().includes(q) ||
    s.meaningZh.toLowerCase().includes(q) ||
    s.exampleEn.toLowerCase().includes(q)
  );
  if (!list.length) return `<div class="card" style="text-align:center;padding:30px;color:var(--text-muted);">未找到匹配的俚语</div>`;
  const speakerSvg = `<svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  return `
    <div class="word-list">
      ${list.map((s) => `
        <div class="word-card-clean">
          <div class="word-card-main" data-action="lookup-slang" data-id="${s.id}">
            <div class="word-card-title">${escapeHtml(s.expr)}</div>
            <div class="word-card-sub">
              <span>${escapeHtml(s.meaningZh)}</span>
            </div>
          </div>
          <div class="word-card-right">
            <div class="word-card-actions">
              <button class="speaker-circle" data-action="speak-word" data-text="${escapeHtml(s.expr)}" title="朗读">${speakerSvg}</button>
              <button class="text-action" data-action="save-slang-to-wb" data-id="${s.id}">收藏</button>
            </div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function renderSlang() {
  contentEl.innerHTML = `
    <div style="margin-bottom:14px;"><input class="text-input" id="slang-search-input" value="${escapeHtml(ui.slangSearch)}" placeholder="搜索俚语或中文含义" /></div>
    <div id="slang-results-host">${buildSlangListHtml()}</div>
  `;
}

function ensureListenPool() {
  const lang = getActiveLang();
  let pool = store.getAllVocab().filter((w) => w.exampleEn);
  if (ui.listenFilter === 'ielts') pool = pool.filter((w) => w.category === 'ielts');
  else if (ui.listenFilter === 'daily') pool = pool.filter((w) => w.category === 'daily');
  else if (ui.listenFilter === 'mistakes') pool = pool.filter((w) => store.state.mistakes.includes(w.id));

  if (!ui.listenPool.length || ui.listenPool._filter !== ui.listenFilter || ui.listenPool._lang !== lang) {
    ui.listenPool = pool;
    ui.listenPool._filter = ui.listenFilter;
    ui.listenPool._lang = lang;
    ui.listenIndex = 0;
  }
  if (!ui.listenPool.length) return null;
  if (ui.listenIndex >= ui.listenPool.length) ui.listenIndex = 0;
  return ui.listenPool[ui.listenIndex];
}

function stripDiacritics(s) {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function compareTextWords(target, input) {
  const lang = getActiveLang();
  if (lang === 'ja') {
    const cleanJa = (s) => String(s || '').replace(/[\s。、，．,.!?！？「」『』（）()・〜ー]/g, '');
    const tChars = Array.from(cleanJa(target));
    const iStr = cleanJa(input);
    let matches = 0;
    const html = tChars.map((ch) => {
      const ok = iStr.includes(ch);
      if (ok) matches += 1;
      return `<span class="${ok ? 'diff-ok' : 'diff-miss'}">${escapeHtml(ch)}</span>`;
    }).join('');
    const score = tChars.length ? Math.round((matches / tChars.length) * 100) : 0;
    return { html, score };
  }

  const norm = (s) => String(s || '')
    .toLowerCase()
    .replace(/[^a-zA-ZÀ-ÖØ-öø-ÿ0-9'\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const tWords = norm(target);
  const iWords = norm(input).map(stripDiacritics);
  let matches = 0;
  const html = tWords.map((tw, idx) => {
    const baseTw = stripDiacritics(tw);
    const ok = iWords[idx] === baseTw || iWords.includes(baseTw);
    if (ok) matches += 1;
    return `<span class="${ok ? 'diff-ok' : 'diff-miss'}">${escapeHtml(tw)}</span>`;
  }).join(' ');
  const score = tWords.length ? Math.round((matches / tWords.length) * 100) : 0;
  return { html, score };
}

function renderListening() {
  const item = ensureListenPool();
  const micSvg = `<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>`;
  const speakerSvg = `<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;

  const topControls = `
    <div style="margin-bottom:14px;">
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
        <button class="pill ${ui.listenMode === 'free' ? 'active' : ''}" data-action="listen-mode" data-val="free">自由朗读与识别</button>
        <button class="pill ${ui.listenMode !== 'free' ? 'active' : ''}" data-action="listen-mode" data-val="sentence">听写练习</button>
      </div>
    </div>
  `;

  if (ui.listenMode === 'free') {
    contentEl.innerHTML = `
      ${topControls}
      <div class="card">
        <textarea class="textarea" id="free-sentence-input" rows="5" style="border:none;padding:4px 2px;font-size:16px;line-height:1.65;resize:none;" placeholder="输入任意外语句子，或点下方「语音识别」直接开口说...">${escapeHtml(ui.freeSentence)}</textarea>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);">
          <div style="display:flex;gap:10px;flex:1;">
            <button class="btn btn-primary" style="flex:1;" data-action="free-speak">${speakerSvg}<span>朗读</span></button>
            <button class="btn btn-soft" style="flex:1;" data-action="free-rec-start">${micSvg}<span>${ui.freeListening ? '聆听中...' : '语音识别'}</span></button>
          </div>
          ${ui.freeSentence ? `<button class="text-action" data-action="free-clear">清空</button>` : ''}
        </div>
        ${renderEnglishGrammarHtml(ui.freeSentence)}
        ${ui.freeRecResult ? `
          <div class="detail-section" style="margin-top:14px;">
            <div class="detail-label">识别结果${ui.freeRecResult.score !== null ? ` · 匹配度 ${ui.freeRecResult.score}%` : ''}</div>
            <div style="font-size:15px;font-weight:600;margin-bottom:6px;">${escapeHtml(ui.freeRecResult.transcript)}</div>
            ${ui.freeRecResult.html ? `<div style="font-size:14px;line-height:1.7;">${ui.freeRecResult.html}</div>` : ''}
            <div style="margin-top:8px;display:flex;gap:12px;">
              <button class="text-action" style="color:var(--primary);" data-action="speak-word" data-text="${escapeHtml(ui.freeRecResult.transcript)}">回听</button>
              <button class="text-action" style="color:var(--primary);" data-action="free-ai-polish">让 AI 润色 →</button>
            </div>
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  if (!item) {
    contentEl.innerHTML = `${topControls}<div class="card" style="text-align:center;padding:36px;">暂无练习内容</div>`;
    return;
  }

  const targetText = item.exampleEn;
  contentEl.innerHTML = `
    ${topControls}
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
        <span style="font-size:12.5px;color:var(--text-muted);">第 ${ui.listenIndex + 1} / ${ui.listenPool.length} 句</span>
        <button class="text-action" data-action="listen-toggle-hint">${ui.listenHint ? '隐藏提示' : '查看提示'}</button>
      </div>
      <div style="display:flex;gap:10px;margin-bottom:14px;">
        <button class="btn btn-primary" style="flex:1;" data-action="speak-example" data-id="${item.id}" data-text="${escapeHtml(targetText)}">${speakerSvg}<span>播放句子</span></button>
        <button class="btn" data-action="listen-next">下一句</button>
      </div>
      ${ui.listenHint ? `<div class="detail-section" style="margin:0 0 14px;"><div style="font-size:14px;font-weight:600;">${escapeHtml(item.exampleZh)}</div></div>` : ''}
      <form id="dictation-form">
        <textarea class="textarea" id="dictation-input" rows="3" ${ui.listenResult ? 'readonly' : ''} placeholder="输入听到的句子...">${escapeHtml(ui.listenResult ? ui.listenResult.typed : '')}</textarea>
        <div style="margin-top:10px;">
          <button class="btn ${ui.listenResult ? 'btn-primary' : 'btn-soft'} btn-block" type="submit">${ui.listenResult ? '下一句' : '核对'}</button>
        </div>
      </form>
      ${ui.listenResult ? `
        <div class="detail-section" style="margin-top:14px;">
          <div style="font-weight:700;margin-bottom:6px;color:${ui.listenResult.score >= 85 ? 'var(--success)' : 'var(--warning)'};">${ui.listenResult.score === 100 ? '完全正确' : `准确率 ${ui.listenResult.score}%`}</div>
          <div style="font-size:14.5px;line-height:1.6;">${ui.listenResult.html}</div>
          <div style="font-size:13px;color:var(--text-muted);margin-top:6px;">${escapeHtml(item.exampleZh)}</div>
        </div>
      ` : ''}
    </div>
  `;
}

function getSlangPatterns() {
  const lang = getActiveLang();
  return getActiveSlang()
    .map((s) => {
      const baseExpr = s.expr.split(/\s*\/\s*|\s*\(/)[0].trim();
      const escaped = baseExpr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = lang === 'ja' ? new RegExp(escaped, 'g') : new RegExp(`(?:^|(?<=[^A-Za-zÀ-ÖØ-öø-ÿ]))${escaped}(?=$|[^A-Za-zÀ-ÖØ-öø-ÿ])`, 'gi');
      return { id: s.id, expr: baseExpr, re };
    })
    .filter((p) => (lang === 'ja' ? p.expr.length >= 2 : p.expr.length >= 4))
    .sort((a, b) => b.expr.length - a.expr.length);
}

function findArticleSlangs(art) {
  const full = art.paragraphs.map((p) => p.en).join(' ');
  const found = [];
  const activeSlangs = getActiveSlang();
  for (const p of getSlangPatterns()) {
    p.re.lastIndex = 0;
    if (p.re.test(full)) {
      const obj = activeSlangs.find((s) => s.id === p.id);
      if (obj && !found.some((x) => x.id === obj.id)) found.push(obj);
    }
  }
  return found;
}

function tokenizeWordsOnly(segment) {
  const lang = getActiveLang();
  if (lang === 'ja') {
    // Highlight known Japanese vocab longest-first, then make 2+ char Kanji/Katakana compounds clickable
    const jaVocab = [...store.getAllVocab()].sort((a, b) => b.word.length - a.word.length);
    const holders = [];
    let work = segment;
    for (const v of jaVocab) {
      if (v.word.length < 2 || !work.includes(v.word)) continue;
      const escaped = v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      work = work.replace(new RegExp(escaped, 'g'), (m) => {
        const idx = holders.length;
        holders.push(`<span class="clickable-word known-vocab" data-action="lookup-word" data-word="${escapeHtml(m)}">${escapeHtml(m)}</span>`);
        return `@@JAV_${idx}@@`;
      });
    }
    return work.split(/(@@JAV_\d+@@)/g).map((part) => {
      const m = part.match(/^@@JAV_(\d+)@@$/);
      if (m) return holders[Number(m[1])];
      return escapeHtml(part).replace(/([\u4e00-\u9faf\u30a0-\u30ffー]{2,})/g, (tok) =>
        `<span class="clickable-word" data-action="lookup-word" data-word="${tok}">${tok}</span>`
      );
    }).join('');
  }

  return segment.replace(/([A-Za-zÀ-ÖØ-öø-ÿ’'-]+)/g, (token) => {
    const clean = token.replace(/^[^A-Za-zÀ-ÖØ-öø-ÿ]+|[^A-Za-zÀ-ÖØ-öø-ÿ]+$/g, '');
    if (!clean) return escapeHtml(token);
    const known = store.findWordByText(clean);
    return `<span class="${known ? 'clickable-word known-vocab' : 'clickable-word'}" data-action="lookup-word" data-word="${escapeHtml(clean)}">${escapeHtml(token)}</span>`;
  });
}

function tokenizeParagraph(text) {
  const placeholders = [];
  let work = text;
  for (const p of getSlangPatterns()) {
    p.re.lastIndex = 0;
    work = work.replace(p.re, (match) => {
      const idx = placeholders.length;
      placeholders.push(`<span class="clickable-slang" data-action="lookup-slang" data-id="${p.id}" title="点击查看地道表达解析">${escapeHtml(match)}</span>`);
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
  const s = getActiveSlang().find((x) => x.id === slangId);
  if (!s) return;
  speak(s.expr);
  openModal(s.expr, `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
      <span class="badge">${escapeHtml(s.tag)}</span>
      <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(s.expr)}">读短语</button>
      <button class="btn btn-sm" data-action="speak-slang-ex" data-id="${s.id}" data-text="${escapeHtml(s.exampleEn)}">读例句</button>
      <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(s.expr)}">AI 精讲</button>
    </div>
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">真实含义</div><div style="font-weight:600;font-size:15.5px;">${escapeHtml(s.meaningZh)}</div></div>
    <div class="root-box"><div class="detail-label">字面来源</div><div style="font-size:13.5px;">${escapeHtml(s.literal)}</div></div>
    <div class="detail-section"><div class="detail-label">地道例句</div><div style="font-size:14.5px;font-weight:500;">${escapeHtml(s.exampleEn)}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(s.exampleZh)}</div></div>
    <p style="font-size:13px;color:var(--text-muted);margin:10px 0 14px;">${escapeHtml(s.usageTip)}</p>
    <button class="btn btn-primary btn-block" data-action="save-slang-to-wb" data-id="${s.id}">存入生词本复习</button>
  `);
}

function renderReading() {
  const allArts = getAllArticles();
  if (ui.activeArticleId) {
    const art = allArts.find((a) => a.id === ui.activeArticleId);
    if (!art) { ui.activeArticleId = null; return renderReading(); }
    const isRead = store.state.readArticles.includes(art.id);
    const fontSize = store.state.settings.readerFontSize || 'md';

    contentEl.innerHTML = `
      <div class="toolbar">
        <button class="btn btn-sm" data-action="reading-back">← 返回</button>
        <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
          <button class="btn btn-sm" data-action="reading-toggle-zh">${ui.showZhInReader ? '隐藏中文' : '显示中文'}</button>
          <button class="btn btn-sm btn-soft" data-action="reading-play-all">${ui.isPlayingArticle ? '停止朗读' : '朗读全文'}</button>
          <button class="btn btn-sm ${isRead ? '' : 'btn-primary'}" data-action="reading-mark-done" data-id="${art.id}">${isRead ? '已读' : '打卡'}</button>
        </div>
      </div>
      <div class="card reader-size-${fontSize}">
        <span class="badge">${escapeHtml(art.tag)} · ${escapeHtml(art.readTime)}</span>
        <h2 style="margin:10px 0 4px;">${escapeHtml(art.title)}</h2>
        <p style="margin:0 0 12px;color:var(--text-muted);font-size:13.5px;">${escapeHtml(art.titleZh)} · 点击任意单词查词发音</p>
        ${art.keyWords && art.keyWords.length ? `
          <div class="detail-section" style="margin:0 0 14px;padding:10px 12px;">
            <div class="detail-label" style="margin-bottom:6px;">核心词汇</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${findArticleSlangs(art).map((s) => `<button class="word-chip" data-action="lookup-slang" data-id="${s.id}">${escapeHtml(s.expr)}</button>`).join('')}
              ${art.keyWords.map((kw) => `<button class="word-chip in-bank" data-action="lookup-word" data-word="${escapeHtml(kw)}">${escapeHtml(kw)}</button>`).join('')}
            </div>
          </div>
        ` : ''}
        ${art.paragraphs.map((p, idx) => {
          const tKey = `${art.id}-${idx}`;
          const zhText = p.zh || ui.onlineTranslations[tKey] || '';
          const isSpeaking = ui.speakingParaIdx === idx;
          const isEn = getActiveLang() === 'en';
          const showGram = isEn && Boolean(ui.expandedGrammar[tKey]);
          const gramHtml = showGram ? renderEnglishGrammarHtml(p.en) : '';
          return `
            <div class="reader-paragraph ${isSpeaking ? 'speaking' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                <span style="font-size:12px;color:var(--text-muted);">段落 ${idx + 1}${isSpeaking ? ' · 正在朗读' : ''}</span>
                <div style="display:flex;gap:10px;align-items:center;">
                  ${isEn ? `<button class="text-action" data-action="toggle-para-grammar" data-key="${tKey}">${showGram ? '收起语法' : '语法'}</button>` : ''}
                  ${!zhText ? `<button class="text-action" data-action="translate-para" data-key="${tKey}" data-text="${escapeHtml(p.en)}">AI 翻译</button>` : ''}
                  <button class="text-action" data-action="speak-para" data-idx="${idx}" data-text="${escapeHtml(p.en)}">${isSpeaking ? '停止' : '朗读本段'}</button>
                </div>
              </div>
              <p class="reader-en">${tokenizeParagraph(p.en)}</p>
              ${ui.showZhInReader && zhText ? `<p class="reader-zh">${escapeHtml(zhText)}</p>` : ''}
              ${gramHtml}
            </div>
          `;
        }).join('')}
        ${art.quiz && art.quiz.length ? `
          <div class="detail-section" style="margin-top:20px;">
            <div class="detail-label">阅读自测</div>
            ${art.quiz.map((qItem, qIdx) => {
              const key = `${art.id}-${qIdx}`;
              const picked = ui.articleQuizAnswers[key];
              return `
                <div style="margin-top:12px;">
                  <div style="font-weight:600;font-size:14.5px;margin-bottom:8px;">Q${qIdx + 1}. ${escapeHtml(qItem.q)}</div>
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
                  ${picked !== undefined ? `<div style="margin-top:8px;font-size:13px;color:var(--text-muted);">解析：${escapeHtml(qItem.explanation)}</div>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        ` : ''}
      </div>
    `;
    return;
  }

  const lang = getActiveLang();
  const examTabLbl = lang === 'ja' ? 'JLPT' : lang === 'es' ? 'DELE' : '雅思';
  const filter = ['online', 'ielts', 'daily', 'all'].includes(ui.readingFilter) ? ui.readingFilter : 'all';
  const filtered = allArts.filter((a) => filter === 'all' || a.category === filter);

  contentEl.innerHTML = `
    <div style="margin-bottom:12px;">
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr);">
        <button class="pill ${filter === 'online' ? 'active' : ''}" data-action="reading-filter" data-val="online">外刊</button>
        <button class="pill ${filter === 'ielts' ? 'active' : ''}" data-action="reading-filter" data-val="ielts">${examTabLbl}</button>
        <button class="pill ${filter === 'daily' ? 'active' : ''}" data-action="reading-filter" data-val="daily">日常</button>
        <button class="pill ${filter === 'all' ? 'active' : ''}" data-action="reading-filter" data-val="all">全部</button>
      </div>
    </div>
    ${filter === 'online' || filter === 'all' ? `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:12.5px;color:var(--text-muted);">
        <span>${ui.onlineLoading ? '正在联网抓取最新长文...' : ui.onlineArticles.length ? `已缓存 ${ui.onlineArticles.length} 篇联网文章（离线可读）` : (ui.onlineError || '联网后自动抓取原版长文')}</span>
        <button class="text-action" style="color:var(--text);font-weight:600;" data-action="refresh-online-articles">${ui.onlineLoading ? '加载中' : '刷新外刊'}</button>
      </div>
    ` : ''}
    ${filtered.length === 0 ? `
      <div class="card" style="text-align:center;padding:36px 16px;">
        <p style="margin:0 0 14px;color:var(--text-muted);">${ui.onlineLoading ? '正在获取最新英文外刊，请稍候...' : '暂无联网文章，点击下方立即抓取'}</p>
        <button class="btn btn-primary" data-action="refresh-online-articles">获取最新外刊</button>
      </div>
    ` : `
      <div class="article-grid">
        ${filtered.map((art) => {
          const done = store.state.readArticles.includes(art.id);
          return `
            <div class="card article-card" data-action="open-article" data-id="${art.id}">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
                  <span class="badge">${escapeHtml(art.tag)}</span>
                  <span style="font-size:12px;color:var(--text-muted);">${done ? '已读' : art.readTime}</span>
                </div>
                <h3 style="margin:0 0 5px;font-size:16.5px;line-height:1.4;">${escapeHtml(art.title)}</h3>
                <div style="font-size:13.5px;color:var(--text-secondary);margin-bottom:6px;">${escapeHtml(art.titleZh)}</div>
                <p style="margin:0;font-size:12.5px;color:var(--text-muted);">${escapeHtml(art.summary)}</p>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `}
  `;
}

function renderAiTutor() {
  const s = store.state.settings;
  const lang = getActiveLang();
  const provider = s.aiProvider || 'deepseek';
  const hasKey = provider === 'ollama' ? true : Boolean(getProviderKey(s, provider));
  const modelLabel = getActiveModelLabel();

  const speakerIco = `<svg class="ico ico-sm" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;
  const copyIco = `<svg class="ico ico-sm" viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const micIco = `<svg class="ico ico-sm" viewBox="0 0 24 24"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/></svg>`;
  const voiceWaveIco = `<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 9.5a3.5 3.5 0 0 1 0 5"/><path d="M12.5 7.5a6.5 6.5 0 0 1 0 9"/></svg>`;
  const keyboardIco = `<svg class="ico" viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="6" y1="10" x2="6.01" y2="10"/><line x1="10" y1="10" x2="10.01" y2="10"/><line x1="14" y1="10" x2="14.01" y2="10"/><line x1="18" y1="10" x2="18.01" y2="10"/><line x1="7" y1="15" x2="17" y2="15"/></svg>`;
  const sendIco = `<svg class="ico" viewBox="0 0 24 24"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`;

  const missions = lang === 'ja' ? [
    { title: '东京点单挑战', desc: '少冰、换燕麦奶、顺便问 Wi-Fi', prompt: '我们来玩30秒真实挑战：你在东京咖啡馆当店员，我来点单并提两个小要求（少冰/燕麦奶）。请你用简短自然的日语开场，每次只说1-2句，并顺便温柔纠正我的一处表达。' },
    { title: '迷路问路实战', desc: '找不到地铁出口，向路人求助', prompt: '30秒实战：你是涩谷街头热心路人，我找不到去机场的电车换乘口。请用简短日语回应，每次1-2句。' },
    { title: '日语吐槽减压', desc: '用简单日语聊聊今天遇到的烦心事', prompt: '请用轻松朋友的语气和我用日语闲聊，问我今天过得怎么样。每次回复不超过2句，附一句简短中文地道表达提示。' },
    { title: '一键升级我写的句子', desc: '把中式日语改成母语者说法', prompt: '接下来我发给你任何日语句子，请你直接给出更地道的母语版本，并用一句话解释为什么更自然。准备好了吗？' }
  ] : lang === 'es' ? [
    { title: '马德里餐厅点餐', desc: '问招牌菜、避开过敏食材', prompt: 'Juguemos un reto de 30 segundos: eres camarero en Madrid y quiero pedir tapas evitando mariscos. Empieza con 1 o 2 frases cortas y corrígeme suavemente.' },
    { title: '酒店办理入住', desc: '请求安静房间与延迟退房', prompt: 'Reto rápido: eres recepcionista de un hotel en Barcelona y quiero pedir una habitación tranquila. Responde en 1-2 frases naturales.' },
    { title: '西语日常闲聊', desc: '聊美食、旅行或周末计划', prompt: '¡Hola! Charlemos en español de forma relajada como amigos. Hazme una pregunta corta y divertida.' },
    { title: '地道西语润色', desc: '把我写的西语句子改成母语表达', prompt: 'Voy a escribir frases en español; por favor dales un toque más natural y explica el cambio en una línea.' }
  ] : [
    { title: '咖啡馆 30 秒通关', desc: '点一杯少冰燕麦拿铁并顺便闲聊', prompt: "Let's do a fun 30-second challenge! You are a friendly London barista, and I'm ordering coffee with a custom request. Start with 1-2 short natural sentences and give a 1-line tip when I reply." },
    { title: '雅思口语快问快答', desc: '3 轮真实 Part 1 问答 + 立刻给 7.5 改写', prompt: "Let's play a quick 3-turn IELTS Speaking Part 1 drill. Ask me 1 short question at a time, and after each answer give me a Band 7.5+ upgrade in one line." },
    { title: '酒店换房实战', desc: '空调太吵，礼貌但坚定地要求换房', prompt: "30-second real-life mission: you are a hotel receptionist and my room's AC is noisy. Start by greeting me at the front desk in 1-2 short sentences." },
    { title: '把我的中式英文变地道', desc: '发任何一句英语，立刻获得母语版', prompt: 'Whenever I send an English sentence, rewrite it into natural native English and explain the key improvement in one concise Chinese line. Ready?' }
  ];

  const keyBanner = !hasKey
    ? `<div class="gemini-key-banner" data-action="open-settings"><span>尚未配置 AI API Key（${escapeHtml(AI_PROVIDERS[provider]?.name || 'AI')}）</span><b>去设置 →</b></div>`
    : '';

  const hasMsgs = ui.aiMessages.length > 0;
  const topBar = hasMsgs
    ? `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
         <span style="font-size:12px;color:var(--text-muted);">${escapeHtml(modelLabel)}</span>
         <button class="text-action" data-action="ai-new-chat">＋ 新对话</button>
       </div>`
    : '';

  const feedHtml = !hasMsgs
    ? `<div class="gemini-empty" style="min-height:auto;padding-top:16px;">
         <h2 class="gemini-greeting">${lang === 'ja' ? '30 秒日语实景挑战' : lang === 'es' ? '30 秒西语实景挑战' : '选一个 30 秒真实场景'}</h2>
         <p class="gemini-sub">不尬聊，直接开口完成小任务；支持点麦克风或按住说话</p>
         <div class="mission-grid">
           ${missions.map((m) => `<button class="mission-card" data-action="ai-starter" data-prompt="${escapeHtml(m.prompt)}"><b>${escapeHtml(m.title)}</b><span>${escapeHtml(m.desc)}</span></button>`).join('')}
         </div>
       </div>`
    : `<div class="gemini-feed" id="ai-chat-box">
         ${ui.aiMessages.map((m, idx) => m.role === 'user'
           ? `<div class="gemini-msg-user">${escapeHtml(m.content)}</div>`
           : `<div class="gemini-msg-ai">
                <div>${formatAiText(m.content)}</div>
                <div class="gemini-msg-actions">
                  <button class="gemini-act-btn" data-action="speak-ai-msg" data-idx="${idx}">${speakerIco}<span>朗读</span></button>
                  <button class="gemini-act-btn" data-action="copy-ai-msg" data-idx="${idx}">${copyIco}<span>复制</span></button>
                </div>
              </div>`
         ).join('')}
         ${ui.aiBusy ? `<div class="gemini-msg-ai" style="color:var(--text-muted);">正在思考...</div>` : ''}
       </div>`;

  contentEl.innerHTML = `
    <div class="gemini-chat-wrap">
      ${keyBanner}
      ${topBar}
      ${feedHtml}
    </div>
    <div class="gemini-composer-dock">
      <form class="gemini-composer" id="ai-chat-form" style="padding-left:8px;">
        <button class="composer-circle" type="button" data-action="ai-toggle-voice-mode" title="${ui.aiVoiceMode ? '切换键盘输入' : '切换微信按住说话'}" ${ui.aiBusy ? 'disabled' : ''}>${ui.aiVoiceMode ? keyboardIco : voiceWaveIco}</button>
        ${ui.aiVoiceMode
          ? `<button class="wechat-hold-btn" type="button" id="wechat-hold-btn" ${ui.aiBusy ? 'disabled' : ''}>按住 或 点击说话</button>`
          : `<input class="gemini-input" id="ai-chat-input" value="${escapeHtml(ui.aiInputDraft)}" placeholder="输入消息，或点右侧麦克风开口说..." autocomplete="off" ${ui.aiBusy ? 'disabled' : ''} />
             <button class="composer-circle" type="button" data-action="ai-voice-input" title="语音输入" ${ui.aiBusy ? 'disabled' : ''} style="${ui.aiVoiceListening ? 'background:var(--danger);color:#fff;' : ''}">${micIco}</button>
             <button class="composer-circle composer-send" type="submit" title="发送" ${ui.aiBusy ? 'disabled' : ''}>${sendIco}</button>`
        }
      </form>
    </div>
  `;
  if (hasMsgs) {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
  }
}

async function openWordLookupModal(rawWord, contextText = '') {
  const found = store.findWordByText(rawWord);
  speak(found ? found.word : rawWord);

  if (found) {
    const saved = store.isInWordbook(found.id);
    openModal(`${found.word} (${found.pos})`, `
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <span style="color:var(--text-muted);">${escapeHtml(found.phoneticUK || '')}</span>
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(found.word)}">朗读</button>
        <button class="btn btn-sm" data-action="qwen-word" data-word="${escapeHtml(found.word)}" data-context="${escapeHtml(contextText)}">AI 精讲</button>
        <button class="btn btn-sm ${saved ? 'btn-primary' : ''}" data-action="toggle-wordbook-modal" data-id="${found.id}">${saved ? '已在生词本' : '加入生词本'}</button>
      </div>
      <div class="detail-section"><div class="detail-label">词义详解</div>${formatMeaningHtml(found.meaningZh, found.pos)}${found.meaningEn ? `<div style="font-size:13px;color:var(--text-muted);margin-top:5px;">${escapeHtml(found.meaningEn)}</div>` : ''}</div>
      ${found.root ? `<div class="root-box"><div class="detail-label">词根词缀</div><div style="font-size:14px;">${escapeHtml(found.root)}</div></div>` : ''}
      ${found.exampleEn ? `<div class="detail-section"><div class="detail-label">例句</div><div style="font-size:14px;">${escapeHtml(found.exampleEn)}</div><div style="font-size:13px;color:var(--text-muted);margin-top:4px;">${escapeHtml(found.exampleZh || '')}</div></div>` : ''}
    `);
  } else {
    const lang = getActiveLang();
    openModal(`查词：${rawWord}`, `
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
        <button class="btn btn-sm btn-soft" data-action="speak-word" data-text="${escapeHtml(rawWord)}">再听发音</button>
        <button class="btn btn-sm btn-primary" data-action="qwen-word" data-word="${escapeHtml(rawWord)}" data-context="${escapeHtml(contextText)}">AI 语境精讲</button>
      </div>
      <div id="online-dict-box" class="detail-section" style="margin-bottom:12px;font-size:13.5px;color:var(--text-muted);">${lang === 'en' ? '正在联网查询英文词典释义...' : '点击上方「AI 语境精讲」查看详细词义与语法用法，或直接保存到下方生词本。'}</div>
      ${renderAddWordFormHtml(rawWord)}
    `);
    if (lang !== 'en') return;
    const dict = await lookupWordOnline(rawWord);
    const box = document.getElementById('online-dict-box');
    if (!box) return;
    if (dict && dict.meanings.length) {
      box.innerHTML = `
        <div class="detail-label">在线词典 ${escapeHtml(dict.phonetic || '')}</div>
        ${dict.meanings.map((m) => `<div style="margin-top:6px;"><b style="color:var(--text);">${escapeHtml(m.pos)}</b> ${escapeHtml(m.def)}${m.example ? `<div style="font-size:12.5px;color:var(--text-muted);margin-top:2px;">"${escapeHtml(m.example)}"</div>` : ''}</div>`).join('')}
      `;
      const meaningInput = document.querySelector('#add-word-form input[name="meaningZh"]');
      const posInput = document.querySelector('#add-word-form input[name="pos"]');
      const exInput = document.querySelector('#add-word-form input[name="exampleEn"]');
      if (meaningInput && !meaningInput.value) meaningInput.value = dict.meanings[0].def.slice(0, 80);
      if (posInput && !posInput.value) posInput.value = dict.meanings[0].pos;
      if (exInput && !exInput.value && dict.meanings[0].example) exInput.value = dict.meanings[0].example;
    } else {
      box.innerHTML = `离线词库暂未收录，可点击上方「AI 语境精讲」或手动保存至生词本。`;
    }
  }
}

function renderAddWordFormHtml(prefillWord = '') {
  const lang = getActiveLang();
  const examLbl = lang === 'ja' ? 'JLPT' : lang === 'es' ? 'DELE' : '雅思';
  return `
    <form id="add-word-form">
      <div class="form-group"><label>词条 *</label><input class="text-input" name="word" required value="${escapeHtml(prefillWord)}" placeholder="${lang === 'ja' ? '例如：持続可能' : lang === 'es' ? '例如：sostenible' : '例如：eloquent'}" /></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;align-items:end;">
        <div class="form-group"><label>词性</label><input class="text-input" name="pos" placeholder="例如：n. / adj." /></div>
        <div class="form-group">
          <label>分类</label>
          <input type="hidden" name="category" value="ielts" />
          <div class="pill-group" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
            <button type="button" class="pill active" data-action="form-cat" data-val="ielts">${examLbl}</button>
            <button type="button" class="pill" data-action="form-cat" data-val="daily">日常</button>
          </div>
        </div>
      </div>
      <div class="form-group"><label>中文释义 *</label><input class="text-input" name="meaningZh" required placeholder="输入中文含义" /></div>
      <div class="form-group"><label>词根词缀 / 助记</label><input class="text-input" name="root" placeholder="可选" /></div>
      <div class="form-group"><label>外语例句</label><input class="text-input" name="exampleEn" placeholder="可选" /></div>
      <div class="form-group"><label>例句中文翻译</label><input class="text-input" name="exampleZh" placeholder="可选" /></div>
      <button class="btn btn-primary btn-block" type="submit">保存到生词本</button>
    </form>
  `;
}

function openBulkImportModal() {
  openModal('批量导入词表', `
    <p style="margin-top:0;font-size:13px;color:var(--text-muted);">每行一个词，用 <code>|</code> 分隔：单词 | 中文释义 | 词根(可选) | 例句(可选)</p>
    <form id="bulk-import-form">
      <div class="form-group">
        <label>导入分类</label>
        <input type="hidden" name="category" value="ielts" />
        <div class="pill-group" style="width:100%;display:grid;grid-template-columns:1fr 1fr;">
          <button type="button" class="pill active" data-action="form-cat" data-val="ielts">雅思</button>
          <button type="button" class="pill" data-action="form-cat" data-val="daily">日常</button>
        </div>
      </div>
      <div class="form-group"><label>粘贴词表</label><textarea class="textarea" name="rawText" rows="7" required placeholder="eloquent | 雄辩的，有口才的 | e-(出)+loqu(说)+-ent | She gave an eloquent speech."></textarea></div>
      <button class="btn btn-primary btn-block" type="submit">导入到生词本</button>
    </form>
  `);
}

function buildWordbookListHtml(scope) {
  const all = store.getAllVocab();
  const q = ui.wordbookSearch.trim().toLowerCase();
  const baseList = scope === 'saved' ? all.filter((w) => store.isInWordbook(w.id)) : all;
  const list = q ? baseList.filter((w) => w.word.toLowerCase().includes(q) || w.meaningZh.toLowerCase().includes(q) || (w.root || '').toLowerCase().includes(q)) : baseList;
  const shownList = list.slice(0, ui.wordbookLimit);
  const remaining = list.length - shownList.length;
  const speakerSvg = `<svg class="ico" viewBox="0 0 24 24"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>`;

  if (list.length === 0) {
    return q
      ? `<div class="card" style="text-align:center;padding:30px;color:var(--text-muted);">未找到匹配的单词</div>`
      : `<div class="card" style="text-align:center;padding:36px 16px;"><p style="margin:0 0 14px;color:var(--text-muted);">生词本还是空的</p><button class="btn btn-primary" data-action="wb-scope" data-val="all">浏览全部词库</button></div>`;
  }

  return `
    <div class="word-list">
      ${shownList.map((w) => {
        const saved = store.isInWordbook(w.id);
        const isCustom = w.id.startsWith('custom-');
        const prog = store.state.progress[w.id];
        const statusCls = !prog ? '' : prog.interval >= 6 ? 'badge badge-success' : 'badge badge-primary';
        const statusText = !prog ? '' : prog.interval >= 6 ? '已掌握' : '学习中';
        return `
          <div class="word-card-clean">
            <div class="word-card-main" data-action="lookup-word" data-word="${escapeHtml(w.word)}">
              <div class="word-card-title">${escapeHtml(w.word)}</div>
              <div class="word-card-sub">
                <span>${escapeHtml(w.meaningZh.split(/[；;]/)[0])}</span>
              </div>
            </div>
            <div class="word-card-right">
              ${statusText ? `<span class="${statusCls}">${statusText}</span>` : ''}
              <div class="word-card-actions">
                <button class="speaker-circle" data-action="speak-word" data-text="${escapeHtml(w.word)}" title="朗读">${speakerSvg}</button>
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
    ${remaining > 0 ? `<div style="text-align:center;margin-top:16px;"><button class="btn btn-soft" data-action="wb-load-more">加载更多</button></div>` : ''}
  `;
}

function renderWordbook() {
  const scope = ['saved', 'all', 'roots', 'slang'].includes(ui.wordbookScope) ? ui.wordbookScope : 'all';
  const scopeBar = `
    <div style="margin-bottom:12px;">
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:repeat(4,1fr);">
        <button class="pill ${scope === 'saved' ? 'active' : ''}" data-action="wb-scope" data-val="saved">生词</button>
        <button class="pill ${scope === 'all' ? 'active' : ''}" data-action="wb-scope" data-val="all">词库</button>
        <button class="pill ${scope === 'roots' ? 'active' : ''}" data-action="wb-scope" data-val="roots">音标词根</button>
        <button class="pill ${scope === 'slang' ? 'active' : ''}" data-action="wb-scope" data-val="slang">俚语</button>
      </div>
    </div>
  `;

  if (scope === 'roots') {
    renderRoots();
    contentEl.innerHTML = scopeBar + contentEl.innerHTML;
    return;
  }
  if (scope === 'slang') {
    renderSlang();
    contentEl.innerHTML = scopeBar + contentEl.innerHTML;
    return;
  }

  const activeWbCount = store.getActiveWordbookIds().length;
  const activeMistakeCount = store.getActiveMistakeIds().length;
  contentEl.innerHTML = `
    ${scopeBar}
    <div style="display:flex;gap:8px;align-items:center;margin-bottom:14px;">
      <input class="text-input" id="wb-search-input" value="${escapeHtml(ui.wordbookSearch)}" placeholder="搜索单词或释义" />
      ${scope === 'saved' && activeWbCount > 0 ? `<button class="btn btn-sm btn-primary" data-action="study-wordbook">复习</button>` : ''}
      ${scope === 'saved' && activeMistakeCount > 0 ? `<button class="btn btn-sm" data-action="study-mistakes">错题 ${activeMistakeCount}</button>` : ''}
      <button class="btn btn-sm btn-soft" data-action="open-add-word">＋ 添加</button>
    </div>
    <div id="wb-results-host">${buildWordbookListHtml(scope)}</div>
  `;
}

function renderSettingsDrawer() {
  if (!drawerBodyEl) return;
  const stats = store.getStats();
  const { accent, rate, dailyGoal, autoSpeak, theme, track, ollamaUrl, qwenModel } = store.state.settings;
  const curProvider = store.state.settings.aiProvider || 'deepseek';
  const curInfo = AI_PROVIDERS[curProvider] || AI_PROVIDERS.deepseek;
  const readerFont = store.state.settings.readerFontSize || 'md';
  const isNative = Boolean(window.Capacitor?.isNativePlatform?.());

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
      <div class="drawer-section-title">学习语言</div>
      <div class="pill-group" style="width:100%;display:grid;grid-template-columns:repeat(3,1fr);">
        <button class="pill ${getActiveLang() === 'en' ? 'active' : ''}" data-action="switch-lang" data-val="en">English</button>
        <button class="pill ${getActiveLang() === 'ja' ? 'active' : ''}" data-action="switch-lang" data-val="ja">日本語</button>
        <button class="pill ${getActiveLang() === 'es' ? 'active' : ''}" data-action="switch-lang" data-val="es">Español</button>
      </div>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">学习偏好</div>
      <div class="setting-row">
        <span class="setting-label">学习范围</span>
        <div class="pill-group">
          <button class="pill ${(track || 'all') === 'all' ? 'active' : ''}" data-track="all">全部</button>
          <button class="pill ${track === 'ielts' ? 'active' : ''}" data-track="ielts">${getActiveLang() === 'ja' ? 'JLPT' : getActiveLang() === 'es' ? 'DELE' : '雅思'}</button>
          <button class="pill ${track === 'daily' ? 'active' : ''}" data-track="daily">日常</button>
        </div>
      </div>
      ${getActiveLang() === 'en' ? `
        <div class="setting-row">
          <span class="setting-label">发音口音</span>
          <div class="pill-group">
            <button class="pill ${accent === 'en-GB' ? 'active' : ''}" data-action="set-opt" data-key="accent" data-val="en-GB">英音</button>
            <button class="pill ${accent === 'en-US' ? 'active' : ''}" data-action="set-opt" data-key="accent" data-val="en-US">美音</button>
          </div>
        </div>
      ` : ''}
      <div class="setting-row">
        <span class="setting-label">朗读语速</span>
        <div class="pill-group">
          <button class="pill ${rate === 0.75 ? 'active' : ''}" data-action="set-opt" data-key="rate" data-val="0.75">0.75x</button>
          <button class="pill ${rate === 1 ? 'active' : ''}" data-action="set-opt" data-key="rate" data-val="1">1.0x</button>
          <button class="pill ${rate === 1.2 ? 'active' : ''}" data-action="set-opt" data-key="rate" data-val="1.2">1.2x</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">界面外观</span>
        <div class="pill-group">
          <button class="pill ${theme === 'light' ? 'active' : ''}" data-action="set-opt" data-key="theme" data-val="light">浅色</button>
          <button class="pill ${theme === 'dark' ? 'active' : ''}" data-action="set-opt" data-key="theme" data-val="dark">深色</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">阅读字号</span>
        <div class="pill-group">
          <button class="pill ${readerFont === 'sm' ? 'active' : ''}" data-action="set-opt" data-key="readerFontSize" data-val="sm">小</button>
          <button class="pill ${readerFont === 'md' ? 'active' : ''}" data-action="set-opt" data-key="readerFontSize" data-val="md">中</button>
          <button class="pill ${readerFont === 'lg' ? 'active' : ''}" data-action="set-opt" data-key="readerFontSize" data-val="lg">大</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">每日目标</span>
        <div class="stepper">
          <button class="stepper-btn" data-action="step-goal" data-delta="-5">−</button>
          <span class="stepper-val">${dailyGoal}</span>
          <button class="stepper-btn" data-action="step-goal" data-delta="5">+</button>
        </div>
      </div>
      <div class="setting-row">
        <span class="setting-label">切词自动朗读</span>
        <button class="toggle-switch ${autoSpeak ? 'on' : ''}" data-action="toggle-auto-speak" aria-label="切词自动朗读"></button>
      </div>
    </div>

    <div class="drawer-section">
      <div class="drawer-section-title">AI 模型配置</div>
      <div class="provider-chips">
        ${Object.values(AI_PROVIDERS).map((p) => `<button class="provider-chip ${p.id === curProvider ? 'active' : ''}" data-action="pick-provider" data-val="${p.id}">${escapeHtml(p.name)}</button>`).join('')}
      </div>
      ${curProvider === 'ollama' ? `
        <div class="form-group"><label>Ollama 地址</label><input class="text-input" id="set-ollama-url" value="${escapeHtml(ollamaUrl)}" placeholder="http://127.0.0.1:11434" /></div>
        <div class="form-group"><label>本地模型</label><input class="text-input" id="set-qwen-model" value="${escapeHtml(qwenModel)}" placeholder="qwen2.5:7b" /></div>
      ` : `
        <div class="form-group"><label>API Key（仅存本机）</label><input class="text-input" type="password" id="set-cloud-key" value="${escapeHtml(getProviderKey(store.state.settings, curProvider))}" placeholder="粘贴 API Key (如 sk-...)" /></div>
        <div class="form-group"><label>模型名称</label><input class="text-input" id="set-cloud-model" value="${escapeHtml(store.state.settings.cloudModel || curInfo.defaultModel)}" /></div>
        <div class="form-group"><label>API Base URL</label><input class="text-input" id="set-cloud-url" value="${escapeHtml(store.state.settings.cloudBaseUrl || curInfo.baseUrl)}" /></div>
      `}
      <div style="font-size:11.5px;color:var(--text-muted);margin-bottom:10px;line-height:1.5;">${escapeHtml(curInfo.keyHint)}</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button class="btn btn-primary btn-sm" data-action="ai-live-test">保存并测试连接</button>
        ${curProvider === 'ollama' ? `<button class="btn btn-sm" data-action="ai-setup-guide">本地指南</button>` : ''}
      </div>
      <div class="form-group" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--border);">
        <label>免费语音识别 Key（可选 · 解决国产安卓无谷歌语音）</label>
        <input class="text-input" type="password" id="set-asr-key" value="${escapeHtml(store.state.settings.asrApiKey || '')}" placeholder="粘贴硅基流动 SiliconFlow Key (sk-...)" />
        <div style="font-size:11.5px;color:var(--text-muted);margin-top:5px;line-height:1.5;">
          在 cloud.siliconflow.cn 免费注册获取 Key，即可 0 元使用 SenseVoice 多语种语音识别（支持英/日/西语）；若已配 Gemini Key 也会自动启用。
        </div>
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
      <div class="drawer-section-title">数据与备份</div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button class="btn btn-sm btn-primary" data-action="export-data">导出备份</button>
        <label class="btn btn-sm" style="cursor:pointer;">导入恢复<input type="file" accept="application/json,.json" id="import-file-input" style="display:none;" /></label>
        ${!isNative ? `<button class="btn btn-sm" data-action="open-install-guide">安装到桌面</button>` : ''}
        <button class="btn btn-sm btn-danger" data-action="reset-progress">重置进度</button>
      </div>
    </div>
  `;
}

function handleInstallClick() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    deferredInstallPrompt.userChoice.then((choice) => {
      if (choice.outcome === 'accepted') showToast('已开始安装 LexiFlow');
      deferredInstallPrompt = null;
    });
    return;
  }
  openModal('桌面端安装说明', `
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">Windows / macOS</div><p style="margin:4px 0 0;font-size:13.5px;line-height:1.65;">双击项目目录中的 <code>start.bat</code>，在 Chrome / Edge 打开 <code>http://localhost:3456</code>，点击地址栏右侧「安装应用」即可作为独立桌面软件使用。</p></div>
  `);
}

function openQwenSetupGuide() {
  openModal('本地 Ollama 配置说明', `
    <div class="detail-section" style="margin-top:0;"><div class="detail-label">1. 拉取模型</div><p style="margin:4px 0 0;font-size:13.5px;line-height:1.65;">在电脑终端运行 <code>ollama pull qwen2.5:7b</code>（或双击项目内的 <code>setup-qwen.bat</code>）。</p></div>
    <div class="detail-section"><div class="detail-label">2. 启动并连接</div><p style="margin:4px 0 0;font-size:13.5px;line-height:1.65;">双击 <code>start.bat</code> 启动电脑端，返回此处点击「保存并测试连接」即可免费离线对话。</p></div>
  `);
}

function render() {
  try {
    syncHeaderAndTheme();
    if (ui.tab === 'vocab') renderVocab();
    else if (ui.tab === 'listening') renderListening();
    else if (ui.tab === 'reading') renderReading();
    else if (ui.tab === 'ai') renderAiTutor();
    else if (ui.tab === 'wordbook') renderWordbook();
    if (ui.drawerOpen) renderSettingsDrawer();
  } catch (err) {
    console.error('Render error:', err);
    contentEl.innerHTML = `<div class="card"><p style="margin:0;color:var(--text-secondary);">页面刷新遇到小问题，请切换标签重试。</p></div>`;
  }
}

function pushRequeue(wordId, wait) {
  const existing = ui.requeue.find((r) => r.id === wordId);
  if (existing) existing.wait = Math.min(existing.wait, wait);
  else ui.requeue.push({ id: wordId, wait });
}

function playArticleSequentially(art, startIdx = 0) {
  if (!ui.isPlayingArticle || ui.activeArticleId !== art.id) return;
  if (startIdx >= art.paragraphs.length) {
    ui.isPlayingArticle = false;
    ui.speakingParaIdx = -1;
    if (ui.tab === 'reading') render();
    return;
  }
  ui.speakingParaIdx = startIdx;
  if (ui.tab === 'reading') {
    render();
    const activeEl = document.querySelectorAll('.reader-paragraph')[startIdx];
    if (activeEl) activeEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  speak(art.paragraphs[startIdx].en, () => {
    if (ui.isPlayingArticle && ui.activeArticleId === art.id && ui.speakingParaIdx === startIdx) {
      playArticleSequentially(art, startIdx + 1);
    }
  });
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
  else if (action === 'switch-lang') {
    const nextLang = el.dataset.val || 'en';
    stopSpeaking();
    store.updateSettings({ lang: nextLang, track: 'all' });
    ui.vocabFilter = 'all';
    ui.currentWordId = null;
    ui.roundWords = [];
    ui.roundComplete = false;
    ui.combo = 0;
    ui.expandedGrammar = {};
    ui.listenPool = [];
    ui.listenResult = null;
    ui.readingFilter = 'all';
    ui.activeArticleId = null;
    ui.wordbookSearch = '';
    ui.rootSearch = '';
    ui.slangSearch = '';
    ui.onlineArticles = getCachedOnlineArticles(nextLang).articles;
    ui.onlineError = '';
    ui.freeSentence = getDefaultFreeSentence(nextLang);
    if (ui.tab === 'reading' && navigator.onLine !== false && isOnlineCacheStale(nextLang)) {
      loadLiveArticles(false);
    }
    const names = { en: 'English 英语', ja: '日本語 日语', es: 'Español 西班牙语' };
    showToast(`已切换：${names[nextLang] || nextLang}`);
    render();
  } else if (action === 'ai-toggle-voice-mode') {
    ui.aiVoiceMode = !ui.aiVoiceMode;
    render();
  } else if (action === 'set-opt') {
    const key = el.dataset.key;
    const raw = el.dataset.val;
    const val = key === 'rate' ? Number(raw) : raw;
    store.updateSettings({ [key]: val });
    render();
  } else if (action === 'step-goal') {
    const next = Math.max(5, Math.min(200, (store.state.settings.dailyGoal || 20) + Number(el.dataset.delta || 0)));
    store.updateSettings({ dailyGoal: next });
    render();
  } else if (action === 'toggle-auto-speak') {
    store.updateSettings({ autoSpeak: !store.state.settings.autoSpeak });
    render();
  } else if (action === 'pick-provider') {
    const pid = el.dataset.val;
    const info = AI_PROVIDERS[pid] || AI_PROVIDERS.deepseek;
    const patch = { aiProvider: pid };
    if (pid !== 'ollama') {
      patch.cloudBaseUrl = info.baseUrl;
      patch.cloudModel = info.defaultModel;
      patch.cloudApiKey = getProviderKey(store.state.settings, pid);
    }
    store.updateSettings(patch);
    refreshQwenStatus(false, false);
    render();
  }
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
    const targetLangName = getActiveLang() === 'ja' ? '日语' : getActiveLang() === 'es' ? '西班牙语' : '英文';
    setTab('ai');
    sendGeminiMessage(`请帮我润色并地道升级这句${targetLangName}（指出语法或搭配问题，并给出更自然的母语表达）：\n"${txt}"`);
  } else if (action === 'ai-new-chat') {
    ui.aiMessages = [];
    saveAiChat([]);
    render();
  } else if (action === 'confirm-cancel') {
    pendingConfirmFn = null;
    closeModal();
  } else if (action === 'confirm-ok') {
    const fn = pendingConfirmFn;
    pendingConfirmFn = null;
    closeModal();
    if (fn) fn();
  } else if (action === 'form-cat') {
    const form = el.closest('form');
    const hidden = form?.querySelector('input[name="category"]');
    if (hidden) hidden.value = el.dataset.val;
    el.parentElement?.querySelectorAll('[data-action="form-cat"]').forEach((b) => b.classList.toggle('active', b === el));
  } else if (action === 'copy-backup-text') {
    const raw = store.exportBackup();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(raw).then(() => showToast('已复制备份文本')).catch(() => showToast('请全选文本框复制'));
    }
  } else if (action === 'ai-starter') {
    const prompt = el.dataset.prompt || '';
    if (prompt) sendGeminiMessage(prompt);
  } else if (action === 'copy-ai-msg') {
    const msg = ui.aiMessages[Number(el.dataset.idx)];
    if (msg && navigator.clipboard) {
      navigator.clipboard.writeText(msg.content).then(() => showToast('已复制')).catch(() => {});
    }
  } else if (action === 'free-rec-start') {
    if (ui.freeListening && ui.activeRecognition) { ui.activeRecognition.stop(); ui.freeListening = false; render(); return; }
    const targetTxt = (document.getElementById('free-sentence-input')?.value ?? ui.freeSentence).trim();
    ui.freeSentence = targetTxt;
    ui.freeListening = true; ui.freeRecResult = null; render();
    ui.activeRecognition = startRecognition({
      accent: getActiveSpeechLang(),
      settings: store.state.settings,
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
  else if (action === 'qwen-word') openQwenWordDeepDive(el.dataset.word, el.dataset.context || '');
  else if (action === 'lookup-slang') openSlangLookupModal(el.dataset.id);
  else if (action === 'vocab-filter') { ui.vocabFilter = el.dataset.val; ui.currentWordId = null; render(); }
  else if (action === 'vocab-mode') {
    clearTimeout(ui.autoAdvanceTimer);
    ui.vocabMode = el.dataset.val;
    ui.cardFlipped = false;
    ui.lastRatedQuality = null;
    ui.quizAnswered = null;
    ui.spellingFeedback = null;
    ui.spellingShowHint = false;
    render();
  }
  else if (action === 'roots-submode') { ui.rootsSubMode = el.dataset.val; render(); }
  else if (action === 'toggle-para-grammar') {
    const k = el.dataset.key;
    ui.expandedGrammar[k] = !ui.expandedGrammar[k];
    render();
  }
  else if (action === 'round-next') {
    ui.roundWords = [];
    ui.roundComplete = false;
    ui.roundNumber += 1;
    advanceVocabWord(ui.currentWordId);
    render();
  }
  else if (action === 'round-ai-story') {
    const wordsList = ui.roundWords.map((w) => w.word).join(', ');
    ui.roundWords = [];
    ui.roundComplete = false;
    ui.roundNumber += 1;
    const langName = getActiveLang() === 'ja' ? '日语' : getActiveLang() === 'es' ? '西班牙语' : '英语';
    setTab('ai');
    sendGeminiMessage(`我刚刚学会了这 5 个${langName}词：${wordsList}。请用其中 2-3 个词开启一段轻松的 30 秒生活对话（每次 1-2 句），引导我把剩下的词用出来！`);
  }
  else if (action === 'spelling-show-hint') { ui.spellingShowHint = true; render(); }
  else if (action === 'flip-card') { ui.cardFlipped = true; render(); }
  else if (action === 'mm-rate' || action === 'mm-commit') {
    const q = Number(el.dataset.q);
    const word = getCurrentVocabWord();
    if (word) {
      store.reviewWord(word.id, q);
      if (q === 0) { pushRequeue(word.id, 3); ui.combo = 0; }
      else if (q === 1) { pushRequeue(word.id, 5); ui.combo = 0; }
      else { ui.combo += 1; }
      if (q === 2) {
        recordRoundStep(word);
        if (!ui.roundComplete) advanceVocabWord(word.id);
        render();
      } else {
        ui.cardFlipped = true;
        ui.lastRatedQuality = q;
        render();
      }
    }
  } else if (action === 'mm-oops') {
    const word = getCurrentVocabWord();
    if (word) {
      store.reviewWord(word.id, 0, { undoPrevious: true });
      pushRequeue(word.id, 3);
      advanceVocabWord(word.id);
      render();
    }
  } else if (action === 'quiz-choose') {
    const chosenId = el.dataset.id;
    const word = getCurrentVocabWord();
    if (!word || ui.quizAnswered) return;
    ui.quizAnswered = chosenId;
    const isCorrect = chosenId === word.id;
    store.reviewWord(word.id, isCorrect ? 2 : 0);
    if (isCorrect) {
      ui.combo += 1;
      recordRoundStep(word);
    } else {
      ui.combo = 0;
      pushRequeue(word.id, 3);
    }
    speak(word.word);
    render();
    if (isCorrect && !ui.roundComplete) {
      clearTimeout(ui.autoAdvanceTimer);
      ui.autoAdvanceTimer = setTimeout(() => {
        if (ui.tab === 'vocab' && ui.vocabMode === 'context' && ui.quizAnswered === word.id) {
          advanceVocabWord(word.id);
          render();
        }
      }, 1150);
    }
  } else if (action === 'vocab-next') { clearTimeout(ui.autoAdvanceTimer); advanceVocabWord(ui.currentWordId); render(); }
  else if (action === 'toggle-wordbook') {
    const added = store.toggleWordbook(el.dataset.id);
    if (ui.tab !== 'vocab') showToast(added ? '已收藏到生词本' : '已从生词本移除');
    render();
  } else if (action === 'toggle-wordbook-modal') {
    const added = store.toggleWordbook(el.dataset.id);
    el.textContent = added ? '已在生词本' : '加入生词本';
    el.classList.toggle('btn-primary', added);
    syncHeaderAndTheme();
  } else if (action === 'listen-mode') { ui.listenMode = el.dataset.val; ui.listenResult = null; render(); }
  else if (action === 'listen-toggle-hint') { ui.listenHint = !ui.listenHint; render(); }
  else if (action === 'listen-next') {
    ui.listenIndex = (ui.listenIndex + 1) % Math.max(1, ui.listenPool.length);
    ui.listenHint = false; ui.listenResult = null; render();
    const nextItem = ensureListenPool();
    if (nextItem) speak(nextItem.exampleEn);
  } else if (action === 'reading-filter') {
    ui.readingFilter = el.dataset.val;
    if (ui.readingFilter === 'online' && !ui.onlineArticles.length && !ui.onlineLoading) loadLiveArticles(false);
    render();
  } else if (action === 'refresh-online-articles') loadLiveArticles(true);
  else if (action === 'translate-para') {
    const key = el.dataset.key;
    const text = el.dataset.text || '';
    if (!key || !text) return;
    ui.onlineTranslations[key] = '翻译中...';
    render();
    try {
      const targetLangName = getActiveLang() === 'ja' ? '日语' : getActiveLang() === 'es' ? '西班牙语' : '英文';
      const zh = await askAi({
        settings: store.state.settings,
        messages: [
          { role: 'system', content: `请将下面的${targetLangName}段落翻译为自然流畅的中文，只输出译文，不要多余解释。` },
          { role: 'user', content: text }
        ],
        temperature: 0.3
      });
      ui.onlineTranslations[key] = zh.trim();
    } catch (err) {
      ui.onlineTranslations[key] = `翻译失败（请先在右上角设置中配置 AI Key）：${err.message}`;
    }
    render();
  }
  else if (action === 'speak-para') {
    const idx = Number(el.dataset.idx);
    if (ui.speakingParaIdx === idx && !ui.isPlayingArticle) {
      stopSpeaking();
      ui.speakingParaIdx = -1;
      render();
      return;
    }
    ui.isPlayingArticle = false;
    ui.speakingParaIdx = idx;
    render();
    speak(el.dataset.text, () => {
      if (ui.speakingParaIdx === idx && !ui.isPlayingArticle) {
        ui.speakingParaIdx = -1;
        if (ui.tab === 'reading') render();
      }
    });
  }
  else if (action === 'open-article') { ui.activeArticleId = el.dataset.id; ui.speakingParaIdx = -1; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  else if (action === 'reading-back') { stopSpeaking(); ui.isPlayingArticle = false; ui.speakingParaIdx = -1; ui.activeArticleId = null; render(); }
  else if (action === 'reading-toggle-zh') { ui.showZhInReader = !ui.showZhInReader; render(); }
  else if (action === 'reading-play-all') {
    if (ui.isPlayingArticle) { stopSpeaking(); ui.isPlayingArticle = false; ui.speakingParaIdx = -1; render(); return; }
    const art = getAllArticles().find((a) => a.id === ui.activeArticleId);
    if (!art) return;
    ui.isPlayingArticle = true;
    if (art.isOnline || getActiveLang() !== 'en' || art.id.startsWith('ielts-')) {
      playArticleSequentially(art, 0);
    } else {
      render();
      const audioUrl = `./audio/articles/${art.id}.mp3`;
      playAudioFile(audioUrl, {
        rate: store.state.settings.rate,
        onEnd: () => { ui.isPlayingArticle = false; ui.speakingParaIdx = -1; render(); },
        onFail: () => playArticleSequentially(art, 0)
      });
    }
  } else if (action === 'reading-mark-done') { store.logArticleRead(el.dataset.id); showToast('阅读打卡成功'); render(); }
  else if (action === 'article-quiz') { ui.articleQuizAnswers[el.dataset.key] = Number(el.dataset.idx); render(); }
  else if (action === 'lookup-word') {
    const paraText = el.closest('.reader-paragraph')?.querySelector('.reader-en')?.textContent || '';
    openWordLookupModal(el.dataset.word, paraText);
  }
  else if (action === 'ai-live-test') {
    const pid = store.state.settings.aiProvider || 'deepseek';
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
    showToast('正在测试连接...');
    await refreshQwenStatus(true, true);
  }
  else if (action === 'ai-setup-guide') openQwenSetupGuide();
  else if (action === 'speak-ai-msg') {
    const msg = ui.aiMessages[Number(el.dataset.idx)];
    if (msg) { const targetPart = extractTargetSpeechFromAi(msg.content); speak(targetPart || msg.content); }
  } else if (action === 'ai-voice-input') {
    if (ui.aiVoiceListening && ui.activeRecognition) { ui.activeRecognition.stop(); ui.aiVoiceListening = false; render(); return; }
    ui.aiVoiceListening = true; render();
    ui.activeRecognition = startRecognition({
      accent: getActiveSpeechLang(),
      settings: store.state.settings,
      onResult: ({ transcript }) => {
        ui.aiInputDraft = ui.aiInputDraft ? `${ui.aiInputDraft.trim()} ${transcript}` : transcript;
      },
      onError: (msg) => showToast(msg),
      onEnd: () => {
        ui.aiVoiceListening = false;
        ui.activeRecognition = null;
        render();
        const inputEl = document.getElementById('ai-chat-input');
        if (inputEl && ui.aiInputDraft) {
          inputEl.focus();
          inputEl.setSelectionRange(inputEl.value.length, inputEl.value.length);
        }
      }
    });
  }
  else if (action === 'wb-load-more') { ui.wordbookLimit += 60; renderWordbook(); }
  else if (action === 'save-slang-to-wb') {
    const s = getActiveSlang().find((x) => x.id === el.dataset.id);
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
      showToast(`已将「${s.expr}」加入生词本`);
    }
  } else if (action === 'wb-scope') { ui.wordbookScope = el.dataset.val; ui.wordbookLimit = 50; render(); }
  else if (action === 'study-wordbook') { ui.vocabFilter = 'wordbook'; ui.currentWordId = null; setTab('vocab'); }
  else if (action === 'study-mistakes') { ui.vocabFilter = 'mistakes'; ui.currentWordId = null; setTab('vocab'); }
  else if (action === 'open-add-word') openModal('添加自定义单词', renderAddWordFormHtml(''));
  else if (action === 'delete-custom') {
    const id = el.dataset.id;
    openConfirmModal({
      title: '删除自定义单词',
      message: '确定要删除这个自定义词条吗？',
      confirmLabel: '删除',
      onConfirm: () => { store.deleteCustomWord(id); showToast('已删除'); render(); }
    });
  } else if (action === 'export-data') {
    const jsonStr = store.exportBackup();
    const isNative = Boolean(window.Capacitor?.isNativePlatform?.());
    if (isNative) {
      if (navigator.clipboard) navigator.clipboard.writeText(jsonStr).catch(() => {});
      openModal('导出学习备份', `
        <p style="margin:0 0 10px;font-size:13px;color:var(--text-muted);">已为你生成 JSON 备份，可点击下方复制并保存到备忘录或微信收藏，换机时粘贴保存为 .json 文件即可导入恢复。</p>
        <textarea class="textarea" rows="6" readonly style="font-size:12px;">${escapeHtml(jsonStr)}</textarea>
        <div style="margin-top:12px;"><button class="btn btn-primary btn-block" data-action="copy-backup-text">复制备份内容</button></div>
      `);
    } else {
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = url; a.download = `lexiflow-backup-${getTodayKey()}.json`; a.click();
      URL.revokeObjectURL(url); showToast('备份文件已导出');
    }
  } else if (action === 'reset-progress') {
    openConfirmModal({
      title: '重置学习进度',
      message: '将清空打卡记录与背词进度，自定义词条与 AI 设置会保留。确定继续吗？',
      confirmLabel: '重置进度',
      onConfirm: () => { store.resetProgress(); showToast('学习进度已重置'); render(); }
    });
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

async function sendGeminiMessage(text) {
  const clean = String(text || '').trim();
  if (!clean || ui.aiBusy) return;
  ui.aiMessages.push({ role: 'user', content: clean });
  saveAiChat(ui.aiMessages);
  ui.aiBusy = true;
  render();
  try {
    const lang = getActiveLang();
    const systemPrompt = lang === 'ja'
      ? 'You are LexiFlow AI, a warm, native Japanese language tutor. Reply naturally in Japanese first, adapting to whatever role or topic the user requests, then optionally add a brief Chinese tip (1-2 lines) only when helpful.'
      : lang === 'es'
        ? 'You are LexiFlow AI, a warm, native Spanish language tutor. Reply naturally in Spanish first, adapting to whatever role or topic the user requests, then optionally add a brief Chinese tip (1-2 lines) only when helpful.'
        : 'You are LexiFlow AI, a warm, concise, native-level English tutor and conversation partner. Adapt naturally to whatever the user asks: free English conversation, roleplay, writing polishing, grammar explanation, or reading practice. When chatting in English, reply naturally first, then optionally add a brief Chinese tip (1-2 lines) only when helpful.';
    const reply = await askAi({
      settings: store.state.settings,
      messages: [{ role: 'system', content: systemPrompt }, ...ui.aiMessages.slice(-12)],
      temperature: 0.7
    });
    ui.aiMessages.push({ role: 'assistant', content: reply });
    saveAiChat(ui.aiMessages);
    store.logAiPractice();
    if (store.state.settings.autoSpeak) {
      const targetPart = extractTargetSpeechFromAi(reply);
      if (targetPart) speak(targetPart);
    }
  } catch (err) {
    ui.aiMessages.push({ role: 'assistant', content: `连接失败：${err.message}\n\n请点击右上角设置按钮检查 API Key 与模型配置。` });
    saveAiChat(ui.aiMessages);
  } finally {
    ui.aiBusy = false;
    render();
  }
}

document.addEventListener('submit', async (e) => {
  if (e.target.id === 'spelling-form') {
    e.preventDefault();
    const word = getCurrentVocabWord();
    if (!word) return;
    if (ui.spellingFeedback) {
      advanceVocabWord(word.id);
      render();
      return;
    }
    const inputEl = document.getElementById('spelling-input');
    if (!inputEl) return;
    const typed = inputEl.value.trim();
    if (!typed) return;
    const ok = typed.toLowerCase() === word.word.toLowerCase();
    ui.spellingFeedback = { ok, typed };
    store.reviewWord(word.id, ok ? 2 : 0);
    speak(word.word);
    render();
  } else if (e.target.id === 'dictation-form') {
    e.preventDefault();
    const item = ensureListenPool();
    if (!item) return;
    if (ui.listenResult) {
      ui.listenIndex = (ui.listenIndex + 1) % Math.max(1, ui.listenPool.length);
      ui.listenHint = false;
      ui.listenResult = null;
      render();
      const nextItem = ensureListenPool();
      if (nextItem) speak(nextItem.exampleEn);
      return;
    }
    const inputEl = document.getElementById('dictation-input');
    if (!inputEl) return;
    const typed = inputEl.value.trim();
    if (!typed) return;
    const cmp = compareTextWords(item.exampleEn, typed);
    ui.listenResult = { ...cmp, typed };
    store.logListening(cmp.score >= 85, item.id);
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
    const inputEl = document.getElementById('ai-chat-input');
    const text = (inputEl?.value ?? ui.aiInputDraft).trim();
    if (!text || ui.aiBusy) return;
    ui.aiInputDraft = '';
    if (inputEl) inputEl.value = '';
    await sendGeminiMessage(text);
  }
});

function updateSearchResults(targetId, value) {
  if (targetId === 'wb-search-input') {
    ui.wordbookSearch = value;
    ui.wordbookLimit = 50;
    const host = document.getElementById('wb-results-host');
    const scope = ['saved', 'all', 'roots', 'slang'].includes(ui.wordbookScope) ? ui.wordbookScope : 'all';
    if (host) host.innerHTML = buildWordbookListHtml(scope);
  } else if (targetId === 'root-search-input') {
    ui.rootSearch = value;
    const host = document.getElementById('roots-results-host');
    if (host) host.innerHTML = buildRootsListHtml();
  } else if (targetId === 'slang-search-input') {
    ui.slangSearch = value;
    const host = document.getElementById('slang-results-host');
    if (host) host.innerHTML = buildSlangListHtml();
  }
}

let isImeComposing = false;
document.addEventListener('compositionstart', () => { isImeComposing = true; });
document.addEventListener('compositionend', (e) => {
  isImeComposing = false;
  if (e.target?.id) updateSearchResults(e.target.id, e.target.value);
});

document.addEventListener('input', (e) => {
  if (['wb-search-input', 'root-search-input', 'slang-search-input'].includes(e.target.id)) {
    if (!isImeComposing) updateSearchResults(e.target.id, e.target.value);
  } else if (e.target.id === 'ai-chat-input') {
    ui.aiInputDraft = e.target.value;
  } else if (e.target.id === 'free-sentence-input') {
    ui.freeSentence = e.target.value;
  } else if (e.target.id === 'set-cloud-key') {
    const pid = store.state.settings.aiProvider || 'deepseek';
    const k = e.target.value.trim();
    store.updateSettings({ cloudApiKey: k, apiKeys: { ...(store.state.settings.apiKeys || {}), [pid]: k } });
  } else if (e.target.id === 'set-cloud-model') {
    store.updateSettings({ cloudModel: e.target.value.trim() });
  } else if (e.target.id === 'set-cloud-url') {
    store.updateSettings({ cloudBaseUrl: e.target.value.trim() });
  } else if (e.target.id === 'set-ollama-url') {
    store.updateSettings({ ollamaUrl: e.target.value.trim() || 'http://127.0.0.1:11434' });
  } else if (e.target.id === 'set-qwen-model') {
    store.updateSettings({ qwenModel: e.target.value.trim() || 'qwen2.5:7b' });
  } else if (e.target.id === 'set-asr-key') {
    store.updateSettings({ asrApiKey: e.target.value.trim() });
  }
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'set-cloud-key') {
    const pid = store.state.settings.aiProvider || 'deepseek';
    const k = e.target.value.trim();
    store.updateSettings({ cloudApiKey: k, apiKeys: { ...(store.state.settings.apiKeys || {}), [pid]: k } });
    refreshQwenStatus(false, false);
  } else if (e.target.id === 'set-cloud-model') store.updateSettings({ cloudModel: e.target.value.trim() });
  else if (e.target.id === 'set-cloud-url') store.updateSettings({ cloudBaseUrl: e.target.value.trim() });
  else if (e.target.id === 'set-ollama-url') store.updateSettings({ ollamaUrl: e.target.value.trim() || 'http://127.0.0.1:11434' });
  else if (e.target.id === 'set-qwen-model') store.updateSettings({ qwenModel: e.target.value.trim() || 'qwen2.5:7b' });
  else if (e.target.id === 'import-file-input') {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try { store.importBackup(String(reader.result)); showToast('备份恢复成功'); render(); }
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
  if (e.code === 'Space') {
    e.preventDefault();
    if (!ui.cardFlipped) { ui.cardFlipped = true; render(); }
    else if (ui.lastRatedQuality !== null) { advanceVocabWord(word.id); render(); }
  } else if (e.key.toLowerCase() === 'r') speak(word.word);
  else if (['1', '2', '3'].includes(e.key)) {
    const q = Number(e.key) - 1;
    store.reviewWord(word.id, q);
    if (q === 0) pushRequeue(word.id, 3);
    else if (q === 1) pushRequeue(word.id, 5);
    if (!ui.cardFlipped) { ui.cardFlipped = true; ui.lastRatedQuality = q; render(); }
    else { advanceVocabWord(word.id); render(); }
  }
});

// Hide mobile bottom-nav when soft keyboard opens so AI composer sits flush above keyboard
let baseViewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
function syncKeyboardState() {
  const activeTag = document.activeElement?.tagName;
  const isTextFocused = activeTag === 'INPUT' || activeTag === 'TEXTAREA';
  const curH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  if (curH > baseViewportHeight) baseViewportHeight = curH;
  const shrunk = baseViewportHeight - curH > 120;
  document.body.classList.toggle('keyboard-open', isTextFocused || shrunk);
}
document.addEventListener('focusin', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) {
    document.body.classList.add('keyboard-open');
  }
});
document.addEventListener('focusout', () => {
  setTimeout(syncKeyboardState, 120);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncKeyboardState);
}

// Native Android hardware/gesture back button handling
if (window.Capacitor?.Plugins?.App?.addListener) {
  window.Capacitor.Plugins.App.addListener('backButton', () => {
    if (!modalBackdrop.classList.contains('hidden')) {
      closeModal();
    } else if (ui.drawerOpen) {
      closeSettingsDrawer();
    } else if (ui.tab === 'reading' && ui.activeArticleId) {
      stopSpeaking();
      ui.isPlayingArticle = false;
      ui.speakingParaIdx = -1;
      ui.activeArticleId = null;
      render();
    } else if (ui.tab !== 'vocab') {
      setTab('vocab');
    } else {
      window.Capacitor.Plugins.App.exitApp();
    }
  });
}

// ===== Hybrid WeChat Hold-to-Talk & Tap-to-Speak Controller =====
let holdVoiceSession = null;
let holdStartY = 0;
let holdStartTime = 0;
let holdStickyMode = false;
let holdCancelled = false;
let longPressTimer = null;
let longPressStartPos = null;

function ensureVoiceHud() {
  let hud = document.getElementById('wechat-voice-hud');
  if (!hud) {
    hud = document.createElement('div');
    hud.id = 'wechat-voice-hud';
    hud.className = 'wechat-voice-hud hidden';
    hud.innerHTML = `
      <div class="voice-waves">
        <span class="voice-wave-bar"></span>
        <span class="voice-wave-bar"></span>
        <span class="voice-wave-bar"></span>
        <span class="voice-wave-bar"></span>
        <span class="voice-wave-bar"></span>
      </div>
      <div class="voice-hud-preview" id="voice-hud-preview">正在聆听...</div>
      <div class="voice-hud-hint" id="voice-hud-hint">松开发送 · 上滑取消</div>
    `;
    document.body.appendChild(hud);
  }
  return hud;
}

function beginWechatHold(clientY) {
  if (holdVoiceSession || ui.aiBusy) return;
  stopSpeaking();
  holdStartY = clientY;
  holdStartTime = Date.now();
  holdStickyMode = false;
  holdCancelled = false;
  const hud = ensureVoiceHud();
  hud.classList.remove('hidden', 'cancelling');
  const previewEl = document.getElementById('voice-hud-preview');
  const hintEl = document.getElementById('voice-hud-hint');
  if (previewEl) previewEl.textContent = '正在聆听...';
  if (hintEl) hintEl.textContent = '松开发送 · 上滑取消';
  const holdBtn = document.getElementById('wechat-hold-btn');
  if (holdBtn) { holdBtn.classList.add('holding'); holdBtn.textContent = '松开 结束'; }

  holdVoiceSession = startHoldRecognition({
    accent: getActiveSpeechLang(),
    settings: store.state.settings,
    onPartial: (text) => {
      const el = document.getElementById('voice-hud-preview');
      if (el && !holdCancelled) el.textContent = text;
    },
    onFinal: (text) => {
      if (text && !holdCancelled) {
        sendGeminiMessage(text);
      } else if (!holdCancelled) {
        showToast('未识别到语音，请靠近麦克风重试');
      }
    },
    onError: (msg) => {
      endWechatHold(true);
      showToast(msg);
    }
  });
}

function endWechatHold(forceCancel = false) {
  clearTimeout(longPressTimer);
  longPressTimer = null;
  longPressStartPos = null;
  const hud = document.getElementById('wechat-voice-hud');
  if (hud) hud.classList.add('hidden');
  const holdBtn = document.getElementById('wechat-hold-btn');
  if (holdBtn) { holdBtn.classList.remove('holding'); holdBtn.textContent = '按住 或 点击说话'; }
  holdStickyMode = false;
  if (!holdVoiceSession) return;
  const sess = holdVoiceSession;
  holdVoiceSession = null;
  if (forceCancel || holdCancelled) {
    sess.cancel();
  } else {
    sess.finish();
  }
}

document.addEventListener('contextmenu', (e) => {
  if (e.target.closest('#wechat-hold-btn') || holdVoiceSession) {
    e.preventDefault();
  }
});

document.addEventListener('touchmove', (e) => {
  if (holdVoiceSession && !holdStickyMode) {
    e.preventDefault();
  }
}, { passive: false });

document.addEventListener('pointerdown', (e) => {
  if (ui.tab !== 'ai' || ui.aiBusy) return;
  const holdBtn = e.target.closest('#wechat-hold-btn');
  if (holdBtn) {
    e.preventDefault();
    if (holdVoiceSession && holdStickyMode) {
      endWechatHold(false);
      return;
    }
    if (typeof holdBtn.setPointerCapture === 'function') {
      try { holdBtn.setPointerCapture(e.pointerId); } catch {}
    }
    beginWechatHold(e.clientY);
    return;
  }
  const chatInput = e.target.closest('#ai-chat-input');
  if (chatInput) {
    longPressStartPos = { x: e.clientX, y: e.clientY };
    clearTimeout(longPressTimer);
    longPressTimer = setTimeout(() => {
      longPressTimer = null;
      chatInput.blur();
      beginWechatHold(e.clientY);
    }, 420);
  }
});

document.addEventListener('pointermove', (e) => {
  if (longPressTimer && longPressStartPos) {
    if (Math.hypot(e.clientX - longPressStartPos.x, e.clientY - longPressStartPos.y) > 16) {
      clearTimeout(longPressTimer);
      longPressTimer = null;
    }
  }
  if (!holdVoiceSession || holdStickyMode) return;
  const dy = holdStartY - e.clientY;
  const shouldCancel = dy > 60;
  if (shouldCancel !== holdCancelled) {
    holdCancelled = shouldCancel;
    const hud = document.getElementById('wechat-voice-hud');
    const hintEl = document.getElementById('voice-hud-hint');
    if (hud) hud.classList.toggle('cancelling', shouldCancel);
    if (hintEl) hintEl.textContent = shouldCancel ? '松开手指，取消发送' : '松开发送 · 上滑取消';
  }
});

document.addEventListener('pointerup', () => {
  if (holdVoiceSession && !holdStickyMode && !holdCancelled && (Date.now() - holdStartTime < 360)) {
    holdStickyMode = true;
    const holdBtn = document.getElementById('wechat-hold-btn');
    const hintEl = document.getElementById('voice-hud-hint');
    if (holdBtn) holdBtn.textContent = '说完点此 发送';
    if (hintEl) hintEl.textContent = '正在录音 · 说完后点下方按钮发送';
    return;
  }
  endWechatHold(false);
});
document.addEventListener('pointercancel', () => endWechatHold(true));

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
