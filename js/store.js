import { BUILTIN_VOCAB } from './data-vocab.js';
import { EXTRA_VOCAB } from './data-vocab-extra.js';
import { LANG_PACKS } from './data-lang-packs.js';

const ALL_BUILTIN_VOCAB = [...BUILTIN_VOCAB, ...EXTRA_VOCAB];
const STORAGE_KEY = 'lexiflow_state_v1';

export function getTodayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function defaultState() {
  return {
    version: 2,
    settings: {
      lang: 'en',
      track: 'all',
      accent: 'en-GB',
      rate: 1.0,
      dailyGoal: 20,
      autoSpeak: true,
      theme: 'light',
      readerFontSize: 'md',
      aiProvider: 'deepseek', // deepseek | doubao | gemini | qwen_cloud | ollama
      apiKeys: {},
      cloudBaseUrl: 'https://api.deepseek.com',
      cloudApiKey: '',
      cloudModel: 'deepseek-chat',
      asrApiKey: '', // Optional SiliconFlow free SenseVoiceSmall API key for 100% cross-ROM neural ASR
      ollamaUrl: 'http://127.0.0.1:11434',
      qwenModel: 'qwen2.5:7b'
    },
    xp: 0,
    progress: {},
    wordbook: [],
    mistakes: [],
    customVocab: [],
    dailyLogs: {},
    readArticles: []
  };
}

class Store {
  constructor() {
    this.state = this.load();
    this.listeners = new Set();
    this.extendedVocab = [];
    this.extendedLoaded = false;
    this._allCache = null;
    this._wordMap = null;
  }

  _invalidateCache() {
    this._allCache = null;
    this._wordMap = null;
  }

  async loadExtendedVocab() {
    if (this.extendedLoaded) return this.extendedVocab.length;
    try {
      const res = await fetch('./data/vocab-5000.json');
      if (!res.ok) return 0;
      const rows = await res.json();
      const coreSet = new Set(ALL_BUILTIN_VOCAB.map((w) => w.word.toLowerCase()));
      const extra = [];
      for (let i = 0; i < rows.length; i++) {
        const [word, uk, us, pos, zh, morph, cat, lvl] = rows[i];
        if (!word || coreSet.has(word.toLowerCase())) continue;
        extra.push({
          id: 'ext-' + i,
          word,
          phoneticUK: uk || '',
          phoneticUS: us || '',
          pos: pos || '',
          meaningZh: zh || '',
          meaningEn: '',
          root: morph || '',
          collocations: [],
          synonyms: [],
          exampleEn: '',
          exampleZh: '',
          category: cat || 'daily',
          level: lvl || '核心词'
        });
      }
      this.extendedVocab = extra;
      this.extendedLoaded = true;
      this._invalidateCache();
      this.listeners.forEach((fn) => fn(this.state));
      return extra.length;
    } catch (err) {
      console.warn('Extended vocab not loaded:', err);
      return 0;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      return {
        ...base,
        ...parsed,
        settings: { ...base.settings, ...(parsed.settings || {}) },
        xp: Number(parsed.xp) || 0,
        progress: parsed.progress || {},
        wordbook: Array.isArray(parsed.wordbook) ? parsed.wordbook : [],
        mistakes: Array.isArray(parsed.mistakes) ? parsed.mistakes : [],
        customVocab: Array.isArray(parsed.customVocab) ? parsed.customVocab : [],
        dailyLogs: parsed.dailyLogs || {},
        readArticles: Array.isArray(parsed.readArticles) ? parsed.readArticles : []
      };
    } catch {
      return defaultState();
    }
  }

  save() {
    this._invalidateCache();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch (err) {
      console.error('Failed to save state:', err);
    }
    this.listeners.forEach((fn) => fn(this.state));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getAllVocab() {
    if (!this._allCache) {
      const lang = this.state.settings.lang || 'en';
      if (lang !== 'en' && LANG_PACKS[lang]) {
        const customForLang = this.state.customVocab.filter((w) => w.lang === lang);
        this._allCache = [...customForLang, ...LANG_PACKS[lang].vocab];
      } else {
        const customForEn = this.state.customVocab.filter((w) => !w.lang || w.lang === 'en');
        this._allCache = [...customForEn, ...ALL_BUILTIN_VOCAB, ...this.extendedVocab];
      }
    }
    return this._allCache;
  }

  _getWordMap() {
    if (!this._wordMap) {
      this._wordMap = new Map();
      const all = this.getAllVocab();
      for (let i = 0; i < all.length; i++) {
        const k = all[i].word.toLowerCase();
        if (!this._wordMap.has(k)) this._wordMap.set(k, all[i]);
      }
    }
    return this._wordMap;
  }

  getWordById(id) {
    return this.getAllVocab().find((w) => w.id === id) || null;
  }

  findWordByText(rawWord) {
    const lang = this.state.settings.lang || 'en';
    const clean = lang === 'en'
      ? rawWord.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '')
      : rawWord.trim().toLowerCase().replace(/^[.,!?¡¿"“”'‘’()（）「」、。]+|[.,!?¡¿"“”'‘’()（）「」、。]+$/g, '');
    if (!clean) return null;
    const map = this._getWordMap();
    if (map.has(clean)) return map.get(clean);
    const stems = [
      clean.replace(/ies$/, 'y'),
      clean.replace(/es$/, ''),
      clean.replace(/s$/, ''),
      clean.replace(/ed$/, ''),
      clean.replace(/ed$/, 'e'),
      clean.replace(/ing$/, ''),
      clean.replace(/ing$/, 'e')
    ];
    for (const stem of stems) {
      if (stem.length >= 3 && map.has(stem)) {
        return map.get(stem);
      }
    }
    return null;
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this.save();
  }

  ensureTodayLog() {
    const key = getTodayKey();
    if (!this.state.dailyLogs[key]) {
      this.state.dailyLogs[key] = { reviewed: 0, correct: 0, listening: 0, reading: 0, ai: 0 };
    }
    return this.state.dailyLogs[key];
  }

  /**
   * MaiMemo (墨墨背单词) style Ebbinghaus forgetting-curve SRS
   * quality: 0 (忘记 - 立即回炉重背), 1 (模糊 - 本轮巩固+短期复习), 2 (认识 - 按遗忘曲线拉长间隔)
   */
  reviewWord(wordId, quality, { undoPrevious = false } = {}) {
    const MAIMEMO_STEPS = [1, 2, 4, 7, 15, 30, 60, 120];
    const today = getTodayKey();
    const prev = this.state.progress[wordId] || {
      reps: 0,
      stage: 0,
      interval: 0,
      ease: 1.0,
      dueDate: today,
      lapses: 0,
      lastReviewed: null
    };

    let stage = typeof prev.stage === 'number' ? prev.stage : Math.min(prev.reps || 0, MAIMEMO_STEPS.length - 1);
    let ease = typeof prev.ease === 'number' && prev.ease <= 1.8 ? prev.ease : 1.0;
    let { reps, interval, lapses } = prev;

    if (quality === 0) {
      // 忘记：重置阶段，记录遗忘次数，加入错题本，今天回炉重背
      reps = 0;
      stage = 0;
      interval = 0;
      lapses += 1;
      ease = Math.max(0.65, +(ease - 0.12).toFixed(2));
      if (!this.state.mistakes.includes(wordId)) {
        this.state.mistakes.unshift(wordId);
      }
    } else if (quality === 1) {
      // 模糊：略微降低熟练度，短期（1天或原间隔60%）再次复习
      stage = Math.max(0, stage - 1);
      interval = stage === 0 ? 1 : Math.max(1, Math.round(MAIMEMO_STEPS[stage] * 0.65));
      ease = Math.max(0.75, +(ease - 0.04).toFixed(2));
      reps += 1;
    } else {
      // 认识：沿墨墨遗忘曲线节点稳步拉长间隔
      const baseDays = MAIMEMO_STEPS[Math.min(stage, MAIMEMO_STEPS.length - 1)];
      interval = Math.max(1, Math.round(baseDays * ease));
      stage = Math.min(MAIMEMO_STEPS.length - 1, stage + 1);
      reps += 1;
      ease = Math.min(1.45, +(ease + 0.06).toFixed(2));
      if (reps >= 2) {
        this.state.mistakes = this.state.mistakes.filter((id) => id !== wordId);
      }
    }

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);
    const dueDate = getTodayKey(nextDate);

    this.state.progress[wordId] = {
      reps,
      stage,
      interval,
      ease,
      dueDate,
      lapses,
      lastReviewed: today
    };

    const log = this.ensureTodayLog();
    if (undoPrevious) {
      if (log.correct > 0) log.correct -= 1;
      this.state.xp = Math.max(0, (this.state.xp || 0) - 10);
    } else {
      log.reviewed += 1;
      if (quality >= 2) {
        log.correct += 1;
        this.state.xp = (this.state.xp || 0) + 10;
      } else {
        this.state.xp = (this.state.xp || 0) + 4;
      }
    }

    this.save();
    return this.state.progress[wordId];
  }

  getWordMemoryInfo(wordId) {
    const p = this.state.progress[wordId];
    if (!p) {
      return { stage: 0, retentionPct: 0, interval: 0, lapses: 0, statusLabel: '新词 · 首次学习', nextHint: '1天' };
    }
    const stage = typeof p.stage === 'number' ? p.stage : Math.min(p.reps || 0, 7);
    const MAIMEMO_STEPS = [1, 2, 4, 7, 15, 30, 60, 120];
    const nextDays = Math.max(1, Math.round(MAIMEMO_STEPS[Math.min(stage, 7)] * (p.ease <= 1.8 ? p.ease : 1.0)));
    const retentionPct = Math.min(99, Math.max(15, Math.round((stage / 7) * 85 + (p.lapses === 0 ? 14 : Math.max(0, 10 - p.lapses * 3)))));
    const statusLabel = stage >= 4 ? '记忆牢固' : stage >= 2 ? '巩固期' : stage >= 1 ? '初步印象' : '易忘需强化';
    return {
      stage,
      retentionPct,
      interval: p.interval || 0,
      lapses: p.lapses || 0,
      statusLabel,
      nextHint: `${nextDays}天`
    };
  }

  logListening(correct = true, wordId = null) {
    const log = this.ensureTodayLog();
    log.listening += 1;
    if (correct) {
      log.correct += 1;
    } else if (wordId && !this.state.mistakes.includes(wordId)) {
      this.state.mistakes.unshift(wordId);
    }
    this.save();
  }

  logArticleRead(articleId) {
    const log = this.ensureTodayLog();
    log.reading += 1;
    if (!this.state.readArticles.includes(articleId)) {
      this.state.readArticles.push(articleId);
    }
    this.save();
  }

  addXp(amount = 15) {
    this.state.xp = Math.max(0, (this.state.xp || 0) + amount);
    this.save();
  }

  getLevelInfo() {
    const xp = this.state.xp || 0;
    const TITLES = ['初学者', '语感萌芽', '词汇行者', '流利进阶', '地道达人', '母语思维', '语言大师'];
    const level = Math.floor(xp / 150) + 1;
    const title = TITLES[Math.min(TITLES.length - 1, level - 1)];
    const inLevelXp = xp % 150;
    return { xp, level, title, inLevelXp, nextLevelXp: 150, pct: Math.round((inLevelXp / 150) * 100) };
  }

  logAiPractice() {
    const log = this.ensureTodayLog();
    log.ai = (log.ai || 0) + 1;
    this.state.xp = (this.state.xp || 0) + 15;
    this.save();
  }

  toggleWordbook(wordId) {
    const idx = this.state.wordbook.indexOf(wordId);
    if (idx >= 0) {
      this.state.wordbook.splice(idx, 1);
      this.save();
      return false;
    } else {
      this.state.wordbook.unshift(wordId);
      this.save();
      return true;
    }
  }

  isInWordbook(wordId) {
    return this.state.wordbook.includes(wordId);
  }

  getActiveWordbookIds() {
    const validIds = new Set(this.getAllVocab().map((w) => w.id));
    return this.state.wordbook.filter((id) => validIds.has(id));
  }

  getActiveMistakeIds() {
    const validIds = new Set(this.getAllVocab().map((w) => w.id));
    return this.state.mistakes.filter((id) => validIds.has(id));
  }

  addCustomWord(wordObj, silent = false) {
    const id = 'custom-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6);
    const entry = {
      id,
      word: (wordObj.word || '').trim(),
      phoneticUK: (wordObj.phoneticUK || '').trim() || '',
      phoneticUS: (wordObj.phoneticUS || '').trim() || '',
      pos: (wordObj.pos || 'n./v.').trim(),
      meaningZh: (wordObj.meaningZh || '').trim(),
      meaningEn: (wordObj.meaningEn || '').trim(),
      root: (wordObj.root || '').trim(),
      collocations: Array.isArray(wordObj.collocations)
        ? wordObj.collocations
        : (wordObj.collocations || '')
            .split(/[,，;；]/)
            .map((s) => s.trim())
            .filter(Boolean),
      synonyms: Array.isArray(wordObj.synonyms) ? wordObj.synonyms : [],
      exampleEn: (wordObj.exampleEn || '').trim(),
      exampleZh: (wordObj.exampleZh || '').trim(),
      lang: wordObj.lang || this.state.settings.lang || 'en',
      category: wordObj.category || 'ielts',
      level: wordObj.level || '自定义'
    };
    this.state.customVocab.unshift(entry);
    this.state.wordbook.unshift(id);
    if (!silent) this.save();
    return entry;
  }

  bulkImportWords(rawText, category = 'ielts') {
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    let added = 0;
    for (const line of lines) {
      const parts = line.includes('|')
        ? line.split('|').map((s) => s.trim())
        : line.includes('\t')
          ? line.split('\t').map((s) => s.trim())
          : line.split(/[,，]/).map((s) => s.trim());
      const [word, meaningZh, root = '', exampleEn = ''] = parts;
      if (!word || !meaningZh) continue;
      this.addCustomWord({ word, meaningZh, root, exampleEn, category }, true);
      added += 1;
    }
    if (added > 0) this.save();
    return added;
  }

  deleteCustomWord(wordId) {
    this.state.customVocab = this.state.customVocab.filter((w) => w.id !== wordId);
    this.state.wordbook = this.state.wordbook.filter((id) => id !== wordId);
    this.state.mistakes = this.state.mistakes.filter((id) => id !== wordId);
    delete this.state.progress[wordId];
    this.save();
  }

  getStudyQueue(filter = 'all') {
    const today = getTodayKey();
    let pool = this.getAllVocab();
    if (filter === 'ielts') pool = pool.filter((w) => w.category === 'ielts');
    else if (filter === 'daily') pool = pool.filter((w) => w.category === 'daily');
    else if (filter === 'wordbook') pool = pool.filter((w) => this.state.wordbook.includes(w.id));
    else if (filter === 'mistakes') pool = pool.filter((w) => this.state.mistakes.includes(w.id));

    const due = [];
    const unseen = [];
    const upcoming = [];

    for (const w of pool) {
      const p = this.state.progress[w.id];
      if (!p) unseen.push(w);
      else if (p.dueDate <= today) due.push(w);
      else upcoming.push(w);
    }

    return { due, unseen, upcoming, queue: [...due, ...unseen, ...upcoming] };
  }

  getStats() {
    const all = this.getAllVocab();
    const today = getTodayKey();
    const todayLog = this.state.dailyLogs[today] || { reviewed: 0, correct: 0, listening: 0, reading: 0, ai: 0 };

    let mastered = 0;
    let learning = 0;
    let dueCount = 0;

    for (const w of all) {
      const p = this.state.progress[w.id];
      if (!p) continue;
      if (p.interval >= 6 && p.reps >= 3) mastered += 1;
      else learning += 1;
      if (p.dueDate <= today) dueCount += 1;
    }

    let streak = 0;
    const cursor = new Date();
    while (true) {
      const key = getTodayKey(cursor);
      const log = this.state.dailyLogs[key];
      const active = log && (log.reviewed > 0 || log.listening > 0 || log.reading > 0 || (log.ai || 0) > 0);
      if (active) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
      } else if (key === today) {
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }

    let totalReviewed = 0;
    let totalCorrect = 0;
    let totalListening = 0;
    let activeDays = 0;
    for (const log of Object.values(this.state.dailyLogs)) {
      const act = (log.reviewed || 0) + (log.listening || 0) + (log.reading || 0) + (log.ai || 0);
      if (act > 0) activeDays += 1;
      totalReviewed += log.reviewed || 0;
      totalCorrect += log.correct || 0;
      totalListening += log.listening || 0;
    }

    const totalAttempts = totalReviewed + totalListening;
    const accuracy = totalAttempts > 0 ? Math.min(100, Math.round((totalCorrect / totalAttempts) * 100)) : 0;

    return {
      totalWords: all.length,
      mastered,
      learning,
      unseen: all.length - mastered - learning,
      dueCount,
      wordbookCount: this.getActiveWordbookIds().length,
      mistakesCount: this.getActiveMistakeIds().length,
      todayReviewed: todayLog.reviewed,
      todayListening: todayLog.listening,
      todayReading: todayLog.reading,
      todayAi: todayLog.ai || 0,
      todayTotal: todayLog.reviewed + todayLog.listening + todayLog.reading + (todayLog.ai || 0),
      dailyGoal: this.state.settings.dailyGoal,
      streak,
      activeDays,
      accuracy,
      readArticlesCount: this.state.readArticles.length
    };
  }

  exportBackup() {
    return JSON.stringify(
      {
        app: 'LexiFlow',
        exportedAt: new Date().toISOString(),
        data: this.state
      },
      null,
      2
    );
  }

  importBackup(jsonText) {
    const parsed = JSON.parse(jsonText);
    const incoming = parsed.data || parsed;
    if (!incoming || typeof incoming !== 'object' || !incoming.settings) {
      throw new Error('无效的 LexiFlow 备份文件格式');
    }
    const base = defaultState();
    this.state = {
      ...base,
      ...incoming,
      settings: { ...base.settings, ...(incoming.settings || {}) }
    };
    this.save();
  }

  resetProgress() {
    const keepSettings = { ...this.state.settings };
    const keepCustom = [...this.state.customVocab];
    this.state = defaultState();
    this.state.settings = keepSettings;
    this.state.customVocab = keepCustom;
    this.save();
  }
}

export const store = new Store();
