// Online Real-Time English Article Fetcher (Android APK CapacitorHttp + Desktop Fetch)
// Primary: The Guardian Open Platform (authentic British English long-form journalism — ideal for IELTS!)
// Fallbacks: Wikipedia Curated Deep Articles -> China Daily RSS (works even without VPN)

const CACHE_KEY = 'lexiflow_online_articles_v1';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // Auto-refresh every 6 hours when online

function getCapHttp() {
  return typeof window !== 'undefined' && window.Capacitor?.Plugins?.CapacitorHttp
    ? window.Capacitor.Plugins.CapacitorHttp
    : null;
}

async function httpGetJson(url, timeoutMs = 10000) {
  const capHttp = getCapHttp();
  if (capHttp) {
    const res = await capHttp.get({
      url,
      headers: { Accept: 'application/json' },
      connectTimeout: timeoutMs,
      readTimeout: timeoutMs
    });
    if (res.status < 200 || res.status >= 300) throw new Error(`HTTP ${res.status}`);
    return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function httpGetText(url, timeoutMs = 10000) {
  const capHttp = getCapHttp();
  if (capHttp) {
    const res = await capHttp.get({
      url,
      headers: { Accept: 'application/xml,text/xml,text/plain,*/*' },
      connectTimeout: timeoutMs,
      readTimeout: timeoutMs
    });
    if (res.status < 200 || res.status >= 300) throw new Error(`HTTP ${res.status}`);
    return typeof res.data === 'string' ? res.data : JSON.stringify(res.data);
  }
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function splitBodyIntoParagraphs(bodyText = '', maxParagraphs = 8) {
  const clean = String(bodyText || '').replace(/\r/g, '').trim();
  if (!clean) return [];
  // First try explicit double newlines
  let rawParas = clean.split(/\n{2,}/).map((p) => p.trim()).filter((p) => p.length > 60);
  // If Guardian returned one giant block, group sentences cleanly (~3-4 sentences per paragraph)
  if (rawParas.length <= 1) {
    const sentences = clean.match(/[^.!?]+[.!?]+(?:\s|$)/g) || [clean];
    rawParas = [];
    let buf = '';
    for (const s of sentences) {
      if ((buf + ' ' + s).trim().length > 420 && buf.length > 180) {
        rawParas.push(buf.trim());
        buf = s.trim();
      } else {
        buf = (buf + ' ' + s).trim();
      }
      if (rawParas.length >= maxParagraphs) break;
    }
    if (buf.trim() && rawParas.length < maxParagraphs) rawParas.push(buf.trim());
  }
  return rawParas.slice(0, maxParagraphs).map((en) => ({ en, zh: '' }));
}

let guardianSectionIdx = 0;

async function fetchFromGuardian() {
  const sections = ['science', 'environment', 'technology', 'culture', 'education', 'society'];
  const pick = sections[guardianSectionIdx % sections.length];
  guardianSectionIdx += 1;
  const url = `https://content.guardianapis.com/search?api-key=test&section=${pick}&order-by=newest&show-fields=bodyText,trailText,wordcount&page-size=10`;
  const data = await httpGetJson(url, 10000);
  const results = data?.response?.results || [];
  const articles = [];
  for (const item of results) {
    const body = item?.fields?.bodyText || '';
    if (body.length < 700) continue;
    const paragraphs = splitBodyIntoParagraphs(body, 8);
    if (paragraphs.length < 2) continue;
    const words = Number(item?.fields?.wordcount) || body.split(/\s+/).length;
    const mins = Math.max(3, Math.round(words / 180));
    articles.push({
      id: `live-g-${item.id.replace(/[^a-z0-9]/gi, '').slice(-14)}`,
      category: 'online',
      isOnline: true,
      source: 'The Guardian',
      sourceUrl: item.webUrl || '',
      tag: `外刊精读 · ${item.sectionName || 'Guardian'}`,
      readTime: `${mins} 分钟 · ${words} 词`,
      title: item.webTitle,
      titleZh: stripHtml(item?.fields?.trailText || 'The Guardian 实时原版英文报道'),
      summary: stripHtml(item?.fields?.trailText || paragraphs[0].en.slice(0, 140)),
      keyWords: [],
      paragraphs,
      quiz: []
    });
    if (articles.length >= 6) break;
  }
  return articles;
}

async function fetchFromWikipedia() {
  const topics = [
    'Urban_heat_island',
    'Renewable_energy',
    'Artificial_intelligence',
    'Cognitive_psychology',
    'Climate_change_mitigation',
    'Ocean_acidification',
    'Biodiversity',
    'Sustainable_agriculture',
    'Behavioral_economics',
    'Circadian_rhythm'
  ];
  const shuffled = [...topics].sort(() => Math.random() - 0.5).slice(0, 4);
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&exchars=3800&titles=${encodeURIComponent(shuffled.join('|'))}&format=json&origin=*`;
  const data = await httpGetJson(url, 10000);
  const pages = Object.values(data?.query?.pages || {});
  const articles = [];
  for (const p of pages) {
    const text = (p.extract || '').replace(/==+[^=]+==+/g, '\n\n');
    const paragraphs = splitBodyIntoParagraphs(text, 7);
    if (paragraphs.length < 2) continue;
    const words = paragraphs.map((x) => x.en).join(' ').split(/\s+/).length;
    articles.push({
      id: `live-w-${p.pageid}`,
      category: 'online',
      isOnline: true,
      source: 'Wikipedia',
      sourceUrl: `https://en.wikipedia.org/?curid=${p.pageid}`,
      tag: '百科长文 · 学术阅读',
      readTime: `${Math.max(3, Math.round(words / 180))} 分钟 · ${words} 词`,
      title: p.title,
      titleZh: '英文学术百科长文（联网抓取）',
      summary: paragraphs[0].en.slice(0, 150) + '...',
      keyWords: [],
      paragraphs,
      quiz: []
    });
  }
  return articles;
}

async function fetchFromChinaDailyRss() {
  const xml = await httpGetText('https://www.chinadaily.com.cn/rss/world_rss.xml', 10000);
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  const items = Array.from(doc.querySelectorAll('item')).slice(0, 8);
  const articles = [];
  for (let i = 0; i < items.length; i++) {
    const title = stripHtml(items[i].querySelector('title')?.textContent || '');
    const desc = stripHtml(items[i].querySelector('description')?.textContent || '');
    const link = items[i].querySelector('link')?.textContent?.trim() || '';
    if (!title || desc.length < 120) continue;
    const paragraphs = splitBodyIntoParagraphs(desc, 6);
    if (!paragraphs.length) continue;
    articles.push({
      id: `live-cd-${i}-${title.slice(0, 10).replace(/\W/g, '')}`,
      category: 'online',
      isOnline: true,
      source: 'China Daily',
      sourceUrl: link,
      tag: '外刊速递 · China Daily',
      readTime: '3 分钟',
      title,
      titleZh: 'China Daily 实时英文新闻',
      summary: desc.slice(0, 140),
      keyWords: [],
      paragraphs,
      quiz: []
    });
  }
  return articles;
}

export function getCachedOnlineArticles() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { articles: [], fetchedAt: 0 };
    const parsed = JSON.parse(raw);
    return {
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      fetchedAt: Number(parsed.fetchedAt) || 0
    };
  } catch {
    return { articles: [], fetchedAt: 0 };
  }
}

export function isOnlineCacheStale() {
  const { articles, fetchedAt } = getCachedOnlineArticles();
  return !articles.length || Date.now() - fetchedAt > CACHE_TTL_MS;
}

export async function fetchOnlineArticles(force = false) {
  const cached = getCachedOnlineArticles();
  if (!force && cached.articles.length && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
    return { articles: cached.articles, fromCache: true, source: cached.articles[0]?.source || '' };
  }

  let fetched = [];
  const providers = [fetchFromGuardian, fetchFromWikipedia, fetchFromChinaDailyRss];
  for (const fn of providers) {
    try {
      const list = await fn();
      if (list && list.length) {
        fetched = list;
        break;
      }
    } catch {
      // Try next source
    }
  }

  if (!fetched.length) {
    if (cached.articles.length) {
      return { articles: cached.articles, fromCache: true, error: '当前网络暂不可达，已显示上次缓存的外刊' };
    }
    throw new Error('暂无法连接外刊源，请检查网络连接后重试');
  }

  // Merge new articles on top of cached (keep up to 24 unique)
  const mergedMap = new Map();
  for (const a of [...fetched, ...cached.articles]) {
    if (!mergedMap.has(a.id)) mergedMap.set(a.id, a);
  }
  const merged = Array.from(mergedMap.values()).slice(0, 24);
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ articles: merged, fetchedAt: Date.now() }));
  } catch {}
  return { articles: merged, fromCache: false, source: fetched[0]?.source || 'Online' };
}

// Live online English dictionary lookup for rare/specialized words not in the 7,347 offline bank
const dictCache = new Map();

export async function lookupWordOnline(word) {
  const clean = String(word || '').trim().toLowerCase().replace(/[^a-z'-]/g, '');
  if (!clean) return null;
  if (dictCache.has(clean)) return dictCache.get(clean);
  try {
    const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`;
    const data = await httpGetJson(url, 7000);
    const entry = Array.isArray(data) ? data[0] : null;
    if (!entry) return null;
    const phonetic =
      entry.phonetic ||
      (entry.phonetics || []).find((p) => p.text)?.text ||
      '';
    const meanings = (entry.meanings || []).slice(0, 3).map((m) => ({
      pos: m.partOfSpeech || '',
      def: m.definitions?.[0]?.definition || '',
      example: m.definitions?.[0]?.example || ''
    })).filter((m) => m.def);
    const result = {
      word: entry.word || clean,
      phonetic,
      meanings
    };
    dictCache.set(clean, result);
    return result;
  } catch {
    return null;
  }
}
