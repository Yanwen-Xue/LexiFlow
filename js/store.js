import { BUILTIN_VOCAB } from './data-vocab.js';
import { EXTRA_VOCAB } from './data-vocab-extra.js';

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
      aiProvider: 'doubao', // doubao | gemini | qwen_cloud | deepseek | ollama
      cloudBaseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
      cloudApiKey: '',
      cloudModel: 'doubao-1-5-pro-32k-250115',
      ollamaUrl: 'http://127.0.0.1:11434',
      qwenModel: 'qwen2.5:7b'
    },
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
          root: morph || '可点击「🤖 Qwen 精讲」自动生成词根记忆与例句',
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
      this._allCache = [...this.state.customVocab, ...ALL_BUILTIN_VOCAB, ...this.extendedVocab];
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
    const clean = rawWord.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g, '');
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

  reviewWord(wordId, quality) {
    const today = getTodayKey();
    const prev = this.state.progress[wordId] || {
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueDate: today,
      lapses: 0,
      lastReviewed: null
    };

    let { reps, interval, ease, lapses } = prev;
    const qMap = [1, 3, 4, 5];
    const q = qMap[quality] ?? 4;

    if (quality === 0) {
      reps = 0;
      interval = 0;
      lapses += 1;
      ease = Math.max(1.3, ease - 0.2);
      if (!this.state.mistakes.includes(wordId)) {
        this.state.mistakes.unshift(wordId);
      }
    } else {
      if (reps === 0) {
        interval = quality === 3 ? 3 : 1;
      } else if (reps === 1) {
        interval = quality === 1 ? 2 : quality === 3 ? 6 : 4;
      } else {
        const mult = quality === 1 ? 1.2 : quality === 3 ? ease * 1.3 : ease;
        interval = Math.max(1, Math.round(interval * mult));
      }
      reps += 1;
      ease = Math.max(1.3, +(ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2));
      if (quality >= 2 && reps >= 2) {
        this.state.mistakes = this.state.mistakes.filter((id) => id !== wordId);
      }
    }

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + interval);
    const dueDate = getTodayKey(nextDate);

    this.state.progress[wordId] = {
      reps,
      interval,
      ease,
      dueDate,
      lapses,
      lastReviewed: today
    };

    const log = this.ensureTodayLog();
    log.reviewed += 1;
    if (quality >= 2) log.correct += 1;

    this.save();
    return this.state.progress[wordId];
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

  logAiPractice() {
    const log = this.ensureTodayLog();
    log.ai = (log.ai || 0) + 1;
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
      root: (wordObj.root || '').trim() || '自定义词条（可点击 Qwen 深度精讲自动生成词根解析）',
      collocations: Array.isArray(wordObj.collocations)
        ? wordObj.collocations
        : (wordObj.collocations || '')
            .split(/[,，;；]/)
            .map((s) => s.trim())
            .filter(Boolean),
      synonyms: Array.isArray(wordObj.synonyms) ? wordObj.synonyms : [],
      exampleEn: (wordObj.exampleEn || '').trim(),
      exampleZh: (wordObj.exampleZh || '').trim(),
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
      wordbookCount: this.state.wordbook.length,
      mistakesCount: this.state.mistakes.length,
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
