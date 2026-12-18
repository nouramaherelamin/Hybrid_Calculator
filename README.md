<div align="center">

<img src="assets/hybrid-calculator-icon.svg" alt="Hybrid Calculator Icon" width="84" height="84" />

# Hybrid Calculator

**A zero-dependency browser calculator combining standard arithmetic, scientific functions, and unit conversion behind a custom shunting-yard expression engine.**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![Node.js Tests](https://img.shields.io/badge/Node.js-Test%20Runner-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/api/test.html)

[Live Demo](https://nouramaherelamin-hybrid-calculator.vercel.app/) · [Architecture Guide](docs/ARCHITECTURE.md) · [Automated Tests](tests/calculator.test.cjs)

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Problem Statement & Objectives](#problem-statement--objectives)
- [Key Features](#key-features)
- [Application Screenshots](#application-screenshots)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [How the System Works](#how-the-system-works)
- [Core Technical Implementation](#core-technical-implementation)
- [My Role & Contributions](#my-role--contributions)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage Instructions](#usage-instructions)
- [Testing](#testing)
- [Limitations & Future Improvements](#limitations--future-improvements)
- [Author & Contact](#author--contact)

---

## Project Overview

**Hybrid Calculator** is a responsive, client-side web application that unifies three everyday calculation workflows—**Standard Arithmetic**, **Scientific Computation**, and **Unit Conversion**—inside a single interface.

Unlike simple browser calculators that rely on `eval()` or `new Function()`, Hybrid Calculator implements a dedicated expression evaluation engine (`CalculatorEngine`) written in pure JavaScript. It tokenizes input, enforces mathematical operator precedence and associativity via the **shunting-yard algorithm**, evaluates **Reverse Polish Notation (RPN)** on a stack, and returns structured error responses for invalid expressions.

The application requires no build step, bundler, or backend server. It runs directly from a local `index.html` file or any static host (deployed live on [Vercel](https://nouramaherelamin-hybrid-calculator.vercel.app/)) while maintaining an automated test suite powered by Node.js's built-in test runner.

---

## Problem Statement & Objectives

Many lightweight web calculators either execute raw user input through `eval()`—introducing security and error-handling weaknesses—or tightly couple mathematical logic to DOM manipulation, making the core logic difficult to test and maintain.

Hybrid Calculator was engineered around four core objectives:

1. **Safe, Deterministic Expression Parsing**: Evaluate arithmetic and scientific expressions using a custom tokenizer, shunting-yard parser, and stack-based RPN evaluator without ever executing user input as JavaScript.
2. **Clean Separation of Concerns**: Isolate pure mathematical and conversion logic (`src/core/`) from DOM state, browser APIs, and event handling (`src/scripts/`) so domain modules can be tested independently in Node.js.
3. **Zero-Build Portability**: Run directly in any modern browser with zero runtime dependencies and no compilation pipeline.
4. **Responsive, Accessible User Experience**: Provide keyboard shortcuts, persistent user preferences, memory registers, calculation history, and multi-theme support across desktop and mobile viewports.

---

## Key Features

| Category | Implemented Capabilities |
| :--- | :--- |
| **Standard Mode** | Basic arithmetic (`+`, `−`, `×`, `÷`, `%` remainder), decimal validation, smart single-button parentheses `( )` with automatic closing and implicit multiplication, `AC`, backspace, and debounced live result preview (140 ms). |
| **Scientific Mode** | Trigonometric functions (`sin`, `cos`, `tan`) with persisted `DEG`/`RAD` toggle, base-10 logarithm (`log`), natural logarithm (`ln`), square root (`√`), right-associative exponentiation (`x^y`), instant operations (`x²`, `1/x`, `n!` factorial up to `170!`), constants (`π`, `e`), and scientific notation support (`1e-7`, `1e+13`). |
| **Unit Converter** | Real-time conversion across **Length** (8 units: m, km, cm, mm, mile, yard, foot, inch), **Weight** (5 units: kg, g, mg, lb, oz), and **Temperature** (3 units: Celsius, Fahrenheit, Kelvin) with one-click unit swapping. |
| **Memory Registers** | Full calculator memory (`MC`, `MR`, `M+`, `M−`, `MS`) with visual `M` indicator on the display and persistence in `localStorage`. |
| **Calculation History** | Slide-out history drawer storing up to 50 recent calculations in `localStorage` with HTML escaping, click-to-reuse results (including scientific notation), and one-click clear. |
| **Personalization & UX** | 20 selectable CSS-variable themes (`theme1`–`theme20`), synthesized Web Audio API key-click feedback with mute toggle, one-click copy-to-clipboard with toast notification, full keyboard input support, ARIA roles/labels, and responsive layouts (`<= 480px` and `>= 768px`). |

---

## Application Screenshots

All screenshots below were captured from the live running application in Chrome.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/standard-mode.png" alt="Standard Mode showing live preview of (2+3)×4 = 20" width="100%" />
      <br />
      <sub><strong>Standard Mode</strong> — Live debounced preview, smart parentheses, and memory controls.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/scientific-mode.png" alt="Scientific Mode showing 2×sin(30)+5^2 = 26 in DEG mode" width="100%" />
      <br />
      <sub><strong>Scientific Mode</strong> — Trigonometric functions (DEG/RAD), powers, logs, roots, and constants.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/unit-converter.png" alt="Unit Converter converting 500 Meters to 0.5 Kilometers" width="100%" />
      <br />
      <sub><strong>Unit Converter</strong> — Real-time length, weight, and temperature conversion with one-click swap.</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/history-drawer.png" alt="History drawer open alongside emerald dark theme" width="100%" />
      <br />
      <sub><strong>History Drawer &amp; Themes</strong> — Persisted calculation history (click to reuse) on an alternate theme.</sub>
    </td>
  </tr>
</table>

---

## Technology Stack

| Technology | Role in Project |
| :--- | :--- |
| **HTML5** | Semantic structure (`<aside>` history drawer), accessible ARIA attributes (`role="tablist"`, `role="tab"`, `aria-selected`, `role="group"`, `aria-label`), and `data-*` button bindings. |
| **CSS3** | Custom properties (`:root` and 20 theme classes), CSS Grid and Flexbox layouts, glassmorphism (`backdrop-filter`), animated gradient backgrounds, `:focus-visible` outlines, and responsive media queries. |
| **Vanilla JavaScript (ES6+)** | Custom expression engine, unit conversion module, DOM controller, event delegation, debounced evaluation, and dual browser-global / CommonJS module exports. |
| **Browser Web APIs** | `localStorage` (persisting theme, sound, angle mode, active mode, memory, and history), **Web Audio API** (synthesized click audio), and **Clipboard API** (with `document.execCommand` fallback). |
| **Font Awesome 6.5.1** | External icon stylesheet loaded via CDN for UI action icons and footer links. |
| **Node.js Test Runner (`node:test`)** | Built-in zero-dependency testing (`node:test`, `node:assert/strict`, `node:vm`) for unit and simulated-DOM integration tests (Node.js 20+). |

---

## System Architecture

Hybrid Calculator uses a layered client-side architecture loaded via three deferred classic scripts in strict dependency order (`engine.js` -> `units.js` -> `script.js`). Pure calculation modules have zero DOM dependencies and expose frozen public APIs, while the UI controller mediates between user events, calculation modules, and browser APIs.

```mermaid
flowchart TD
    Input["Keypad & Keyboard Input"] --> Controller["src/scripts/script.js<br/>UI State, Events & Browser APIs"]
    ConverterUI["Converter Controls"] --> Controller
    Controller -->|"Expression & Angle Mode"| Engine["src/core/engine.js<br/>Tokenizer · Shunting-Yard · RPN Eval"]
    Engine -->|"Structured Result / Error"| Controller
    Controller -->|"Category, Units & Value"| Units["src/core/units.js<br/>Scale Factors & Temp Offsets"]
    Units -->|"Numeric Result"| Controller
    Controller --> Display["Display, Toast & History Drawer"]
    Controller <-->|"Preferences, Memory & History"| Storage["Browser localStorage"]
```

For detailed module contracts, design decisions, precision notes, and verification guidelines, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## How the System Works

1. **Input Capture & Validation**: Clicking a keypad button (via delegated listeners on `.keypad`) or pressing a mapped keyboard key routes to `handleButtonClick()`. Character insertions pass through `canAppend()` to prevent invalid sequences such as consecutive operators, duplicate decimal points within a number segment, or malformed parentheses.
2. **Live Preview & Evaluation**: Updating the expression triggers `refreshDisplay()`, which formats display operators (`×`, `÷`, `−`, `√(`) and schedules a debounced `liveEvaluate()` after 140 ms (skipping preview when parentheses are unbalanced). Pressing `=` or `Enter` evaluates immediately.
3. **Three-Stage Expression Pipeline**: `CalculatorEngine.safeCompute(expression, angleMode)` executes `tokenize()` -> `toRPN()` -> `evalRPN()`, returning `{ ok: true, value }` or `{ ok: false, message }`.
4. **Formatting & Persistence**: Valid results are formatted via `formatNumber()` (switching to exponential notation above `1e12` or below `1e-6` and stripping trailing zeros). Completed calculations are prepended to `historyData` (capped at 50 entries) and saved to `localStorage`.
5. **Unit Conversion Mode**: Switching to Converter mode hides the keypad, isolates global keyboard shortcuts so native `<input>` editing works unimpeded, and computes conversions live via `UnitConverter.convert()`.

---

## Core Technical Implementation

### 1. Safe Expression Engine (`src/core/engine.js`)
- **Tokenizer**: Strips whitespace, normalizes display symbols (`×`, `÷`, `−`), recognizes unary minus at expression start or after operators/`(`, parses scientific notation literals (`[eE][+-]?\d+`), and extracts function identifiers (`sin`, `cos`, `tan`, `log`, `ln`, `sqrt`).
- **Shunting-Yard Parser (`toRPN`)**: Converts infix tokens to Reverse Polish Notation respecting precedence and associativity:

| Operator | Precedence | Associativity | Behavior |
| :--- | :---: | :--- | :--- |
| `+`, `-` | 1 | Left | Addition, subtraction |
| `*`, `/`, `%` | 2 | Left | Multiplication, division, remainder |
| `^` | 4 | Right | Exponentiation (e.g., `2^3^2` = `512`) |

- **Stack Evaluator (`evalRPN`)**: Enforces domain validation (division by zero, negative square roots, non-finite results), converts degrees to radians when `angleMode === 'deg'`, and normalizes `-0` to `0`.
- **Factorial Guard**: `factorial(n)` validates non-negative integers and enforces `n <= 170` to prevent IEEE 754 `Infinity` overflow.

### 2. Base-Unit & Offset Converter (`src/core/units.js`)
- **Linear Conversions**: Length converts through meters (`m`) and weight converts through kilograms (`kg`) using exact factor lookup tables in `UNIT_DATA`.
- **Temperature Conversions**: Offset-aware conversions route through Celsius (`c`) for `c`, `f`, and `k`.
- **Strict Validation**: Throws `TypeError` for non-finite values and `RangeError` for unknown categories or units.

### 3. Dual-Environment Module Design
Both `src/core/engine.js` and `src/core/units.js` wrap their implementation in an IIFE returning `Object.freeze(...)`, attaching to the global scope in browsers while exporting via CommonJS (`if (typeof module !== 'undefined') module.exports = ...`) for direct `require()` calls in Node.js tests.

### 4. Browser APIs & Resilient UX (`src/scripts/script.js`)
- **Synthesized Click Audio**: Generates a subtle 620 Hz sine wave with exponential gain decay via `AudioContext`, gracefully ignoring autoplay restrictions.
- **Clipboard Fallback**: Uses `navigator.clipboard.writeText()` with an offscreen `<textarea>` + `document.execCommand('copy')` fallback and toast feedback.
- **XSS-Safe History Rendering**: Escapes HTML entities (`escapeHtml`) before rendering stored expressions and results into the history drawer.

---

## My Role & Contributions

This project was designed, implemented, and documented end-to-end by **Noura Maher Elamin**. Key demonstrable technical contributions across the repository include:

- **Custom Expression Engine (`src/core/engine.js`)**: Architected and implemented the tokenizer, shunting-yard infix-to-RPN converter, stack evaluator, scientific notation parser, number formatter, and factorial domain guards without external math libraries or `eval()`.
- **Unit Conversion Engine (`src/core/units.js`)**: Designed the base-unit factor tables and offset-aware temperature conversion logic with strict input/unit validation.
- **Application Controller & State Management (`src/scripts/script.js`)**: Built the interactive controller managing Standard, Scientific, and Converter modes, smart parentheses insertion, debounced live previews, memory registers, persisted history, keyboard shortcut routing with converter input isolation, Web Audio click synthesis, and clipboard integration.
- **Responsive Multi-Theme Interface (`index.html`, `src/styles/style.css`, `assets/hybrid-calculator-icon.svg`)**: Authored semantic, ARIA-labeled markup, 20 CSS-variable themes with glassmorphism styling, responsive breakpoints, and a custom SVG application icon.
- **Automated Testing & Architecture Documentation (`tests/calculator.test.cjs`, `docs/ARCHITECTURE.md`)**: Wrote 16 automated unit and simulated-DOM startup/integration tests using Node.js's built-in test runner and documented module contracts, design decisions, and verification procedures.

---

## Project Structure

```text
Hybrid_Calculator/
├── .gitignore                           # Ignored OS, IDE, log, and local environment files
├── index.html                           # Application entry point, semantic markup & script order
├── README.md                            # Project overview, visual showcase & setup guide
├── assets/
│   └── hybrid-calculator-icon.svg       # Custom SVG application icon & favicon
├── docs/
│   ├── ARCHITECTURE.md                  # Module contracts, data flow & verification guide
│   └── screenshots/
│       ├── standard-mode.png            # Standard mode with live preview & memory controls
│       ├── scientific-mode.png          # Scientific mode with trig, logs, powers & constants
│       ├── unit-converter.png           # Unit converter mode (Length, Weight, Temperature)
│       └── history-drawer.png           # Slide-out calculation history on alternate theme
├── src/
│   ├── core/
│   │   ├── engine.js                    # Pure expression parser, evaluator, formatter & factorial
│   │   └── units.js                     # Pure length, weight & temperature conversion logic
│   ├── scripts/
│   │   └── script.js                    # UI controller, DOM events, localStorage, audio & history
│   └── styles/
│       └── style.css                    # Responsive layout, 20 themes & component styling
└── tests/
    └── calculator.test.cjs              # Automated engine, converter & simulated-DOM tests
```

---

## Installation & Setup

### Prerequisites
- Any modern web browser (Chrome, Firefox, Edge, Safari) to run the application.
- **Node.js 20+** (only required to execute the automated test suite).

### Clone & Run Locally

```bash
git clone https://github.com/nouramaherelamin/Hybrid_Calculator.git
cd Hybrid_Calculator
```

Open `index.html` directly in your browser. No `npm install`, bundler, server, or environment variables are required.

---

## Usage Instructions

### Switching Modes
Use the mode tabs at the top of the calculator to switch between **Standard**, **Scientific**, and **Converter**. Your active mode, theme, angle mode (`DEG`/`RAD`), sound toggle, memory value, and history persist automatically in `localStorage`.

### Example Expressions

```text
2 + 3 * 4              -> 14
(2 + 3) * 4            -> 20
2 ^ 3 ^ 2              -> 512   (right-associative exponentiation)
2 * sin(30) + 5 ^ 2    -> 26    (DEG mode)
sqrt(9) + log(100)     -> 5
5 % 2                  -> 1     (% computes remainder)
1e-7 * 2               -> 2e-7  (scientific notation supported)
```

> **Note on Operator Semantics**: The `%` key computes the **remainder** (`5 % 2 = 1`), not percentage scaling. Unary minus binds as part of a numeric literal, so `-2^2` evaluates to `4`.

### Keyboard Shortcuts (Standard & Scientific Modes)

| Key | Action |
| :--- | :--- |
| `0`–`9`, `.` | Enter digits and decimal point |
| `+`, `-`, `*`, `/`, `%`, `^` | Insert arithmetic and power operators |
| `(` | Smart parentheses (opens, closes, or inserts implicit `*(`) |
| `Enter` | Evaluate expression (`=`) |
| `Backspace` | Delete last character |
| `Escape` | Clear expression (`AC`) |

*Keyboard shortcuts are automatically bypassed while in Converter mode or when an input field has focus.*

---

## Testing

Run the automated test suite from the repository root:

```bash
node --test tests/calculator.test.cjs
```

### What Is Covered (16 Tests)
- **Expression Engine**: Operator precedence, parentheses, right-associative powers (`2^3^2`), unary minus, remainder, trigonometric functions in `DEG` and `RAD` modes, `sqrt` and `log`, scientific notation (`1e-7`, `1e+13`), and round-trip reuse of formatted results.
- **Error & Domain Handling**: Division by zero, negative square roots, malformed decimals, trailing operators, unbalanced parentheses, `log(0)`, overflow (`1e999`), and factorial domain bounds (`0!`, `5!`, negative/non-integer/`> 170`).
- **Unit Converter**: Length and weight factors, unknown unit rejection, and Celsius/Fahrenheit/Kelvin offset conversions.
- **Simulated-DOM Integration**: Loads all `<script defer>` files in exact `index.html` order inside a Node `vm` context to verify page startup, smart parentheses, evaluation, `localStorage` history/memory persistence, converter calculation, and converter keyboard isolation.

### Manual Browser Smoke Test
To verify live browser rendering, audio, and clipboard behavior:
1. Open `index.html` in a browser.
2. Enter `(2+3)*4` and press `=` — confirm result is `20` and appears in History.
3. Switch to **Converter**, select **Length** (`Meters` -> `Kilometers`), enter `500` — confirm `0.5`, click Swap, and confirm `500000`.

---

## Limitations & Future Improvements

### Current Scope & Limitations
- **Floating-Point Precision**: Calculations use standard IEEE 754 JavaScript `Number` values; display rounding may affect chained calculations. This is a client-side educational and portfolio application, not intended for regulated financial or engineering calculations.
- **Local Storage Only**: Preferences, memory, and history are stored locally in the browser and cleared if site data is removed.
- **External Icon Assets**: Icons rely on the Font Awesome 6.5.1 CDN stylesheet, so icon glyphs require network access on first load.
- **Theme Duplication Note**: In `src/styles/style.css`, themes `theme9`–`theme12` currently reuse the color palettes of `theme1`–`theme4` without custom `--shadow`/`--glow` overrides.
- **Automated Test Scope**: Node.js tests validate logic and controller state via a simulated DOM but do not test CSS rendering, Web Audio playback, or browser clipboard permissions.

### Planned Improvements
- Automated browser smoke tests in CI.
- Distinct palettes for `theme9`–`theme12`.
- Searchable calculation history with formatted timestamps.
- Additional unit conversion categories (e.g., volume, area, speed, time).
- User-configurable decimal precision settings.

---

## Author & Contact

<div align="center">

**Noura Maher Elamin**

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Profile-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/nouramaherelamin/)

[![GitHub](https://img.shields.io/badge/GitHub-Profile-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/nouramaherelamin)

</div>
