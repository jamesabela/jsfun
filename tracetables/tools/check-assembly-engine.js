/* Developer check for the assembly simulator.  Run: node tools/check-assembly-engine.js */
const { runAssembly } = require('../js/assembly.js');
let fails = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const rowsOf = (r) => r.rows.map((x) => x.join('|'));

// 1. Direct, immediate, store (hand-traced)
let r = runAssembly({ program: [
  { addr: 200, ins: 'LDD 300' }, { addr: 201, ins: 'ADD 301' }, { addr: 202, ins: 'STO 302' },
  { addr: 203, ins: 'LDM #4' }, { addr: 204, ins: 'SUB #1' }, { addr: 205, ins: 'END' }],
  memory: [{ addr: 300, value: 7 }, { addr: 301, value: 5 }, { addr: 302, value: 0 }],
  trace: { ix: false, addresses: [302], output: false } });
ok(JSON.stringify(rowsOf(r)) === JSON.stringify(['||0', '200|7|', '201|12|', '202||12', '203|4|', '204|3|', '205||']), 'LDD/ADD/STO/LDM/SUB/END rows');

// 2. Indirect, indexed, MOV, INC IX
r = runAssembly({ program: [
  { addr: 100, ins: 'LDI 310' }, { addr: 101, ins: 'MOV IX' }, { addr: 102, ins: 'LDX 300' },
  { addr: 103, ins: 'INC IX' }, { addr: 104, ins: 'LDR #0' }, { addr: 105, ins: 'END' }],
  memory: [{ addr: 300, value: 10 }, { addr: 301, value: 20 }, { addr: 302, value: 30 }, { addr: 303, value: 40 }, { addr: 310, value: 300 }],
  trace: { ix: true, addresses: [], output: false } });
// LDI 310: 310 holds 300 → ACC = mem[300] = 10; MOV IX → IX=10?? (deliberate: IX = 10) ; LDX 300 → mem[310] = 300
ok(JSON.stringify(rowsOf(r)) === JSON.stringify(['||', '100|10|', '101||10', '102|300|', '103||11', '104||0', '105||']), 'LDI/MOV/LDX/INC IX/LDR rows');

// 3. Loop with CMP/JPN, IN/OUT
r = runAssembly({ program: [
  { addr: 50, ins: 'IN' }, { addr: 51, ins: 'CMP #35' }, { addr: 52, ins: 'JPE 56' },
  { addr: 53, ins: 'SUB #32' }, { addr: 54, ins: 'OUT' }, { addr: 55, ins: 'JMP 50' }, { addr: 56, ins: 'END' }],
  inputs: ['h', 'i', '#'], trace: { ix: false, addresses: [], output: true } });
ok(r.outputs.join('') === 'HI' && r.rows.length === 1 + 6 + 6 + 4, 'IN/CMP/JPE/OUT/JMP loop outputs HI in 16 instructions');

// 4. Bitwise, 8-bit
r = runAssembly({ program: [
  { addr: 10, ins: 'LDD 20' }, { addr: 11, ins: 'AND B00001111' }, { addr: 12, ins: 'LSL #4' },
  { addr: 13, ins: 'OR &03' }, { addr: 14, ins: 'XOR 21' }, { addr: 15, ins: 'LSR #1' }, { addr: 16, ins: 'END' }],
  memory: [{ addr: 20, value: 0b10110110 }, { addr: 21, value: 0b11111111 }], bits: 8, format: 'binary',
  trace: { ix: false, addresses: [], output: false } });
// 10110110 AND 00001111 = 00000110 ; LSL 4 = 01100000 ; OR 00000011 = 01100011 ; XOR 11111111 = 10011100 ; LSR 1 = 01001110
ok(r.rows.map((x) => x[1]).filter(Boolean).join(',') === '10110110,00000110,01100000,01100011,10011100,01001110', 'AND/LSL/OR/XOR/LSR in 8-bit binary');

// 5. Labels and CMI
r = runAssembly({ program: [
  { addr: 1, ins: 'LDM #9' }, { addr: 2, label: 'LOOP', ins: 'CMI PTR' }, { addr: 3, ins: 'JPE 9' },
  { addr: 4, ins: 'LDD PTR' }, { addr: 5, ins: 'INC ACC' }, { addr: 6, ins: 'STO PTR' }, { addr: 7, ins: 'LDM #9' }, { addr: 8, ins: 'JMP LOOP' }, { addr: 9, ins: 'END' }],
  memory: [{ addr: 20, label: 'PTR', value: 30 }, { addr: 30, value: 4 }, { addr: 31, value: 9 }],
  trace: { ix: false, addresses: [20], output: false } });
ok(r.rows.map((x) => x[2]).filter(Boolean).join(',') === '30,31', 'labels + CMI pointer walk');

// 6. Everything outside the instruction set is rejected
const bad = ['LDM 300', 'LDM B0101', 'LDD #5', 'CMP B0101', 'CMP &1F', 'MOV ACC', 'JPL 200', 'JGT 200', 'LDR 5', 'LSL B1', 'INC 300', 'STO #4', 'OUT 3', 'ADD IX', 'HALT', 'LDX #2', 'CMI #3'];
bad.forEach((ins) => {
  let threw = false;
  try { runAssembly({ program: [{ addr: 0, ins }, { addr: 1, ins: 'END' }], memory: [{ addr: 300, value: 1 }], trace: { ix: false, addresses: [], output: false } }); }
  catch (e) { threw = true; }
  ok(threw, `rejects "${ins}"`);
});
console.log(fails ? `${fails} failure(s)` : 'All assembly engine checks passed');
process.exitCode = fails ? 1 : 0;
