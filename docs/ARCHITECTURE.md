# Hybrid Calculator Architecture

Hybrid Calculator is a zero-dependency, client-side web application that runs directly in a browser without a bundler, compiler, or backend server. Three deferred classic scripts load in strict document order so the application works identically over HTTP(S) and when opened directly from a local `file://` URL (avoiding ES module CORS restrictions on local files).

## System Overview

```mermaid
flowchart TD
    Input["Keypad & Keyboard Input"] --> UI["src/scripts/script.js<br/>UI State, Events & Browser APIs"]
    Select["Converter Controls"] --> UI
    UI -->|"Expression & Angle Mode"| Math["src/core/engine.js<br/>Tokenizer · Shunting-Yard · RPN Eval"]
    Math -->|"Structured Result or Error"| UI
    UI -->|"Category, Units & Value"| Units["src/core/units.js<br/>Scale Factors & Temp Offsets"]
    Units -->|"Numeric Result"| UI
    UI --> Screen["Display, Toast & History Drawer"]
    UI <-->|"Preferences, Memory & History"| Storage["Browser localStorage"]
```

## Module Responsibilities

| Path | Responsibility | Example Change |
| :--- | :--- | :--- |
| `index.html` | Application entry point, semantic layout, ARIA roles/labels, and script load order | Add a scientific key with a matching `data-*` attribute. |
| `src/styles/style.css` | Responsive layout, 20 CSS-variable themes, glassmorphism, and focus styles | Adjust keypad breakpoints or add a theme class. |
| `src/core/engine.js` | Pure tokenization, shunting-yard RPN conversion, stack evaluation, factorial, and number formatting | Add a mathematical function and test its domain. |
| `src/core/units.js` | Pure base-unit scale factors (length, weight) and offset-aware temperature conversion | Add a conversion factor and a corresponding display label in the controller. |
| `src/scripts/script.js` | UI state, event delegation, debounced live preview, history, memory, audio, clipboard, and converter controller | Change history retention rules or keyboard shortcut mappings. |
| `assets/hybrid-calculator-icon.svg` | Custom SVG application icon and favicon | Update branding artwork. |
| `tests/calculator.test.cjs` | Automated Node.js unit and simulated-DOM integration tests | Add test cases for new math functions or UI workflows. |
| `docs/screenshots/` | Verified application screenshots across modes and themes | Refresh visuals after UI updates. |

## Execution Flow: Keystroke to Result

1. **Input Capture**: Button clicks (delegated on `.keypad`) or mapped `keydown` events route to `handleButtonClick()`. Global keyboard shortcuts are bypassed while in Converter mode or when an input/select element has focus.
2. **Input Validation**: Character insertions pass through `canAppend()` to block consecutive binary operators, multiple decimal points within a numeric segment, and malformed parentheses.
3. **Debounced Preview & Immediate Evaluation**: Updating the expression triggers `refreshDisplay()`, which formats display symbols (`×`, `÷`, `−`, `√(`) and schedules a debounced `liveEvaluate()` after 140 ms (skipping preview when parentheses are unbalanced). Pressing `=` or `Enter` evaluates immediately using the active angle mode (`deg` or `rad`).
4. **Three-Stage Expression Pipeline**: `CalculatorEngine.safeCompute()` runs `tokenize()` -> `toRPN()` -> `evalRPN()`. For example, `2+3*4` converts to `2 3 4 * +` and evaluates to `14`.
5. **Formatting & Persistence**: Valid results pass through `formatNumber()` (switching to exponential notation above `1e12` or below `1e-6` and stripping trailing zeros). Completed calculations are prepended to `historyData` (capped at 50 entries) and saved to `localStorage`.

## Design Decisions

- **No `eval()` or `new Function()`**: All expressions are parsed and evaluated through a dedicated shunting-yard and stack evaluator, eliminating arbitrary code execution risks and providing structured error messages.
- **Dual Browser / CommonJS Core Modules**: `src/core/engine.js` and `src/core/units.js` wrap their code in an IIFE returning `Object.freeze(...)`. In browsers they bind to the global scope; in Node.js they export via `module.exports`, allowing direct unit testing without a build step.
- **Root `index.html` & Single UI Controller**: Keeping `index.html` at the repository root supports zero-configuration static deployment (Vercel, GitHub Pages) and direct local opening. Keeping UI coordination in `src/scripts/script.js` avoids fragmenting global state across additional classic scripts.

## Contracts & Technical Limits

- `CalculatorEngine.safeCompute(expression, mode)` returns `{ ok: true, value }` or `{ ok: false, message }`. Default `mode` is `'deg'`; pass `'rad'` for radians.
- `UnitConverter.convert(category, from, to, value)` converts length via meters (`m`), weight via kilograms (`kg`), and temperature via Celsius (`c`). Non-finite values throw `TypeError`; unknown categories or units throw `RangeError`.
- Calculations use IEEE 754 JavaScript `Number` precision; display rounding can affect chained calculations.
- The `%` key computes the remainder (`5 % 2 = 1`), not percentage scaling. Unary minus is tokenized as part of a numeric literal, so `-2^2` evaluates to `4`.
- Preferences, memory, and history are stored in browser `localStorage` and cleared if site data is removed. UI icons rely on the Font Awesome 6.5.1 CDN stylesheet.

## Verification

Run the automated test suite from the repository root:

```bash
node --test tests/calculator.test.cjs
```

Tests import `src/core/engine.js` and `src/core/units.js` directly and execute all `<script defer>` files in `index.html` order inside a `node:vm` simulated-DOM context. They verify math evaluation, error handling, unit conversion, startup, parentheses, memory, history persistence, and converter keyboard isolation, but do not test CSS rendering, Web Audio playback, or browser clipboard permissions.

For a live browser smoke test, open `index.html`, evaluate `(2+3)*4` (confirm `20` and history entry), evaluate `2*sin(30)+5^2` in Scientific mode (confirm `26`), and convert `500` meters to kilometers in Converter mode (confirm `0.5`, then swap to confirm `500000`).
