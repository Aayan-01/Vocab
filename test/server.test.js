const test = require('node:test');
const assert = require('node:assert/strict');
const { buildPrompt, createServer } = require('../server');

test('buildPrompt includes daily constraints', () => {
  const prompt = buildPrompt('advanced');
  assert.match(prompt, /exactly 10 new vocabulary words/i);
  assert.match(prompt, /2-3 roots/i);
  assert.match(prompt, /advanced learner/i);
});

test('server serves index.html', async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();

  const res = await fetch(`http://127.0.0.1:${port}/`);
  const html = await res.text();

  assert.equal(res.status, 200);
  assert.match(html, /LexiRoot/);
  server.close();
});
