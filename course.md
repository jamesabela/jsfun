# Making Courses for Python Code Lab

This document outlines how to create interactive programming courses for **Python Code Lab** (`pythoncopy.html`).

Each level in a course consists of:

1. A **Python File (`.py`)**: Contains the starter code, automated test cases, navigation commands, and links.
2. A **Tutorial Page (`.html`)**: A responsive instruction page that is automatically previewed in the panel beside the editor.
3. **Data Files (`.txt`, `.csv`, `.tsv`, `.json`)** *(optional)*: External datasets or files pre-loaded into the virtual environment for file-handling exercises.
4. **Assets (Images/GIFs)**: Displayed on the tutorial page to visualize the task.

### Link Rules at a Glance

| Where the link lives | What it must point to | Example |
| :--- | :--- | :--- |
| **Line 1 of a `.py` file** (`# Learn more:`) | GitHub Pages **`.html`** tutorial (auto-loaded in Code Lab's side iframe) | `https://jamesabela.github.io/jsfun/<course-dir>/01_lesson.html` |
| **`#Next` in a `.py` file** | **Raw GitHub `.py`** file for the next level | `https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/<course-dir>/02_lesson.py` |
| **`#load` in a `.py` file** | **Raw GitHub** data file | `https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/<course-dir>/data.csv` |
| **Mission links in `README.md`, `index.html`, or `teachers.html`** | **Python Code Lab loader URL** wrapping the raw `.py` file — **never** link directly to a mission `.html` page | `https://jamesabela.github.io/jsfun/pythoncopy.html?url=https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/<course-dir>/01_lesson.py` |
| **Inside a tutorial `.html` page** | **No course navigation links at all** (no `Mission map`, `Previous`/`Next`, or `Open in Code Lab` buttons) | Only the required `../privacy.html` and support footer links |

---

## 1. Python File (`.py`) Structure & Special Commands

Python files use special comment annotations at the top or bottom of the file to configure the course runner.

### `#Next` (Link to next level)

Specifies the direct URL to the next level's raw python file. When the user passes all tests, a "Next Level" button appears leading to this URL.

* Format: `#Next <url>` or `#Next` followed by `# <url>` on the next line.
* Example:

  ```python
  #Next https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/beginners/taylor.py
  ```

### `#End` (Course completion)

Used on the **final level** of a course to mark the end. When all tests pass, the student is prompted to enter their name and claim a downloadable PDF/PNG certificate.

* Format: `#End <Course Title>` or `#End` followed by `# <Course Title>` on the next line.
* Example:

  ```python
  #End Python: Input, Variables and Output
  ```

### `#load` (Pre-loading Data Files)

Loads external data files (plain text, CSV spreadsheets, TSV tables, JSON datasets, etc.) directly into Python Code Lab's in-browser virtual filesystem (`/home/pyodide/`) before execution starts.

* **Format**: `#load <url>` (or `# load <url>`)

#### How Filenames Are Determined

Python Code Lab resolves and names files in the virtual environment in two ways:

1. **Pre-loaded Files (`#load <url>`) — Trailing Basename**:
   * Code Lab extracts everything after the final forward slash (`/`) in the URL:
     ```javascript
     const filename = fileUrl.substring(fileUrl.lastIndexOf('/') + 1);
     ```
   * The file is saved into Pyodide's virtual filesystem at `/home/pyodide/<filename>`.
   * In Python, you access the file directly using that exact basename:
     * `#load https://.../files_course/rudyard.txt` $\rightarrow$ open with `open("rudyard.txt", "r")`
     * `#load https://.../worldcup_manager/malaysia.csv` $\rightarrow$ open with `open("malaysia.csv", "r")`

2. **Interactive Upload Fallback & Automatic Renaming (No `#load`)**:
   * If Python code calls `open("scores.csv", "r")` on a file that was not pre-loaded with `#load`, Code Lab intercepts the call and pauses execution.
   * A popup modal asks the user to upload a file from their local disk to satisfy `scores.csv`.
   * **Automatic Renaming**: Regardless of what the student's local file is named on their computer (e.g. `download (2).csv` or `my_data.txt`), Code Lab **automatically renames and saves it in virtual memory using the exact filename requested by Python** (`scores.csv`), ensuring the script runs without file-not-found errors.

#### Single File Example

```python
#load https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/files_course/rudyard.txt

with open("rudyard.txt", "r") as poem_file:
    first_line = poem_file.readline()
    print(first_line)
```

#### Multiple Data Files Example

To pre-load several datasets for one level, provide multiple `#load` directives on separate lines. All files are fetched into virtual memory before execution:

```python
#load https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/worldcup_manager/malaysia.csv
#load https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/worldcup_manager/malta.csv
#load https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/worldcup_manager/england.csv

filename = input("Choose country file (malaysia.csv, malta.csv, england.csv): ")
with open(filename, "r") as file:
    for line in file:
        print(line.strip())
```

* **Automated Test Compatibility**:
  Pre-loaded files are available across all test cases defined under `#Input` / `#output`. Virtual file modifications during one test case do not affect the original remote files.

### `#Input` and `#output` (Automated Tests)

Defines inputs and expected output checks for automated grading.

> [!IMPORTANT]
> The number of lines under `#Input` and `#output` must match exactly. Each line corresponds to one test case. Do not split expected outputs for a single test case across multiple lines, as each subsequent line will be treated as the expected output for a separate test case.

* **`#Input`**: Each comment line underneath represents a single test case. Multiple inputs for the same test case are separated by commas.
* **`#output`**: Each comment line represents the expected substring(s) that the terminal output must contain for that test case (case-insensitive checks).
  * **Multiple Substrings**: If a test case expects multiple distinct substrings to be present in the output, list them separated by commas on the same line (e.g., `# Hello, Goodbye`).
  * **Duplicate Substrings (Occurrences)**: If a test case expects a substring to appear multiple times, list it multiple times separated by commas (e.g., `# Python, Python, Python`). The test runner will verify that the output contains at least that many occurrences of the substring.
* Example:

  ```python
  #Input
  # 5, 3
  # 12, 8
  # 25, 15

  #output
  # 8
  # 20
  # 40
  ```

* **No Inputs / Multi-line Outputs**: If a test case does not require keyboard input, represent it with empty quotes `""`, and combine all expected outputs for that single test case into a single comma-separated line:

  ```python
  #Input
  # ""

  #output
  # 1, 2, 3, 4, 5
  ```

### Tutorial & Reference Links

Any standard web link in a comment line (except `#Next` lines) is extracted and listed in the **Reference Links** sidebar.
> [!IMPORTANT]
> The **first link** found in the file is **automatically loaded** inside the preview/instruction iframe on the side. Make sure to list your HTML tutorial link first!

* Example:

  ```python
  # Learn more: https://jamesabela.github.io/jsfun/beginners/hello.html
  ```

### Help Text / Ignored Comments

To prevent informational comments from being parsed as test cases, any comment line containing one of these words (case-insensitive) is ignored:

* `entered`, `seperator`, `separator`, `speech marks`, `between`, `expected`, `same format`, `how to`, `example`
* Example:

  ```python
  # String inputs should be entered without speech marks.
  ```

---

## 2. Tutorial Page (`.html`) Structure

The tutorial files are clean, responsive HTML documents loaded in the side iframe. They should match the styling of existing pages like [hello.html](file:///Users/abela.j/Documents/antigravcode/jsfun/beginners/hello.html).

> [!IMPORTANT]
> **Do not put any course navigation inside tutorial `.html` pages.** Because these pages are rendered inside Python Code Lab's side iframe, links such as `Mission map`, `Previous mission`, `Next mission`, or `Open in Code Lab` load pages inside the iframe (nesting files within files). Level progression is handled exclusively by `#Next` and `#End` in the `.py` files.

### Recommended Template

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta name="referrer" content="no-referrer">
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Tutorial: Lesson Title</title>
  <link rel="icon" href="../favicon.ico" sizes="any">
  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <style>
    :root {
      --bg-gradient: linear-gradient(135deg, #f8fafc, #eff6ff);
      --card-bg: #ffffff;
      --text-main: #1e293b;
      --text-muted: #64748b;
      --accent-gold: #d4af37;
      --accent-gold-glow: rgba(212, 175, 55, 0.15);
      --accent-dark: #0f172a;
      --accent-blue: #3b82f6;
      --accent-blue-glow: rgba(59, 130, 246, 0.1);
      --success: #10b981;
      --success-glow: rgba(16, 185, 129, 0.15);
      --border-color: rgba(226, 201, 116, 0.25);
      --shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
      --code-bg: #0f172a;
      --code-text: #f8fafc;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background: var(--bg-gradient);
      color: var(--text-main);
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      min-height: 100vh;
      padding: 24px;
      display: flex;
      justify-content: center;
      align-items: flex-start;
    }

    .container {
      width: 100%;
      max-width: 680px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid var(--border-color);
      padding-bottom: 12px;
    }

    .title-group h1 {
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      font-weight: 800;
      font-size: 1.6rem;
      letter-spacing: -0.02em;
      background: linear-gradient(to right, var(--text-main), var(--accent-gold));
      -webkit-background-clip: text;
      background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 4px;
    }

    .title-group p {
      font-size: 0.9rem;
      color: var(--text-muted);
    }

    .card {
      background: var(--card-bg);
      border: 1px solid var(--border-color);
      border-radius: 16px;
      padding: 24px;
      box-shadow: var(--shadow);
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .card-title {
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      font-size: 1.15rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--accent-gold);
      text-transform: uppercase;
    }

    .instruction-text {
      font-size: 0.95rem;
      line-height: 1.5;
      color: var(--text-main);
    }

    .image-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      border-radius: 12px;
      overflow: hidden;
      border: 2px solid var(--border-color);
      box-shadow: var(--shadow);
      background: var(--card-bg);
      max-width: 100%;
    }

    .hero-img {
      max-width: 100%;
      height: auto;
      display: block;
      object-fit: contain;
    }

    .banner {
      background: var(--accent-gold-glow);
      border-left: 4px solid var(--accent-gold);
      padding: 12px 16px;
      border-radius: 8px;
      font-size: 0.9rem;
      line-height: 1.4;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    pre {
      background: var(--code-bg);
      color: var(--code-text);
      padding: 14px;
      border-radius: 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
      font-size: 0.85rem;
      overflow-x: auto;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <div class="title-group">
        <p>LEVEL 1: CATEGORY</p>
        <h1>Lesson Title 👋</h1>
      </div>
    </header>

    <div class="card">
      <div class="card-title">💡 Intro</div>
      <p class="instruction-text">Explain the concept here...</p>
      <div class="image-wrapper">
        <img src="your_image.jpg" alt="Visual aid" class="hero-img">
      </div>
    </div>

    <div class="card">
      <div class="card-title">⚙️ Task</div>
      <p class="instruction-text">Detail the task here.</p>
      <pre># Example code snippet</pre>
    </div>

    <footer>
      <p>
        Made with ❤️ for better thinking. If it helped you, support the project.
        <a href="https://wise.com/pay/me/jamesphilipj" target="_blank" rel="noopener noreferrer"><strong>Buy me a tea</strong></a>.
      </p>
      <p><a href="../privacy.html">Privacy Notice</a></p>
    </footer>
  </div>
  <script src="../privacy.js" data-page="/<course-dir>/<lesson-file>.html" defer></script>
</body>
</html>
```

---

## 3. Course Directory Structure & Documentation (README.md & Teachers.md)

To keep courses organized and accessible for both teachers and developers, each course folder should include standard documentation files that act as a "breadcrumb trail" and teacher guide.

### 1. `README.md` (Course Index & Launch Guide)
The `README.md` serves as the entry point and quick-launch breadcrumb trail for the course. It should contain:
- **Course Name & Purpose**: What programming concepts are covered in this folder.
- **Includes**: A numbered list of the missions in order of progression, detailing the focus of each level. Every mission link **must** use the Python Code Lab loader URL pointing to the raw `.py` file (never link directly to the `.html` tutorial file).
- **Upload Location**: The expected path where the directory is deployed (e.g., `jsfun/whileloops/` or `jsfun/selection/`).
- **Start URL**: The exact raw URL of the first level (`.py` file) and the pre-constructed direct loader link for Python Code Lab.
  - Example Loader Link Format: `https://jamesabela.github.io/jsfun/pythoncopy.html?url=https://raw.githubusercontent.com/jamesabela/jsfun/refs/heads/main/<course-dir>/<first-file>.py`

> [!IMPORTANT]
> If the course also includes a hub page (`index.html`) or visual teacher page (`teachers.html`), every mission link on those pages must likewise point to `pythoncopy.html?url=<RAW_PY_URL>`. Do **not** add direct links (such as `Read instructions`) to individual mission `.html` files — Code Lab automatically loads each mission's `.html` tutorial alongside its `.py` starter code.

### 1b. Google Classroom & Microsoft Teams Share Links (`index.html` & `teachers.html`)
Include quick-share links for **Google Classroom** and **Microsoft Teams** on both the course hub (`index.html`) and visual teacher guide (`teachers.html`) so teachers can assign the first mission in one click:

- Share the **URL-encoded** Python Code Lab start link (`https://jamesabela.github.io/jsfun/pythoncopy.html?url=<RAW_FIRST_PY_URL>`).
- Open both links in a new tab with `target="_blank" rel="noopener noreferrer"`.
- Format:

  ```html
  <!-- Google Classroom (uses ?url=...) -->
  <a href="https://classroom.google.com/share?url=https%3A%2F%2Fjamesabela.github.io%2Fjsfun%2Fpythoncopy.html%3Furl%3Dhttps%3A%2F%2Fraw.githubusercontent.com%2Fjamesabela%2Fjsfun%2Frefs%2Fheads%2Fmain%2F<course-dir>%2F<first-file>.py"
     target="_blank" rel="noopener noreferrer">Google Classroom</a>

  <!-- Microsoft Teams (uses ?href=...) -->
  <a href="https://teams.microsoft.com/share?href=https%3A%2F%2Fjamesabela.github.io%2Fjsfun%2Fpythoncopy.html%3Furl%3Dhttps%3A%2F%2Fraw.githubusercontent.com%2Fjamesabela%2Fjsfun%2Frefs%2Fheads%2Fmain%2F<course-dir>%2F<first-file>.py"
     target="_blank" rel="noopener noreferrer">Microsoft Teams</a>
  ```

- Note: Do **not** put Classroom/Teams share links inside individual tutorial `.html` pages (they belong only on `index.html` and `teachers.html`).

### 2. `teachers.md` (Teacher Guide & Solution Key)
The `teachers.md` provides answers and a guide for teachers running the course. It should contain:
- **Pedagogical/Teacher Notes**: Pedagogical explanations of what each exercise teaches (e.g., "Teaches basic selection using `if` and `else` with string equality checking").
- **Goals**: A clear summary of the expected outcome for each level.
- **Correct Solution Codes**: Drop-in Python code solutions for every level. This helps teachers quickly assist stuck students.

### 3. Data Files (`.txt`, `.csv`, `.tsv`, `.json`)
For courses involving file handling or real-world data processing (e.g., `files_course/`, `dictionaries_course/`, `worldcup_manager/`):
- Place all dataset files directly in the course folder alongside the `.py` and `.html` files.
- Reference their raw GitHub URLs in the `#load` line of each relevant `.py` file:
  `#load https://raw.githubusercontent.com/<user>/<repo>/refs/heads/main/<course-dir>/<data-file>`
- Note any data files in `README.md` and `teachers.md` so teachers know what datasets each exercise relies upon.

---

## 4. Hosting & Deployment

1. Upload the files (e.g. to a GitHub repository).
2. Get the **raw URL** of the start level (e.g., from `raw.githubusercontent.com`).
3. Load the course in the browser by appending the raw URL as a query parameter:
   `https://jamesabela.github.io/jsfun/pythoncopy.html?url=<RAW_URL>`

### Pre-Publish Checklist

- [ ] Every `.py` file lists its GitHub Pages `.html` tutorial as the first link, and uses `#Next <RAW_PY_URL>` (or `#End <Course Title>` on the final level).
- [ ] Tutorial `.html` pages contain **no course navigation** (no `Mission map`, `Previous`/`Next`, or `Open in Code Lab` links).
- [ ] All mission links in `README.md`, `index.html`, and `teachers.html` use `pythoncopy.html?url=<RAW_PY_URL>` — never direct links to mission `.html` pages.
- [ ] `index.html` and `teachers.html` include Google Classroom (`?url=`) and Microsoft Teams (`?href=`) share links targeting the URL-encoded Code Lab start URL with `target="_blank" rel="noopener noreferrer"`.
- [ ] All HTML pages include `<meta name="referrer" content="no-referrer">`, shared favicons (`../favicon.ico`, `../favicon.svg`), the support/`../privacy.html` footer, and `../privacy.js` with a fixed repository-relative `data-page` attribute.
- [ ] Run `node tests/privacy.mjs` and confirm all checks pass.
