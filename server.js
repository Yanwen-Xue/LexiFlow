const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = Number(process.env.PORT) || 3456;
const DEFAULT_OLLAMA_URL = process.env.OLLAMA_URL || 'http://127.0.0.1:11434';
const ROOT = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8'
};

function getLocalIPs() {
  const interfaces = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        ips.push(iface.address);
      }
    }
  }
  return ips;
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function proxyRequest(targetUrl, method = 'GET', payload = null, timeoutMs = 120000, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      return reject(new Error('Invalid API URL'));
    }
    const lib = parsed.protocol === 'https:' ? https : http;
    const bodyBuf = payload ? Buffer.from(JSON.stringify(payload), 'utf-8') : null;
    const headers = { ...extraHeaders };
    if (bodyBuf) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = bodyBuf.length;
    }
    const req = lib.request(
      {
        hostname: parsed.hostname,
        port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
        path: parsed.pathname + parsed.search,
        method,
        timeout: timeoutMs,
        headers
      },
      (res) => {
        let chunks = '';
        res.setEncoding('utf8');
        res.on('data', (c) => (chunks += c));
        res.on('end', () => {
          resolve({ status: res.statusCode || 500, body: chunks });
        });
      }
    );
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('本地大模型响应超时，请确认 Ollama 服务正常运行'));
    });
    req.on('error', (err) => reject(err));
    if (bodyBuf) req.write(bodyBuf);
    req.end();
  });
}

function normalizeOllamaBase(rawUrl) {
  const clean = (rawUrl || DEFAULT_OLLAMA_URL).trim().replace(/\/+$/, '');
  return clean || DEFAULT_OLLAMA_URL;
}

async function handleApi(req, res, urlObj) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  if (urlObj.pathname === '/api/ai/status' && req.method === 'GET') {
    const base = normalizeOllamaBase(urlObj.searchParams.get('baseUrl'));
    try {
      const result = await proxyRequest(`${base}/api/tags`, 'GET', null, 4000);
      if (result.status !== 200) {
        return sendJson(res, 200, { connected: false, baseUrl: base, models: [], error: `HTTP ${result.status}` });
      }
      const parsed = JSON.parse(result.body || '{}');
      const models = (parsed.models || []).map((m) => m.name);
      const qwenModels = models.filter((n) => /qwen/i.test(n));
      return sendJson(res, 200, {
        connected: true,
        baseUrl: base,
        models,
        qwenModels,
        recommended: qwenModels[0] || models[0] || 'qwen2.5:7b'
      });
    } catch (err) {
      return sendJson(res, 200, {
        connected: false,
        baseUrl: base,
        models: [],
        qwenModels: [],
        error: '未检测到运行中的本地 Ollama 服务（默认端口 11434）'
      });
    }
  }

  if (urlObj.pathname === '/api/ai/chat' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const base = normalizeOllamaBase(body.baseUrl);
      const model = (body.model || 'qwen2.5:7b').trim();
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!messages.length) {
        return sendJson(res, 400, { error: 'messages 不能为空' });
      }

      const result = await proxyRequest(`${base}/api/chat`, 'POST', {
        model,
        messages,
        stream: false,
        options: {
          temperature: typeof body.temperature === 'number' ? body.temperature : 0.7
        }
      });

      if (result.status >= 400) {
        let errMsg = `Ollama 返回错误 (${result.status})`;
        try {
          const parsedErr = JSON.parse(result.body);
          if (parsedErr.error) errMsg = parsedErr.error;
        } catch {}
        return sendJson(res, 502, { error: errMsg });
      }

      const parsed = JSON.parse(result.body || '{}');
      const reply = parsed.message?.content || parsed.response || '';
      return sendJson(res, 200, { reply, model });
    } catch (err) {
      return sendJson(res, 502, {
        error: err.message || '连接本地 Qwen 失败，请确认已启动 Ollama 并拉取了 Qwen 模型'
      });
    }
  }

  // POST /api/ai/cloud-chat (OpenAI-compatible proxy for Doubao / Gemini / Aliyun Qwen / DeepSeek)
  if (urlObj.pathname === '/api/ai/cloud-chat' && req.method === 'POST') {
    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw || '{}');
      const base = (body.baseUrl || '').trim().replace(/\/+$/, '');
      const apiKey = (body.apiKey || '').trim();
      const model = (body.model || '').trim();
      const messages = Array.isArray(body.messages) ? body.messages : [];
      if (!base || !apiKey || !model || !messages.length) {
        return sendJson(res, 400, { error: '请完整填写 API 地址、API Key 和模型名称' });
      }
      const endpoint = base.endsWith('/chat/completions') ? base : `${base}/chat/completions`;
      const result = await proxyRequest(
        endpoint,
        'POST',
        { model, messages, temperature: typeof body.temperature === 'number' ? body.temperature : 0.7 },
        120000,
        { Authorization: `Bearer ${apiKey}` }
      );
      const parsed = JSON.parse(result.body || '{}');
      if (result.status >= 400 || parsed.error) {
        const msg = typeof parsed.error === 'string' ? parsed.error : parsed.error?.message || `HTTP ${result.status}`;
        return sendJson(res, 502, { error: msg });
      }
      const reply = parsed.choices?.[0]?.message?.content || '';
      return sendJson(res, 200, { reply, model });
    } catch (err) {
      return sendJson(res, 502, { error: err.message || '云端 AI 请求失败，请检查网络与 API Key' });
    }
  }

  sendJson(res, 404, { error: 'Unknown API endpoint' });
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (urlObj.pathname.startsWith('/api/')) {
    handleApi(req, res, urlObj);
    return;
  }

  let filePath = path.join(ROOT, urlObj.pathname === '/' ? 'index.html' : urlObj.pathname);

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = path.join(ROOT, 'index.html');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, data) => {
      if (readErr) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': ext === '.html' || filePath.endsWith('sw.js') ? 'no-cache' : 'public, max-age=3600'
      });
      res.end(data);
    });
  });
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`\n  LexiFlow 已在运行中：http://localhost:${PORT}`);
    if (process.argv.includes('--open') && process.platform === 'win32') {
      require('child_process').exec(`start "" "http://localhost:${PORT}"`);
    }
    return;
  }
  console.error('服务器启动失败:', err);
  process.exit(1);
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getLocalIPs();
  console.log('');
  console.log('==========================================================');
  console.log('  LexiFlow 英语学习软件已启动 (PWA + 本地 Qwen AI 代理)');
  console.log('==========================================================');
  console.log(`  电脑访问（支持直接安装为桌面应用）: http://localhost:${PORT}`);
  if (ips.length > 0) {
    console.log('  同局域网手机访问（手机也可直接调用电脑本地 Qwen）:');
    ips.forEach((ip) => console.log(`    http://${ip}:${PORT}`));
  }
  console.log(`  本地大模型默认地址 (Ollama): ${DEFAULT_OLLAMA_URL}`);
  console.log('  按 Ctrl+C 停止服务');
  console.log('==========================================================');
  console.log('');
  if (process.argv.includes('--open') && process.platform === 'win32') {
    require('child_process').exec(`start "" "http://localhost:${PORT}"`);
  }
});
