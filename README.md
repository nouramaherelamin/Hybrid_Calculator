# Hybrid Calculator

A calculator for everyday arithmetic, scientific expressions and unit conversions. It runs in the browser and keeps a local history of recent calculations.

[Live demo](https://nouramaherelamin-hybrid-calculator.vercel.app/) · [Architecture and data flow](ARCHITECTURE.md) · [Automated tests](calculator.test.cjs)

## What to try

| Mode | Example | Result |
| --- | --- | --- |
| Standard | `(2+3)*4` | 20 |
| Scientific, degrees | `2*sin(30)+5^2` | 26 |
| Converter | 500 meters to kilometers | 0.5 km |

The calculator includes memory controls, keyboard input, a live result preview, 20 themes and optional sound. The `%` key calculates the remainder, so `5 % 2` returns 1.

## Engineering highlights

- A custom parser handles operator precedence, nested parentheses and right-associative powers without executing user input as JavaScript.
- The calculation engine and unit converter are independent of the page. Both run in the browser and in Node tests.
- The controller coordinates keyboard and pointer input, rendering and browser storage. It retains up to 50 history entries.

## Run locally

```sh
git clone https://github.com/nouramaherelamin/Hybrid_Calculator.git
cd Hybrid_Calculator
```

Open `index.html` in a browser. No build step or package installation is required. External icon stylesheets need an internet connection.

## Run tests

With Node.js 20 or newer, run the following in the project directory.

```sh
node --test calculator.test.cjs
```

The suite covers expression parsing, error handling, angle modes, unit conversions and controller behavior with a simulated DOM. See the [browser checklist](ARCHITECTURE.md#verification) for manual checks.

## Author

**Noura Maher Elamin** · [LinkedIn](https://www.linkedin.com/in/nouramaherelamin/) · [GitHub](https://github.com/nouramaherelamin)

