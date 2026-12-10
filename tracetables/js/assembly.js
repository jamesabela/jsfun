/* =========================================================
   assembly.js – Paper 1 assembly language
   ---------------------------------------------------------
   1. INSTRUCTION_SET – the instruction set used on this site, copied
      from the instruction set table. NOTHING outside this table is
      accepted.
   2. runAssembly()   – a simulator that executes a program written with
      that instruction set and records the trace table:
        one row per instruction executed, showing the instruction
        address and any value that instruction changed
        (ACC, IX, a traced memory location, OUTPUT).
   3. Display helpers for program listings and the instruction-set table.
   ========================================================= */

/* ---------- 1. The instruction set (exactly as supplied) ---------- */
const INSTRUCTION_SET = [
  { op: 'LDM', operand: '#n', text: 'Immediate addressing. Load the number n to ACC' },
  { op: 'LDD', operand: '<address>', text: 'Direct addressing. Load the contents of the location at the given address to ACC' },
  { op: 'LDI', operand: '<address>', text: 'Indirect addressing. The address to be used is at the given address. Load the contents of this second address to ACC' },
  { op: 'LDX', operand: '<address>', text: 'Indexed addressing. Form the address from <address> + the contents of the index register. Copy the contents of this calculated address to ACC' },
  { op: 'LDR', operand: '#n', text: 'Immediate addressing. Load the number n to IX' },
  { op: 'MOV', operand: '<register>', text: 'Move the contents of the accumulator to the given register (IX)' },
  { op: 'STO', operand: '<address>', text: 'Store the contents of ACC at the given address' },
  { op: 'ADD', operand: '<address>', text: 'Add the contents of the given address to the ACC' },
  { op: 'ADD', operand: '#n/Bn/&n', text: 'Add the number n to the ACC' },
  { op: 'SUB', operand: '<address>', text: 'Subtract the contents of the given address from the ACC' },
  { op: 'SUB', operand: '#n/Bn/&n', text: 'Subtract the number n from the ACC' },
  { op: 'INC', operand: '<register>', text: 'Add 1 to the contents of the register (ACC or IX)' },
  { op: 'DEC', operand: '<register>', text: 'Subtract 1 from the contents of the register (ACC or IX)' },
  { op: 'JMP', operand: '<address>', text: 'Jump to the given address' },
  { op: 'CMP', operand: '<address>', text: 'Compare the contents of ACC with the contents of <address>' },
  { op: 'CMP', operand: '#n', text: 'Compare the contents of ACC with number n' },
  { op: 'CMI', operand: '<address>', text: 'Indirect addressing. The address to be used is at the given address. Compare the contents of ACC with the contents of this second address' },
  { op: 'JPE', operand: '<address>', text: 'Following a compare instruction, jump to <address> if the compare was True' },
  { op: 'JPN', operand: '<address>', text: 'Following a compare instruction, jump to <address> if the compare was False' },
  { op: 'IN', operand: '', text: 'Key in a character and store its ASCII value in ACC' },
  { op: 'OUT', operand: '', text: 'Output to the screen the character whose ASCII value is stored in ACC' },
  { op: 'END', operand: '', text: 'Return control to the operating system' },
  { op: 'AND', operand: '#n / Bn / &n', text: 'Bitwise AND operation of the contents of ACC with the operand' },
  { op: 'AND', operand: '<address>', text: 'Bitwise AND operation of the contents of ACC with the contents of <address>' },
  { op: 'XOR', operand: '#n / Bn / &n', text: 'Bitwise XOR operation of the contents of ACC with the operand' },
  { op: 'XOR', operand: '<address>', text: 'Bitwise XOR operation of the contents of ACC with the contents of <address>' },
  { op: 'OR', operand: '#n / Bn / &n', text: 'Bitwise OR operation of the contents of ACC with the operand' },
  { op: 'OR', operand: '<address>', text: 'Bitwise OR operation of the contents of ACC with the contents of <address>' },
  { op: 'LSL', operand: '#n', text: 'Bits in ACC are shifted logically n places to the left. Zeros are introduced on the right hand end' },
  { op: 'LSR', operand: '#n', text: 'Bits in ACC are shifted logically n places to the right. Zeros are introduced on the left hand end' },
];
const INSTRUCTION_SET_NOTES = [
  'All questions will assume there is only one general purpose register available (Accumulator)',
  'ACC denotes Accumulator',
  'IX denotes Index Register',
  '<address> can be an absolute or symbolic address',
  '# denotes a denary number, e.g. #123',
  'B denotes a binary number, e.g. B01001010',
  '& denotes a hexadecimal number, e.g. &4A',
];
const LABEL_ROWS = [
  { label: '<label>:', op: '<opcode>', operand: '<operand>', text: 'Labels an instruction' },
  { label: '<label>:', op: '', operand: '<data>', text: 'Gives a symbolic address <label> to the memory location with contents <data>' },
];

/*
 * Which operand forms each opcode accepts (from the table above):
 *   denary  = #n only           number = #n, Bn or &n
 *   address = <address>         register = ACC or IX (MOV: IX only)
 */
const OPERAND_RULES = {
  LDM: ['denary'], LDD: ['address'], LDI: ['address'], LDX: ['address'], LDR: ['denary'],
  MOV: ['ix'], STO: ['address'], ADD: ['address', 'number'], SUB: ['address', 'number'],
  INC: ['register'], DEC: ['register'], JMP: ['address'], CMP: ['address', 'denary'], CMI: ['address'],
  JPE: ['address'], JPN: ['address'], IN: ['none'], OUT: ['none'], END: ['none'],
  AND: ['number', 'address'], XOR: ['number', 'address'], OR: ['number', 'address'],
  LSL: ['denary'], LSR: ['denary'],
};

/** Split "LDD 300" into { op, operand }. */
function parseInstruction(text) {
  const parts = text.trim().split(/\s+/);
  return { op: parts[0], operand: parts.slice(1).join(' ') };
}

/** Work out what kind of operand this is and its value. */
function classifyOperand(operand, labels) {
  if (operand === '') return { kind: 'none' };
  if (operand === 'ACC' || operand === 'IX') return { kind: 'register', reg: operand };
  let m;
  if ((m = operand.match(/^#(-?\d+)$/))) return { kind: 'denary', value: Number(m[1]) };
  if ((m = operand.match(/^B([01]+)$/))) return { kind: 'binary', value: parseInt(m[1], 2) };
  if ((m = operand.match(/^&([0-9A-Fa-f]+)$/))) return { kind: 'hex', value: parseInt(m[1], 16) };
  if (/^\d+$/.test(operand)) return { kind: 'address', address: Number(operand) };
  if (labels.has(operand)) return { kind: 'address', address: labels.get(operand), label: operand };
  return { kind: 'invalid' };
}

/** Does this operand suit this opcode, according to the instruction set? */
function operandAllowed(op, o) {
  const rules = OPERAND_RULES[op];
  if (!rules) return false;
  return rules.some((r) =>
    (r === 'none' && o.kind === 'none') ||
    (r === 'address' && o.kind === 'address') ||
    (r === 'denary' && o.kind === 'denary') ||
    (r === 'number' && ['denary', 'binary', 'hex'].includes(o.kind)) ||
    (r === 'register' && o.kind === 'register') ||
    (r === 'ix' && o.kind === 'register' && o.reg === 'IX'));
}

const toBinary8 = (v) => (v & 0xff).toString(2).padStart(8, '0');

/**
 * Run a program.
 * q.program  – [{ addr, label?, ins: 'LDD 300' }]
 * q.memory   – [{ addr, label?, value }]
 * q.inputs   – characters for IN, in order (optional)
 * q.bits     – 8 to treat ACC and memory as 8-bit values (used for bit manipulation)
 * q.format   – 'denary' (default) or 'binary' for how values are written in the table
 * q.trace    – { ix: boolean, addresses: [..], output: boolean } which columns the table has
 * Returns { columns, groupHeader, rows, givenRows, steps, outputs, error }
 */
function runAssembly(q) {
  const labels = new Map();
  const code = new Map();
  const memory = new Map();
  [...q.program, ...(q.memory || [])].forEach((item) => { if (item.label) labels.set(item.label, item.addr); });
  q.program.forEach((item) => {
    if (code.has(item.addr)) throw new Error(`Address ${item.addr} is used twice`);
    code.set(item.addr, { ...parseInstruction(item.ins), label: item.label });
  });
  (q.memory || []).forEach((item) => {
    if (code.has(item.addr)) throw new Error(`Address ${item.addr} holds both an instruction and data`);
    memory.set(item.addr, item.value);
  });

  // Validate every instruction against the instruction set before running anything.
  code.forEach((ins, addr) => {
    if (!OPERAND_RULES[ins.op]) throw new Error(`Address ${addr}: ${ins.op} is not in the instruction set`);
    const o = classifyOperand(ins.operand, labels);
    if (!operandAllowed(ins.op, o)) throw new Error(`Address ${addr}: "${ins.op} ${ins.operand}" is not a valid operand for ${ins.op}`);
    ins.o = o;
  });

  const fmt = (v) => (q.format === 'binary' ? toBinary8(v) : String(v));
  const fit = (v) => (q.bits === 8 ? v & 0xff : v);
  const trace = q.trace;
  const columns = ['Instruction address', 'ACC'];
  if (trace.ix) columns.push('IX');
  const memStart = columns.length;
  trace.addresses.forEach((a) => columns.push(String(a)));
  const outLabel = trace.outputLabel || 'OUTPUT';
  if (trace.output) columns.push(outLabel);
  const col = (name) => (name === 'OUTPUT' ? columns.indexOf(outLabel) : columns.indexOf(name));

  const rows = [];
  // Given first row: the initial contents of the traced memory locations.
  const first = columns.map(() => '');
  trace.addresses.forEach((a) => { if (memory.has(a)) first[col(String(a))] = fmt(memory.get(a)); });
  rows.push(first);

  let acc, ix, flag = null, pc = q.start !== undefined ? q.start : Math.min(...code.keys());
  let inputIndex = 0;
  const outputs = [];
  const steps = [];
  const read = (a) => {
    if (!memory.has(a)) throw new Error(`Address ${a} is read but holds no value`);
    return memory.get(a);
  };
  const needAcc = () => { if (acc === undefined) throw new Error('ACC is used before it holds a value'); return acc; };
  const operandValue = (o) => (o.kind === 'address' ? read(o.address) : o.value);
  const name = (o) => (o.kind === 'address' ? (o.label ? `${o.label} (address ${o.address})` : `address ${o.address}`) : '');

  for (let count = 0; ; count++) {
    if (count > 400) throw new Error('The program did not finish within 400 instructions');
    const ins = code.get(pc);
    if (!ins) throw new Error(`There is no instruction at address ${pc}`);
    const row = columns.map(() => '');
    row[0] = String(pc);
    const o = ins.o;
    let next = pc + 1;
    let note = '';
    // Values are written in the table only when they CHANGE (as in published mark schemes):
    // e.g. ADD 101 when 101 holds 0 leaves ACC unchanged, so its cell stays blank.
    const setAcc = (v) => { const nv = fit(v); if (nv !== acc) row[1] = fmt(nv); acc = nv; };
    const setIx = (v) => { if (v !== ix && trace.ix) row[col('IX')] = String(v); ix = v; };

    switch (ins.op) {
      case 'LDM': setAcc(o.value); note = `Immediate addressing: ACC ← ${o.value}.`; break;
      case 'LDD': setAcc(read(o.address)); note = `Direct addressing: load the contents of ${name(o)}, which is ${fmt(acc)}, into ACC.`; break;
      case 'LDI': {
        const target = read(o.address);
        setAcc(read(target));
        note = `Indirect addressing: ${name(o)} holds ${target}, so load the contents of address ${target}, which is ${fmt(acc)}, into ACC.`;
        break;
      }
      case 'LDX': {
        if (ix === undefined) throw new Error('LDX used before IX holds a value');
        const target = o.address + ix;
        setAcc(read(target));
        note = `Indexed addressing: ${o.address} + IX (${ix}) = ${target}. Load the contents of address ${target}, which is ${fmt(acc)}, into ACC.`;
        break;
      }
      case 'LDR': setIx(o.value); note = `Load ${o.value} into IX.`; break;
      case 'MOV': setIx(needAcc()); note = `Copy ACC (${acc}) into IX.`; break;
      case 'STO': {
        const before = memory.get(o.address);
        memory.set(o.address, needAcc());
        if (trace.addresses.includes(o.address) && before !== acc) row[col(String(o.address))] = fmt(acc);
        note = `Store ACC (${fmt(acc)}) at ${name(o)}.${before === acc ? ' It already held this value, so nothing changes in the table.' : ''} ACC does not change.`;
        break;
      }
      case 'ADD': { const v = operandValue(o); const old = needAcc(); setAcc(old + v); note = `ACC ← ${fmt(old)} + ${fmt(v)} = ${fmt(acc)}.`; break; }
      case 'SUB': { const v = operandValue(o); const old = needAcc(); setAcc(old - v); note = `ACC ← ${fmt(old)} − ${fmt(v)} = ${fmt(acc)}.`; break; }
      case 'INC':
      case 'DEC': {
        const d = ins.op === 'INC' ? 1 : -1;
        if (o.reg === 'ACC') { const old = needAcc(); setAcc(old + d); note = `${ins.op} ACC: ${old} → ${acc}.`; }
        else {
          if (ix === undefined) throw new Error(`${ins.op} IX used before IX holds a value`);
          setIx(ix + d); note = `${ins.op} IX: IX becomes ${ix}.`;
        }
        break;
      }
      case 'JMP': next = o.address; note = `Jump to address ${o.address}.`; break;
      case 'CMP':
      case 'CMI': {
        let v, how;
        if (ins.op === 'CMI') { const target = read(o.address); v = read(target); how = `the contents of address ${target} (pointed to by ${name(o)})`; }
        else if (o.kind === 'address') { v = read(o.address); how = `the contents of ${name(o)}`; }
        else { v = o.value; how = `${o.value}`; }
        flag = needAcc() === v;
        note = `Compare ACC (${fmt(acc)}) with ${how}, which is ${fmt(v)}: the compare is ${flag ? 'True' : 'False'}. ACC does not change.`;
        break;
      }
      case 'JPE':
      case 'JPN': {
        if (flag === null) throw new Error(`${ins.op} used before any compare`);
        const jump = ins.op === 'JPE' ? flag : !flag;
        if (jump) next = o.address;
        note = `The last compare was ${flag ? 'True' : 'False'}, so ${jump ? `jump to address ${o.address}` : 'carry on to the next instruction'}.`;
        break;
      }
      case 'IN': {
        const ch = (q.inputs || [])[inputIndex++];
        if (ch === undefined) throw new Error('IN has no character left to read');
        setAcc(ch.charCodeAt(0));
        note = `Input the character '${ch}'. Its ASCII value ${acc} is stored in ACC.`;
        break;
      }
      case 'OUT': {
        const ch = String.fromCharCode(needAcc());
        outputs.push(ch);
        if (trace.output) row[col('OUTPUT')] = ch;
        note = `Output the character whose ASCII value is ${acc}: '${ch}'.`;
        break;
      }
      case 'END': note = 'END returns control to the operating system. The program stops.'; break;
      case 'AND':
      case 'OR':
      case 'XOR': {
        const v = operandValue(o); const old = needAcc();
        setAcc(ins.op === 'AND' ? old & v : ins.op === 'OR' ? old | v : old ^ v);
        note = `Bitwise ${ins.op}: ${toBinary8(old)} ${ins.op} ${toBinary8(v)} = ${toBinary8(acc)}.`;
        break;
      }
      case 'LSL':
      case 'LSR': {
        const old = needAcc();
        setAcc(ins.op === 'LSL' ? old << o.value : old >>> o.value);
        note = `Shift ACC ${o.value} place${o.value === 1 ? '' : 's'} to the ${ins.op === 'LSL' ? 'left' : 'right'}: ${toBinary8(old)} → ${toBinary8(acc)}.`;
        break;
      }
    }
    if (row[1] === '' && /^(LDM|LDD|LDI|LDX|ADD|SUB|AND|OR|XOR|LSL|LSR)$/.test(ins.op)) note += ' ACC already held this value, so its cell stays blank.';
    rows.push(row);
    steps.push({ addr: pc, ins: `${ins.op} ${ins.operand}`.trim(), note, row: rows.length - 1 });
    if (ins.op === 'END') break;
    pc = next;
  }

  return {
    columns,
    groupHeader: trace.addresses.length ? { label: 'Memory address', start: memStart, count: trace.addresses.length } : null,
    rows,
    givenRows: 1,
    steps,
    outputs,
  };
}

/* ---------- 3. Display helpers ---------- */

/** The program and data as an Address | Instruction table, the way Paper 1 shows memory. */
function renderAssemblyListing(q) {
  const fmt = (v) => (q.format === 'binary' ? toBinary8(v) : String(v));
  const hasLabels = [...q.program, ...(q.memory || [])].some((x) => x.label);
  const rows = [
    ...q.program.map((p) => ({ addr: p.addr, label: p.label, text: p.ins, kind: 'code' })),
    ...(q.memory || []).map((m) => ({ addr: m.addr, label: m.label, text: fmt(m.value), kind: 'data' })),
  ].sort((a, b) => a.addr - b.addr);
  let html = '<div class="table-wrap"><table class="asm"><thead><tr><th>Address</th>' + (hasLabels ? '<th>Label</th>' : '') + '<th>Instruction / data</th></tr></thead><tbody>';
  let prev = null;
  rows.forEach((r) => {
    if (prev !== null && r.addr !== prev + 1) html += `<tr class="gap"><td>⋮</td>${hasLabels ? '<td></td>' : ''}<td></td></tr>`;
    const [op, ...rest] = r.text.split(' ');
    const shown = r.kind === 'code' ? `<span class="kw">${escapeHtml(op)}</span> ${escapeHtml(rest.join(' '))}` : escapeHtml(r.text);
    html += `<tr data-addr="${r.addr}" class="${r.kind}"><td>${r.addr}</td>${hasLabels ? `<td>${r.label ? escapeHtml(r.label) + ':' : ''}</td>` : ''}<td>${shown}</td></tr>`;
    prev = r.addr;
  });
  return html + '</tbody></table></div>';
}

/** The instruction set as a table (used on the Learn page and in each question). */
function renderInstructionSet() {
  const row = (r) => `<tr><td>${escapeHtml(r.label || '')}</td><td class="mono">${escapeHtml(r.op)}</td><td class="mono">${escapeHtml(r.operand)}</td><td>${escapeHtml(r.text)}</td></tr>`;
  return `<div class="table-wrap"><table class="history iset">
    <thead><tr><th>Label</th><th>Opcode</th><th>Operand</th><th>Explanation</th></tr></thead>
    <tbody>${INSTRUCTION_SET.map(row).join('')}${LABEL_ROWS.map(row).join('')}</tbody></table></div>
    <ul class="iset-notes">${INSTRUCTION_SET_NOTES.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}</ul>`;
}

if (typeof module !== 'undefined') module.exports = { INSTRUCTION_SET, OPERAND_RULES, runAssembly, parseInstruction, toBinary8 };
