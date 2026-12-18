# Hybrid Calculator architecture

The calculator runs in a browser. Three deferred scripts load in document order. Classic scripts keep the app usable from a local file without a bundler or a development server.

```mermaid
flowchart TD
    Input["Keypad and keyboard"] --> UI["src/scripts/script.js · state and events"]
    Select["Converter controls"] --> UI
    UI -->|Expression and angle mode| Math["src/core/engine.js · expression evaluation"]
    Math -->|Value or error| UI
    UI -->|Category, units and value| Units["src/core/units.js · conversion"]
    Units -->|Numeric result| UI
    UI --> Screen["Display and history panel"]
    UI <-->|Preferences, memory and history| Storage["Browser localStorage"]
```

## Where changes belong

| File | Responsibility | Example change |
| --- | --- | --- |
| `index.html` | Controls, accessible names and script order | Add a scientific key with a matching data attribute. |
| `src/styles/style.css` | Layout, responsive behavior and theme colors | Adjust the keypad at narrow widths. |
| `src/core/engine.js` | Tokenization, operator precedence, evaluation, factorial and formatting | Implement a function and test its domain. |
| `src/core/units.js` | Scale factors and temperature offsets | Add a factor and a corresponding display label in the controller. |
| `src/scripts/script.js` | UI state, events, browser APIs and rendering | Change when results enter history. |
| `assets/hybrid-calculator-icon.svg` | Application vector icon | Update favicon or branding artwork. |
| `tests/calculator.test.cjs` | Automated engine, converter and controller tests | Add test cases for new math functions or UI flows. |

## From a keystroke to a result

1. A button or keyboard event updates the expression. Converter fields keep their native input behavior.
2. The controller schedules a preview after 140 ms. Pressing equals evaluates immediately using the current angle mode.
3. The engine converts infix tokens to reverse Polish notation using the shunting-yard algorithm. A stack evaluates the result. For example, `2+3*4` becomes `2 3 4 * +` and returns `14`.
4. The controller formats the result and stores up to 50 history entries. Selecting an entry reuses the displayed result, including scientific notation.

## Contracts and limits

- `CalculatorEngine.safeCompute(expression, mode)` returns `{ ok: true, value }` or `{ ok: false, message }`. The default is degrees. Use `rad` for radians.
- `UnitConverter.convert(category, from, to, value)` converts length through meters, weight through kilograms and temperature through Celsius. Invalid units or nonfinite inputs throw.
- Calculations use JavaScript numbers. Display rounding can affect chained calculations. The percent key computes the remainder. Unary minus is part of a numeric literal, so `-2^2` evaluates to `4`.
- History and preferences are local to the browser. Clearing site data removes them. File URL storage behavior varies by browser. Icons use external stylesheets.

## Verification

Run `node --test tests/calculator.test.cjs` from the repository root. Tests load the math modules directly and exercise the controller using a small simulated DOM. They do not validate browser rendering, clipboard permissions or audio.

For a browser smoke test, open `index.html`, enter `(2+3)*4`, check that the result is 20, then enter 500 in the converter with meters and kilometers selected. Confirm 0.5, swap the units and check 500000.
