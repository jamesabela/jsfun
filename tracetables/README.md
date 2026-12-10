# Trace Master 9618 – Trace Table Revision Website

A revision site for Cambridge International AS & A Level Computer Science (9618) trace table questions: **Paper 2** pseudocode and **Paper 1** assembly language.
It is built only with HTML, CSS and plain JavaScript. It has no frameworks, no build step and no internet dependencies.

## Running it

1. Unzip the folder.
2. Double-click `index.html`. It opens in your browser and all three pages work straight away.

You don't need a server. If you'd like one anyway, run `python -m http.server` in the folder and go to http://localhost:8000.

## Pages

| Page | File | What it does |
|---|---|---|
| Past Papers | `index.html` | Questions with pseudocode, an editable trace table, practice marking, a completed table and a worked explanation. You can filter by topic, difficulty and source/year, and search. |
| Learn | `learn.html` | The step-by-step method, a click-through demo, key concepts, exam tips and a final checklist. |
| Practice | `practice.html` | Generates questions, with automatic or self-marking. Scores are saved in localStorage. |

## Files

```
index.html, learn.html, practice.html
css/style.css              shared styles (colours are variables at the top)
js/common.js               pseudocode display, trace table rendering, marking
js/data/past-questions.js  question data for the Past Papers page
js/past-papers.js          Past Papers page logic
js/learn.js                code highlighting + step-through demo
js/templates.js            the 12 Paper 2 practice templates and the question generator
js/assembly.js             Paper 1: the instruction set, the assembly simulator, listing display
js/assembly-templates.js   the 8 Paper 1 practice templates
js/storage.js              saving and reading scores (localStorage)
js/practice.js             Practice page logic
tools/check-templates.js   developer check: node tools/check-templates.js show
tools/check-marking.js     developer check: node tools/check-marking.js
tools/check-pseudocode.js  developer check: node tools/check-pseudocode.js
tools/check-assembly.js    developer check: node tools/check-assembly.js show
tools/check-assembly-engine.js  developer check: node tools/check-assembly-engine.js
```

## Paper 1 assembly language

Assembly questions use **only** the instruction set in `js/assembly.js`, which is copied from the supplied instruction set table. The table covers LDM, LDD, LDI, LDX, LDR, MOV, STO, ADD, SUB, INC, DEC, JMP, CMP, CMI, JPE, JPN, IN, OUT, END, AND, XOR, OR, LSL and LSR, plus labels. The operand forms are enforced too. For example, `LDM` and `CMP` accept only a denary `#n`, while `ADD`/`SUB`/`AND`/`OR`/`XOR` also accept `Bn` and `&n`. Anything else is rejected.

The simulator (`runAssembly`) executes the program and produces the trace table:

- one row per instruction executed, with its address;
- ACC and IX values when they change;
- memory columns when `STO` writes to them, with the first row holding their starting contents;
- the character produced by each `OUT`.

The practice templates, sample questions and Learn page examples all come from this simulator. `tools/check-assembly.js` re-runs every stored Paper 1 question and confirms the saved answer matches.

To add a Paper 1 question, copy one of the `kind: 'assembly'` entries at the end of `js/data/past-questions.js`. Then run `node tools/check-assembly.js`, which prints the correct answer if the stored one differs.

## How answer keys are produced

Each template in `js/templates.js` has two parts that are written side by side:

- `code`: the Cambridge-style pseudocode shown to the student.
- `run(t)`: JavaScript that carries out exactly the same steps and records every assignment and output with `t.set(column, value)`.

The answer key is whatever `run` records, so no value is guessed. If you change a template, change both parts together. Then run `node tools/check-templates.js show` and check the printed examples by hand.

## Pseudocode conventions

All pseudocode follows Cambridge 9618 conventions:

- Every variable is declared before use with `DECLARE <identifier> : <data type>`. Arrays are declared with their bounds, e.g. `DECLARE Data : ARRAY[1:6] OF INTEGER`.
- Subroutines declare their own local variables, and parameters are given types in the header.
- Assignment uses `←`, keywords are upper case, and STRING literals use double quotes while CHAR literals use single quotes.

In the practice templates, the `DECLARE` lines are generated from each template's `types` table. This way they always match the variables the code uses.

`node tools/check-pseudocode.js` checks every template (thousands of random versions), every past question and every Learn page example. It reports any undeclared or misdeclared variable, unmatched block, or non-Cambridge syntax. Run it after adding or editing questions.

## Adding past-paper questions

Open `js/data/past-questions.js`, copy an existing entry and edit it. The comment at the top explains every field.
Set `source.type` to `'official'` (with `year`, `session`, `paper` and `questionNumber`) only for Cambridge material you are authorised to use.
The questions included now are original samples and are labelled that way.

## Practice marking scheme

This is a simple practice scheme, not official Cambridge marking:

- You get 1 mark for each column whose values are all correct and in the correct order, reading top to bottom. Which row a value is on doesn't matter.
- Writing an unchanged value again is tolerated.
- Quotes and spaces are ignored, `5` = `5.0`, and `true` = `TRUE`. Other text is case-sensitive.
