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
  if (typeof runAssembly !== 'undefined') setUpAssembly();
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

/* ---------- 3. Paper 1 assembly (Part 5) ----------
   Everything here is produced by the simulator in assembly.js,
   so the examples always agree with the instruction set.        */
const ASM_EXAMPLE = {
  program: [{ addr: 100, ins: 'LDD 150' }, { addr: 101, ins: 'ADD 151' }, { addr: 102, ins: 'STO 152' }, { addr: 103, ins: 'END' }],
  memory: [{ addr: 150, value: 12 }, { addr: 151, value: 30 }, { addr: 152, value: 0 }],
  trace: { ix: false, addresses: [150, 151, 152], output: false },
};
const ASM_LOOP = {
  program: [{ addr: 100, ins: 'LDD 151' }, { addr: 101, ins: 'DEC ACC' }, { addr: 102, ins: 'STO 151' }, { addr: 103, ins: 'CMP #0' }, { addr: 104, ins: 'JPN 100' }, { addr: 105, ins: 'END' }],
  memory: [{ addr: 151, value: 3 }],
};
const ASM_DEMO = {
  program: [{ addr: 100, ins: 'LDD 150' }, { addr: 101, ins: 'ADD #48' }, { addr: 102, ins: 'OUT' }, { addr: 103, ins: 'LDD 150' },
    { addr: 104, ins: 'DEC ACC' }, { addr: 105, ins: 'STO 150' }, { addr: 106, ins: 'CMP #0' }, { addr: 107, ins: 'JPN 101' }, { addr: 108, ins: 'END' }],
  memory: [{ addr: 150, value: 2 }],
  trace: { ix: false, addresses: [150], output: true },
};
let asmDemo = null;
let asmStep = 0;

function setUpAssembly() {
  document.getElementById('iset-table').innerHTML = renderInstructionSet();
  // 5.2 worked example
  document.getElementById('asm-example-code').innerHTML = renderAssemblyListing(ASM_EXAMPLE);
  const ex = runAssembly(ASM_EXAMPLE);
  renderTraceTable(document.getElementById('asm-example-table'), { columns: ex.columns, groupHeader: ex.groupHeader, answer: ex.rows, givenRows: 1 }, 'answer');
  // 5.4 loop listing
  document.getElementById('asm-loop-code').innerHTML = renderAssemblyListing(ASM_LOOP);
  // 5.7 step-through demo
  asmDemo = runAssembly(ASM_DEMO);
  document.getElementById('asm-demo-code').innerHTML = renderAssemblyListing(ASM_DEMO) +
    "<p style='color:var(--muted);font-size:0.9rem;margin-top:8px'>ASCII values: '0' to '9' are 48 to 57.</p>";
  document.getElementById('asm-demo-next').addEventListener('click', () => { if (asmStep < asmDemo.steps.length) { asmStep++; drawAsmDemo(); } });
  document.getElementById('asm-demo-back').addEventListener('click', () => { if (asmStep > 0) { asmStep--; drawAsmDemo(); } });
  document.getElementById('asm-demo-reset').addEventListener('click', () => { asmStep = 0; drawAsmDemo(); });
  drawAsmDemo();
}

function drawAsmDemo() {
  const d = asmDemo;
  const shownRows = d.rows.slice(0, 1 + asmStep);
  renderTraceTable(document.getElementById('asm-demo-table'), { columns: d.columns.map((c) => c === 'Instruction address' ? 'Instr. address' : c), groupHeader: d.groupHeader, answer: shownRows, givenRows: 1 }, 'answer');
  // Current register / memory values = the last value written in each column so far.
  const latest = (c) => { for (let r = shownRows.length - 1; r >= 0; r--) if (shownRows[r][c] !== '') return shownRows[r][c]; return '?'; };
  document.getElementById('asm-demo-vars').innerHTML = d.columns.slice(1, -1)
    .map((name, i) => `<span class="var">${/^\d+$/.test(name) ? 'Address ' + name : name} = ${latest(i + 1)}</span>`).join('') +
    `<span class="var">OUTPUT: ${d.outputs.slice(0, shownRows.filter((r) => r[d.columns.length - 1] !== '').length).join('') || '–'}</span>`;
  const step = d.steps[asmStep - 1];
  document.querySelectorAll('#asm-demo-code tr[data-addr]').forEach((tr) => tr.classList.toggle('current', !!step && Number(tr.dataset.addr) === step.addr));
  document.getElementById('asm-demo-note').innerHTML = step
    ? `<strong>Step ${asmStep} of ${d.steps.length} – address ${step.addr}, ${escapeHtml(step.ins)}:</strong> ${escapeHtml(step.note)}`
    : 'Press <em>Next step</em> to begin. The first row of the table shows the starting contents of address 150.';
  document.getElementById('asm-demo-back').disabled = asmStep === 0;
  document.getElementById('asm-demo-next').disabled = asmStep === d.steps.length;
}

// Allow the developer check script to read the demo in Node.
if (typeof module !== 'undefined') module.exports = { DEMO };
