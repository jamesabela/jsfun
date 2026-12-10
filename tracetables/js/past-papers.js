/* =========================================================
   past-papers.js – lists the questions in js/data/past-questions.js
   with filters, an attempt table, and reveal buttons.
   ========================================================= */

const LEVEL_ORDER = ['Beginner', 'Intermediate', 'Advanced', 'Exam Standard'];

/** Text describing where a question comes from. */
function sourceText(q) {
  const s = q.source || {};
  if (s.type === 'official') {
    return ['Cambridge 9618', s.paper, s.session, s.year, s.questionNumber ? 'Q' + s.questionNumber : ''].filter(Boolean).join(' ');
  }
  return s.label || 'Sample question';
}
/** Value used by the Source / year filter. */
function sourceKey(q) {
  if (!q.source || q.source.type !== 'official') return 'sample';
  return q.source.year ? String(q.source.year) : 'official';
}

function renderGivenData(q) {
  let html = '';
  if (q.array) {
    html += `<div class="given-box">The contents of the array <code>${escapeHtml(q.array.name)}</code> are:<div class="table-wrap"><table>
      <tr><th>Index</th>${q.array.values.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr>
      <tr><th>${escapeHtml(q.array.name)}</th>${q.array.values.map((v) => `<td>${escapeHtml(v)}</td>`).join('')}</tr></table></div></div>`;
  }
  if (q.grid) {
    html += `<div class="given-box">The contents of the 2D array <code>${escapeHtml(q.grid.name)}</code> are:<div class="table-wrap"><table>
      <tr><th></th>${q.grid.rows[0].map((_, c) => `<th>Col ${c + 1}</th>`).join('')}</tr>
      ${q.grid.rows.map((row, r) => `<tr><th>Row ${r + 1}</th>${row.map((v) => `<td>${escapeHtml(v)}</td>`).join('')}</tr>`).join('')}
      </table></div></div>`;
  }
  if (q.ascii) {
    html += `<div class="given-box">Selected values from the ASCII character set:<div class="table-wrap"><table>
      <tr><th>ASCII value</th>${q.ascii.map(([v]) => `<td>${v}</td>`).join('')}</tr>
      <tr><th>Character</th>${q.ascii.map(([, ch]) => `<td>${escapeHtml(ch)}</td>`).join('')}</tr></table></div></div>`;
  }
  if (q.file) {
    html += `<div class="given-box">The text file <code>${escapeHtml(q.file.name)}</code> contains the following lines:
      <div class="pseudocode" style="margin:8px 0 0">${q.file.lines.map((l) => `<div class="line"><span class="ln"></span><span>"${escapeHtml(l)}"</span></div>`).join('')}</div></div>`;
  }
  return html;
}

/** Build one question card. The full question is only drawn when the card is opened. */
function buildCard(q, number) {
  const card = document.createElement('section');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-title-row">
      <div>
        <h2>${number}. ${escapeHtml(q.title)}</h2>
        <div class="badges">
          <span class="badge level">${escapeHtml(q.difficulty)}</span>
          <span class="badge">Paper ${paperOf(q)}</span>
          ${q.topics.map((t) => `<span class="badge">${escapeHtml(t)}</span>`).join('')}
          <span class="badge marks">${q.marks} marks</span>
          <span class="badge source">${escapeHtml(sourceText(q))}</span>
        </div>
      </div>
      <button class="btn secondary open-btn">Open question</button>
    </div>
    <div class="body hidden"></div>`;

  const body = card.querySelector('.body');
  const openBtn = card.querySelector('.open-btn');
  openBtn.addEventListener('click', () => {
    if (!body.innerHTML) fillCardBody(body, q);
    const isHidden = body.classList.toggle('hidden');
    openBtn.textContent = isHidden ? 'Open question' : 'Close question';
  });
  return card;
}

function fillCardBody(body, q) {
  const codeBlock = q.kind === 'assembly'
    ? `<h3>Main memory</h3>${renderAssemblyListing(q)}<details class="iset-box" style="margin-top:12px"><summary>Instruction set</summary>${renderInstructionSet()}</details>`
    : `<h3>Pseudocode</h3>${renderPseudocode(q.code, q.lineNumbers)}${q.codeNote ? `<p style="color:var(--muted);font-size:0.9rem">${escapeHtml(q.codeNote)}</p>` : ''}`;
  body.innerHTML = `
    <p style="margin-top:8px">${escapeHtml(q.scenario)}</p>
    ${renderGivenData(q)}
    <div class="grid-2${q.columns.length >= 8 ? ' stacked' : ''}">
      <div>${codeBlock}</div>
      <div>
        <p class="instruction">${escapeHtml(q.instruction)} <span class="marks-label">[${q.marks}]</span></p>
        <div class="attempt"></div>
        <div class="legend hidden"><span><i style="background:var(--good-bg)"></i>correct</span><span><i style="background:var(--bad-bg)"></i>incorrect (correct value shown)</span></div>
        <div class="btn-row">
          <button class="btn check-btn">Check my answers</button>
          <button class="btn secondary clear-btn">Clear</button>
        </div>
        <p class="check-result" style="margin-top:10px;font-weight:600"></p>
      </div>
    </div>
    <div class="btn-row">
      <button class="btn secondary table-btn">Reveal completed table</button>
      <button class="btn secondary explain-btn">Show worked explanation</button>
    </div>
    <div class="answer hidden" style="margin-top:16px"><h3>Completed trace table</h3><div class="answer-table"></div>
      ${q.markScheme ? `<div class="notice info" style="margin-top:12px"><strong>Official mark scheme:</strong> ${escapeHtml(q.markScheme)}</div>` : ''}
      ${q.answerNotes ? `<ul class="feedback-list">${q.answerNotes.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>` : ''}
    </div>
    <div class="explanation hidden"><h3>Worked explanation</h3><ol>${q.explanation.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol></div>`;

  const attempt = body.querySelector('.attempt');
  renderTraceTable(attempt, q, 'edit', 1);
  renderTraceTable(body.querySelector('.answer-table'), q, 'answer');

  body.querySelector('.check-btn').addEventListener('click', () => {
    const marking = markTraceTable(q, readStudentTable(attempt, q));
    showMarkingOnTable(attempt, q, marking);
    body.querySelector('.legend').classList.remove('hidden');
    body.querySelector('.check-result').textContent =
      `Practice marking: ${marking.score} / ${marking.max} (1 mark per fully correct column – not official Cambridge marking).`;
  });
  body.querySelector('.clear-btn').addEventListener('click', () => {
    renderTraceTable(attempt, q, 'edit', 1);
    body.querySelector('.legend').classList.add('hidden');
    body.querySelector('.check-result').textContent = '';
  });
  const toggle = (btnSel, areaSel, showText, hideText) => {
    const btn = body.querySelector(btnSel);
    btn.addEventListener('click', () => {
      const hidden = body.querySelector(areaSel).classList.toggle('hidden');
      btn.textContent = hidden ? showText : hideText;
    });
  };
  toggle('.table-btn', '.answer', 'Reveal completed table', 'Hide completed table');
  toggle('.explain-btn', '.explanation', 'Show worked explanation', 'Hide worked explanation');
}

/* ---------- Filters ---------- */
function populateTopicOptions(paperFilter) {
  const select = document.getElementById('f-topic');
  const prev = select.value;
  const pool = paperFilter
    ? PAST_QUESTIONS.filter((q) => String(paperOf(q)) === paperFilter)
    : PAST_QUESTIONS;
  const topics = [...new Set(pool.flatMap((q) => q.topics))].sort();

  select.innerHTML = '<option value="">All topics</option>';
  topics.forEach((t) => {
    const o = document.createElement('option');
    o.value = t;
    o.textContent = t;
    select.appendChild(o);
  });
  select.value = topics.includes(prev) ? prev : '';
}

function setUpFilters() {
  const levels = LEVEL_ORDER.filter((l) => PAST_QUESTIONS.some((q) => q.difficulty === l));
  const years = [...new Set(PAST_QUESTIONS.map(sourceKey).filter((k) => k !== 'sample'))].sort().reverse();
  const add = (id, value, text) => { const o = document.createElement('option'); o.value = value; o.textContent = text; document.getElementById(id).appendChild(o); };

  populateTopicOptions('');
  levels.forEach((l) => add('f-level', l, l));
  years.filter((y) => y !== 'official').forEach((y) => add('f-source', y, 'Official – ' + y));
  if (PAST_QUESTIONS.some((q) => sourceKey(q) === 'official')) add('f-source', 'official', 'Official past-paper questions');
  if (PAST_QUESTIONS.some((q) => sourceKey(q) === 'sample')) add('f-source', 'sample', 'Original sample questions');

  const paperSelect = document.getElementById('f-paper');
  const onPaperChange = () => {
    populateTopicOptions(paperSelect.value);
    showQuestions();
  };
  paperSelect.addEventListener('change', onPaperChange);
  paperSelect.addEventListener('input', onPaperChange);

  const searchInput = document.getElementById('f-search');
  searchInput.addEventListener('input', showQuestions);
  searchInput.addEventListener('search', showQuestions);

  ['f-topic', 'f-level', 'f-source'].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener('change', showQuestions);
    el.addEventListener('input', showQuestions);
  });

  document.getElementById('f-reset').addEventListener('click', () => {
    ['f-search', 'f-paper', 'f-topic', 'f-level', 'f-source'].forEach((id) => { document.getElementById(id).value = ''; });
    populateTopicOptions('');
    showQuestions();
  });
}

function showQuestions() {
  const search = document.getElementById('f-search').value.trim().toLowerCase();
  const topic = document.getElementById('f-topic').value;
  const level = document.getElementById('f-level').value;
  const source = document.getElementById('f-source').value;
  const paper = document.getElementById('f-paper').value;

  const matches = PAST_QUESTIONS.filter((q) => {
    if (paper && String(paperOf(q)) !== paper) return false;
    if (topic && !q.topics.includes(topic)) return false;
    if (level && q.difficulty !== level) return false;
    if (source && sourceKey(q) !== source) return false;
    if (search) {
      const code = q.kind === 'assembly' ? q.program.map((x) => x.ins) : q.code;
      const kindLabel = q.kind === 'assembly' ? 'assembly paper 1' : 'pseudocode paper 2';
      const text = [q.title, q.scenario, code.join(' '), q.topics.join(' '), sourceText(q), q.difficulty, kindLabel].join(' ').toLowerCase();
      if (!text.includes(search)) return false;
    }
    return true;
  });

  const list = document.getElementById('question-list');
  list.innerHTML = '';
  matches.forEach((q) => list.appendChild(buildCard(q, PAST_QUESTIONS.indexOf(q) + 1)));
  document.getElementById('f-count').textContent = `Showing ${matches.length} of ${PAST_QUESTIONS.length} questions.`;
  if (matches.length === 0) list.innerHTML = '<div class="card"><p>No questions match these filters.</p></div>';
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof PAST_QUESTIONS === 'undefined') {
    document.getElementById('question-list').innerHTML = '<div class="card"><p>The question data file could not be loaded. Check that js/data/past-questions.js exists.</p></div>';
    return;
  }
  setUpFilters();
  showQuestions();
});
