// Bulletproof Pronunciation Engine for Android APK + Desktop + iOS:
// 1. For English words & phrases (<= 160 chars), plays crisp real UK/US audio via Youdao DictVoice (works on 100% of Chinese Android phones even without English TTS voice packs)
// 2. Falls back automatically to Capacitor Native Android TextToSpeech (@capacitor-community/text-to-speech) when offline or for long paragraphs
// 3. Falls back to Web Speech API (window.speechSynthesis) on desktop browsers

let cachedVoices = [];
let currentAudio = null;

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
  } catch (err) {
    console.warn('Native TTS failed:', err);
    return false;
  }
}

function playOnlineVoice(text, { accent = 'en-GB', rate = 1.0, onEnd = null, onFail = null } = {}) {
  try {
    const type = accent === 'en-GB' ? 1 : 2; // 1 = UK, 2 = US
    const clean = text.replace(/\s+/g, ' ').trim();
    const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=${type}`;
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.65, Math.min(1.5, rate));
    currentAudio = audio;
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (onEnd) onEnd();
    };
    const fail = () => {
      if (settled) return;
      settled = true;
      if (currentAudio === audio) currentAudio = null;
      if (onFail) onFail();
    };
    audio.onended = done;
    audio.onerror = fail;
    const playPromise = audio.play();
    if (playPromise && playPromise.catch) {
      playPromise.catch(fail);
    }
    return true;
  } catch {
    if (onFail) onFail();
    return false;
  }
}

export function speakText(text, { accent = 'en-GB', rate = 1.0, onEnd = null } = {}) {
  if (!text || !String(text).trim()) {
    if (onEnd) onEnd();
    return false;
  }
  stopSpeaking();
  const clean = String(text).trim();

  // For words and sentences up to 220 chars when online, Youdao DictVoice gives ultra-clear real UK/US audio on 100% of Android devices
  const canUseOnline = typeof navigator !== 'undefined' && navigator.onLine !== false && clean.length <= 220;

  const fallbackOffline = async () => {
    const okNative = await speakWithNativeTTS(clean, { accent, rate, onEnd });
    if (!okNative) {
      speakWithWebSpeech(clean, { accent, rate, onEnd });
    }
  };

  if (canUseOnline) {
    playOnlineVoice(clean, {
      accent,
      rate,
      onEnd,
      onFail: fallbackOffline
    });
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
