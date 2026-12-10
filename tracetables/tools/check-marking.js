/* Developer check for the marking functions.  Run: node tools/check-marking.js */
const { markTraceTable, normaliseValue } = require('../js/common.js');
const assert = (c, m) => { if (!c) { console.log('FAIL', m); process.exitCode = 1; } else console.log('ok  ', m); };

const q = { columns: ['Num', 'Count', 'OUTPUT'], givenRows: 0,
  answer: [['', '0', ''], ['5', '1', ''], ['8', '2', ''], ['-1', '', '2']] };

let m = markTraceTable(q, q.answer.map((r) => r.slice()));
assert(m.score === 3 && m.max === 3, 'perfect answer scores 3/3');

m = markTraceTable(q, [['5', '0', ''], ['8', '1', ''], ['-1', '2', '2']]);
assert(m.score === 3, 'different row layout, same order of values, still full marks');

m = markTraceTable(q, [['', '0', ''], ['5', '1', ''], ['8', '1', ''], ['-1', '2', '2']]);
assert(m.score === 3, 'repeating an unchanged value is tolerated');

m = markTraceTable(q, [['', '0', ''], ['5', '1', ''], ['8', '3', ''], ['-1', '', '3']]);
assert(m.score === 1 && m.wrongCount === 2, 'wrong Count and OUTPUT lose those column marks');
assert(m.cells['2,1'].correct === '2', 'feedback gives the correct value');

m = markTraceTable(q, [['', '0', ''], ['5', '1', '']]);
assert(m.score === 0 && m.missingCount === 4, 'missing values counted (2 Num, 1 Count, 1 OUTPUT)');

assert(normaliseValue('"ABC"') === 'ABC' && normaliseValue('true') === 'TRUE' && normaliseValue('5.0') === '5' && normaliseValue(' 7 ') === '7', 'normalisation');

const g = { columns: ['J', 'A'], givenRows: 1, answer: [['', '4'], ['1', '3']] };
m = markTraceTable(g, [['', ''], ['1', '3']]);
assert(m.score === 2 && m.max === 2, 'given rows are not marked');
