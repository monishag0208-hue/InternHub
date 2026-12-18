const http = require('http');

const PORT = process.env.PORT || 3001;
const API_KEY = process.env.ANTHROPIC_API_KEY;
const MODEL = process.env.AI_MODEL || 'claude-haiku-5-5';

const SYSTEM = `You are a friendly task coach inside an internship app.
Given a task, break it into practical steps for a beginner intern.
Reply with ONLY valid JSON in this shape:
{"steps": ["..."], "tips": ["..."]}
Rules: 4 to 6 steps, 2 to 3 tips, each under 20 words, simple English, no markdown.`;

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 20000) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(data || '{}'));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function extractJson(text) {
  const cleaned = text.replace(/```json|```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function askClaude(task) {
  const prompt =
    `Task title: ${task.title}\n` +
    `Description: ${task.description}\n` +
    `Deadline: ${task.deadline}\n` +
    `Today: ${new Date().toISOString().slice(0, 10)}`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 600,
      system: SYSTEM,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI provider error ${res.status}: ${text.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = (data.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');
  const plan = extractJson(text);

  return {
    steps: (plan.steps || []).slice(0, 8).map(String),
    tips: (plan.tips || []).slice(0, 5).map(String),
  };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    return send(res, 200, { ok: true, aiConfigured: !!API_KEY });
  }

  if (req.method === 'POST' && req.url === '/ai/breakdown') {
    if (!API_KEY) return send(res, 503, { error: 'AI key is not configured on the server' });
    try {
      const body = await readBody(req);
      if (!body.title || String(body.title).length > 200) {
        return send(res, 400, { error: 'A valid title is required' });
      }
      const plan = await askClaude({
        title: String(body.title).slice(0, 200),
        description: String(body.description || '').slice(0, 1000),
        deadline: String(body.deadline || '').slice(0, 20),
      });
      return send(res, 200, plan);
    } catch (e) {
      console.error(e.message);
      return send(res, 502, { error: 'AI request failed' });
    }
  }

  send(res, 404, { error: 'Not found' });
});

server.listen(PORT, '0.0.0.0', () => console.log(`AI server running on port ${PORT}`));