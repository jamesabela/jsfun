/*
 * Developer check for the practice templates (not needed by the website).
 * Run with:  node tools/check-templates.js          – sanity sweep of every template/level
 *            node tools/check-templates.js show     – also prints one example of each
 */
const { TEMPLATES, makeQuestion } = require('../js/templates.js');

const show = process.argv.includes('show');
let problems = 0;

for (const tpl of TEMPLATES) {
  for (const level of tpl.levels) {
    let minRows = Infinity, maxRows = 0, minMarks = Infinity, maxMarks = 0;
    for (let i = 0; i < 300; i++) {
      const q = makeQuestion(tpl, level, tpl.randomParams(level));
      const cells = q.answer.flat();
      if (cells.some((v) => /undefined|NaN|Infinity/.test(v))) { problems++; console.log('BAD VALUE', tpl.id, level, JSON.stringify(q.answer)); }
      if (q.answer.some((r) => r.length !== q.columns.length)) { problems++; console.log('BAD ROW LENGTH', tpl.id, level); }
      minRows = Math.min(minRows, q.answer.length); maxRows = Math.max(maxRows, q.answer.length);
      minMarks = Math.min(minMarks, q.marks); maxMarks = Math.max(maxMarks, q.marks);
    }
    console.log(`${tpl.id.padEnd(14)} ${level.padEnd(13)} rows ${minRows}-${maxRows}  marks ${minMarks}-${maxMarks}`);
    if (show) {
      const q = makeQuestion(tpl, level, tpl.randomParams(level));
      console.log('  ' + q.scenario);
      if (q.array) console.log('  ' + q.array.name + ' = ' + q.array.values.join(', '));
      console.log('  ' + q.instruction);
      q.code.forEach((l, i) => console.log('  ' + String(i + 1).padStart(2) + '  ' + l));
      console.log('  | ' + q.columns.map((c) => c.padEnd(9)).join('| '));
      q.answer.forEach((r, i) => console.log((i < q.givenRows ? 'G | ' : '  | ') + r.map((c) => c.padEnd(9)).join('| ')));
      console.log('');
    }
  }
}
console.log(problems ? `${problems} problem(s) found` : 'All templates OK');
