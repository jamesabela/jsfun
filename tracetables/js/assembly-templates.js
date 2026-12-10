/* =========================================================
   assembly-templates.js – Paper 1 assembly practice questions
   ---------------------------------------------------------
   Each template writes a program using ONLY the instruction set in
   assembly.js. The answer key is produced by runAssembly(), which
   executes the program – so the key always matches the code, and any
   instruction outside the instruction set is rejected.

   build(level) returns:
     scenario, program [{addr, label?, ins}], memory [{addr, label?, value}],
     inputs (characters for IN), bits/format (8-bit binary questions),
     trace { ix, addresses, output } – the columns of the trace table.
   Check with:  node tools/check-assembly.js show
   ========================================================= */

function asmRand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function asmPick(list) { return list[asmRand(0, list.length - 1)]; }
function asmDistinct(count, min, max) {
  const set = new Set();
  while (set.size < count) set.add(asmRand(min, max));
  return [...set];
}
/** Number the instructions from a start address. Lines may start with "LABEL: ". */
function asmCode(start, lines) {
  return lines.map((text, i) => {
    const m = text.match(/^([A-Z][A-Z0-9]*):\s*(.+)$/);
    return m ? { addr: start + i, label: m[1], ins: m[2] } : { addr: start + i, ins: text };
  });
}
const ASCII_NOTE = 'ASCII values: \'A\' to \'Z\' are 65 to 90, \'a\' to \'z\' are 97 to 122, \'0\' to \'9\' are 48 to 57, \'#\' is 35 and \'*\' is 42.';

const ASM_TEMPLATES = [

  /* A1 ─ Load, add and store (direct and immediate addressing) */
  {
    id: 'asm-load-store',
    title: 'Loading, adding and storing',
    topics: ['addressing', 'arithmetic'],
    levels: ['beginner', 'intermediate'],
    build(level) {
      const c = asmPick([100, 150, 200]);
      const d = c + 100;
      if (level === 'beginner') {
        const [a, b] = [asmRand(5, 40), asmRand(2, 30)];
        return {
          scenario: 'The program and data are stored in main memory as shown.',
          program: asmCode(c, [`LDD ${d}`, `ADD ${d + 1}`, `STO ${d + 2}`, `LDM #${asmRand(2, 9)}`, `ADD ${d + 2}`, `SUB #${asmRand(1, 5)}`, `STO ${d + 3}`, 'END']),
          memory: [{ addr: d, value: a }, { addr: d + 1, value: b }, { addr: d + 2, value: 0 }, { addr: d + 3, value: 0 }],
          trace: { ix: false, addresses: [d, d + 1, d + 2, d + 3], output: false },
        };
      }
      const b = asmRand(3, 20), a = b + asmRand(4, 30);
      return {
        scenario: 'The program and data are stored in main memory as shown.',
        program: asmCode(c, [`LDD ${d}`, `SUB ${d + 1}`, `STO ${d + 2}`, 'INC ACC', `STO ${d}`, `LDM #${asmRand(3, 12)}`, `ADD ${d}`, 'DEC ACC', `STO ${d + 1}`, 'END']),
        memory: [{ addr: d, value: a }, { addr: d + 1, value: b }, { addr: d + 2, value: 0 }],
        trace: { ix: false, addresses: [d, d + 1, d + 2], output: false },
      };
    },
  },

  /* A2 ─ The four addressing modes for loading ACC */
  {
    id: 'asm-addressing',
    title: 'Immediate, direct, indirect and indexed addressing',
    topics: ['addressing', 'indexed'],
    levels: ['intermediate', 'advanced'],
    build(level) {
      const c = asmPick([100, 200, 300]);
      const d = c + 50;                 // data block d .. d+3
      const p = d + 6;                  // pointer
      const r = d + 8;                  // results r, r+1, r+2
      const data = asmDistinct(4, 2, 40);
      const i1 = asmRand(1, 3);
      const target = d + asmRand(0, 3);
      const memory = [
        ...data.map((v, i) => ({ addr: d + i, value: v })),
        { addr: p, value: target },
        { addr: r, value: 0 }, { addr: r + 1, value: 0 }, { addr: r + 2, value: 0 },
      ];
      let lines;
      if (level === 'intermediate') {
        lines = [`LDR #${i1}`, `LDX ${d}`, `STO ${r}`, `LDI ${p}`, `ADD ${r}`, `STO ${r + 1}`, `LDM #${asmRand(2, 9)}`, `ADD ${d}`, `STO ${r + 2}`, 'END'];
      } else {
        lines = [`LDR #${i1}`, `LDX ${d}`, `STO ${r}`, 'INC IX', `LDX ${d}`, `ADD ${r}`, `STO ${r + 1}`, `LDI ${p}`, `SUB #1`, `STO ${r + 2}`, `LDM #${asmRand(0, 3)}`, 'MOV IX', `LDX ${d}`, `ADD ${r + 2}`, `STO ${r + 2}`, 'END'];
        if (i1 === 3) lines[0] = 'LDR #2'; // INC IX must stay inside the data block
      }
      return {
        scenario: `The program and data are stored in main memory as shown. Address ${p} holds an address (a pointer).`,
        program: asmCode(c, lines),
        memory,
        trace: { ix: true, addresses: [r, r + 1, r + 2], output: false },
      };
    },
  },

  /* A3 ─ Counting loop with compare and jump */
  {
    id: 'asm-count-loop',
    title: 'A loop using compare and jump',
    topics: ['jumps', 'arithmetic'],
    levels: ['intermediate', 'exam'],
    build(level) {
      const c = asmPick([100, 200, 400]);
      const d = c + 50;
      if (level === 'intermediate') {
        // Multiplication by repeated addition: TOTAL ← X × COUNT
        const x = asmRand(3, 12), n = 2;
        return {
          scenario: 'The program multiplies two numbers by repeated addition. The program and data are stored in main memory as shown.',
          program: asmCode(c, ['LDM #0', `STO ${d + 2}`, `LDD ${d + 2}`, `ADD ${d}`, `STO ${d + 2}`, `LDD ${d + 1}`, 'DEC ACC', `STO ${d + 1}`, 'CMP #0', `JPN ${c + 2}`, 'END']),
          memory: [{ addr: d, value: x }, { addr: d + 1, value: n }, { addr: d + 2, value: asmRand(1, 9) }],
          trace: { ix: false, addresses: [d, d + 1, d + 2], output: false },
        };
      }
      // Exam: TOTAL ← 1 + 2 + ... + LIMIT, counting up and comparing with a memory location
      const limit = 3;
      return {
        scenario: 'The program adds the whole numbers from 1 up to the value stored at the address labelled LIMIT. The program and data are stored in main memory as shown.',
        program: asmCode(c, ['LDM #0', 'STO TOTAL', 'LDM #1', 'STO N', 'LOOP: LDD TOTAL', 'ADD N', 'STO TOTAL', 'LDD N', 'CMP LIMIT', `JPE ${c + 13}`, 'INC ACC', 'STO N', 'JMP LOOP', 'END']),
        memory: [{ addr: d, label: 'TOTAL', value: asmRand(5, 20) }, { addr: d + 1, label: 'N', value: 0 }, { addr: d + 2, label: 'LIMIT', value: limit }],
        trace: { ix: false, addresses: [d, d + 1], output: false },
      };
    },
  },

  /* A4 ─ Input and output of characters */
  {
    id: 'asm-io',
    title: 'Input and output of characters',
    topics: ['io', 'jumps', 'arithmetic'],
    levels: ['beginner', 'intermediate', 'advanced'],
    build(level) {
      const c = asmPick([100, 200, 500]);
      const letters = 'abcdefghijklmnopqrstuvwxy';
      if (level === 'beginner') {
        const ch1 = asmPick(letters.toUpperCase().split('')), ch2 = asmPick(letters.toUpperCase().slice(1).split(''));
        return {
          scenario: `The program inputs two characters. ${ASCII_NOTE}`,
          program: asmCode(c, ['IN', 'ADD #1', 'OUT', 'IN', 'SUB #1', 'OUT', 'END']),
          inputs: [ch1, ch2],
          trace: { ix: false, addresses: [], output: true },
        };
      }
      const n = level === 'intermediate' ? 2 : asmRand(2, 3);
      const word = asmDistinct(n, 0, 24).map((i) => letters[i]);
      if (level === 'intermediate') {
        return {
          scenario: `The program inputs characters until '#' is input. ${ASCII_NOTE}`,
          program: asmCode(c, ['IN', 'CMP #35', `JPE ${c + 6}`, 'SUB #32', 'OUT', `JMP ${c}`, 'END']),
          inputs: [...word, '#'],
          trace: { ix: false, addresses: [], output: true },
        };
      }
      const d = c + 50;
      return {
        scenario: `The program inputs characters until '*' is input, and counts them. ${ASCII_NOTE}`,
        program: asmCode(c, ['START: IN', 'CMP #42', `JPE ${c + 8}`, 'OUT', 'LDD COUNT', 'INC ACC', 'STO COUNT', 'JMP START', 'LDD COUNT', 'ADD #48', 'OUT', 'END']),
        memory: [{ addr: d, label: 'COUNT', value: 0 }],
        inputs: [...word.map((x) => x.toUpperCase()), '*'],
        trace: { ix: false, addresses: [d], output: true },
      };
    },
  },

  /* A5 ─ Adding the values in an array with indexed addressing */
  {
    id: 'asm-array-sum',
    title: 'Totalling an array with the index register',
    topics: ['indexed', 'jumps', 'arithmetic'],
    levels: ['advanced', 'exam'],
    build(level) {
      const c = asmPick([100, 200, 300]);
      const d = c + 50;
      const n = level === 'advanced' ? 2 : 3;
      const values = asmDistinct(n, 2, 30);
      return {
        scenario: `The program adds the ${n} values stored from address ${d + 2} onwards. COUNT (address ${d + 1}) holds the number of values.`,
        program: asmCode(c, ['LDR #0', 'LDM #0', `STO ${d}`, `LDX ${d + 2}`, `ADD ${d}`, `STO ${d}`, 'INC IX', `LDD ${d + 1}`, 'DEC ACC', `STO ${d + 1}`, 'CMP #0', `JPN ${c + 3}`, 'END']),
        memory: [{ addr: d, label: 'TOTAL', value: asmRand(1, 9) }, { addr: d + 1, label: 'COUNT', value: n }, ...values.map((v, i) => ({ addr: d + 2 + i, value: v }))],
        trace: { ix: true, addresses: [d, d + 1], output: false },
      };
    },
  },

  /* A6 ─ Counting matches in a list ended by 0 */
  {
    id: 'asm-count-matches',
    title: 'Counting matching values in a list',
    topics: ['indexed', 'jumps', 'io'],
    levels: ['advanced', 'exam'],
    build(level) {
      const c = asmPick([100, 200, 300]);
      const d = c + 50;
      const target = asmRand(3, 9);
      const n = level === 'advanced' ? 2 : 3;
      let list;
      do { list = Array.from({ length: n }, () => (Math.random() < 0.5 ? target : asmRand(1, 9))); }
      // Advanced: one or more matches; Exam: exactly one match, which keeps the table to about 30 rows.
      while (!list.includes(target) || list.every((v) => v === target) || (level === 'exam' && list.filter((v) => v === target).length !== 1));
      const lines = ['LDR #0', `LOOP: LDX ${d + 1}`, 'CMP #0', `JPE ${c + 11}`, `CMP #${target}`, `JPN ${c + 9}`, `LDD ${d}`, 'INC ACC', `STO ${d}`, 'INC IX', 'JMP LOOP'];
      if (level === 'exam') lines.push(`LDD ${d}`, 'ADD #48', 'OUT');
      lines.push('END');
      return {
        scenario: `The program counts how many times ${target} appears in the list stored from address ${d + 1}. The value 0 marks the end of the list.` + (level === 'exam' ? ' ASCII values: \'0\' to \'9\' are 48 to 57.' : ''),
        program: asmCode(c, lines),
        memory: [{ addr: d, label: 'FOUND', value: 0 }, ...list.map((v, i) => ({ addr: d + 1 + i, value: v })), { addr: d + 1 + n, value: 0 }],
        trace: { ix: true, addresses: [d], output: level === 'exam' },
      };
    },
  },

  /* A7 ─ Bit manipulation */
  {
    id: 'asm-bitwise',
    title: 'Bit manipulation with masks and shifts',
    topics: ['bitwise'],
    levels: ['advanced', 'exam'],
    build(level) {
      const c = asmPick([100, 200, 300]);
      const d = c + 50;
      let value;
      do { value = asmRand(17, 254); } while ((value & 0x0f) === 0 || (value & 0xf0) === 0);
      const lines = level === 'advanced'
        ? [`LDD ${d}`, 'AND B00001111', `STO ${d + 1}`, `LDD ${d}`, 'LSR #4', `STO ${d + 2}`, `LDD ${d + 1}`, 'LSL #4', `OR ${d + 2}`, `STO ${d + 3}`, 'END']
        : [`LDD ${d}`, 'XOR &FF', `STO ${d + 1}`, 'AND B11110000', `LSR #${asmRand(1, 3)}`, `STO ${d + 2}`, `LDD ${d}`, `LSL #${asmRand(2, 3)}`, `OR ${d + 2}`, `STO ${d + 3}`, 'END'];
      return {
        scenario: 'ACC and each memory location hold 8 bits. Bits shifted out of ACC are lost. Write all values in the trace table as 8-bit binary.',
        program: asmCode(c, lines),
        memory: [{ addr: d, value }, { addr: d + 1, value: 0 }, { addr: d + 2, value: 0 }, { addr: d + 3, value: 0 }],
        bits: 8, format: 'binary',
        trace: { ix: false, addresses: [d, d + 1, d + 2, d + 3], output: false },
      };
    },
  },

  /* A8 ─ Searching with a pointer and CMI */
  {
    id: 'asm-pointer-search',
    title: 'Searching a list with a pointer (CMI)',
    topics: ['addressing', 'jumps', 'io'],
    levels: ['exam'],
    build() {
      const c = asmPick([100, 200]);
      const d = c + 50;
      const list = asmDistinct(3, 10, 60);
      const present = Math.random() < 0.65;
      let target = present ? list[asmRand(1, 2)] : asmRand(10, 60);
      while (!present && list.includes(target)) target = asmRand(10, 60);
      return {
        scenario: `The program searches the list stored at addresses ${d + 3} to ${d + 5} for the value in TARGET. PTR holds the address of the item being checked and LAST holds the address after the end of the list. ASCII values: 'Y' is 89 and 'N' is 78.`,
        program: asmCode(c, ['LDD TARGET', 'LOOP: CMI PTR', `JPE ${c + 10}`, 'LDD PTR', 'INC ACC', 'STO PTR', 'CMP LAST', `JPE ${c + 13}`, 'LDD TARGET', 'JMP LOOP', 'LDM #89', 'OUT', 'END', 'LDM #78', 'OUT', 'END']),
        memory: [{ addr: d, label: 'TARGET', value: target }, { addr: d + 1, label: 'PTR', value: d + 3 }, { addr: d + 2, label: 'LAST', value: d + 6 },
          ...list.map((v, i) => ({ addr: d + 3 + i, value: v }))],
        trace: { ix: false, addresses: [d + 1], output: true },
      };
    },
  },
];

const ASM_TOPIC_NAMES = { addressing: 'Addressing modes', arithmetic: 'Arithmetic', jumps: 'Compare and jump', indexed: 'Index register', io: 'Input and output', bitwise: 'Bit manipulation' };

/** Build a complete assembly question (with its verified answer key) from a template. */
function makeAsmQuestion(template, level, spec) {
  const q = spec || template.build(level);
  const result = runAssembly(q);
  const given = result.givenRows;
  const marks = result.columns.filter((_, c) => result.rows.some((row, r) => r >= given && row[c] !== '')).length;
  let instruction = 'Complete the trace table for the program. The first row shows the initial contents of the memory locations.';
  if (q.inputs) instruction = `Complete the trace table for the program when the following characters are input: ${q.inputs.map((x) => `'${x}'`).join(', ')}. The first row shows the initial contents of the memory locations.`;
  if (!q.trace.addresses.length) instruction = instruction.replace(' The first row shows the initial contents of the memory locations.', '');
  return {
    kind: 'assembly',
    paper: 1,
    templateId: template.id,
    title: template.title,
    level,
    levelName: LEVEL_NAMES[level],
    topics: template.topics,
    scenario: q.scenario,
    program: q.program,
    memory: q.memory || [],
    inputs: q.inputs || null,
    format: q.format || 'denary',
    columns: result.columns,
    groupHeader: result.groupHeader,
    // The given first row holds the initial memory contents; with no memory columns it is empty, so drop it.
    answer: q.trace.addresses.length ? result.rows : result.rows.slice(1),
    givenRows: q.trace.addresses.length ? given : 0,
    marks,
    instruction,
  };
}

/** Generate an assembly question for the chosen level and topics. */
function generateAsmQuestion(level, topics) {
  const order = ['beginner', 'intermediate', 'advanced', 'exam'];
  const mixed = topics.length === 0 || topics.includes('mixed');
  const fits = (t, l) => t.levels.includes(l) && (mixed || t.topics.some((x) => topics.includes(x)));
  let useLevel = level;
  let pool = ASM_TEMPLATES.filter((t) => fits(t, level));
  let note = '';
  for (let d = 1; pool.length === 0 && d < 4; d++) {
    for (const l of [order[order.indexOf(level) - d], order[order.indexOf(level) + d]]) {
      if (l && !pool.length) { pool = ASM_TEMPLATES.filter((t) => fits(t, l)); useLevel = l; }
    }
  }
  if (useLevel !== level) note = `No ${LEVEL_NAMES[level]} assembly template covers the selected topic, so this is ${/^[AEIOU]/.test(LEVEL_NAMES[useLevel]) ? 'an' : 'a'} ${LEVEL_NAMES[useLevel]} question.`;
  if (!pool.length) { pool = ASM_TEMPLATES.filter((t) => t.levels.includes(level)); useLevel = level; note = ''; }
  const tpl = asmPick(pool);
  return { question: makeAsmQuestion(tpl, useLevel), note };
}

if (typeof module !== 'undefined') {
  // Node (checking script): pull in the simulator and level names.
  global.runAssembly = require('./assembly.js').runAssembly;
  global.LEVEL_NAMES = require('./templates.js').LEVEL_NAMES;
  module.exports = { ASM_TEMPLATES, ASM_TOPIC_NAMES, makeAsmQuestion, generateAsmQuestion };
}
