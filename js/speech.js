// Studio-Quality Pronunciation Engine for Android APK + Desktop + iOS:
// 1. Bundled offline Neural MP3 voice pack (Microsoft SoniaNeural / AriaNeural) for full articles
// 2. Sentence-splitting sequential playback via crisp UK/US DictVoice (eliminates robotic Android TTS on long sentences!)
// 3. Offline fallback: Capacitor Native Android TextToSpeech -> Web Speech API

let cachedVoices = [];
let currentAudio = null;
let speakSessionId = 0;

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
        exact.find((v) => /google|natural|samantha|daniel|serena|aria|libby/i.test(v.name)) ||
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

function splitIntoNaturalChunks(text, maxLen = 170) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return [clean];
  const sentences = clean.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [clean];
  const chunks = [];
  for (const s of sentences) {
    const trimmed = s.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxLen) {
      chunks.push(trimmed);
    } else {
      // Split long sentence at comma/semicolon/dash
      const sub = trimmed.split(/(?<=[,;—:])\s+/);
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

function playOnlineChunk(chunk, { accent = 'en-GB', rate = 1.0, sessionId }) {
  return new Promise((resolve, reject) => {
    if (sessionId !== speakSessionId) return resolve(false);
    const type = accent === 'en-GB' ? 1 : 2;
    const sanitized = chunk
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[—–]/g, ', ')
      .replace(/[^\w\s'.,?!-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(sanitized)}&type=${type}`;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.65, Math.min(1.5, rate));
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      resolve(true);
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      reject(new Error('online_audio_failed'));
    };
    const p = audio.play();
    if (p && p.catch) p.catch(() => reject(new Error('play_rejected')));
  });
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
    const chunks = splitIntoNaturalChunks(clean, 175);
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

export function isRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startRecognition({ accent = 'en-GB', onResult, onError, onEnd }) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前环境暂不支持在线语音识别，你可以点击发音按钮反复跟读对比。');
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
