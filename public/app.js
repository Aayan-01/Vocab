const statusEl = document.getElementById('status');
const lessonEl = document.getElementById('lesson');
const btn = document.getElementById('generateBtn');
const levelEl = document.getElementById('level');

function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function renderLesson(lesson) {
  const roots = (lesson.roots || []).map((root) => `
    <div class="card">
      <h3>${esc(root.root)} = ${esc(root.meaning)}</h3>
      <p><strong>Origin:</strong> ${esc(root.origin)}</p>
      <p><strong>Derived words:</strong> ${(root.derivedWords || []).map(esc).join(', ')}</p>
    </div>
  `).join('');

  const words = (lesson.words || []).map((w) => `
    <article class="card word">
      <h3>${esc(w.word)} <span class="pill">${esc(w.difficulty)}</span></h3>
      <p><strong>Root:</strong> ${esc(w.root)}</p>
      <p><strong>Definition:</strong> ${esc(w.definition)}</p>
      <p><strong>Etymology:</strong> ${esc(w.etymology)}</p>
      <p><strong>Scenario:</strong> ${esc(w.scenario)}</p>
      <p><strong>Memory hook:</strong> ${esc(w.memoryHook)}</p>
    </article>
  `).join('');

  const quiz = (lesson.quiz || []).map((q, i) => `
    <li>
      <strong>Q${i + 1} (${esc(q.type)}):</strong> ${esc(q.question)}
      ${q.options?.length ? `<br/><em>Options:</em> ${q.options.map(esc).join(' | ')}` : ''}
      <br/><em>Answer:</em> ${esc(q.answer)}
      <br/><em>Why:</em> ${esc(q.explanation)}
    </li>
  `).join('');

  const review = (lesson.reviewPlan || []).map((r) => `<li><strong>${esc(r.day)}:</strong> ${esc(r.action)}</li>`).join('');

  lessonEl.innerHTML = `
    <section class="card">
      <h2>${esc(lesson.title || 'Daily Lesson')}</h2>
      <p><strong>Goal:</strong> ${esc(lesson.dailyGoal || '')}</p>
      <p><strong>Coach tip:</strong> ${esc(lesson.coachTip || '')}</p>
    </section>
    <section>
      <h2>Root Mastery</h2>
      <div class="grid">${roots}</div>
    </section>
    <section>
      <h2>10 Words to Learn</h2>
      <div class="grid">${words}</div>
    </section>
    <section class="card">
      <h2>Assessment</h2>
      <ol>${quiz}</ol>
    </section>
    <section class="card">
      <h2>Spaced Repetition Plan</h2>
      <ul>${review}</ul>
    </section>
  `;
}

btn.addEventListener('click', async () => {
  statusEl.innerHTML = '<div class="card">Generating your daily lesson…</div>';
  lessonEl.innerHTML = '';
  btn.disabled = true;

  try {
    const response = await fetch('/api/generate-lesson', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ level: levelEl.value })
    });

    const payload = await response.json();

    if (!response.ok) {
      throw new Error(payload.error || 'Failed to generate lesson');
    }

    statusEl.innerHTML = '<div class="card">Lesson ready. Start with roots, then words, then quiz.</div>';
    renderLesson(payload.lesson);
  } catch (err) {
    statusEl.innerHTML = `<div class="card">Error: ${esc(err.message)}</div>`;
  } finally {
    btn.disabled = false;
  }
});
