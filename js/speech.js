let cachedVoices = [];

function loadVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  cachedVoices = window.speechSynthesis.getVoices() || [];
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function isTTSSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isTTSSupported()) {
    window.speechSynthesis.cancel();
  }
}

export function speakText(text, { accent = 'en-GB', rate = 1.0, onEnd = null } = {}) {
  if (!isTTSSupported() || !text) {
    if (onEnd) onEnd();
    return false;
  }

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = accent;
  utter.rate = rate;

  const voices = cachedVoices.length ? cachedVoices : loadVoices();
  if (voices.length) {
    const exactLang = voices.filter((v) => v.lang.toLowerCase().replace('_', '-') === accent.toLowerCase());
    const preferred =
      exactLang.find((v) => /google|natural|samantha|daniel|serena|aria|libby/i.test(v.name)) ||
      exactLang[0] ||
      voices.find((v) => v.lang.toLowerCase().startsWith('en'));
    if (preferred) utter.voice = preferred;
  }

  if (onEnd) {
    utter.onend = onEnd;
    utter.onerror = onEnd;
  }

  window.speechSynthesis.speak(utter);
  return true;
}

export function isRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startRecognition({ accent = 'en-GB', onResult, onError, onEnd }) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前浏览器暂不支持语音识别，建议使用 Chrome / Edge 或直接跟读自查。');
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
    if (onError) onError(event.error === 'not-allowed' ? '请允许浏览器访问麦克风权限。' : `识别出错：${event.error}`);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  recognition.start();
  return recognition;
}
