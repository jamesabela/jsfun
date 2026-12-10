/* =========================================================
   common.js – helpers shared by all three pages
   - escapeHtml / highlightPseudocode   (displaying code)
   - renderTraceTable / readStudentTable (trace table UI)
   - markTraceTable                      (practice marking)
   ========================================================= */

/** Escape text before inserting it into HTML. */
function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** Cambridge pseudocode keywords that are shown in bold navy. */
const PSEUDO_KEYWORDS = [
  'DECLARE', 'CONSTANT', 'ARRAY', 'OF', 'INTEGER', 'REAL', 'STRING', 'CHAR', 'BOOLEAN',
  'IF', 'THEN', 'ELSE', 'ENDIF', 'CASE', 'OTHERWISE', 'ENDCASE',
  'FOR', 'TO', 'STEP', 'NEXT', 'WHILE', 'ENDWHILE', 'REPEAT', 'UNTIL',
  'PROCEDURE', 'ENDPROCEDURE', 'FUNCTION', 'RETURNS', 'RETURN', 'ENDFUNCTION',
  'CALL', 'BYREF', 'BYVAL', 'INPUT', 'OUTPUT', 'AND', 'OR', 'NOT', 'DIV', 'MOD',
  'TRUE', 'FALSE', 'LENGTH', 'MID', 'LEFT', 'RIGHT',
  'OPENFILE', 'READFILE', 'WRITEFILE', 'CLOSEFILE', 'EOF', 'READ', 'WRITE', 'APPEND',
];

/** Which paper a question belongs to (assembly questions are Paper 1). */
function paperOf(q) { return q.kind === 'assembly' ? 1 : 2; }

/** Turn one line of pseudocode into highlighted HTML. */
function highlightLine(line) {
  let html = '';
  let i = 0;
  while (i < line.length) {
    const rest = line.slice(i);
    let m;
    if (rest.startsWith('//')) { html += `<span class="cm">${escapeHtml(rest)}</span>`; break; }
    if ((m = rest.match(/^"[^"]*"/)) || (m = rest.match(/^'[^']*'/))) {
      html += `<span class="str">${escapeHtml(m[0])}</span>`;
    } else if ((m = rest.match(/^[A-Za-z_][A-Za-z0-9_]*/))) {
      html += PSEUDO_KEYWORDS.includes(m[0]) ? `<span class="kw">${m[0]}</span>` : escapeHtml(m[0]);
    } else if ((m = rest.match(/^[0-9]+(\.[0-9]+)?/))) {
      html += `<span class="num">${m[0]}</span>`;
    } else {
      m = [rest[0]];
      html += escapeHtml(rest[0]);
    }
    i += m[0].length;
  }
  return html;
}

/**
 * Render pseudocode lines (array of strings) with line numbers.
 * lineNumbers (optional) gives the number to print beside each line, so a past paper
 * can keep its own numbering: '' = continuation of the line above, '⋮' = lines left out.
 * Returns an HTML string.
 */
function renderPseudocode(lines, lineNumbers) {
  return '<div class="pseudocode">' + lines.map((line, i) => {
    const num = lineNumbers ? lineNumbers[i] : i + 1;
    const label = typeof num === 'number' ? String(num).padStart(2, '0') : num;
    return `<div class="line" data-line="${num}"><span class="ln">${escapeHtml(label)}</span><span>${highlightLine(line) || ' '}</span></div>`;
  }).join('') + '</div>';
}

/* ---------------------------------------------------------
   Trace table rendering
   question.columns   – array of column headings
   question.answer    – array of rows; each row is an array of strings ('' = blank)
   question.givenRows – number of rows at the top that are already filled in (default 0)
   --------------------------------------------------------- */

/**
 * Build a trace table inside `container`.
 * mode: 'edit'   – empty input cells for the student (given rows shown read-only)
 *       'answer' – the completed answer key
 * extraRows: spare blank rows added in edit mode (exam tables usually have spare rows)
 */
function renderTraceTable(container, question, mode, extraRows) {
  const given = question.givenRows || 0;
  // In edit mode show at least as many rows as the original paper (tableRows), plus spare rows.
  // Room for the longest accepted answer (question.alternatives), plus spare rows.
  const longest = Math.max(question.answer.length, ...(question.alternatives || []).map((a) => a.length));
  const rowCount = mode === 'edit'
    ? Math.max(longest + (extraRows || 0), question.tableRows || 0)
    : question.answer.length;
  let html = `<div class="table-wrap"><table class="trace${question.format === 'binary' ? ' binary' : ''}"><thead>`;
  const g = question.groupHeader; // e.g. { label: 'Memory address', start: 2, count: 3 } – a heading over several columns
  if (g) {
    html += '<tr>';
    question.columns.forEach((col, c) => {
      if (c === g.start) html += `<th colspan="${g.count}">${escapeHtml(g.label)}</th>`;
      else if (c < g.start || c >= g.start + g.count) html += `<th rowspan="2">${escapeHtml(col)}</th>`;
    });
    html += '</tr><tr>' + question.columns.slice(g.start, g.start + g.count).map((col) => `<th>${escapeHtml(col)}</th>`).join('') + '</tr>';
  } else {
    html += '<tr>' + question.columns.map((col) => `<th>${escapeHtml(col)}</th>`).join('') + '</tr>';
  }
  html += '</thead><tbody>';
  for (let r = 0; r < rowCount; r++) {
    html += '<tr>';
    question.columns.forEach((_, c) => {
      const keyValue = (question.answer[r] && question.answer[r][c]) || '';
      if (r < given) {
        html += `<td class="given">${escapeHtml(keyValue)}</td>`;
      } else if (mode === 'edit') {
        html += `<td><input type="text" data-r="${r}" data-c="${c}" autocomplete="off" spellcheck="false" aria-label="${escapeHtml(question.columns[c])} row ${r + 1}"></td>`;
      } else {
        html += `<td class="static">${escapeHtml(keyValue)}</td>`;
      }
    });
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  container.innerHTML = html;
  if (mode === 'edit') enableArrowKeys(container);
}

/** Allow moving between cells with the arrow keys and Enter (Tab already works). */
function enableArrowKeys(container) {
  container.addEventListener('keydown', (e) => {
    const input = e.target;
    if (input.tagName !== 'INPUT') return;
    let r = Number(input.dataset.r);
    let c = Number(input.dataset.c);
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    const atEnd = input.selectionStart === input.value.length;
    if (e.key === 'ArrowDown' || e.key === 'Enter') r++;
    else if (e.key === 'ArrowUp') r--;
    else if (e.key === 'ArrowLeft' && atStart) c--;
    else if (e.key === 'ArrowRight' && atEnd) c++;
    else return;
    const target = container.querySelector(`input[data-r="${r}"][data-c="${c}"]`);
    if (target) { e.preventDefault(); target.focus(); target.select(); }
  });
}

/** Read the student's entries as a 2D array of strings. */
function readStudentTable(container, question) {
  const grid = [];
  container.querySelectorAll('input[data-r]').forEach((input) => {
    const r = Number(input.dataset.r);
    const c = Number(input.dataset.c);
    if (!grid[r]) grid[r] = question.columns.map(() => '');
    grid[r][c] = input.value;
  });
  return grid;
}

/** Put saved values back into the inputs (used after marking re-renders). */
function fillStudentTable(container, grid) {
  container.querySelectorAll('input[data-r]').forEach((input) => {
    const row = grid[Number(input.dataset.r)];
    input.value = row ? row[Number(input.dataset.c)] || '' : '';
  });
}

/* ---------------------------------------------------------
   Practice marking
   Scheme (simple and transparent – NOT official Cambridge marking):
   - 1 mark for each column whose values are all correct and in the right order.
   - Values are compared top to bottom; which row a value sits in does not matter,
     because valid trace tables can be laid out in slightly different ways.
   - Writing an unchanged value again (e.g. repeating Count 2 on a new row) is tolerated.
   - Comparison ignores surrounding quotes and spaces, treats 5 and 5.0 as equal
     and accepts true/True/TRUE. Other text is case-sensitive, as in pseudocode.
   --------------------------------------------------------- */

/** Normalise a value for comparison. */
function normaliseValue(value) {
  let v = String(value).trim().replace(/\s+/g, ' ');
  v = v.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  if (v.length >= 2 && ((v[0] === '"' && v[v.length - 1] === '"') || (v[0] === "'" && v[v.length - 1] === "'"))) {
    v = v.slice(1, -1);
  }
  if (/^(true|false)$/i.test(v)) return v.toUpperCase();
  if (v !== '' && !isNaN(Number(v))) return String(Number(v));
  return v;
}

function valuesMatch(a, b) {
  return normaliseValue(a) === normaliseValue(b);
}

/** Remove consecutive repeats from a list of normalised values. */
function collapseRepeats(list) {
  return list.filter((v, i) => i === 0 || v !== list[i - 1]);
}

/**
 * Mark a student's table.
 * Returns { score, max, percent, columns:[...], cells:{'r,c': {status, correct}}, correctCount, wrongCount, missingCount }
 */
function markTraceTable(question, studentGrid) {
  // Some official questions also accept another complete answer (question.alternatives,
  // e.g. one that includes rows a mark scheme left out). Use whichever scores higher.
  if (question.alternatives && question.alternatives.length) {
    const options = [question.answer, ...question.alternatives].map((answer) => markOneAnswer({ ...question, answer }, studentGrid));
    return options.reduce((best, m) => (m.score > best.score || (m.score === best.score && m.wrongCount < best.wrongCount) ? m : best));
  }
  return markOneAnswer(question, studentGrid);
}

function markOneAnswer(question, studentGrid) {
  const given = question.givenRows || 0;
  const result = { score: 0, max: 0, columns: [], cells: {}, correctCount: 0, wrongCount: 0, missingCount: 0 };

  question.columns.forEach((name, c) => {
    // The key's values for this column, top to bottom.
    const key = [];
    question.answer.forEach((row, r) => { if (r >= given && row[c] !== '') key.push(row[c]); });
    if (key.length === 0) return; // nothing to mark in this column

    // The student's values for this column, remembering which cell each came from.
    const student = [];
    studentGrid.forEach((row, r) => {
      if (r >= given && row && String(row[c]).trim() !== '') student.push({ r, value: row[c] });
    });

    const keyN = key.map(normaliseValue);
    const stuN = student.map((s) => normaliseValue(s.value));
    const exact = keyN.length === stuN.length && keyN.every((v, i) => v === stuN[i]);
    const tolerant = !exact && collapseRepeats(stuN).join('\u0001') === collapseRepeats(keyN).join('\u0001');
    const columnCorrect = exact || tolerant;

    // Cell-by-cell feedback: compare the k-th student value with the k-th key value.
    if (columnCorrect) {
      student.forEach((s) => { result.cells[`${s.r},${c}`] = { status: 'correct' }; });
      result.correctCount += student.length;
    } else {
      student.forEach((s, k) => {
        const ok = k < keyN.length && stuN[k] === keyN[k];
        result.cells[`${s.r},${c}`] = ok ? { status: 'correct' } : { status: 'wrong', correct: k < key.length ? key[k] : '(no value)' };
        if (ok) result.correctCount++; else result.wrongCount++;
      });
      if (student.length < key.length) result.missingCount += key.length - student.length;
    }

    result.max += 1;
    if (columnCorrect) result.score += 1;
    result.columns.push({
      name, correct: columnCorrect, expected: key, given: student.map((s) => s.value),
    });
  });

  result.percent = result.max ? Math.round((result.score / result.max) * 100) : 0;
  return result;
}

/** Colour the student's cells after marking and add a mark row under the table. */
function showMarkingOnTable(container, question, marking) {
  container.querySelectorAll('input[data-r]').forEach((input) => {
    const td = input.parentElement;
    td.classList.remove('correct', 'wrong');
    const old = td.querySelector('.fix');
    if (old) old.remove();
    const info = marking.cells[`${input.dataset.r},${input.dataset.c}`];
    if (!info) return;
    td.classList.add(info.status);
    if (info.status === 'wrong') {
      const fix = document.createElement('span');
      fix.className = 'fix';
      fix.textContent = '→ ' + info.correct;
      td.appendChild(fix);
    }
  });
  const tbody = container.querySelector('tbody');
  const oldRow = tbody.querySelector('.mark-row');
  if (oldRow) oldRow.remove();
  const tr = document.createElement('tr');
  tr.className = 'mark-row';
  question.columns.forEach((name) => {
    const col = marking.columns.find((x) => x.name === name);
    const td = document.createElement('td');
    if (col) { td.className = col.correct ? 'ok' : 'no'; td.textContent = col.correct ? '✓ 1 mark' : '✗ 0'; }
    tr.appendChild(td);
  });
  tbody.appendChild(tr);
}

/** Highlight the current page in the navigation bar. */
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((a) => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
});

// Allow the developer check script to load the marking functions in Node.
if (typeof module !== 'undefined') module.exports = { markTraceTable, normaliseValue };
