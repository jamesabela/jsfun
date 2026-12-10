/*
 * Developer check for the Paper 1 assembly templates and assembly past questions.
 * Run with:  node tools/check-assembly.js        – sweep every template/level
 *            node tools/check-assembly.js show   – also print one example of each
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { ASM_TEMPLATES, makeAsmQuestion } = require('../js/assembly-templates.js');
const { runAssembly } = require('../js/assembly.js');

const show = process.argv.includes('show');
let problems = 0;
for (const tpl of ASM_TEMPLATES) {
  for (const level of tpl.levels) {
    let minR = 99, maxR = 0, minM = 99, maxM = 0;
    for (let i = 0; i < 300; i++) {
      let q;
      try { q = makeAsmQuestion(tpl, level); }
      catch (e) { problems++; console.log('ERROR', tpl.id, level, e.message); break; }
      if (q.answer.flat().some((v) => /undefined|NaN/.test(v))) { problems++; console.log('BAD VALUE', tpl.id, level); }
      minR = Math.min(minR, q.answer.length); maxR = Math.max(maxR, q.answer.length);
      minM = Math.min(minM, q.marks); maxM = Math.max(maxM, q.marks);
    }
    if (maxR > 33) { problems++; console.log('TABLE TOO LONG', tpl.id, level, maxR); }
    if (minM < 2) { problems++; console.log('TOO FEW MARKS', tpl.id, level, minM); }
    console.log(`${tpl.id.padEnd(20)} ${level.padEnd(13)} rows ${minR}-${maxR}  marks ${minM}-${maxM}`);
    if (show) {
      const q = makeAsmQuestion(tpl, level);
      console.log('  ' + q.scenario);
      if (q.inputs) console.log('  inputs: ' + q.inputs.join(' '));
      q.program.forEach((p) => console.log(`  ${p.addr} ${(p.label ? p.label + ':' : '').padEnd(7)} ${p.ins}`));
      q.memory.forEach((m) => console.log(`  ${m.addr} ${(m.label ? m.label + ':' : '').padEnd(7)} ${q.format === 'binary' ? m.value.toString(2).padStart(8, '0') : m.value}`));
      console.log('  | ' + q.columns.map((c) => c.slice(0, 9).padEnd(9)).join('| '));
      q.answer.forEach((r, i) => console.log((i < q.givenRows ? 'G | ' : '  | ') + r.map((c) => c.padEnd(9)).join('| ')));
      console.log('');
    }
  }
}

// Assembly past questions: the stored answer must equal what the simulator produces.
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/data/past-questions.js'), 'utf8') + ';this.Q = PAST_QUESTIONS;', ctx);
ctx.Q.filter((q) => q.kind === 'assembly').forEach((q) => {
  try {
    const r = runAssembly(q);
    const rows = q.trace.addresses.length ? r.rows : r.rows.slice(1); // no memory columns → no given row
    const sameCols = JSON.stringify(r.columns) === JSON.stringify(q.columns);
    const equal = (a) => JSON.stringify(a) === JSON.stringify(rows);
    if (sameCols && equal(q.answer)) console.log(`past question ${q.id}: answer verified by the simulator`);
    else if (sameCols && (q.alternatives || []).some(equal) && leavesOutOnlyAddressRows(q.answer, rows)) {
      console.log(`past question ${q.id}: published answer verified – same values as the simulator; it only leaves out rows ${missingRows(q.answer, rows).join(', ')}`);
    } else { problems++; console.log(`PAST QUESTION ${q.id}: stored answer differs from the simulator`); console.log(JSON.stringify(rows)); }
  } catch (e) { problems++; console.log(`PAST QUESTION ${q.id}: ${e.message}`); }
});
/** True if `published` is `full` with some rows removed, and every removed row records only an address. */
function leavesOutOnlyAddressRows(published, full) {
  let i = 0;
  for (const row of full) {
    if (i < published.length && JSON.stringify(row) === JSON.stringify(published[i])) i++;
    else if (row.slice(1).some((v) => v !== '')) return false; // a row with a value is missing
  }
  return i === published.length;
}
function missingRows(published, full) {
  const shown = new Set(published.map((r) => JSON.stringify(r)));
  return full.filter((r) => !shown.has(JSON.stringify(r))).map((r) => r[0]);
}
console.log(problems ? `${problems} problem(s) found` : 'All assembly templates and questions OK');
process.exitCode = problems ? 1 : 0;
