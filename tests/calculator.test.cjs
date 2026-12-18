const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { safeCompute, factorial, formatNumber } = require('../src/core/engine.js');
const { convert } = require('../src/core/units.js');

function near(actual, expected) {
    assert.ok(Math.abs(actual - expected) < 1e-10, actual + ' != ' + expected);
}

for (const [expression, expected, mode] of [
    ['2+3*4', 14], ['(2+3)*4', 20], ['2^3^2', 512], ['-3+2', -1],
    ['5%2', 1], ['2*sin(30)+5^2', 26], ['sin(1.5707963267948966)', 1, 'rad'],
    ['sqrt(9)+log(100)', 5], ['1e-7*2', 2e-7], ['1e+13/10', 1e12]
]) {
    test(expression, () => near(safeCompute(expression, mode).value, expected));
}

test('invalid expressions return a message', () => {
    for (const input of ['1/0', 'sqrt(-1)', '1..2', '1+', '(2', 'log(0)', '1/(1/0)', '1e999']) {
        const result = safeCompute(input);
        assert.equal(result.ok, false, input);
        assert.ok(result.message);
    }
});
test('factorial domain', () => {
    assert.equal(factorial(0), 1);
    assert.equal(factorial(5), 120);
    for (const n of [-1, 2.5, 171]) assert.throws(() => factorial(n));
});
test('reuse formatted results', () => {
    for (const n of [0, 1e-8, 1e14]) assert.equal(safeCompute(formatNumber(n)).value, n);
});
test('length and weight', () => {
    near(convert('length','mile','m',1), 1609.344);
    near(convert('weight','lb','kg',1), 0.45359237);
    assert.throws(() => convert('length','kg','cm',1));
});
test('temperature offsets', () => {
    near(convert('temperature','c','f',0), 32);
    near(convert('temperature','f','k',212), 373.15);
    near(convert('temperature','k','c',0), -273.15);
});

// Load the actual scripts in HTML order with a minimal DOM and memory-only storage.
test('page startup, parentheses, history, memory and converter keyboard handling', () => {
    const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
    const html = read('index.html');
    const handlers = {};
    const store = new Map();
    const fields = {};
    const field = id => fields[id] ??= {
        style: {}, classList: {toggle() {}, add() {}, remove() {}},
        querySelectorAll: () => [], addEventListener() {}, appendChild() {},
        value: id === 'conv-category' ? 'length' : ''
    };
    const context = vm.createContext({
        document: {getElementById: field, querySelector: field, querySelectorAll: () => [],
            createElement: field, body: field('body')},
        window: {addEventListener: (key, fn) => { handlers[key] = fn; }},
        localStorage: {getItem: k => store.get(k) ?? null, setItem: (k,v) => store.set(k,v)},
        clearTimeout() {}, setTimeout() {}
    });
    for (const [,name] of html.matchAll(/<script defer src="([^"]+)"/g)) {
        vm.runInContext(read(name), context, {filename: name});
    }
    const run = code => vm.runInContext(code, context);
    run('handleParentheses()');
    assert.equal(fields.expression.textContent, '(');
    run("handleButtonClick({dataset:{value:'5'}}); handleParentheses(); handleButtonClick({dataset:{action:'equals'}})");
    assert.equal(fields.result.textContent, '5');
    assert.equal(JSON.parse(store.get('calc_history'))[0].result, '5');
    run("handleMemory('ms')");
    assert.equal(store.get('calc_memory'), '5');
    run("setMode('converter'); keyMap['7'] = {dataset:{value:'7'}}");
    handlers.keydown({key:'7', preventDefault: () => assert.fail('converter key intercepted')});
    fields['conv-input'].value = '500';
    run('runConversion()');
    assert.equal(fields['conv-output'].textContent, '0.5');
});
