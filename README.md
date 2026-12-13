# Hybrid Calculator

<div align="center">
<h3>A maintainable browser calculator for arithmetic, scientific functions, and unit conversion</h3>
<p><a href="https://nouramaherelamin-hybrid-calculator.vercel.app/">Live Demo</a> · <a href="ARCHITECTURE.md">Architecture</a> · <a href="calculator.test.cjs">Tests</a></p>
</div>

## Overview

Hybrid Calculator is a responsive client-side application that combines standard arithmetic, scientific calculations, memory, calculation history, themes, keyboard input, and a unit converter in one interface.

The project includes a custom expression engine. It tokenizes user input, applies operator precedence with the shunting-yard algorithm, evaluates Reverse Polish Notation with a stack, and returns controlled errors for invalid expressions. It never executes user input as JavaScript.

## What the application provides

| Area | Capabilities |
| --- | --- |
| Standard mode | Arithmetic, decimals, remainder, and parentheses |
| Scientific mode | sin, cos, tan, log, ln, sqrt, powers, square, reciprocal, factorial, constants, DEG/RAD |
| Converter | Length, weight, and temperature with unit swapping |
| Personalization | Twenty themes, sound preference, angle mode, memory, and local history |
| Interaction | Responsive layout, keyboard shortcuts, pointer controls, copy result, and accessible labels |

## Architecture

~~~mermaid
flowchart TD
    A[User input] --> B[script.js controller]
    B --> C[CalculatorEngine]
    B --> D[UnitConverter]
    C --> E[Display and history]
    D --> E
    B <--> F[localStorage]
~~~

| File | Responsibility |
| --- | --- |
| index.html | Semantic page structure and controls |
| style.css | Layout, responsive behavior, themes, and component styling |
| script.js | UI state, events, rendering, storage, audio, and history |
| engine.js | Tokenization, precedence, evaluation, validation, formatting, and factorial |
| units.js | Length, weight, and temperature rules |
| calculator.test.cjs | Automated engine, converter, and controller tests |
| ARCHITECTURE.md | Detailed contracts, limits, and browser verification checklist |

## Example calculations

~~~text
2 + 3 * 4              → 14
(2 + 3) * 4            → 20
2 * sin(30) + 5^2      → 26  (DEG mode)
1e-7 * 2               → 2e-7
~~~

The percent key represents the remainder operation. For example, 5 % 2 returns 1.

## Run locally

Requirements are a modern browser and Node.js 20 or newer for tests.

~~~bash
git clone https://github.com/nouramaherelamin/Hybrid_Calculator.git
cd Hybrid_Calculator
~~~

Open index.html in a browser. There is no package installation, bundler, or server requirement.

Run the automated suite with:

~~~bash
node --test calculator.test.cjs
~~~

The tests cover precedence, parentheses, scientific notation, angle modes, invalid input, factorial boundaries, conversions, history, memory, and converter keyboard behavior.

## Scope and roadmap

This is a client-side educational and portfolio project. It does not send calculations to a server or provide regulated calculations. JavaScript Number values are used, so visible precision is limited by formatting.

Planned improvements include browser smoke tests in CI, searchable history with timestamps, more conversion categories, and configurable precision.

## Author

**Noura Maher Elamin**  
Data analysis · Machine learning · Front-end applications

[LinkedIn](https://www.linkedin.com/in/nouramaherelamin/) · [GitHub](https://github.com/nouramaherelamin) · [Live Demo](https://nouramaherelamin-hybrid-calculator.vercel.app/)
