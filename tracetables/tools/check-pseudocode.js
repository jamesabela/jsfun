/*
 * Developer check: is every piece of pseudocode on the site written in
 * Cambridge 9618 style, with every variable declared before it is used?
 *
 * Run with:  node tools/check-pseudocode.js
 *
 * It checks:
 *   - the practice templates (every level, many random versions)
 *   - every question in js/data/past-questions.js
 *   - every code example on learn.html and the step-through demo
 *
 * Rules checked for each program:
 *   1. Every identifier is declared (DECLARE, a parameter, or a FOR/function name) BEFORE it is used.
 *   2. Inside a FUNCTION/PROCEDURE, only its parameters and its own DECLAREd locals are used.
 *   3. DECLARE uses a valid 9618 data type: INTEGER, REAL, CHAR, STRING, BOOLEAN, DATE,
 *      or ARRAY[l:u] / ARRAY[l1:u1, l2:u2] OF <type>. No variable is declared twice.
 *   4. Blocks are matched: IF/ENDIF, CASE/ENDCASE, FOR/NEXT <var>, WHILE/ENDWHILE,
 *      REPEAT/UNTIL, FUNCTION/ENDFUNCTION, PROCEDURE/ENDPROCEDURE.
 *   5. Assignment uses ←, never = or <-; no syntax from other languages
 *      (==, !=, %, &&, ||, ELSEIF, ENDFOR, END IF, WHILE … DO, lower-case keywords, true/false).
 *   6. Literal assignments match the declared type (e.g. no "text" into an INTEGER,
 *      'c' only into CHAR, "s" only into STRING).
 *   7. FUNCTIONs declare RETURNS <type> and contain RETURN; PROCEDUREs are run with CALL.
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const KEYWORDS = new Set([
  'DECLARE', 'CONSTANT', 'ARRAY', 'OF', 'INTEGER', 'REAL', 'STRING', 'CHAR', 'BOOLEAN', 'DATE',
  'IF', 'THEN', 'ELSE', 'ENDIF', 'CASE', 'OTHERWISE', 'ENDCASE',
  'FOR', 'TO', 'STEP', 'NEXT', 'WHILE', 'ENDWHILE', 'REPEAT', 'UNTIL',
  'PROCEDURE', 'ENDPROCEDURE', 'FUNCTION', 'RETURNS', 'RETURN', 'ENDFUNCTION',
  'CALL', 'BYREF', 'BYVAL', 'INPUT', 'OUTPUT', 'AND', 'OR', 'NOT', 'TRUE', 'FALSE',
  'OPENFILE', 'READFILE', 'WRITEFILE', 'CLOSEFILE', 'READ', 'WRITE', 'APPEND',
]);
// 9618 built-in functions (from the pseudocode guide's function list)
const BUILTINS = new Set(['MOD', 'DIV', 'LENGTH', 'MID', 'LEFT', 'RIGHT', 'UCASE', 'LCASE', 'TO_UPPER', 'TO_LOWER',
  'NUM_TO_STR', 'STR_TO_NUM', 'IS_NUM', 'ASC', 'CHR', 'INT', 'RAND', 'ROUND', 'EOF']);
const TYPES = ['INTEGER', 'REAL', 'CHAR', 'STRING', 'BOOLEAN', 'DATE'];
const TYPE_RE = new RegExp(`^(?:(${TYPES.join('|')})|ARRAY\\[\\s*-?\\d+\\s*:\\s*-?\\d+\\s*(?:,\\s*-?\\d+\\s*:\\s*-?\\d+\\s*)?\\]\\s+OF\\s+(${TYPES.join('|')}))$`);

/** Remove string/char literals and comments so identifiers can be found safely. */
function stripLiterals(line) {
  return line.replace(/\/\/.*$/, '').replace(/"[^"]*"/g, '""').replace(/'[^']*'/g, "''");
}

/**
 * options.allowGlobals – a subroutine may use variables declared earlier in the main program
 *   (allowed in 9618 pseudocode; used for official questions checked exactly as printed).
 */
function checkProgram(lines, label, options = {}) {
  const problems = [];
  const report = (n, msg) => problems.push(`${label} line ${n}: ${msg}\n      ${lines[n - 1] !== undefined ? lines[n - 1].trim() : ''}`);

  // Pass 1: subroutine names (they may be called before or after their definition).
  const subs = new Map();
  lines.forEach((l) => {
    const m = l.trim().match(/^(FUNCTION|PROCEDURE)\s+([A-Za-z_]\w*)/);
    if (m) subs.set(m[2], m[1]);
  });

  const globals = new Map();       // name -> type (main program)
  let scope = null;                // { kind, name, vars: Map, hasReturn }
  const blocks = [];               // stack of { kw, line, var }

  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = raw.trim();
    if (!line) return;
    const code = stripLiterals(line);
    const vars = scope && !options.allowGlobals ? scope.vars : (scope ? new Map([...globals, ...scope.vars]) : globals);

    // ---- rule 5: foreign syntax ----
    if (/==|!=|%|&&|\|\||\+=|-=|<-(?!\s*>)|\bELSEIF\b|\bELSE IF\b|\bENDFOR\b|\bEND IF\b|\bEND WHILE\b|\bprint\s*\(|\btrue\b|\bfalse\b/.test(code)) report(n, 'syntax from another language');
    if (/^WHILE\b.*\bDO\s*$/.test(code)) report(n, 'WHILE … DO: the 9618 guide writes WHILE <condition> with no DO');
    const firstWord = (code.match(/^[A-Za-z_]+/) || [''])[0];
    if (/^(if|else|endif|for|next|while|endwhile|repeat|until|declare|input|output|function|procedure|return|call|case)$/i.test(firstWord) && firstWord !== firstWord.toUpperCase()) report(n, 'keywords must be upper case');
    if (/^[A-Za-z_]\w*(\[[^\]]*\])?\s*=/.test(code) && !/^(IF|WHILE|UNTIL|CONSTANT)\b/.test(code)) report(n, 'assignment must use ←, not =');

    // ---- block structure ----
    const open = (kw, extra) => blocks.push({ kw, line: n, ...extra });
    const close = (expected, kw) => {
      const top = blocks.pop();
      if (!top || top.kw !== expected) report(n, `${kw} does not match ${top ? top.kw + ' on line ' + top.line : 'any open block'}`);
      return top;
    };

    // ---- subroutine headers ----
    let m = code.match(/^(FUNCTION|PROCEDURE)\s+([A-Za-z_]\w*)\s*(\((.*)\))?\s*(RETURNS\s+(\w+))?\s*$/);
    if (m) {
      if (scope) report(n, 'subroutine defined inside another subroutine');
      scope = { kind: m[1], name: m[2], vars: new Map(), hasReturn: false };
      if (m[1] === 'FUNCTION' && !(m[6] && TYPES.includes(m[6]))) report(n, 'FUNCTION header needs RETURNS <data type>');
      if (m[1] === 'PROCEDURE' && m[5]) report(n, 'a PROCEDURE cannot have RETURNS');
      (m[4] || '').split(',').map((s) => s.trim()).filter(Boolean).forEach((p) => {
        const pm = p.match(/^(?:(BYREF|BYVAL)\s+)?([A-Za-z_]\w*)\s*:\s*(.+)$/);
        if (!pm || !TYPE_RE.test(pm[3].trim())) report(n, `invalid parameter "${p}" (use Name : TYPE)`);
        else scope.vars.set(pm[2], pm[3].trim());
      });
      open(m[1]);
      return;
    }
    if (/^(ENDFUNCTION|ENDPROCEDURE)$/.test(code)) {
      const kind = code === 'ENDFUNCTION' ? 'FUNCTION' : 'PROCEDURE';
      close(kind, code);
      if (scope && scope.kind === 'FUNCTION' && !scope.hasReturn) report(n, 'FUNCTION has no RETURN statement');
      scope = null;
      return;
    }

    // ---- declarations ----
    m = code.match(/^DECLARE\s+(.+?)\s*:\s*(.+)$/);
    if (m) {
      const type = m[2].trim();
      if (!TYPE_RE.test(type)) report(n, `"${type}" is not a valid 9618 data type`);
      m[1].split(',').map((s) => s.trim()).forEach((name) => {
        if (!/^[A-Za-z_]\w*$/.test(name)) report(n, `invalid identifier "${name}"`);
        const target = scope ? scope.vars : globals;
        if (target.has(name)) report(n, `${name} is declared twice`);
        if (KEYWORDS.has(name) || BUILTINS.has(name)) report(n, `${name} is a reserved word`);
        target.set(name, type);
      });
      return;
    }
    if (/^DECLARE\b/.test(code)) { report(n, 'DECLARE must be: DECLARE <identifier> : <data type>'); return; }

    // ---- block keywords ----
    if (/^IF\b/.test(code)) open('IF');
    else if (/^ENDIF$/.test(code)) close('IF', 'ENDIF');
    else if (/^CASE OF\b/.test(code)) open('CASE');
    else if (/^ENDCASE$/.test(code)) close('CASE', 'ENDCASE');
    else if (/^WHILE\b/.test(code)) open('WHILE');
    else if (/^ENDWHILE$/.test(code)) close('WHILE', 'ENDWHILE');
    else if (/^REPEAT$/.test(code)) open('REPEAT');
    else if (/^UNTIL\b/.test(code)) close('REPEAT', 'UNTIL');
    else if ((m = code.match(/^FOR\s+([A-Za-z_]\w*)\s*←.+\bTO\b/))) open('FOR', { var: m[1] });
    else if ((m = code.match(/^NEXT(?:\s+([A-Za-z_]\w*))?$/))) {
      const top = close('FOR', 'NEXT');
      if (!m[1]) report(n, 'write NEXT <counter>, e.g. NEXT Index');
      else if (top && top.var && top.var !== m[1]) report(n, `NEXT ${m[1]} does not match FOR ${top.var}`);
    } else if (/^(THEN|ELSE)$/.test(code)) {
      if (!blocks.length || blocks[blocks.length - 1].kw !== 'IF') report(n, `${code} outside an IF`);
    } else if (/^FOR\b/.test(code)) report(n, 'FOR must be: FOR <counter> ← <start> TO <end>');

    if (/^RETURN\b/.test(code)) {
      if (!scope || scope.kind !== 'FUNCTION') report(n, 'RETURN outside a FUNCTION');
      else scope.hasReturn = true;
    }
    if ((m = code.match(/^CALL\s+([A-Za-z_]\w*)/)) && subs.get(m[1]) !== 'PROCEDURE') report(n, `CALL ${m[1]}: no such PROCEDURE`);
    if ((m = code.match(/^([A-Za-z_]\w*)\s*\(/)) && subs.get(m[1]) === 'PROCEDURE') report(n, `use CALL ${m[1]}(…) to run a procedure`);

    // ---- rule 1/2: every identifier declared before use ----
    const ids = code.match(/[A-Za-z_]\w*/g) || [];
    ids.forEach((id, k) => {
      if (KEYWORDS.has(id) || BUILTINS.has(id)) return;
      if (subs.has(id)) {
        const after = code.slice(code.indexOf(id) + id.length).trimStart();
        if (subs.get(id) === 'FUNCTION' && !after.startsWith('(')) report(n, `function ${id} must be called with ( )`);
        return;
      }
      if (/^[A-Z_]+$/.test(id) && id.length > 1 && !vars.has(id)) { report(n, `unknown keyword or function ${id}`); return; }
      if (!vars.has(id)) report(n, `${id} is used but has not been declared${scope ? ' in ' + scope.name : ''}`);
      void k;
    });

    // ---- rule 6: literal assignments match the declared type ----
    m = code.match(/^([A-Za-z_]\w*)(\[[^\]]*\])?\s*←\s*(.+)$/);
    if (m && vars.has(m[1])) {
      let type = vars.get(m[1]);
      const arr = type.match(/OF\s+(\w+)$/);
      if (arr) type = arr[1];
      const rhs = line.slice(line.indexOf('←') + 1).trim();
      if (/^"[^"]*"$/.test(rhs) && type !== 'STRING') report(n, `"…" is a STRING literal but ${m[1]} is ${type}`);
      if (/^'[^']*'$/.test(rhs) && type !== 'CHAR') report(n, `'…' is a CHAR literal but ${m[1]} is ${type}`);
      if (/^(TRUE|FALSE)$/.test(rhs) && type !== 'BOOLEAN') report(n, `${rhs} assigned to ${type} variable ${m[1]}`);
      if (/^-?\d+$/.test(rhs) && !['INTEGER', 'REAL'].includes(type)) report(n, `number assigned to ${type} variable ${m[1]}`);
      if (/^-?\d+\.\d+$/.test(rhs) && type !== 'REAL') report(n, `decimal assigned to ${type} variable ${m[1]}`);
    }
  });

  blocks.forEach((b) => report(b.line, `${b.kw} is never closed`));
  if (scope) report(lines.length, `${scope.name} is never closed`);
  return problems;
}

/* ------------------------------------------------------------------ run all checks */
if (require.main === module) {
  const root = path.join(__dirname, '..');
  let problems = [];
  let programs = 0;

  // 1. Practice templates
  const { TEMPLATES, makeQuestion } = require(path.join(root, 'js/templates.js'));
  for (const tpl of TEMPLATES) {
    for (const level of tpl.levels) {
      const seen = new Set();
      for (let i = 0; i < 200; i++) {
        let q;
        try { q = makeQuestion(tpl, level, tpl.randomParams(level)); }
        catch (e) { problems.push(`template ${tpl.id}/${level}: ${e.message}`); break; }
        const key = q.code.join('\n');
        if (seen.has(key)) continue;
        seen.add(key);
        programs++;
        problems.push(...checkProgram(q.code, `template ${tpl.id}/${level}`));
        // any line number quoted in the scenario/instruction must exist and be the right line
        for (const [, num] of `${q.scenario} ${q.instruction}`.matchAll(/line (\d+)/g)) {
          if (!q.code[num - 1] || !/\w/.test(q.code[num - 1])) problems.push(`template ${tpl.id}/${level}: text refers to line ${num}, which is empty or missing`);
        }
      }
    }
  }

  // 2. Past questions
  const ctx = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'js/data/past-questions.js'), 'utf8') + ';this.Q = PAST_QUESTIONS;', ctx);
  for (const q of ctx.Q) {
    if (q.kind === 'assembly') continue; // Paper 1 questions are checked by tools/check-assembly.js
    programs++;
    let code = q.code;
    if (q.lineNumbers) {
      // Join wrapped lines ('' number) onto the line above and drop omitted-line markers ('⋮').
      code = [];
      q.code.forEach((line, i) => {
        const num = q.lineNumbers[i];
        if (num === '⋮') return;
        if (num === '') code[code.length - 1] += ' ' + line.trim();
        else code.push(line);
      });
    }
    const official = q.source && q.source.type === 'official';
    problems.push(...checkProgram(code, q.id, { allowGlobals: official }));
    if (q.lineNumbers && q.lineNumbers.length !== q.code.length) problems.push(`${q.id}: lineNumbers and code have different lengths`);
    if (q.answer.some((r) => r.length !== q.columns.length)) problems.push(`${q.id}: an answer row has the wrong number of cells`);
  }

  // 3. Learn page examples and the step-through demo
  const html = fs.readFileSync(path.join(root, 'learn.html'), 'utf8');
  const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
  [...html.matchAll(/<pre class="src">([\s\S]*?)<\/pre>/g)].forEach((m, i) => {
    programs++;
    problems.push(...checkProgram(decode(m[1]).replace(/\n$/, '').split('\n'), `learn.html example ${i + 1}`));
  });
  const { DEMO } = require(path.join(root, 'js/learn.js'));
  programs++;
  problems.push(...checkProgram(DEMO.code, 'learn.js demo'));
  DEMO.steps.forEach((s, i) => {
    if (!DEMO.code[s.line - 1]) problems.push(`learn.js demo step ${i + 1}: line ${s.line} does not exist`);
  });

  console.log(`Checked ${programs} programs.`);
  if (problems.length) {
    console.log(`${problems.length} problem(s):`);
    [...new Set(problems)].slice(0, 80).forEach((p) => console.log(' - ' + p));
    process.exitCode = 1;
  } else console.log('All pseudocode is 9618-compliant and every variable is declared before use.');
}

module.exports = { checkProgram };
