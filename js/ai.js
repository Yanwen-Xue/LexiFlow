// Multi-provider AI Tutor client with direct CapacitorHttp support for Android APK
// Supports: DeepSeek (V3/R1), Doubao (Volcengine Ark), Google Gemini, Aliyun Qwen (DashScope), and Local Ollama

export const AI_PROVIDERS = {
  deepseek: {
    id: 'deepseek',
    name: '🌊 DeepSeek (推荐 · 性价比高)',
    baseUrl: 'https://api.deepseek.com',
    defaultModel: 'deepseek-chat',
    keyHint: '在 platform.deepseek.com 获取 sk-... 开头的 API Key，常用模型：deepseek-chat 或 deepseek-reasoner'
  },
  doubao: {
    id: 'doubao',
    name: '🔥 豆包 Doubao (火山引擎方舟)',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    defaultModel: 'doubao-1-5-pro-32k-250115',
    keyHint: '在 console.volcengine.com/ark 创建 API Key，模型填推理接入点 ID (ep-xxx) 或模型名'
  },
  gemini: {
    id: 'gemini',
    name: '✨ Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    defaultModel: 'gemini-2.5-flash',
    keyHint: '在 aistudio.google.com/apikey 免费获取 Gemini API Key'
  },
  qwen_cloud: {
    id: 'qwen_cloud',
    name: '☁️ 阿里云通义千问 Qwen (百炼)',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    defaultModel: 'qwen-plus',
    keyHint: '在 bailian.console.aliyun.com 获取 API Key'
  },
  ollama: {
    id: 'ollama',
    name: '💻 本地 Qwen (电脑 Ollama)',
    baseUrl: 'http://127.0.0.1:11434',
    defaultModel: 'qwen2.5:7b',
    keyHint: '电脑运行 Ollama + start.bat 时完全免费离线使用'
  }
};

function isNativeCapacitor() {
  return typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
}

function getCapHttp() {
  return typeof window !== 'undefined' && window.Capacitor?.Plugins?.CapacitorHttp
    ? window.Capacitor.Plugins.CapacitorHttp
    : null;
}

function buildChatEndpoint(baseUrl) {
  const clean = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (clean.endsWith('/chat/completions')) return clean;
  if (clean.endsWith('/v1') || clean.endsWith('/v3') || clean.endsWith('/openai')) {
    return `${clean}/chat/completions`;
  }
  return `${clean}/v1/chat/completions`;
}

export function getProviderKey(settings, providerId) {
  const map = settings.apiKeys || {};
  if (map[providerId]) return map[providerId];
  // Backwards compatibility with single cloudApiKey
  if (settings.aiProvider === providerId && settings.cloudApiKey) return settings.cloudApiKey;
  return '';
}

export async function checkAiStatus(settings, livePing = false) {
  const provider = settings.aiProvider || 'deepseek';
  if (provider === 'ollama') {
    const baseUrl = (settings.ollamaUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    try {
      const url = isNativeCapacitor()
        ? `${baseUrl}/api/tags`
        : `/api/ai/status?baseUrl=${encodeURIComponent(baseUrl)}`;
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 3000) : null;
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (timer) clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (isNativeCapacitor()) {
        const models = (data.models || []).map((m) => m.name);
        return { connected: true, provider, models, recommended: models.find((n) => /qwen/i.test(n)) || models[0] || 'qwen2.5:7b' };
      }
      return { ...data, provider };
    } catch {
      return {
        connected: false,
        provider,
        models: [],
        error: isNativeCapacitor()
          ? '手机未连到电脑 Ollama（请切到 DeepSeek / 豆包 / Gemini）'
          : '未检测到本地 Ollama，可切换为 DeepSeek / 豆包 / Gemini'
      };
    }
  }

  const pInfo = AI_PROVIDERS[provider] || AI_PROVIDERS.deepseek;
  const apiKey = getProviderKey(settings, provider).trim();
  if (!apiKey) {
    return {
      connected: false,
      provider,
      models: [settings.cloudModel || pInfo.defaultModel],
      error: `请填入 ${pInfo.name} 的 API Key`
    };
  }

  if (livePing) {
    try {
      await askAi({
        settings,
        messages: [{ role: 'user', content: 'Say OK in 1 word.' }],
        temperature: 0.1,
        maxTokens: 12
      });
      return { connected: true, provider, models: [settings.cloudModel || pInfo.defaultModel], error: '' };
    } catch (err) {
      return { connected: false, provider, models: [], error: err.message || '连接测试失败' };
    }
  }

  return {
    connected: true,
    provider,
    models: [settings.cloudModel || pInfo.defaultModel],
    error: ''
  };
}

export async function askAi({ messages, settings, temperature = 0.7, maxTokens = 800 }) {
  const provider = settings.aiProvider || 'deepseek';

  if (provider === 'ollama') {
    const baseUrl = (settings.ollamaUrl || 'http://127.0.0.1:11434').replace(/\/+$/, '');
    const model = settings.qwenModel || 'qwen2.5:7b';
    const payload = { model, messages, stream: false, options: { temperature } };
    if (isNativeCapacitor()) {
      const capHttp = getCapHttp();
      if (capHttp) {
        const r = await capHttp.post({
          url: `${baseUrl}/api/chat`,
          headers: { 'Content-Type': 'application/json' },
          data: payload
        });
        const data = typeof r.data === 'string' ? JSON.parse(r.data) : (r.data || {});
        if (r.status >= 400 || data.error) throw new Error(data.error || `Ollama HTTP ${r.status}`);
        return data.message?.content || data.response || '';
      }
      const res = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.error) throw new Error(data.error || `Ollama 请求失败 (HTTP ${res.status})`);
      return data.message?.content || data.response || '';
    }
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, model, baseUrl, temperature })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(data.error || `本地 Qwen 请求失败 (HTTP ${res.status})`);
    return data.reply || '';
  }

  // Cloud OpenAI-compatible providers (DeepSeek / Doubao / Gemini / Aliyun Qwen)
  const pInfo = AI_PROVIDERS[provider] || AI_PROVIDERS.deepseek;
  const baseUrl = (settings.cloudBaseUrl || pInfo.baseUrl).trim();
  const apiKey = getProviderKey(settings, provider).trim();
  const model = (settings.cloudModel || pInfo.defaultModel).trim();

  if (!apiKey) {
    throw new Error(`尚未填写 ${pInfo.name} 的 API Key，请前往「我的 → AI 配置」填写并保存。`);
  }

  const endpoint = buildChatEndpoint(baseUrl);
  const payload = { model, messages, temperature, max_tokens: maxTokens };

  // 1. Inside Android Capacitor APK: use native CapacitorHttp.post directly (100% immune to CORS & WebView quirks!)
  if (isNativeCapacitor()) {
    const capHttp = getCapHttp();
    if (capHttp) {
      const r = await capHttp.post({
        url: endpoint,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        data: payload
      });
      let data = r.data;
      if (typeof data === 'string') {
        try { data = JSON.parse(data); } catch { data = { raw: data }; }
      }
      if (r.status >= 400 || data?.error) {
        const msg = typeof data?.error === 'string' ? data.error : data?.error?.message || data?.message || `HTTP ${r.status}`;
        throw new Error(`${pInfo.name} 错误：${msg}`);
      }
      const reply = data?.choices?.[0]?.message?.content;
      if (!reply) throw new Error(`${pInfo.name} 返回空内容，请检查模型名称 (${model}) 是否正确`);
      return reply;
    }
  }

  // 2. Local PC Node server: proxy via /api/ai/cloud-chat
  const useLocalProxy = !isNativeCapacitor() && (location.hostname === 'localhost' || location.hostname === '127.0.0.1' || /^192\.168\.|^10\.|^172\./.test(location.hostname));
  if (useLocalProxy) {
    const res = await fetch('/api/ai/cloud-chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ baseUrl: endpoint, apiKey, model, messages, temperature })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.error) throw new Error(data.error || `云端 AI 请求失败 (HTTP ${res.status})`);
    return data.reply || '';
  }

  // 3. Direct HTTPS fetch fallback
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const msg = typeof data.error === 'string' ? data.error : data.error?.message || `HTTP ${res.status}`;
    throw new Error(`${pInfo.name} 请求失败：${msg}`);
  }
  return data.choices?.[0]?.message?.content || '';
}

export const AI_SCENARIOS = [
  {
    id: 'ielts-speaking',
    name: '🎓 雅思口语考官 (IELTS Speaking)',
    desc: '模拟 Part 1/2/3 真实问答，每次回复后给出语法纠正与 Band 7.5+ 地道表达升级。',
    opener: 'Hello! I’m your IELTS Speaking examiner today. Let’s start with Part 1: Do you live in a house or an apartment, and what do you like most about your neighborhood?',
    system:
      'You are a friendly, professional IELTS Speaking Examiner and English tutor for a Chinese learner. Respond in natural English (2-4 sentences) to keep the conversation going with one follow-up question. Then add a short Chinese section starting with "💡 表达点评：" that gently corrects any grammar errors in the user’s last message and suggests 1-2 Band 7.5+ upgrades.'
  },
  {
    id: 'daily-cafe',
    name: '☕ 日常口语外教 (Daily Small Talk)',
    desc: '轻松聊日常、旅行、美食、职场，培养自然脱口而出的英语思维。',
    opener: 'Hey! Good to see you! Grab a virtual coffee—how has your week been going so far? Anything fun planned for the weekend?',
    system:
      'You are a warm native English speaking partner helping a Chinese learner practice everyday conversational English. Reply naturally in 2-3 sentences and ask an engaging follow-up question. Underneath, add a brief "💡 地道小贴士：" in Chinese with any gentle phrasing improvement.'
  },
  {
    id: 'travel-abroad',
    name: '✈️ 出国旅行实战 (Airport & Hotel)',
    desc: '演练值机、过海关、酒店入住、餐厅点单与问路。',
    opener: 'Welcome to London Heathrow! I’m at the hotel front desk today. Good afternoon—do you have a reservation with us, and how was your flight?',
    system:
      'You are roleplaying real-life travel scenarios (airport, hotel, restaurant, directions) with a Chinese English learner. Stay in character with realistic, polite English (2-3 sentences), then add a brief "💡 实用表达：" note in Chinese.'
  },
  {
    id: 'work-interview',
    name: '💼 英文面试与职场沟通',
    desc: '练习自我介绍、项目阐述、邮件润色与跨文化会议沟通。',
    opener: 'Thanks for joining the interview today! To kick things off, could you briefly walk me through your background and a project you’re particularly proud of?',
    system:
      'You are an experienced international hiring manager and workplace English coach. Conduct a realistic English interview or workplace conversation (2-3 sentences per turn), then provide a concise "💡 职场加分建议：" section in Chinese.'
  }
];
