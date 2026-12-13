'use strict';

const CalculatorEngine = (() => {
    /** Whether a char is a binary operator */
    const isOp = c => ['+', '-', '*', '/', '%', '^'].includes(c);

    /** Replace display-friendly symbols with parsable ones */
    function sanitizeForParse(s) {
        return s.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    }

    /* ---------- Parser (Tokenizer + Shunting-Yard + RPN Eval) ---------- */

    /** Tokenize numeric literals, operators, parentheses, and function names. Support unary minus. */
    function tokenize(input) {
        const s = sanitizeForParse(input).replace(/\s+/g, '');
        const tokens = [];
        let i = 0;

        while (i < s.length) {
            const ch = s[i];

            if (/\d|\./.test(ch) || (ch === '-' && (i === 0 || isOp(s[i - 1]) || s[i - 1] === '('))) {
                let numStr = '';
                if (ch === '-') {
                    numStr += '-';
                    i++;
                }
                let hasDot = false;
                while (i < s.length && (/\d/.test(s[i]) || (!hasDot && s[i] === '.'))) {
                    if (s[i] === '.') hasDot = true;
                    numStr += s[i];
                    i++;
                }
                if (numStr === '-' || numStr === '.' || numStr === '-.') {
                    throw new Error('Invalid number');
                }
                // Reuse results displayed in scientific notation.
                const exponent = s.slice(i).match(/^[eE][+-]?\d+/);
                if (exponent) {
                    numStr += exponent[0];
                    i += exponent[0].length;
                }
                const value = Number(numStr);
                if (!Number.isFinite(value)) throw new Error('Invalid number');
                tokens.push({ type: 'num', value });
                continue;
            }

            if (isOp(ch)) {
                tokens.push({ type: 'op', value: ch });
                i++;
                continue;
            }

            if (ch === '(' || ch === ')') {
                tokens.push({ type: 'paren', value: ch });
                i++;
                continue;
            }

            if (/[a-zA-Z]/.test(ch)) {
                let name = '';
                while (i < s.length && /[a-zA-Z]/.test(s[i])) {
                    name += s[i];
                    i++;
                }
                tokens.push({ type: 'func', value: name });
                continue;
            }

            throw new Error('Invalid character');
        }
        return tokens;
    }

    /** Convert infix tokens to RPN using shunting-yard algorithm */
    function toRPN(tokens) {
        const output = [];
        const stack = [];

        const prec = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '^': 4 };
        const leftAssoc = { '+': true, '-': true, '*': true, '/': true, '%': true, '^': false };

        for (const t of tokens) {
            if (t.type === 'num') {
                output.push(t);
            } else if (t.type === 'func') {
                stack.push(t);
            } else if (t.type === 'op') {
                while (stack.length) {
                    const top = stack[stack.length - 1];
                    if (top.type === 'func') {
                        output.push(stack.pop());
                        continue;
                    }
                    if (top.type === 'op' &&
                        ((leftAssoc[t.value] && prec[t.value] <= prec[top.value]) ||
                            (!leftAssoc[t.value] && prec[t.value] < prec[top.value]))) {
                        output.push(stack.pop());
                    } else break;
                }
                stack.push(t);
            } else if (t.type === 'paren' && t.value === '(') {
                stack.push(t);
            } else if (t.type === 'paren' && t.value === ')') {
                let foundLeft = false;
                while (stack.length) {
                    const x = stack.pop();
                    if (x.type === 'paren' && x.value === '(') {
                        foundLeft = true;
                        break;
                    }
                    output.push(x);
                }
                if (!foundLeft) throw new Error('Mismatched parentheses');
                if (stack.length && stack[stack.length - 1].type === 'func') {
                    output.push(stack.pop());
                }
            }
        }

        while (stack.length) {
            const x = stack.pop();
            if (x.type === 'paren') throw new Error('Mismatched parentheses');
            output.push(x);
        }
        return output;
    }

    function toRad(v, angleMode) {
        return angleMode === 'deg' ? (v * Math.PI) / 180 : v;
    }

    /** Evaluate RPN stack safely */
    function evalRPN(rpn, angleMode) {
        const st = [];
        for (const t of rpn) {
            if (t.type === 'num') {
                st.push(t.value);
            } else if (t.type === 'func') {
                const a = st.pop();
                if (a === undefined) throw new Error('Invalid expression');
                let res;
                switch (t.value) {
                    case 'sin': res = Math.sin(toRad(a, angleMode)); break;
                    case 'cos': res = Math.cos(toRad(a, angleMode)); break;
                    case 'tan': res = Math.tan(toRad(a, angleMode)); break;
                    case 'log': res = Math.log10(a); break;
                    case 'ln': res = Math.log(a); break;
                    case 'sqrt':
                        if (a < 0) throw new Error('Invalid input');
                        res = Math.sqrt(a);
                        break;
                    default: throw new Error('Unknown function');
                }
                if (!Number.isFinite(res)) throw new Error('Invalid result');
                st.push(res);
            } else if (t.type === 'op') {
                const b = st.pop();
                const a = st.pop();
                if (a === undefined || b === undefined) throw new Error('Invalid expression');

                let res;
                switch (t.value) {
                    case '+': res = a + b; break;
                    case '-': res = a - b; break;
                    case '*': res = a * b; break;
                    case '/':
                        if (b === 0) throw new Error('Division by zero');
                        res = a / b;
                        break;
                    case '%': res = a % b; break;
                    case '^': res = Math.pow(a, b); break;
                    default: throw new Error('Unknown operator');
                }
                if (!Number.isFinite(res)) throw new Error('Invalid result');
                st.push(res);
            }
        }
        if (st.length !== 1) throw new Error('Invalid expression');
        const out = st[0];
        return Object.is(out, -0) ? 0 : out;
    }

    /** Try to compute expression; returns { ok, value|message } */
    function safeCompute(input, angleMode = 'deg') {
        try {
            const tokens = tokenize(input);
            const rpn = toRPN(tokens);
            const value = evalRPN(rpn, angleMode);
            if (!Number.isFinite(value)) throw new Error('Invalid result');
            return { ok: true, value };
        } catch (e) {
            return { ok: false, message: e.message || 'Invalid expression' };
        }
    }

    /** Format number with max precision while avoiding trailing zeros */
    function formatNumber(n, precision = 12) {
        const str = Math.abs(n) > 1e12 || (Math.abs(n) < 1e-6 && n !== 0)
            ? n.toExponential(6)
            : n.toFixed(precision);
        return str.replace(/\.?0+($|e)/, '$1');
    }

    function factorial(n) {
        if (n < 0 || !Number.isInteger(n)) throw new Error('Invalid input');
        if (n > 170) throw new Error('Too large');
        let r = 1;
        for (let i = 2; i <= n; i++) r *= i;
        return r;
    }

    return Object.freeze({ isOp, sanitizeForParse, safeCompute, formatNumber, factorial });
})();

if (typeof module !== 'undefined') module.exports = CalculatorEngine;
