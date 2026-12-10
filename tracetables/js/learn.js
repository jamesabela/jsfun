/* =========================================================
   learn.js – Learn page
   1. Turns every <pre class="src"> block into highlighted pseudocode.
   2. Runs the step-through demo.
   ========================================================= */

/* ---------- 1. Highlight code examples ---------- */
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('pre.src').forEach((pre) => {
    const lines = pre.textContent.replace(/\n$/, '').split('\n');
    const div = document.createElement('div');
    div.innerHTML = renderPseudocode(lines);
    pre.replaceWith(div.firstChild);
  });
  setUpDemo();
});

/* ---------- 2. Step-through demo ----------
   Each step: the line being executed, an explanation,
   and (optionally) a trace table cell to fill: [row, column, value].
   Columns: Count, Num, Total, OUTPUT. Inputs: 7, 2, 9                */
const DEMO = {
  code: ['DECLARE Total : INTEGER', 'DECLARE Count : INTEGER', 'DECLARE Num : INTEGER', 'Total ← 0', 'FOR Count ← 1 TO 3', '   INPUT Num', '   IF Num > 5', '      THEN', '         Total ← Total + Num', '   ENDIF', 'NEXT Count', 'OUTPUT Total'],
  columns: ['Count', 'Num', 'Total', 'OUTPUT'],
  rows: 4,
  steps: [
    { line: 1, note: 'Lines 01–03 DECLARE the variables Total, Count and Num as INTEGERs. A declaration creates a variable but gives it no value, so nothing is written in the trace table yet.' },
    { line: 4, note: 'Total ← 0 sets the initial value. Write 0 in the Total column on the first row.', cell: [0, 2, '0'] },
    { line: 5, note: 'The FOR loop starts. Count is set to 1. Count is to the left of Total, so start a new row.', cell: [1, 0, '1'] },
    { line: 6, note: 'INPUT Num takes the first input value, 7.', cell: [1, 1, '7'] },
    { line: 7, note: 'Evaluate the condition: Num > 5 → 7 > 5 → TRUE, so the THEN branch runs.' },
    { line: 9, note: 'Total ← Total + Num → 0 + 7 = 7.', cell: [1, 2, '7'] },
    { line: 11, note: 'NEXT Count: Count becomes 2. 2 is not past 3, so the loop body runs again. New row.', cell: [2, 0, '2'] },
    { line: 6, note: 'INPUT Num takes the next value, 2.', cell: [2, 1, '2'] },
    { line: 7, note: 'Num > 5 → 2 > 5 → FALSE. Skip to ENDIF – Total does NOT change, so leave its cell blank.' },
    { line: 11, note: 'NEXT Count: Count becomes 3, which is still within 1 TO 3. New row.', cell: [3, 0, '3'] },
    { line: 6, note: 'INPUT Num takes the last value, 9.', cell: [3, 1, '9'] },
    { line: 7, note: 'Num > 5 → 9 > 5 → TRUE.' },
    { line: 9, note: 'Total ← Total + Num → 7 + 9 = 16. Use the CURRENT value of Total (7), not the initial 0.', cell: [3, 2, '16'] },
    { line: 11, note: 'NEXT Count: Count has reached its final value 3, so the loop ends.' },
    { line: 12, note: 'OUTPUT Total displays 16. The trace is complete – the loop ran exactly 3 times.', cell: [3, 3, '16'] },
  ],
};

let demoStep = 0; // number of steps executed so far

function setUpDemo() {
  const codeBox = document.getElementById('demo-code');
  if (!codeBox) return;
  codeBox.innerHTML = renderPseudocode(DEMO.code);
  document.getElementById('demo-next').addEventListener('click', () => { if (demoStep < DEMO.steps.length) { demoStep++; drawDemo(); } });
  document.getElementById('demo-back').addEventListener('click', () => { if (demoStep > 0) { demoStep--; drawDemo(); } });
  document.getElementById('demo-reset').addEventListener('click', () => { demoStep = 0; drawDemo(); });
  drawDemo();
}

function drawDemo() {
  // Build the table from the steps executed so far.
  const grid = Array.from({ length: DEMO.rows }, () => DEMO.columns.map(() => ''));
  const vars = {};
  for (let i = 0; i < demoStep; i++) {
    const s = DEMO.steps[i];
    if (s.cell) { grid[s.cell[0]][s.cell[1]] = s.cell[2]; vars[DEMO.columns[s.cell[1]]] = s.cell[2]; }
  }
  let html = '<div class="table-wrap"><table class="trace"><thead><tr>' + DEMO.columns.map((c) => `<th>${c}</th>`).join('') + '</tr></thead><tbody>';
  grid.forEach((row) => { html += '<tr>' + row.map((v) => `<td class="static">${v}</td>`).join('') + '</tr>'; });
  document.getElementById('demo-table').innerHTML = html + '</tbody></table></div>';

  document.getElementById('demo-vars').innerHTML = DEMO.columns.filter((c) => c !== 'OUTPUT')
    .map((c) => `<span class="var">${c} = ${vars[c] !== undefined ? vars[c] : '?'}</span>`).join('');

  const step = DEMO.steps[demoStep - 1];
  document.querySelectorAll('#demo-code .line').forEach((el) => el.classList.toggle('current', !!step && Number(el.dataset.line) === step.line));
  document.getElementById('demo-note').innerHTML = step
    ? `<strong>Step ${demoStep} of ${DEMO.steps.length} – line ${String(step.line).padStart(2, '0')}:</strong> ${step.note}`
    : 'Press <em>Next step</em> to begin. Inputs: 7, 2, 9.';
  document.getElementById('demo-back').disabled = demoStep === 0;
  document.getElementById('demo-next').disabled = demoStep === DEMO.steps.length;
}

// Allow the developer check script to read the demo in Node.
if (typeof module !== 'undefined') module.exports = { DEMO };
