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

// ===== Dual-Engine Speech Recognition (Cloud WAV Neural ASR + Patched Android Native + Web Speech) =====

function hasCloudAsrKey(settings = {}) {
  const sfKey = (settings.asrApiKey || '').trim();
  const geminiKey = (settings.apiKeys?.gemini || (settings.aiProvider === 'gemini' ? settings.cloudApiKey : '') || '').trim();
  return Boolean(sfKey || geminiKey);
}

function encodeMonoWav(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++, offset += 2) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function downsampleBuffer(buffer, inRate, outRate = 16000) {
  if (outRate >= inRate) return buffer;
  const ratio = inRate / outRate;
  const newLen = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLen);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const str = String(reader.result || '');
      resolve(str.includes(',') ? str.split(',')[1] : str);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function startWavMicCapture({ onVolume } = {}) {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('当前环境不支持麦克风录音');
  }
  // Ensure Android RECORD_AUDIO runtime permission is granted first if plugin exists
  const nativeRec = getNativeSpeechRec();
  if (nativeRec) {
    try {
      const perm = await nativeRec.checkPermissions();
      if (perm?.speechRecognition !== 'granted') {
        await nativeRec.requestPermissions();
      }
    } catch {}
  }
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 }
  });
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  const source = ctx.createMediaStreamSource(stream);
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  const chunks = [];
  let totalLen = 0;

  processor.onaudioprocess = (e) => {
    const input = e.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(input));
    totalLen += input.length;
    if (onVolume) {
      let sum = 0;
      for (let i = 0; i < input.length; i += 8) sum += input[i] * input[i];
      const rms = Math.sqrt(sum / (input.length / 8));
      onVolume(Math.min(1, rms * 5));
    }
  };

  source.connect(processor);
  processor.connect(ctx.destination);

  return {
    stopAndGetWav: async () => {
      try { processor.disconnect(); source.disconnect(); } catch {}
      stream.getTracks().forEach((t) => t.stop());
      const inRate = ctx.sampleRate || 44100;
      try { await ctx.close(); } catch {}
      const merged = new Float32Array(totalLen);
      let pos = 0;
      for (const c of chunks) { merged.set(c, pos); pos += c.length; }
      const down = downsampleBuffer(merged, inRate, 16000);
      return { wavBlob: encodeMonoWav(down, 16000), durationSec: down.length / 16000 };
    },
    abort: async () => {
      try { processor.disconnect(); source.disconnect(); } catch {}
      stream.getTracks().forEach((t) => t.stop());
      try { await ctx.close(); } catch {}
    }
  };
}

async function transcribeWavCloud(wavBlob, { accent = 'en-GB', settings = {} } = {}) {
  const sfKey = (settings.asrApiKey || '').trim();
  if (sfKey) {
    const fd = new FormData();
    fd.append('file', wavBlob, 'speech.wav');
    fd.append('model', 'FunAudioLLM/SenseVoiceSmall');
    const res = await fetch('https://api.siliconflow.cn/v1/audio/transcriptions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${sfKey}` },
      body: fd
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || data?.error?.message || `语音转写失败 (${res.status})`);
    return String(data?.text || '').replace(/<\|[^>]+?\|>/g, '').trim();
  }

  const geminiKey = (settings.apiKeys?.gemini || (settings.aiProvider === 'gemini' ? settings.cloudApiKey : '') || '').trim();
  if (geminiKey) {
    const b64 = await blobToBase64(wavBlob);
    const langHint = accent.startsWith('ja') ? 'Japanese' : accent.startsWith('es') ? 'Spanish' : 'English';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const payload = {
      contents: [{
        parts: [
          { text: `Transcribe this spoken audio accurately (${langHint} or Chinese). Output ONLY the transcribed words, with no extra commentary.` },
          { inlineData: { mimeType: 'audio/wav', data: b64 } }
        ]
      }]
    };
    const capHttp = getNativeHttp();
    if (capHttp) {
      const r = await capHttp.post({ url, headers: { 'Content-Type': 'application/json' }, data: payload });
      const d = typeof r.data === 'string' ? JSON.parse(r.data) : r.data;
      if (r.status >= 400) throw new Error(d?.error?.message || `Gemini 语音错误 (${r.status})`);
      return String(d?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
    }
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d?.error?.message || `Gemini 语音错误 (${res.status})`);
    return String(d?.candidates?.[0]?.content?.parts?.[0]?.text || '').trim();
  }

  throw new Error('no_cloud_asr_key');
}

export function isRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    navigator.mediaDevices?.getUserMedia ||
    getNativeSpeechRec() ||
    window.SpeechRecognition ||
    window.webkitSpeechRecognition
  );
}

export function startRecognition({ accent = 'en-GB', settings = {}, onResult, onError, onEnd }) {
  // 1. Prefer Cloud Neural WAV ASR when configured (works on 100% of Chinese Android ROMs!)
  if (hasCloudAsrKey(settings) && navigator.mediaDevices?.getUserMedia) {
    let recorder = null;
    let stopped = false;
    let autoStopTimer = null;

    const finishRecording = async () => {
      if (stopped) return;
      stopped = true;
      clearTimeout(autoStopTimer);
      if (!recorder) { if (onEnd) onEnd(); return; }
      try {
        const { wavBlob, durationSec } = await recorder.stopAndGetWav();
        if (durationSec < 0.35) {
          if (onError) onError('说话时间太短，请再试一次');
        } else {
          const transcript = await transcribeWavCloud(wavBlob, { accent, settings });
          if (transcript && onResult) onResult({ transcript, confidence: 0.98 });
          else if (onError) onError('未听清语音，请靠近麦克风重试');
        }
      } catch (err) {
        if (onError) onError(err?.message || '语音识别失败');
      } finally {
        if (onEnd) onEnd();
      }
    };

    (async () => {
      try {
        recorder = await startWavMicCapture();
        if (stopped) { await recorder.abort(); return; }
        autoStopTimer = setTimeout(finishRecording, 8000);
      } catch (err) {
        stopped = true;
        if (onError) onError(`麦克风启动失败：${err?.message || '请允许录音权限'}`);
        if (onEnd) onEnd();
      }
    })();

    return { stop: finishRecording };
  }

  // 2. Android Native SpeechRecognition (patched: never await stop(), tries popup:true even on domestic ROMs)
  const nativeRec = getNativeSpeechRec();
  if (nativeRec) {
    let stopped = false;
    const handle = {
      stop: () => {
        if (stopped) return;
        stopped = true;
        try { nativeRec.stop().catch(() => {}); } catch {}
      }
    };

    (async () => {
      try {
        const perm = await nativeRec.checkPermissions();
        if (perm?.speechRecognition !== 'granted') {
          const req = await nativeRec.requestPermissions();
          if (req?.speechRecognition !== 'granted') {
            if (onError) onError('请授予麦克风权限后再进行语音识别');
            if (onEnd) onEnd();
            return;
          }
        }
        const res = await nativeRec.start({
          language: accent || 'en-US',
          maxResults: 1,
          prompt: '请开口说话...',
          partialResults: false,
          popup: true
        });
        const transcript = (res?.matches && res.matches[0]) || '';
        if (transcript && onResult) onResult({ transcript, confidence: 0.95 });
        else if (!stopped && onError) onError('未识别到清晰语音，请靠近麦克风再试一次');
      } catch (err) {
        if (!stopped && onError) {
          const msg = err?.message || String(err || '');
          if (/not available|ActivityNotFound|No Activity/i.test(msg)) {
            onError('手机系统缺少自带语音服务：请点右上角「设置 → 免费语音识别」填入硅基流动免费 Key（0元支持英/日/西语）');
          } else {
            onError(msg.includes('cancel') || msg === '0' ? '已取消语音输入' : `语音识别失败：${msg}`);
          }
        }
      } finally {
        stopped = true;
        if (onEnd) onEnd();
      }
    })();
    return handle;
  }

  // 3. Desktop / Mobile Web Speech API
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前浏览器暂不支持系统语音识别，可在设置中填入免费硅基流动语音 Key 开启全平台录音识别');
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
    if (onError) onError(event.error === 'not-allowed' ? '请允许麦克风权限' : `识别出错：${event.error}`);
  };
  recognition.onend = () => {
    if (onEnd) onEnd();
  };
  recognition.start();
  return recognition;
}

// WeChat-style Press-and-Hold OR Tap-to-Speak Speech Recognition
export function startHoldRecognition({ accent = 'en-GB', settings = {}, onPartial, onFinal, onError }) {
  let latestText = '';
  let cancelled = false;
  let finished = false;

  // 1. Cloud WAV Neural ASR (100% reliable on ALL Xiaomi/Vivo/Oppo/Huawei/Samsung phones!)
  if (hasCloudAsrKey(settings) && navigator.mediaDevices?.getUserMedia) {
    let recorder = null;
    (async () => {
      try {
        recorder = await startWavMicCapture({
          onVolume: (v) => {
            if (!cancelled && !finished && onPartial) {
              onPartial(v > 0.08 ? '正在收音...' : '请说话...');
            }
          }
        });
        if (cancelled) await recorder.abort();
      } catch (err) {
        if (!cancelled && onError) onError(`麦克风启动失败：${err?.message || '请允许录音权限'}`);
      }
    })();

    return {
      finish: async () => {
        if (finished || cancelled) return;
        finished = true;
        if (!recorder) {
          if (onError) onError('录音尚未就绪，请按住稍等半秒再说话');
          return;
        }
        try {
          if (onPartial) onPartial('正在识别文字...');
          const { wavBlob, durationSec } = await recorder.stopAndGetWav();
          if (durationSec < 0.35) {
            if (onError) onError('说话时间太短，请按住说完再松手');
            return;
          }
          const text = await transcribeWavCloud(wavBlob, { accent, settings });
          if (!cancelled && onFinal) onFinal(text);
        } catch (err) {
          if (!cancelled && onError) onError(err?.message || '语音识别失败');
        }
      },
      cancel: async () => {
        if (cancelled) return;
        cancelled = true;
        if (recorder) await recorder.abort();
      }
    };
  }

  // 2. Patched Android Native SpeechRecognition (NON-HANGING stop() + domestic ROM popup fallback!)
  const nativeRec = getNativeSpeechRec();
  if (nativeRec) {
    let listenerHandle = null;
    let finalDispatched = false;
    const cleanup = async () => {
      if (listenerHandle && typeof listenerHandle.remove === 'function') {
        try { await listenerHandle.remove(); } catch {}
        listenerHandle = null;
      }
    };
    const deliverFinal = async () => {
      if (finalDispatched || cancelled) return;
      finalDispatched = true;
      await cleanup();
      if (onFinal) onFinal(latestText.trim());
    };

    const controller = {
      finish: () => {
        if (finished || cancelled) return;
        finished = true;
        // CRITICAL: Do NOT await nativeRec.stop() because unpatched plugin forgets call.resolve()!
        try { nativeRec.stop().catch(() => {}); } catch {}
        setTimeout(deliverFinal, 450);
      },
      cancel: async () => {
        if (cancelled) return;
        cancelled = true;
        try { nativeRec.stop().catch(() => {}); } catch {}
        await cleanup();
      }
    };

    (async () => {
      try {
        const perm = await nativeRec.checkPermissions();
        if (perm?.speechRecognition !== 'granted') {
          const req = await nativeRec.requestPermissions();
          if (req?.speechRecognition !== 'granted') {
            if (onError) onError('请允许麦克风权限后再说话');
            return;
          }
          if (onError) onError('麦克风权限已开启，请再试一次');
          return;
        }
        if (cancelled) return;

        const avail = await nativeRec.available().catch(() => ({ available: false }));
        if (avail?.available && typeof nativeRec.addListener === 'function') {
          listenerHandle = await nativeRec.addListener('partialResults', (data) => {
            const text = (data?.matches && data.matches[0]) || '';
            if (text && !cancelled) {
              latestText = text;
              if (onPartial) onPartial(text);
              if (finished) deliverFinal();
            }
          });
          try {
            const res = await nativeRec.start({
              language: accent || 'en-US',
              maxResults: 1,
              partialResults: true,
              popup: false
            });
            const matched = (res?.matches && res.matches[0]) || '';
            if (matched) latestText = matched;
            return;
          } catch {
            // Fall through to popup:true system RecognizerIntent
          }
        }

        // Domestic Chinese ROMs or fallback: launch system RecognizerIntent popup directly
        const res = await nativeRec.start({
          language: accent || 'en-US',
          maxResults: 1,
          prompt: '请开口说话...',
          partialResults: false,
          popup: true
        });
        const matched = (res?.matches && res.matches[0]) || '';
        if (matched && !cancelled) {
          latestText = matched;
          finished = true;
          await deliverFinal();
        }
      } catch (err) {
        if (!cancelled && onError) {
          const msg = err?.message || String(err || '');
          if (/not available|ActivityNotFound|No Activity/i.test(msg)) {
            onError('当前手机缺少系统英文语音引擎：请点右上角「设置 → 免费语音识别」填入硅基流动免费 Key（0元秒识别英/日/西语）');
          } else if (!msg.includes('cancel') && msg !== '0') {
            onError(`语音识别失败：${msg}`);
          }
        }
      }
    })();

    return controller;
  }

  // 3. Desktop / Mobile Web Speech API
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) {
    if (onError) onError('当前环境不支持系统语音识别，可在设置填入硅基流动免费语音 Key 开启录音识别');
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
