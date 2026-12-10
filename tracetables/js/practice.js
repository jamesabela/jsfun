/* =========================================================
   practice.js – the Practice Generator page
   Uses: common.js (tables, marking), templates.js (questions), storage.js (scores)
   ========================================================= */

const $ = (id) => document.getElementById(id);

let currentQuestion = null;
let submitted = false;   // automatic marking has been done for this question
let revealed = false;    // answer key has been shown
let saved = false;       // a score has been saved for this question

/** Render a 1D array given in the question as a small two-row table. */
function renderArray(array) {
  if (!array) return '';
  const idx = array.values.map((_, i) => `<th>${i + 1}</th>`).join('');
  const vals = array.values.map((v) => `<td>${escapeHtml(v)}</td>`).join('');
  return `<div class="given-box">The contents of the array <code>${escapeHtml(array.name)}</code> are:
    <div class="table-wrap"><table><tr><th>Index</th>${idx}</tr><tr><th>${escapeHtml(array.name)}</th>${vals}</tr></table></div></div>`;
}

function selectedPaper() {
  return Number(document.querySelector('input[name="paper"]:checked').value);
}
function selectedTopics() {
  const box = selectedPaper() === 1 ? '#asm-topics' : '#topics';
  return [...document.querySelectorAll(`${box} input:checked`)].map((cb) => cb.value);
}
function markingMode() {
  return document.querySelector('input[name="mode"]:checked').value;
}

/* ---------- Generate and display a question ---------- */
function newQuestion() {
  const paper = selectedPaper();
  const { question, note } = paper === 1
    ? generateAsmQuestion($('level').value, selectedTopics())
    : generateQuestion($('level').value, selectedTopics());
  currentQuestion = question;
  submitted = revealed = saved = false;

  $('q-title').textContent = question.title;
  $('q-badges').innerHTML =
    `<span class="badge level">${question.levelName}</span>` +
    `<span class="badge">Paper ${paper}</span>` +
    question.topics.map((t) => `<span class="badge">${(paper === 1 ? ASM_TOPIC_NAMES[t] : TOPIC_NAMES[t]) || t}</span>`).join('') +
    `<span class="badge source">Original practice question</span>`;
  $('q-note').textContent = note;
  $('q-note').classList.toggle('hidden', !note);
  $('q-scenario').textContent = question.scenario;
  if (paper === 1) {
    // Paper 1: the program and data in memory, plus the instruction set for reference.
    $('q-array').innerHTML = '';
    $('q-code-title').textContent = 'Main memory';
    $('q-code').innerHTML = renderAssemblyListing(question) +
      `<details class="iset-box" style="margin-top:12px"><summary>Instruction set</summary>${renderInstructionSet()}</details>`;
  } else {
    $('q-array').innerHTML = renderArray(question.array);
    $('q-code-title').textContent = 'Pseudocode';
    $('q-code').innerHTML = renderPseudocode(question.code);
  }
  $('q-instruction').textContent = question.instruction + (question.givenRows && paper === 2 ? ' The first row has been completed for you.' : '');
  $('q-marks').textContent = `[${question.marks}]`;

  $('q-grid').classList.toggle('stacked', question.columns.length >= 8);
  renderTraceTable($('student-table'), question, 'edit', 2);

  ['result', 'answer-area', 'self-mark', 'legend'].forEach((id) => $(id).classList.add('hidden'));
  $('submit-btn').disabled = false;
  $('submit-btn').classList.toggle('hidden', markingMode() === 'self');
  $('reveal-btn').disabled = false;
  $('self-saved').textContent = '';
  $('self-score').value = '';
  $('question-card').classList.remove('hidden');
  $('question-card').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- Automatic marking ---------- */
function submitAnswers() {
  if (!currentQuestion || revealed) return;
  const grid = readStudentTable($('student-table'), currentQuestion);
  const marking = markTraceTable(currentQuestion, grid);
  showMarkingOnTable($('student-table'), currentQuestion, marking);
  $('legend').classList.remove('hidden');

  $('result-stats').innerHTML = [
    ['Marks', `${marking.score} / ${marking.max}`],
    ['Percentage', `${marking.percent}%`],
    ['Correct entries', marking.correctCount],
    ['Incorrect entries', marking.wrongCount],
    ['Missing entries', marking.missingCount],
  ].map(([label, value]) => `<div class="stat"><div class="value">${value}</div><div class="label">${label}</div></div>`).join('');

  $('result-feedback').innerHTML = marking.columns.map((col) => col.correct
    ? `<li><strong>${escapeHtml(col.name)}</strong>: ✓ correct (1 mark)</li>`
    : `<li><strong>${escapeHtml(col.name)}</strong>: ✗ 0 marks. Expected, in order: <code>${col.expected.map(escapeHtml).join(', ')}</code>` +
      `${col.given.length ? ` – you wrote: <code>${col.given.map(escapeHtml).join(', ')}</code>` : ' – you left this column blank'}</li>`
  ).join('');
  $('result').classList.remove('hidden');

  if (!saved) {
    saved = recordAttempt(marking.score, marking.max, 'auto');
    $('result-saved').textContent = saved ? 'This score has been saved to your progress.' : 'Your score could not be saved (browser storage is unavailable).';
  } else {
    $('result-saved').textContent = 'Only your first submission for each question is saved to your progress.';
  }
  submitted = true;
  renderProgress();
}

/* ---------- Reveal answer / self-marking ---------- */
function revealAnswer() {
  if (!currentQuestion) return;
  revealed = true;
  renderTraceTable($('answer-table'), currentQuestion, 'answer');
  $('answer-area').classList.remove('hidden');
  $('submit-btn').disabled = true;
  $('reveal-btn').disabled = true;
  // Self-marking is offered in self-marking mode, or when the answer is revealed before submitting.
  if (!submitted) {
    $('self-max').textContent = `out of ${currentQuestion.marks}`;
    $('self-score').max = currentQuestion.marks;
    $('self-mark').classList.remove('hidden');
  }
  $('answer-area').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function saveSelfScore() {
  if (!currentQuestion || saved) return;
  const score = Number($('self-score').value);
  if ($('self-score').value === '' || !Number.isInteger(score) || score < 0 || score > currentQuestion.marks) {
    $('self-saved').textContent = `Please enter a whole number from 0 to ${currentQuestion.marks}.`;
    return;
  }
  saved = recordAttempt(score, currentQuestion.marks, 'self');
  $('self-saved').textContent = saved ? 'Score saved.' : 'Your score could not be saved (browser storage is unavailable).';
  if (saved) $('self-save-btn').disabled = true;
  renderProgress();
}

function recordAttempt(score, max, mode) {
  return saveAttempt({
    date: new Date().toISOString(),
    title: currentQuestion.title,
    level: currentQuestion.levelName,
    paper: paperOf(currentQuestion),
    mode,
    score,
    max,
    percent: max ? Math.round((score / max) * 100) : 0,
  });
}

function clearTable() {
  if (!currentQuestion) return;
  renderTraceTable($('student-table'), currentQuestion, 'edit', 2);
  $('legend').classList.add('hidden');
  $('result').classList.add('hidden');
  if (!revealed) $('submit-btn').disabled = false;
}

/* ---------- Progress overview ---------- */
function renderProgress() {
  const p = getProgressSummary();
  $('progress-stats').innerHTML = [
    ['Questions attempted', p.count],
    ['Average score', p.count ? p.average + '%' : '–'],
    ['Highest score', p.count ? p.highest + '%' : '–'],
  ].map(([label, value]) => `<div class="stat"><div class="value">${value}</div><div class="label">${label}</div></div>`).join('');

  if (p.count === 0) {
    $('history').innerHTML = '<p style="color:var(--muted)">No attempts yet. Generate a question to get started.</p>';
    return;
  }
  const rows = p.attempts.slice(-10).reverse().map((a) => {
    const d = new Date(a.date);
    return `<tr><td>${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
      <td>${a.paper === 1 ? 'P1 · ' : 'P2 · '}${escapeHtml(a.title)}</td><td>${escapeHtml(a.level)}</td><td>${a.mode === 'self' ? 'Self' : 'Auto'}</td>
      <td>${a.score} / ${a.max}</td><td>${a.percent}%</td></tr>`;
  }).join('');
  $('history').innerHTML = `<h3 style="margin-top:10px">Recent attempts</h3><div class="table-wrap"><table class="history">
    <thead><tr><th>Date</th><th>Question</th><th>Difficulty</th><th>Marking</th><th>Score</th><th>%</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

/* ---------- Wire up the buttons ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('generate-btn').addEventListener('click', () => { $('self-save-btn').disabled = false; newQuestion(); });
  $('submit-btn').addEventListener('click', submitAnswers);
  $('clear-btn').addEventListener('click', clearTable);
  $('reveal-btn').addEventListener('click', revealAnswer);
  $('self-save-btn').addEventListener('click', saveSelfScore);
  // Clearing needs two clicks (no pop-up dialogs, which some browsers block).
  let confirmTimer = null;
  $('clear-history-btn').addEventListener('click', () => {
    const btn = $('clear-history-btn');
    if (!loadAttempts().length) return;
    if (!confirmTimer) {
      btn.textContent = 'Click again to delete all scores';
      confirmTimer = setTimeout(() => { btn.textContent = 'Clear history'; confirmTimer = null; }, 4000);
      return;
    }
    clearTimeout(confirmTimer); confirmTimer = null;
    btn.textContent = 'Clear history';
    clearAttempts(); renderProgress();
  });
  // Changing the marking mode applies to the current question straight away.
  document.querySelectorAll('input[name="mode"]').forEach((r) => r.addEventListener('change', () => {
    if (currentQuestion && !revealed) $('submit-btn').classList.toggle('hidden', markingMode() === 'self');
  }));
  // Switching paper shows that paper's topics.
  document.querySelectorAll('input[name="paper"]').forEach((r) => r.addEventListener('change', () => {
    document.querySelectorAll('.topic-set').forEach((box) => box.classList.toggle('hidden', Number(box.dataset.paper) !== selectedPaper()));
  }));
  renderProgress();
});
