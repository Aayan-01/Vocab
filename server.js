const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

function buildPrompt(level = 'intermediate') {
  return `You are LexiRoot, an elite vocabulary tutor inspired by Word Power Made Easy.
Generate a daily learning pack in strict JSON for a ${level} learner.
Constraints:
- Teach exactly 10 new vocabulary words for today.
- Focus on mastering 2-3 roots. Each root should map to 3-5 derived words.
- Each word needs: definition, etymology breakdown, scenario context sentence, memory hook, and difficulty.
- Provide 5 assessment questions after the lesson (mix of multiple choice and short answer).
- Include a spaced-repetition plan for Day 1, Day 2, Day 4, Day 7.
- Keep language motivational and practical.
Output JSON schema:
{
  "title": string,
  "dailyGoal": string,
  "roots": [{"root": string, "meaning": string, "origin": string, "derivedWords": [string]}],
  "words": [{"word": string, "root": string, "definition": string, "etymology": string, "scenario": string, "memoryHook": string, "difficulty": "easy|medium|hard"}],
  "quiz": [{"type": "mcq|short", "question": string, "options": [string], "answer": string, "explanation": string}],
  "reviewPlan": [{"day": string, "action": string}],
  "coachTip": string
}`;
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

async function handleGenerate(req, res) {
  try {
    const { level } = await readJsonBody(req);
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      sendJson(res, 500, {
        error: 'Missing GEMINI_API_KEY. Add your Google AI Studio API key in environment variables.'
      });
      return;
    }

    const prompt = buildPrompt(level);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

    const apiRes = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, responseMimeType: 'application/json' }
      })
    });

    if (!apiRes.ok) {
      const text = await apiRes.text();
      sendJson(res, 502, { error: `Gemini API error: ${apiRes.status} ${text}` });
      return;
    }

    const data = await apiRes.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      sendJson(res, 502, { error: 'Gemini returned an empty response.' });
      return;
    }

    let lesson;
    try {
      lesson = JSON.parse(text);
    } catch {
      sendJson(res, 502, { error: 'Gemini response was not valid JSON.', raw: text });
      return;
    }

    sendJson(res, 200, { lesson });
  } catch (err) {
    sendJson(res, 400, { error: err.message || 'Bad request' });
  }
}

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.js': 'text/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8'
};

function serveStatic(req, res) {
  const urlPath = req.url === '/' ? '/index.html' : req.url;
  const filePath = path.join(__dirname, 'public', path.normalize(urlPath));

  if (!filePath.startsWith(path.join(__dirname, 'public'))) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain; charset=UTF-8' });
    res.end(content);
  });
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'POST' && req.url === '/api/generate-lesson') {
      handleGenerate(req, res);
      return;
    }

    if (req.method === 'GET') {
      serveStatic(req, res);
      return;
    }

    res.writeHead(405);
    res.end('Method Not Allowed');
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`Vocab Memory Coach running at http://localhost:${PORT}`);
  });
}

module.exports = { createServer, buildPrompt };
