/* =========================================================
   templates.js – the practice question templates
   ---------------------------------------------------------
   Every template has:
     id, title, topics, levels      – used for filtering
     randomParams(level)            – picks fresh numbers / words for a new question
     build(level, p)                – returns the question:
         code     : pseudocode lines shown to the student
         run(t)   : JavaScript that performs EXACTLY the same steps as the
                    pseudocode and records every value in the tracer `t`.
                    This produces the answer key – nothing is guessed.

   The Tracer fills rows the way exam trace tables are usually written:
   values go left to right along a row; a new row starts when a column
   already has a value in the current row, or when the value belongs
   to a column to the LEFT of the last value written.

   To add a template: copy an existing one, change the code lines and the
   run() function together, then run  node tools/check-templates.js
   ========================================================= */

/* ---------- random helpers ---------- */
function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(list) { return list[randInt(0, list.length - 1)]; }
function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = randInt(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
function distinctInts(count, min, max) {
  const set = new Set();
  while (set.size < count) set.add(randInt(min, max));
  return shuffle([...set]);
}
function mod(a, b) { return a % b; }              // MOD(a, b) for the non-negative values used here
function div(a, b) { return Math.trunc(a / b); }  // DIV(a, b): integer division

/* ---------- Tracer: records values into trace table rows ---------- */
class Tracer {
  constructor(columns) {
    this.columns = columns;
    this.rows = [];
    this.current = null;
    this.lastCol = -1;
  }
  /** Record that `name` now holds `value`. */
  set(name, value) {
    const c = this.columns.indexOf(name);
    if (c === -1) throw new Error('Unknown trace column: ' + name);
    if (!this.current || this.current[c] !== '' || c < this.lastCol) this.newRow();
    this.current[c] = Tracer.format(value, name === 'OUTPUT');
    this.lastCol = c;
  }
  newRow() {
    this.current = this.columns.map(() => '');
    this.rows.push(this.current);
    this.lastCol = -1;
  }
  /** Strings are shown in quotes (except in the OUTPUT column); Booleans as TRUE/FALSE. */
  static format(value, isOutput) {
    if (typeof value === 'boolean') return value ? 'TRUE' : 'FALSE';
    if (typeof value === 'number') return String(Math.round(value * 10000) / 10000);
    return isOutput ? String(value) : `"${value}"`;
  }
}

/* Helper for the IF ... THEN layout used in Cambridge papers. */
function indent(lines, n) { return lines.map((l) => ' '.repeat(n) + l); }

/* =========================================================
   The templates
   ========================================================= */
const TEMPLATES = [

  /* 1 ─ Counter and running total with a rogue value -------------------- */
  {
    id: 'counter-total',
    title: 'Counter and running total (rogue value)',
    topics: ['variables', 'selection', 'loops'],
    topicsByLevel: { beginner: ['variables', 'loops'] },
    levels: ['beginner', 'intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Count: 'INTEGER', Total: 'INTEGER', Largest: 'INTEGER', Num: 'INTEGER' },
    randomParams(level) {
      const n = { beginner: randInt(3, 4), intermediate: 5, advanced: 6, exam: 6 }[level];
      const max = level === 'beginner' ? 30 : 80;
      const values = distinctInts(n, 2, max);
      const low = pick([10, 15, 20]);
      const high = low + pick([20, 25, 30]);
      // make sure the selection is actually tested both ways
      if (level !== 'beginner') {
        values[1] = randInt(low + 1, high - 1);
        values[2] = pick([randInt(1, low - 1), randInt(high + 1, 95)]);
        if (level !== 'intermediate') values[4] = randInt(low + 1, high - 1);
      }
      return { values: [...values, -1], limit: pick([20, 25, 30]), low, high };
    },
    build(level, p) {
      const code = ['Count ← 0', 'Total ← 0'];
      if (level === 'exam') code.push('Largest ← 0');
      code.push('INPUT Num', 'WHILE Num <> -1');
      if (level === 'beginner') {
        code.push('   Count ← Count + 1', '   Total ← Total + Num');
      } else if (level === 'intermediate') {
        code.push(`   IF Num > ${p.limit}`, '      THEN', '         Count ← Count + 1', '   ENDIF', '   Total ← Total + Num');
      } else {
        code.push(`   IF Num >= ${p.low} AND Num <= ${p.high}`, '      THEN', '         Count ← Count + 1', '         Total ← Total + Num');
        if (level === 'exam') code.push('         IF Num > Largest', '            THEN', '               Largest ← Num', '         ENDIF');
        code.push('   ENDIF');
      }
      code.push('   INPUT Num', 'ENDWHILE');
      if (level === 'beginner') code.push('OUTPUT Total');
      else if (level === 'intermediate') code.push('OUTPUT Count');
      else { code.push('OUTPUT Count', 'OUTPUT Total'); if (level === 'exam') code.push('OUTPUT Largest'); }

      const columns = level === 'exam' ? ['Num', 'Count', 'Total', 'Largest', 'OUTPUT'] : ['Num', 'Count', 'Total', 'OUTPUT'];
      return {
        scenario: 'An algorithm reads a sequence of positive integers. The value -1 is used to end the input.',
        inputs: p.values,
        columns,
        run(t) {
          let count = 0, total = 0, largest = 0, i = 0;
          t.set('Count', count); t.set('Total', total);
          if (level === 'exam') t.set('Largest', largest);
          let num = p.values[i++]; t.set('Num', num);
          while (num !== -1) {
            if (level === 'beginner') {
              count++; t.set('Count', count); total += num; t.set('Total', total);
            } else if (level === 'intermediate') {
              if (num > p.limit) { count++; t.set('Count', count); }
              total += num; t.set('Total', total);
            } else if (num >= p.low && num <= p.high) {
              count++; t.set('Count', count); total += num; t.set('Total', total);
              if (level === 'exam' && num > largest) { largest = num; t.set('Largest', largest); }
            }
            num = p.values[i++]; t.set('Num', num);
          }
          if (level === 'beginner') t.set('OUTPUT', total);
          else if (level === 'intermediate') t.set('OUTPUT', count);
          else { t.set('OUTPUT', count); t.set('OUTPUT', total); if (level === 'exam') t.set('OUTPUT', largest); }
        },
        code,
      };
    },
  },

  /* 2 ─ FOR loop with MOD selection -------------------------------------- */
  {
    id: 'for-mod',
    title: 'FOR loop with MOD condition',
    topics: ['loops', 'selection', 'moddiv'],
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Total: 'INTEGER', Count: 'INTEGER', Index: 'INTEGER' },
    randomParams(level) {
      const len = { intermediate: 5, advanced: 7, exam: 8 }[level];
      const start = randInt(level === 'intermediate' ? 1 : 3, 12);
      return { start, end: start + len - 1, k1: pick([2, 3]), k2: pick([4, 5]) };
    },
    build(level, p) {
      const cond = level === 'exam' ? `MOD(Index, ${p.k1}) = 0 OR MOD(Index, ${p.k2}) = 0` : `MOD(Index, ${level === 'advanced' ? p.k1 + 1 : p.k1}) = 0`;
      const k = level === 'advanced' ? p.k1 + 1 : p.k1;
      const code = [
        'Total ← 0', 'Count ← 0',
        `FOR Index ← ${p.start} TO ${p.end}`,
        `   IF ${cond}`, '      THEN', '         Total ← Total + Index', '      ELSE', '         Count ← Count + 1', '   ENDIF',
        'NEXT Index', 'OUTPUT Total',
      ];
      if (level !== 'intermediate') code.push('OUTPUT Count');
      return {
        scenario: 'The following algorithm uses a count-controlled loop and the MOD function.',
        columns: ['Index', 'Total', 'Count', 'OUTPUT'],
        code,
        run(t) {
          let total = 0, count = 0;
          t.set('Total', total); t.set('Count', count);
          for (let index = p.start; index <= p.end; index++) {
            t.set('Index', index);
            const test = level === 'exam' ? (mod(index, p.k1) === 0 || mod(index, p.k2) === 0) : mod(index, k) === 0;
            if (test) { total += index; t.set('Total', total); } else { count++; t.set('Count', count); }
          }
          t.set('OUTPUT', total);
          if (level !== 'intermediate') t.set('OUTPUT', count);
        },
      };
    },
  },

  /* 3 ─ Digit processing with MOD and DIV --------------------------------- */
  {
    id: 'digits',
    title: 'Processing digits with MOD and DIV',
    topics: ['loops', 'moddiv'],
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Number: 'INTEGER', Sum: 'INTEGER', Even: 'INTEGER', Reverse: 'INTEGER', Digit: 'INTEGER' },
    randomParams(level) {
      const digits = { intermediate: 3, advanced: 4, exam: pick([4, 5]) }[level];
      let n = randInt(1, 9);
      for (let i = 1; i < digits; i++) n = n * 10 + randInt(0, 9);
      return { number: n };
    },
    build(level, p) {
      const code = ['INPUT Number'];
      let columns;
      if (level === 'exam') {
        code.push('Even ← 0', 'Reverse ← 0', 'WHILE Number > 0', '   Digit ← MOD(Number, 10)',
          '   IF MOD(Digit, 2) = 0', '      THEN', '         Even ← Even + 1', '   ENDIF',
          '   Reverse ← Reverse * 10 + Digit', '   Number ← DIV(Number, 10)', 'ENDWHILE', 'OUTPUT Reverse', 'OUTPUT Even');
        columns = ['Number', 'Digit', 'Even', 'Reverse', 'OUTPUT'];
      } else {
        code.push('Sum ← 0');
        if (level === 'advanced') code.push('Reverse ← 0');
        code.push('WHILE Number > 0', '   Digit ← MOD(Number, 10)', '   Sum ← Sum + Digit');
        if (level === 'advanced') code.push('   Reverse ← Reverse * 10 + Digit');
        code.push('   Number ← DIV(Number, 10)', 'ENDWHILE', 'OUTPUT Sum');
        if (level === 'advanced') code.push('OUTPUT Reverse');
        columns = level === 'advanced' ? ['Number', 'Digit', 'Sum', 'Reverse', 'OUTPUT'] : ['Number', 'Digit', 'Sum', 'OUTPUT'];
      }
      return {
        scenario: 'An algorithm processes the individual digits of a positive integer.',
        inputs: [p.number],
        columns,
        code,
        run(t) {
          let number = p.number; t.set('Number', number);
          let sum = 0, even = 0, reverse = 0;
          if (level === 'exam') { t.set('Even', even); t.set('Reverse', reverse); }
          else { t.set('Sum', sum); if (level === 'advanced') t.set('Reverse', reverse); }
          while (number > 0) {
            const digit = mod(number, 10); t.set('Digit', digit);
            if (level === 'exam') {
              if (mod(digit, 2) === 0) { even++; t.set('Even', even); }
              reverse = reverse * 10 + digit; t.set('Reverse', reverse);
            } else {
              sum += digit; t.set('Sum', sum);
              if (level === 'advanced') { reverse = reverse * 10 + digit; t.set('Reverse', reverse); }
            }
            number = div(number, 10); t.set('Number', number);
          }
          if (level === 'exam') { t.set('OUTPUT', reverse); t.set('OUTPUT', even); }
          else { t.set('OUTPUT', sum); if (level === 'advanced') t.set('OUTPUT', reverse); }
        },
      };
    },
  },

  /* 4 ─ REPEAT ... UNTIL (post-condition loop) ---------------------------- */
  {
    id: 'repeat-until',
    title: 'REPEAT … UNTIL loop',
    topics: ['loops', 'selection', 'moddiv'],
    topicsByLevel: { beginner: ['loops'], intermediate: ['variables', 'loops'] },
    levels: ['beginner', 'intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Value: 'INTEGER', Count: 'INTEGER', Total: 'INTEGER', Steps: 'INTEGER' },
    randomParams(level) {
      if (level === 'beginner') return { start: randInt(2, 5), factor: pick([2, 3]), limit: pick([50, 60, 80, 100]) };
      if (level === 'intermediate') return { start: randInt(1, 6), step: randInt(2, 5), limit: randInt(25, 45) };
      if (level === 'advanced') return { start: pick([5, 10, 16, 20, 40, 6]), limit: 10 };
      return { start: pick([6, 12, 3, 7, 11, 9, 13]), limit: randInt(5, 7) };
    },
    build(level, p) {
      let code, columns, run;
      if (level === 'beginner') {
        code = [`Value ← ${p.start}`, 'Count ← 0', 'REPEAT', `   Value ← Value * ${p.factor}`, '   Count ← Count + 1', `UNTIL Value > ${p.limit}`, 'OUTPUT Count'];
        columns = ['Value', 'Count', 'OUTPUT'];
        run = (t) => {
          let value = p.start, count = 0;
          t.set('Value', value); t.set('Count', count);
          do { value *= p.factor; t.set('Value', value); count++; t.set('Count', count); } while (!(value > p.limit));
          t.set('OUTPUT', count);
        };
      } else if (level === 'intermediate') {
        code = ['Total ← 0', `Value ← ${p.start}`, 'Count ← 0', 'REPEAT', '   Total ← Total + Value', `   Value ← Value + ${p.step}`, '   Count ← Count + 1', `UNTIL Total >= ${p.limit}`, 'OUTPUT Count'];
        columns = ['Total', 'Value', 'Count', 'OUTPUT'];
        run = (t) => {
          let total = 0, value = p.start, count = 0;
          t.set('Total', total); t.set('Value', value); t.set('Count', count);
          do { total += value; t.set('Total', total); value += p.step; t.set('Value', value); count++; t.set('Count', count); } while (!(total >= p.limit));
          t.set('OUTPUT', count);
        };
      } else {
        code = ['INPUT Value', 'Steps ← 0', 'REPEAT', '   IF MOD(Value, 2) = 0', '      THEN', '         Value ← DIV(Value, 2)', '      ELSE', '         Value ← 3 * Value + 1', '   ENDIF', '   Steps ← Steps + 1', `UNTIL Value = 1 OR Steps = ${p.limit}`, 'OUTPUT Steps'];
        if (level === 'exam') code.push('OUTPUT Value');
        columns = ['Value', 'Steps', 'OUTPUT'];
        run = (t) => {
          let value = p.start, steps = 0;
          t.set('Value', value); t.set('Steps', steps);
          do {
            value = mod(value, 2) === 0 ? div(value, 2) : 3 * value + 1; t.set('Value', value);
            steps++; t.set('Steps', steps);
          } while (!(value === 1 || steps === p.limit));
          t.set('OUTPUT', steps);
          if (level === 'exam') t.set('OUTPUT', value);
        };
      }
      return {
        scenario: 'The following algorithm uses a post-condition loop.',
        inputs: level === 'advanced' || level === 'exam' ? [p.start] : null,
        columns, code, run,
      };
    },
  },

  /* 5 ─ Nested FOR loops ------------------------------------------------- */
  {
    id: 'nested-for',
    title: 'Nested FOR loops',
    topics: ['nested', 'loops', 'selection', 'moddiv'],
    topicsByLevel: { intermediate: ['nested', 'loops'], advanced: ['nested', 'loops'] },
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Total: 'INTEGER', Count: 'INTEGER', Outer: 'INTEGER', Inner: 'INTEGER' },
    randomParams() {
      return { outer: pick([2, 3]), inner: pick([3, 4]), parity: pick([0, 1]) };
    },
    build(level, p) {
      let code, columns, run;
      if (level === 'intermediate') {
        code = ['Total ← 0', `FOR Outer ← 1 TO ${p.outer}`, `   FOR Inner ← 1 TO ${Math.min(p.inner, 3)}`, '      Total ← Total + Outer * Inner', '   NEXT Inner', '   OUTPUT Total', 'NEXT Outer'];
        columns = ['Outer', 'Inner', 'Total', 'OUTPUT'];
        run = (t) => {
          let total = 0; t.set('Total', total);
          for (let o = 1; o <= p.outer; o++) {
            t.set('Outer', o);
            for (let i = 1; i <= Math.min(p.inner, 3); i++) { t.set('Inner', i); total += o * i; t.set('Total', total); }
            t.set('OUTPUT', total);
          }
        };
      } else if (level === 'advanced') {
        code = ['Total ← 0', `FOR Outer ← 1 TO 3`, `   FOR Inner ← Outer TO ${p.inner}`, '      Total ← Total + Inner - Outer', '   NEXT Inner', '   OUTPUT Total', 'NEXT Outer'];
        columns = ['Outer', 'Inner', 'Total', 'OUTPUT'];
        run = (t) => {
          let total = 0; t.set('Total', total);
          for (let o = 1; o <= 3; o++) {
            t.set('Outer', o);
            for (let i = o; i <= p.inner; i++) { t.set('Inner', i); total += i - o; t.set('Total', total); }
            t.set('OUTPUT', total);
          }
        };
      } else {
        const op = p.parity === 0 ? '=' : '<>';
        code = ['Total ← 0', 'Count ← 0', `FOR Outer ← 1 TO ${p.outer}`, `   FOR Inner ← Outer TO ${p.inner}`,
          `      IF MOD(Outer + Inner, 2) ${op} 0`, '         THEN', '            Total ← Total + Inner', '         ELSE', '            Count ← Count + 1', '      ENDIF',
          '   NEXT Inner', 'NEXT Outer', 'OUTPUT Total', 'OUTPUT Count'];
        columns = ['Outer', 'Inner', 'Total', 'Count', 'OUTPUT'];
        run = (t) => {
          let total = 0, count = 0; t.set('Total', total); t.set('Count', count);
          for (let o = 1; o <= p.outer; o++) {
            t.set('Outer', o);
            for (let i = o; i <= p.inner; i++) {
              t.set('Inner', i);
              const even = mod(o + i, 2) === 0;
              if (p.parity === 0 ? even : !even) { total += i; t.set('Total', total); } else { count++; t.set('Count', count); }
            }
          }
          t.set('OUTPUT', total); t.set('OUTPUT', count);
        };
      }
      return { scenario: 'The following algorithm contains a nested loop.', columns, code, run };
    },
  },

  /* 6 ─ Array: largest value / position / average -------------------------- */
  {
    id: 'array-max',
    title: 'Searching an array for the largest value',
    topics: ['arrays', 'loops', 'selection'],
    topicsByLevel: { exam: ['arrays', 'loops', 'selection', 'moddiv'] },
    levels: ['beginner', 'intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Data: 'ARRAY[1:6] OF INTEGER', Max: 'INTEGER', Min: 'INTEGER', Position: 'INTEGER', Index: 'INTEGER', Total: 'INTEGER', Average: 'INTEGER', Count: 'INTEGER' },
    randomParams() { return { data: distinctInts(6, 3, 60) }; },
    build(level, p) {
      const d = p.data;
      let code, columns, run;
      if (level === 'beginner' || level === 'intermediate') {
        const pos = level === 'intermediate';
        code = ['Max ← Data[1]'];
        if (pos) code.push('Position ← 1');
        code.push('FOR Index ← 2 TO 6', '   IF Data[Index] > Max', '      THEN', '         Max ← Data[Index]');
        if (pos) code.push('         Position ← Index');
        code.push('   ENDIF', 'NEXT Index', pos ? 'OUTPUT Position' : 'OUTPUT Max');
        columns = pos ? ['Index', 'Max', 'Position', 'OUTPUT'] : ['Index', 'Max', 'OUTPUT'];
        run = (t) => {
          let max = d[0], position = 1; t.set('Max', max); if (pos) t.set('Position', position);
          for (let i = 2; i <= 6; i++) {
            t.set('Index', i);
            if (d[i - 1] > max) { max = d[i - 1]; t.set('Max', max); if (pos) { position = i; t.set('Position', position); } }
          }
          t.set('OUTPUT', pos ? position : max);
        };
      } else if (level === 'advanced') {
        code = ['Max ← Data[1]', 'Min ← Data[1]', 'FOR Index ← 2 TO 6', '   IF Data[Index] > Max', '      THEN', '         Max ← Data[Index]', '   ENDIF',
          '   IF Data[Index] < Min', '      THEN', '         Min ← Data[Index]', '   ENDIF', 'NEXT Index', 'OUTPUT Max - Min'];
        columns = ['Index', 'Max', 'Min', 'OUTPUT'];
        run = (t) => {
          let max = d[0], min = d[0]; t.set('Max', max); t.set('Min', min);
          for (let i = 2; i <= 6; i++) {
            t.set('Index', i);
            if (d[i - 1] > max) { max = d[i - 1]; t.set('Max', max); }
            if (d[i - 1] < min) { min = d[i - 1]; t.set('Min', min); }
          }
          t.set('OUTPUT', max - min);
        };
      } else {
        code = ['Total ← 0', 'FOR Index ← 1 TO 6', '   Total ← Total + Data[Index]', 'NEXT Index', 'Average ← DIV(Total, 6)', 'Count ← 0',
          'FOR Index ← 1 TO 6', '   IF Data[Index] > Average', '      THEN', '         Count ← Count + 1', '   ENDIF', 'NEXT Index', 'OUTPUT Average', 'OUTPUT Count'];
        columns = ['Index', 'Total', 'Average', 'Count', 'OUTPUT'];
        run = (t) => {
          let total = 0; t.set('Total', total);
          for (let i = 1; i <= 6; i++) { t.set('Index', i); total += d[i - 1]; t.set('Total', total); }
          const average = div(total, 6); t.set('Average', average);
          let count = 0; t.set('Count', count);
          for (let i = 1; i <= 6; i++) { t.set('Index', i); if (d[i - 1] > average) { count++; t.set('Count', count); } }
          t.set('OUTPUT', average); t.set('OUTPUT', count);
        };
      }
      return {
        scenario: 'A 1D array Data contains six integers. The array is indexed from 1.',
        array: { name: 'Data', values: d },
        columns, code, run,
      };
    },
  },

  /* 7 ─ Linear search and binary search ------------------------------------ */
  {
    id: 'search',
    title: 'Searching an array (linear and binary search)',
    topics: ['arrays', 'loops', 'selection'],
    topicsByLevel: { exam: ['arrays', 'loops', 'selection', 'moddiv'] },
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: (p) => ({ List: `ARRAY[1:${p.list.length}] OF INTEGER`, Target: 'INTEGER', Index: 'INTEGER', Found: 'BOOLEAN', Low: 'INTEGER', High: 'INTEGER', Mid: 'INTEGER' }),
    randomParams(level) {
      if (level === 'exam') {
        const list = distinctInts(9, 2, 70).sort((a, b) => a - b);
        const present = Math.random() < 0.7;
        let target = list[pick([0, 1, 2, 5, 6, 7, 8])]; // not the first middle value
        if (!present) { do { target = randInt(2, 70); } while (list.includes(target)); }
        return { list, target };
      }
      const n = level === 'intermediate' ? 6 : 8;
      const list = distinctInts(n, 5, 60);
      let target = list[randInt(2, n - 1)]; // at least 3 comparisons
      if (level === 'advanced' && Math.random() < 0.4) { do { target = randInt(5, 60); } while (list.includes(target)); }
      return { list, target };
    },
    build(level, p) {
      const n = p.list.length;
      if (level === 'exam') {
        const code = ['Low ← 1', `High ← ${n}`, 'Found ← FALSE', 'WHILE Found = FALSE AND Low <= High', '   Mid ← DIV(Low + High, 2)',
          '   IF List[Mid] = Target', '      THEN', '         Found ← TRUE', '      ELSE', '         IF List[Mid] < Target', '            THEN', '               Low ← Mid + 1',
          '            ELSE', '               High ← Mid - 1', '         ENDIF', '   ENDIF', 'ENDWHILE',
          'IF Found = TRUE', '   THEN', '      OUTPUT Mid', '   ELSE', '      OUTPUT "Not found"', 'ENDIF'];
        return {
          scenario: `A 1D array List contains ${n} integers stored in ascending order. The variable Target contains the value ${p.target}.`,
          array: { name: 'List', values: p.list },
          columns: ['Low', 'High', 'Mid', 'Found', 'OUTPUT'],
          code,
          run(t) {
            let low = 1, high = n, found = false, mid = 0;
            t.set('Low', low); t.set('High', high); t.set('Found', found);
            while (found === false && low <= high) {
              mid = div(low + high, 2); t.set('Mid', mid);
              if (p.list[mid - 1] === p.target) { found = true; t.set('Found', found); }
              else if (p.list[mid - 1] < p.target) { low = mid + 1; t.set('Low', low); }
              else { high = mid - 1; t.set('High', high); }
            }
            t.set('OUTPUT', found ? mid : 'Not found');
          },
        };
      }
      const code = ['Index ← 1', 'Found ← FALSE', `WHILE Found = FALSE AND Index <= ${n}`, '   IF List[Index] = Target', '      THEN', '         Found ← TRUE', '      ELSE', '         Index ← Index + 1', '   ENDIF', 'ENDWHILE',
        'IF Found = TRUE', '   THEN', '      OUTPUT "Found at ", Index', '   ELSE', '      OUTPUT "Not found"', 'ENDIF'];
      return {
        scenario: `A 1D array List contains ${n} integers. The variable Target contains the value ${p.target}.`,
        array: { name: 'List', values: p.list },
        columns: ['Index', 'Found', 'OUTPUT'],
        code,
        run(t) {
          let index = 1, found = false;
          t.set('Index', index); t.set('Found', found);
          while (found === false && index <= n) {
            if (p.list[index - 1] === p.target) { found = true; t.set('Found', found); }
            else { index++; t.set('Index', index); }
          }
          t.set('OUTPUT', found ? 'Found at ' + index : 'Not found');
        },
      };
    },
  },

  /* 8 ─ Bubble sort ------------------------------------------------------- */
  {
    id: 'bubble-sort',
    title: 'Bubble sort',
    topics: ['arrays', 'nested', 'loops', 'selection'],
    levels: ['advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: (p) => ({ Arr: `ARRAY[1:${p.arr.length}] OF INTEGER`, Swapped: 'BOOLEAN', J: 'INTEGER', Temp: 'INTEGER' }),
    randomParams(level) {
      if (level === 'advanced') {
        for (;;) { const arr = distinctInts(5, 1, 40); if (countSwaps(arr, 1) >= 2) return { arr }; }
      }
      // Exam: 4 values that need at most 2 passes with swaps (3 passes in total) to keep the table a sensible size
      for (;;) {
        const arr = distinctInts(4, 1, 40);
        if (bubblePasses(arr) <= 3 && bubblePasses(arr) >= 2 && countSwaps(arr, 99) >= 2) return { arr };
      }
    },
    build(level, p) {
      const n = p.arr.length;
      const arrCols = p.arr.map((_, i) => `Arr[${i + 1}]`);
      const swapLines = ['IF Arr[J] > Arr[J + 1]', '   THEN', '      Temp ← Arr[J]', '      Arr[J] ← Arr[J + 1]', '      Arr[J + 1] ← Temp'];
      let code, columns, run;
      if (level === 'advanced') {
        code = [`FOR J ← 1 TO ${n - 1}`, ...indent(swapLines, 3), '   ENDIF', 'NEXT J'];
        columns = ['J', 'Temp', ...arrCols];
        run = (t) => {
          const a = p.arr.slice();
          a.forEach((v, i) => t.set(arrCols[i], v));
          for (let j = 1; j <= n - 1; j++) {
            t.set('J', j);
            if (a[j - 1] > a[j]) { const temp = a[j - 1]; t.set('Temp', temp); a[j - 1] = a[j]; t.set(arrCols[j - 1], a[j - 1]); a[j] = temp; t.set(arrCols[j], a[j]); }
          }
        };
      } else {
        code = ['REPEAT', '   Swapped ← FALSE', `   FOR J ← 1 TO ${n - 1}`, ...indent(swapLines, 6), '            Swapped ← TRUE', '      ENDIF', '   NEXT J', 'UNTIL Swapped = FALSE'];
        columns = ['J', 'Temp', ...arrCols, 'Swapped'];
        run = (t) => {
          const a = p.arr.slice();
          a.forEach((v, i) => t.set(arrCols[i], v));
          let swapped;
          do {
            t.newRow(); // each pass starts on a new row (empty rows are removed later)
            swapped = false; t.set('Swapped', swapped);
            for (let j = 1; j <= n - 1; j++) {
              t.set('J', j);
              if (a[j - 1] > a[j]) {
                const temp = a[j - 1]; t.set('Temp', temp); a[j - 1] = a[j]; t.set(arrCols[j - 1], a[j - 1]); a[j] = temp; t.set(arrCols[j], a[j]);
                swapped = true; t.set('Swapped', swapped);
              }
            }
          } while (swapped !== false);
        };
      }
      return {
        scenario: `A 1D array Arr contains ${n} integers. The first row of the trace table shows the initial contents of the array.`,
        givenRows: 1,
        columns, code, run,
      };
    },
  },

  /* 9 ─ String manipulation ----------------------------------------------- */
  {
    id: 'strings',
    title: 'String handling with MID and LENGTH',
    topics: ['loops', 'selection', 'strings'],
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Word: 'STRING', Count: 'INTEGER', NewWord: 'STRING', Index: 'INTEGER', Letter: 'STRING' },
    randomParams(level) {
      const words = level === 'intermediate'
        ? ['BINARY', 'MEMORY', 'SCREEN', 'RECORD', 'LOGIC', 'CACHE', 'PIXEL', 'MODEM']
        : ['PASCAL', 'NUMBER', 'SERVER', 'STRING', 'ROUTER', 'COMPILE', 'ARRAYS', 'DOMAIN', 'KERNEL'];
      return { word: pick(words) };
    },
    build(level, p) {
      const isVowel = (c) => 'AEIOU'.includes(c);
      const vowelTest = 'Letter = "A" OR Letter = "E" OR Letter = "I" OR Letter = "O" OR Letter = "U"';
      let code, columns, run;
      if (level === 'intermediate') {
        code = ['Count ← 0', 'FOR Index ← 1 TO LENGTH(Word)', '   Letter ← MID(Word, Index, 1)', `   IF ${vowelTest}`, '      THEN', '         Count ← Count + 1', '   ENDIF', 'NEXT Index', 'OUTPUT Count'];
        columns = ['Index', 'Letter', 'Count', 'OUTPUT'];
        run = (t) => {
          let count = 0; t.set('Count', count);
          for (let i = 1; i <= p.word.length; i++) {
            t.set('Index', i); const letter = p.word[i - 1]; t.set('Letter', letter);
            if (isVowel(letter)) { count++; t.set('Count', count); }
          }
          t.set('OUTPUT', count);
        };
      } else {
        const loop = level === 'exam' ? 'FOR Index ← LENGTH(Word) TO 1 STEP -1' : 'FOR Index ← 1 TO LENGTH(Word)';
        code = ['Count ← 0', 'NewWord ← ""', loop, '   Letter ← MID(Word, Index, 1)', `   IF ${vowelTest}`, '      THEN', '         Count ← Count + 1', '      ELSE', '         NewWord ← NewWord & Letter', '   ENDIF', 'NEXT Index', 'OUTPUT NewWord', 'OUTPUT Count'];
        columns = ['Index', 'Letter', 'Count', 'NewWord', 'OUTPUT'];
        run = (t) => {
          let count = 0, newWord = ''; t.set('Count', count); t.set('NewWord', newWord);
          const L = p.word.length;
          const order = [];
          for (let i = 1; i <= L; i++) order.push(i);
          if (level === 'exam') order.reverse();
          for (const i of order) {
            t.set('Index', i); const letter = p.word[i - 1]; t.set('Letter', letter);
            if (isVowel(letter)) { count++; t.set('Count', count); } else { newWord += letter; t.set('NewWord', newWord); }
          }
          t.set('OUTPUT', newWord); t.set('OUTPUT', count);
        };
      }
      return {
        scenario: `The variable Word contains the string "${p.word}". MID(ThisString, x, y) returns y characters of ThisString starting at position x. LENGTH(ThisString) returns the number of characters in ThisString.`,
        columns, code, run,
      };
    },
  },

  /* 10 ─ Function with parameters ------------------------------------------- */
  {
    id: 'function',
    title: 'Function with parameters',
    topics: ['loops', 'moddiv', 'functions'],
    topicsByLevel: { intermediate: ['loops', 'functions'] },
    levels: ['intermediate', 'advanced', 'exam'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: {},
    randomParams(level) {
      if (level === 'intermediate') { const y = randInt(3, 7); return { a: y * randInt(3, 5) + randInt(0, y - 1), b: y }; }
      const want = level === 'advanced' ? [2, 3] : [4, 5];
      for (;;) {
        const a = randInt(30, 160), b = randInt(10, a - 1);
        const k = euclidIterations(a, b);
        if (k >= want[0] && k <= want[1]) return { a, b };
      }
    },
    build(level, p) {
      if (level === 'intermediate') {
        const code = ['FUNCTION Calculate(X : INTEGER, Y : INTEGER) RETURNS INTEGER', '   DECLARE Result : INTEGER', '   Result ← 0', '   WHILE X >= Y', '      X ← X - Y', '      Result ← Result + 1', '   ENDWHILE', '   RETURN Result', 'ENDFUNCTION', '', `OUTPUT Calculate(${p.a}, ${p.b})`];
        return {
          scenario: 'The function Calculate() is defined as follows. It is called by the statement on line {LAST_LINE}.',
          columns: ['X', 'Y', 'Result', 'OUTPUT'],
          code,
          run(t) {
            let x = p.a; const y = p.b; t.set('X', x); t.set('Y', y);
            let result = 0; t.set('Result', result);
            while (x >= y) { x -= y; t.set('X', x); result++; t.set('Result', result); }
            t.set('OUTPUT', result);
          },
        };
      }
      const code = ['FUNCTION Process(A : INTEGER, B : INTEGER) RETURNS INTEGER', '   DECLARE Temp : INTEGER', '   WHILE B <> 0', '      Temp ← MOD(A, B)', '      A ← B', '      B ← Temp', '   ENDWHILE', '   RETURN A', 'ENDFUNCTION', '', `OUTPUT Process(${p.a}, ${p.b})`];
      return {
        scenario: 'The function Process() is defined as follows. It is called by the statement on line {LAST_LINE}.',
        columns: ['A', 'B', 'Temp', 'OUTPUT'],
        code,
        run(t) {
          let a = p.a, b = p.b; t.set('A', a); t.set('B', b);
          while (b !== 0) { const temp = mod(a, b); t.set('Temp', temp); a = b; t.set('A', a); b = temp; t.set('B', b); }
          t.set('OUTPUT', a);
        },
      };
    },
  },

  /* 11 ─ Selection: nested IF ------------------------------------------------ */
  {
    id: 'grades',
    title: 'Selection with nested IF statements',
    topics: ['selection', 'loops'],
    levels: ['beginner', 'intermediate'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { Passes: 'INTEGER', Count: 'INTEGER', Mark: 'INTEGER', Result: 'STRING', Grade: 'STRING' },
    randomParams() {
      // include boundary values so that >= is tested properly
      const marks = shuffle([70, 50, randInt(71, 98), randInt(51, 69), randInt(10, 49)]).slice(0, 4);
      return { marks: marks.includes(50) || marks.includes(70) ? marks : [50, ...marks.slice(1)] };
    },
    build(level, p) {
      let code, columns, run;
      if (level === 'beginner') {
        code = ['FOR Count ← 1 TO 4', '   INPUT Mark', '   IF Mark >= 50', '      THEN', '         Result ← "PASS"', '      ELSE', '         Result ← "FAIL"', '   ENDIF', '   OUTPUT Result', 'NEXT Count'];
        columns = ['Count', 'Mark', 'Result', 'OUTPUT'];
        run = (t) => {
          for (let c = 1; c <= 4; c++) {
            t.set('Count', c); const mark = p.marks[c - 1]; t.set('Mark', mark);
            const result = mark >= 50 ? 'PASS' : 'FAIL'; t.set('Result', result); t.set('OUTPUT', result);
          }
        };
      } else {
        code = ['Passes ← 0', 'FOR Count ← 1 TO 4', '   INPUT Mark', '   IF Mark >= 70', '      THEN', '         Grade ← "A"', '      ELSE', '         IF Mark >= 50', '            THEN', '               Grade ← "B"', '            ELSE', '               Grade ← "C"', '         ENDIF', '   ENDIF',
          '   IF Grade <> "C"', '      THEN', '         Passes ← Passes + 1', '   ENDIF', '   OUTPUT Grade', 'NEXT Count', 'OUTPUT Passes'];
        columns = ['Count', 'Mark', 'Grade', 'Passes', 'OUTPUT'];
        run = (t) => {
          let passes = 0; t.set('Passes', passes);
          for (let c = 1; c <= 4; c++) {
            t.set('Count', c); const mark = p.marks[c - 1]; t.set('Mark', mark);
            const grade = mark >= 70 ? 'A' : mark >= 50 ? 'B' : 'C'; t.set('Grade', grade);
            if (grade !== 'C') { passes++; t.set('Passes', passes); }
            t.set('OUTPUT', grade);
          }
          t.set('OUTPUT', passes);
        };
      }
      return { scenario: 'An algorithm processes four examination marks.', inputs: p.marks, columns, code, run };
    },
  },

  /* 12 ─ Variables, assignment, DIV and MOD ---------------------------------- */
  {
    id: 'assignment',
    title: 'Assignment statements',
    topics: ['variables', 'moddiv'],
    topicsByLevel: { beginner: ['variables'] },
    levels: ['beginner', 'intermediate'],
    // Data type of every variable the main program may use (DECLARE lines are made from this).
    types: { A: 'INTEGER', B: 'INTEGER', C: 'INTEGER', D: 'INTEGER', Temp: 'INTEGER' },
    randomParams() { return { a: randInt(4, 12), b: randInt(2, 9), c: randInt(23, 59), d: randInt(3, 7) }; },
    build(level, p) {
      let code, columns, run;
      if (level === 'beginner') {
        code = [`A ← ${p.a}`, `B ← ${p.b}`, 'C ← A + B', 'A ← C * 2', 'B ← A - B', 'Temp ← A', 'A ← B', 'B ← Temp', 'C ← C + A', 'OUTPUT C'];
        columns = ['A', 'B', 'C', 'Temp', 'OUTPUT'];
        run = (t) => {
          let a = p.a, b = p.b; t.set('A', a); t.set('B', b);
          let c = a + b; t.set('C', c);
          a = c * 2; t.set('A', a);
          b = a - b; t.set('B', b);
          const temp = a; t.set('Temp', temp);
          a = b; t.set('A', a);
          b = temp; t.set('B', b);
          c = c + a; t.set('C', c);
          t.set('OUTPUT', c);
        };
      } else {
        code = [`A ← ${p.c}`, `B ← ${p.d}`, 'C ← DIV(A, B)', 'D ← MOD(A, B)', 'A ← C * B + D', 'B ← B + D', 'C ← DIV(A, B)', 'D ← MOD(A, B)', 'OUTPUT C', 'OUTPUT D'];
        columns = ['A', 'B', 'C', 'D', 'OUTPUT'];
        run = (t) => {
          let a = p.c, b = p.d; t.set('A', a); t.set('B', b);
          let c = div(a, b); t.set('C', c);
          let d = mod(a, b); t.set('D', d);
          a = c * b + d; t.set('A', a);
          b = b + d; t.set('B', b);
          c = div(a, b); t.set('C', c);
          d = mod(a, b); t.set('D', d);
          t.set('OUTPUT', c); t.set('OUTPUT', d);
        };
      }
      return { scenario: 'The following algorithm uses a sequence of assignment statements.', columns, code, run };
    },
  },
];

/* ---------- helpers used when choosing parameters ---------- */
function bubblePasses(arr) {
  const a = arr.slice(); let passes = 0, swapped;
  do { swapped = false; passes++; for (let j = 0; j < a.length - 1; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swapped = true; } } while (swapped);
  return passes;
}
/** Number of swaps a bubble sort makes in its first `maxPasses` passes. */
function countSwaps(arr, maxPasses) {
  const a = arr.slice(); let swaps = 0;
  for (let pass = 0; pass < maxPasses; pass++) {
    let swapped = false;
    for (let j = 0; j < a.length - 1; j++) if (a[j] > a[j + 1]) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; swaps++; swapped = true; }
    if (!swapped) break;
  }
  return swaps;
}
function euclidIterations(a, b) { let k = 0; while (b !== 0) { [a, b] = [b, a % b]; k++; } return k; }

/* =========================================================
   Declarations
   Cambridge 9618 pseudocode declares every variable before use:
       DECLARE <identifier> : <data type>
   addDeclarations() reads the main program (everything after any
   FUNCTION/PROCEDURE definitions), finds each variable in the order it
   first appears and inserts one DECLARE line for it, using the
   template's `types` table. Subroutines declare their own locals in
   their code. tools/check-pseudocode.js verifies the result.
   ========================================================= */
const RESERVED = new Set([
  'DECLARE', 'CONSTANT', 'ARRAY', 'OF', 'INTEGER', 'REAL', 'STRING', 'CHAR', 'BOOLEAN', 'DATE',
  'IF', 'THEN', 'ELSE', 'ENDIF', 'CASE', 'OTHERWISE', 'ENDCASE', 'FOR', 'TO', 'STEP', 'NEXT',
  'WHILE', 'ENDWHILE', 'REPEAT', 'UNTIL', 'PROCEDURE', 'ENDPROCEDURE', 'FUNCTION', 'RETURNS',
  'RETURN', 'ENDFUNCTION', 'CALL', 'BYREF', 'BYVAL', 'INPUT', 'OUTPUT', 'AND', 'OR', 'NOT',
  'TRUE', 'FALSE', 'MOD', 'DIV', 'LENGTH', 'MID', 'LEFT', 'RIGHT', 'UCASE', 'LCASE',
]);

function addDeclarations(code, types, templateId) {
  // The main program starts after the last ENDFUNCTION / ENDPROCEDURE (and any blank line).
  let start = 0;
  code.forEach((line, i) => { if (/^\s*(ENDFUNCTION|ENDPROCEDURE)\s*$/.test(line)) start = i + 1; });
  while (start < code.length && code[start].trim() === '') start++;
  const subroutines = code.map((l) => (l.match(/^\s*(?:FUNCTION|PROCEDURE)\s+(\w+)/) || [])[1]).filter(Boolean);

  const names = [];
  code.slice(start).forEach((line) => {
    const plain = line.replace(/"[^"]*"/g, '').replace(/'[^']*'/g, '');
    (plain.match(/[A-Za-z_]\w*/g) || []).forEach((id) => {
      if (!RESERVED.has(id) && !subroutines.includes(id) && !names.includes(id)) names.push(id);
    });
  });
  // Variables that already hold given data (read before the program assigns them, e.g. an
  // array or Target) are declared first; the rest follow in order of first use.
  const main = code.slice(start);
  const isGiven = (name) => {
    const first = main.find((l) => new RegExp(`\\b${name}\\b`).test(l.replace(/"[^"]*"/g, '')));
    return !new RegExp(`^\\s*(${name}\\s*(\\[[^\\]]*\\])?\\s*←|INPUT\\s+${name}\\b|FOR\\s+${name}\\b)`).test(first);
  };
  names.sort((a, b) => Number(isGiven(b)) - Number(isGiven(a)));
  const declarations = names.map((name) => {
    if (!types[name]) throw new Error(`Template ${templateId}: no data type given for ${name}`);
    return `DECLARE ${name} : ${types[name]}`;
  });
  return [...code.slice(0, start), ...declarations, ...code.slice(start)];
}

/* =========================================================
   Question assembly
   ========================================================= */
const LEVEL_NAMES = { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced', exam: 'Exam Standard' };
const TOPIC_NAMES = { variables: 'Variables', selection: 'Selection', loops: 'Loops', nested: 'Nested loops', arrays: 'Arrays', moddiv: 'MOD / DIV', strings: 'Strings', functions: 'Functions' };

/** The topics a template covers at a given level (some levels leave out e.g. MOD). */
function topicsOf(template, level) {
  return (template.topicsByLevel && template.topicsByLevel[level]) || template.topics;
}

/** Turn a template + level + parameters into a complete question with a verified answer key. */
function makeQuestion(template, level, params) {
  const q = template.build(level, params);
  q.code = addDeclarations(q.code, typeof template.types === 'function' ? template.types(params, level) : template.types, template.id);
  const t = new Tracer(q.columns);
  q.run(t);
  const answer = t.rows.filter((row) => row.some((v) => v !== '')); // drop any empty rows
  const givenRows = q.givenRows || 0;

  // Marks: 1 per column that has at least one value to fill in.
  const marks = q.columns.filter((_, c) => answer.some((row, r) => r >= givenRows && row[c] !== '')).length;

  let instruction = 'Complete the trace table for the algorithm.';
  if (q.inputs) instruction = `Complete the trace table for the algorithm when the following ${q.inputs.length === 1 ? 'value is' : 'values are'} input: ${q.inputs.join(', ')}`;

  return {
    templateId: template.id,
    title: template.title,
    level,
    levelName: LEVEL_NAMES[level],
    topics: topicsOf(template, level),
    scenario: q.scenario.replace('{LAST_LINE}', String(q.code.length).padStart(2, '0')),
    array: q.array || null,
    code: q.code,
    columns: q.columns,
    answer,
    givenRows,
    marks,
    instruction,
    params,
  };
}

/** Generate a question for the chosen level and topics. Returns { question, note }. */
function generateQuestion(level, topics) {
  const wantsMixed = topics.length === 0 || topics.includes('mixed');
  const order = ['beginner', 'intermediate', 'advanced', 'exam'];
  const matches = (tpl, lvl) => wantsMixed || topicsOf(tpl, lvl).some((x) => topics.includes(x));

  // Every (template, level) pair that fits the chosen topics at the chosen level.
  let pool = TEMPLATES.filter((tpl) => tpl.levels.includes(level) && matches(tpl, level)).map((tpl) => ({ tpl, level }));
  let note = '';
  if (pool.length === 0) {
    // Nothing at this level covers the topic – use the nearest level that does.
    for (let d = 1; d < order.length && pool.length === 0; d++) {
      for (const lvl of [order[order.indexOf(level) - d], order[order.indexOf(level) + d]]) {
        if (lvl) pool.push(...TEMPLATES.filter((tpl) => tpl.levels.includes(lvl) && matches(tpl, lvl)).map((tpl) => ({ tpl, level: lvl })));
      }
    }
    if (pool.length) note = `No ${LEVEL_NAMES[level]} template covers the selected topic, so this is ${/^[AEIOU]/.test(LEVEL_NAMES[pool[0].level]) ? 'an' : 'a'} ${LEVEL_NAMES[pool[0].level]} question.`;
    else pool = TEMPLATES.filter((tpl) => tpl.levels.includes(level)).map((tpl) => ({ tpl, level }));
  }
  // Mixed practice favours templates that combine several concepts.
  if (topics.includes('mixed') && level !== 'beginner') {
    const rich = pool.filter((x) => topicsOf(x.tpl, x.level).length >= 3);
    if (rich.length) pool = rich;
  }
  // Try a few times in case a parameter choice gives an unreasonably long or short table.
  let q;
  for (let attempt = 0; attempt < 20; attempt++) {
    const choice = pick(pool);
    q = makeQuestion(choice.tpl, choice.level, choice.tpl.randomParams(choice.level));
    if (q.answer.length >= 2 && q.answer.length <= 18) break;
  }
  return { question: q, note };
}

// Allow the checking script (tools/check-templates.js) to load this file in Node.
if (typeof module !== 'undefined') module.exports = { TEMPLATES, makeQuestion, generateQuestion, Tracer, LEVEL_NAMES, TOPIC_NAMES };
