// Studio-Quality Dynamic Pronunciation & Speech Recognition Engine (Android APK + Desktop + iOS)
// - Dynamic Natural Human TTS for ANY English sentence (no robotic voice!):
//   1. In Android APK: Native CapacitorHttp fetches Youdao DictVoice (UK/US) or Google TTS as base64 MP3 (zero CORS/WebView failures), cached in memory.
//   2. On Desktop/Web: Plays Youdao DictVoice / Google TTS via HTMLAudioElement.
//   3. Offline fallback: Bundled local Neural MP3 -> Capacitor Native TTS -> Web Speech API (preferring neural voices).
// - Real Speech Recognition:
//   1. In Android APK: @capacitor-community/speech-recognition (native Android recognizer + mic permission).
//   2. On Desktop/Web: window.SpeechRecognition / webkitSpeechRecognition.

let cachedVoices = [];
let currentAudio = null;
let speakSessionId = 0;
const audioDataCache = new Map(); // key -> data:audio/mpeg;base64,... (max 80 entries)

function rememberAudio(key, dataUrl) {
  if (audioDataCache.size >= 80) {
    const firstKey = audioDataCache.keys().next().value;
    if (firstKey) audioDataCache.delete(firstKey);
  }
  audioDataCache.set(key, dataUrl);
}

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

function getNativeTTS() {
  return typeof window !== 'undefined' && window.Capacitor?.Plugins?.TextToSpeech
    ? window.Capacitor.Plugins.TextToSpeech
    : null;
}

function getNativeHttp() {
  return typeof window !== 'undefined' && window.Capacitor?.Plugins?.CapacitorHttp
    ? window.Capacitor.Plugins.CapacitorHttp
    : null;
}

function getNativeSpeechRec() {
  return typeof window !== 'undefined' && window.Capacitor?.Plugins?.SpeechRecognition
    ? window.Capacitor.Plugins.SpeechRecognition
    : null;
}

export function isTTSSupported() {
  return true;
}

export function stopSpeaking() {
  speakSessionId += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }
  const nativeTTS = getNativeTTS();
  if (nativeTTS && nativeTTS.stop) {
    nativeTTS.stop().catch(() => {});
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {}
  }
}

export function playAudioFile(url, { rate = 1.0, onEnd = null, onFail = null } = {}) {
  stopSpeaking();
  const mySession = speakSessionId;
  try {
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.65, Math.min(1.5, rate));
    currentAudio = audio;
    let settled = false;
    const done = () => {
      if (settled || mySession !== speakSessionId) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (onEnd) onEnd();
    };
    const fail = () => {
      if (settled || mySession !== speakSessionId) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (onFail) onFail();
    };
    audio.onended = done;
    audio.onerror = fail;
    const p = audio.play();
    if (p && p.catch) p.catch(fail);
    return true;
  } catch {
    if (onFail) onFail();
    return false;
  }
}

function speakWithWebSpeech(text, { accent = 'en-GB', rate = 1.0, onEnd = null } = {}) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    if (onEnd) onEnd();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = accent;
    utter.rate = rate;
    const voices = cachedVoices.length ? cachedVoices : loadVoices();
    if (voices.length) {
      const exact = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === accent.toLowerCase());
      const preferred =
        exact.find((v) => /natural|neural|google|aria|sonia|samantha|daniel|serena|libby/i.test(v.name)) ||
        exact[0] ||
        voices.find((v) => v.lang.toLowerCase().startsWith('en'));
      if (preferred) utter.voice = preferred;
    }
    if (onEnd) {
      utter.onend = onEnd;
      utter.onerror = onEnd;
    }
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    if (onEnd) onEnd();
    return false;
  }
}

async function speakWithNativeTTS(text, { accent = 'en-GB', rate = 1.0, onEnd = null } = {}) {
  const nativeTTS = getNativeTTS();
  if (!nativeTTS) return false;
  try {
    await nativeTTS.speak({
      text,
      lang: accent,
      rate: Math.max(0.5, Math.min(2.0, rate)),
      pitch: 1.0,
      volume: 1.0,
      category: 'ambient'
    });
    if (onEnd) onEnd();
    return true;
  } catch {
    return false;
  }
}

function sanitizeForTTS(chunk) {
  return String(chunk || '')
    .replace(/[*_`#>~]/g, ' ')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitIntoNaturalChunks(text, maxLen = 155) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.match(/[^.!?。！？]+[.!?。！？]+|[^.!?。！？]+$/g) || [clean];
  const chunks = [];
  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxLen) {
      chunks.push(trimmed);
    } else {
      const sub = trimmed.split(/(?<=[,;—:、，；])\s*/);
      let buf = '';
      for (const part of sub) {
        if ((buf + ' ' + part).trim().length <= maxLen) {
          buf = (buf + ' ' + part).trim();
        } else {
          if (buf) chunks.push(buf);
          buf = part.slice(0, maxLen);
        }
      }
      if (buf) chunks.push(buf);
    }
  }
  return chunks.length ? chunks : [clean.slice(0, maxLen)];
}

function playAudioSrc(src, { rate = 1.0, sessionId }) {
  return new Promise((resolve, reject) => {
    if (sessionId !== speakSessionId) return resolve(false);
    const audio = new Audio(src);
    audio.playbackRate = Math.max(0.65, Math.min(1.5, rate));
    currentAudio = audio;
    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        try { audio.pause(); } catch {}
        if (currentAudio === audio) currentAudio = null;
        reject(new Error('audio_timeout'));
      }
    }, 15000);
    audio.onended = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (currentAudio === audio) currentAudio = null;
      resolve(true);
    };
    audio.onerror = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('audio_error'));
    };
    const p = audio.play();
    if (p && p.catch) {
      p.catch(() => {
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          if (currentAudio === audio) currentAudio = null;
          reject(new Error('play_rejected'));
        }
      });
    }
  });
}

async function fetchAudioViaNativeHttp(url) {
  const capHttp = getNativeHttp();
  if (!capHttp) return null;
  const res = await capHttp.get({
    url,
    responseType: 'blob',
    headers: {
      'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36'
    },
    connectTimeout: 8000,
    readTimeout: 10000
  });
  if (res.status >= 200 && res.status < 300 && typeof res.data === 'string' && res.data.length > 200) {
    return `data:audio/mpeg;base64,${res.data}`;
  }
  return null;
}

async function playOnlineChunk(chunk, { accent = 'en-GB', rate = 1.0, sessionId }) {
  if (sessionId !== speakSessionId) return false;
  const sanitized = sanitizeForTTS(chunk);
  if (!sanitized) return true;

  const cacheKey = `${accent}:${sanitized}`;
  if (audioDataCache.has(cacheKey)) {
    return playAudioSrc(audioDataCache.get(cacheKey), { rate, sessionId });
  }

  const langLower = String(accent || 'en-GB').toLowerCase();
  let urls = [];
  if (langLower.startsWith('ja')) {
    urls = [
      `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(sanitized)}&le=jap`,
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ja&q=${encodeURIComponent(sanitized)}`
    ];
  } else if (langLower.startsWith('es')) {
    urls = [
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=es&q=${encodeURIComponent(sanitized)}`,
      `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(sanitized)}&le=es`
    ];
  } else {
    const type = accent === 'en-GB' ? 1 : 2;
    urls = [
      `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(sanitized)}&type=${type}`,
      `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(accent)}&q=${encodeURIComponent(sanitized)}`
    ];
  }

  const capHttp = getNativeHttp();
  for (const url of urls) {
    if (sessionId !== speakSessionId) return false;
    try {
      if (capHttp) {
        const dataUrl = await fetchAudioViaNativeHttp(url);
        if (dataUrl && sessionId === speakSessionId) {
          rememberAudio(cacheKey, dataUrl);
          return await playAudioSrc(dataUrl, { rate, sessionId });
        }
      } else {
        return await playAudioSrc(url, { rate, sessionId });
      }
    } catch {
      // Try next TTS provider
    }
  }
  throw new Error('all_online_tts_failed');
}

export function speakText(text, { accent = 'en-GB', rate = 1.0, onEnd = null } = {}) {
  if (!text || !String(text).trim()) {
    if (onEnd) onEnd();
    return false;
  }
  stopSpeaking();
  const mySession = speakSessionId;
  const clean = String(text).trim();

  const fallbackOffline = async () => {
    if (mySession !== speakSessionId) return;
    const okNative = await speakWithNativeTTS(clean, { accent, rate, onEnd });
    if (!okNative && mySession === speakSessionId) {
      speakWithWebSpeech(clean, { accent, rate, onEnd });
    }
  };

  const canUseOnline = typeof navigator !== 'undefined' && navigator.onLine !== false;
  if (canUseOnline) {
    const chunks = splitIntoNaturalChunks(clean, 165);
    (async () => {
      try {
        for (const ch of chunks) {
          if (mySession !== speakSessionId) return;
          await playOnlineChunk(ch, { accent, rate, sessionId: mySession });
        }
        if (mySession === speakSessionId && onEnd) onEnd();
      } catch {
        if (mySession === speakSessionId) fallbackOffline();
      }
    })();
    return true;
  }

  fallbackOffline();
  return true;
}

// ===== Unified Speech Recognition (Android Native Plugin + Web Speech API) =====
export function isRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(getNativeSpeechRec() || window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startRecognition({ accent = 'en-GB', onResult, onError, onEnd }) {
  const nativeRec = getNativeSpeechRec();
  if (nativeRec) {
    let stopped = false;
    const handle = {
      stop: async () => {
        if (stopped) return;
        stopped = true;
        try { await nativeRec.stop(); } catch {}
      }
    };

    (async () => {
      try {
        const avail = await nativeRec.available();
        if (!avail?.available) {
          if (onError) onError('当前手机未启用系统语音识别服务，请在系统设置中开启语音输入。');
          if (onEnd) onEnd();
          return;
        }
        const perm = await nativeRec.checkPermissions();
        if (perm?.speechRecognition !== 'granted') {
          const req = await nativeRec.requestPermissions();
          if (req?.speechRecognition !== 'granted') {
            if (onError) onError('请授予麦克风权限后再进行语音识别。');
            if (onEnd) onEnd();
            return;
          }
        }
        const res = await nativeRec.start({
          language: accent || 'en-US',
          maxResults: 1,
          prompt: '请说出英语句子...',
          partialResults: false,
          popup: true
        });
        const transcript = (res?.matches && res.matches[0]) || '';
        if (transcript && onResult) onResult({ transcript, confidence: 0.95 });
        else if (!stopped && onError) onError('未识别到清晰语音，请靠近麦克风再试一次。');
      } catch (err) {
        if (!stopped && onError) {
          const msg = err?.message || String(err || '');
          onError(msg.includes('cancel') ? '已取消语音识别' : `语音识别失败：${msg || '请检查麦克风权限'}`);
        }
      } finally {
        stopped = true;
        if (onEnd) onEnd();
      }
    })();
    return handle;
  }

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前环境暂不支持语音识别，建议使用安卓 APK 或 Chrome / Edge 浏览器。');
    if (onEnd) onEnd();
    return null;
  }
  const recognition = new Rec();
  recognition.lang = accent;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    const confidence = event.results?.[0]?.[0]?.confidence || 0;
    if (onResult) onResult({ transcript, confidence });
  };
  recognition.onerror = (event) => {
    if (onError) onError(event.error === 'not-allowed' ? '请允许麦克风权限。' : `识别出错：${event.error}`);
  };
  recognition.onend = () => {
    if (onEnd) onEnd();
  };
  recognition.start();
  return recognition;
}

// WeChat-style Press-and-Hold Speech Recognition (Android Native partialResults + Web Speech continuous)
export function startHoldRecognition({ accent = 'en-GB', onPartial, onFinal, onError }) {
  let latestText = '';
  let cancelled = false;
  let finished = false;
  let listenerHandle = null;

  const nativeRec = getNativeSpeechRec();
  if (nativeRec) {
    const cleanup = async () => {
      if (listenerHandle && typeof listenerHandle.remove === 'function') {
        try { await listenerHandle.remove(); } catch {}
        listenerHandle = null;
      }
    };

    const controller = {
      finish: async () => {
        if (finished || cancelled) return;
        finished = true;
        try { await nativeRec.stop(); } catch {}
        setTimeout(async () => {
          await cleanup();
          if (!cancelled && onFinal) onFinal(latestText.trim());
        }, 280);
      },
      cancel: async () => {
        if (cancelled) return;
        cancelled = true;
        try { await nativeRec.stop(); } catch {}
        await cleanup();
      }
    };

    (async () => {
      try {
        const avail = await nativeRec.available();
        if (!avail?.available) {
          if (onError) onError('当前设备未启用系统语音识别服务');
          return;
        }
        const perm = await nativeRec.checkPermissions();
        if (perm?.speechRecognition !== 'granted') {
          const req = await nativeRec.requestPermissions();
          if (req?.speechRecognition !== 'granted') {
            if (onError) onError('请允许麦克风权限后再按住说话');
            return;
          }
          // Permission dialog stole touch focus; ask user to press and hold once more cleanly
          if (onError) onError('麦克风权限已开启，请再次按住说话');
          return;
        }
        if (cancelled || finished) return;
        if (typeof nativeRec.addListener === 'function') {
          listenerHandle = await nativeRec.addListener('partialResults', (data) => {
            const text = (data?.matches && data.matches[0]) || '';
            if (text && !cancelled) {
              latestText = text;
              if (onPartial) onPartial(text);
            }
          });
        }
        try {
          const res = await nativeRec.start({
            language: accent || 'en-US',
            maxResults: 1,
            partialResults: true,
            popup: false
          });
          const matched = (res?.matches && res.matches[0]) || '';
          if (matched) latestText = matched;
        } catch {
          // Fallback to popup mode on ROMs that require system voice sheet
          if (cancelled) return;
          const res = await nativeRec.start({
            language: accent || 'en-US',
            maxResults: 1,
            prompt: '请说话...',
            partialResults: false,
            popup: true
          });
          const matched = (res?.matches && res.matches[0]) || '';
          if (matched && !cancelled) {
            latestText = matched;
            finished = true;
            await cleanup();
            if (onFinal) onFinal(latestText.trim());
          }
        }
      } catch (err) {
        if (!cancelled && !finished && onError) {
          onError(err?.message || '语音识别未能启动，请检查麦克风权限');
        }
      }
    })();

    return controller;
  }

  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前浏览器暂不支持语音识别，建议使用安卓 APK 或 Chrome / Edge');
    return { finish: () => {}, cancel: () => {} };
  }

  const recognition = new Rec();
  recognition.lang = accent;
  recognition.interimResults = true;
  recognition.continuous = true;
  let finalChunks = '';

  recognition.onresult = (event) => {
    if (cancelled) return;
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) finalChunks += t + ' ';
      else interim += t;
    }
    latestText = (finalChunks + interim).trim();
    if (latestText && onPartial) onPartial(latestText);
  };
  recognition.onerror = (event) => {
    if (!cancelled && event.error !== 'no-speech' && event.error !== 'aborted' && onError) {
      onError(event.error === 'not-allowed' ? '请允许麦克风权限' : `识别出错：${event.error}`);
    }
  };
  let finalSent = false;
  const emitFinal = () => {
    if (finalSent || cancelled) return;
    finalSent = true;
    if (onFinal) onFinal(latestText.trim());
  };

  recognition.onend = () => {
    if (!cancelled && finished) emitFinal();
  };

  try { recognition.start(); } catch {}

  return {
    finish: () => {
      if (finished || cancelled) return;
      finished = true;
      try { recognition.stop(); } catch {}
      setTimeout(emitFinal, 420);
    },
    cancel: () => {
      cancelled = true;
      try { recognition.abort(); } catch {}
    }
  };
}
