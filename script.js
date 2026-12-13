/* --- Hybrid Calculator: Standard + Scientific + Converter + History + Memory --- */

/* ---------- Helpers ---------- */

/** Debounce utility */
function debounce(fn, wait = 120) {
    let t;
    return (...args) => {
        clearTimeout(t);
        t = setTimeout(() => fn.apply(null, args), wait);
    };
}

const { isOp, sanitizeForParse, formatNumber, factorial } = CalculatorEngine;
const { convert, UNIT_DATA } = UnitConverter;
const safeCompute = input => CalculatorEngine.safeCompute(input, angleMode);

/* ---------- DOM Refs ---------- */
const exprEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const themeBtn = document.getElementById('theme-btn');
const soundBtn = document.getElementById('sound-btn');
const historyBtn = document.getElementById('history-btn');
const historyPanel = document.getElementById('history-panel');
const historyOverlay = document.getElementById('history-overlay');
const historyList = document.getElementById('history-list');
const historyClearBtn = document.getElementById('history-clear');
const historyCloseBtn = document.getElementById('history-close');
const copyBtn = document.getElementById('copy-btn');
const toastEl = document.getElementById('toast');
const memoryIndicator = document.getElementById('memory-indicator');
const angleToggleBtn = document.getElementById('angle-toggle');
const keypad = document.querySelector('.keypad');
const modeTabs = document.querySelector('.mode-tabs');
const sciRow = document.querySelector('.sci-row');
const memRow = document.querySelector('.mem-row');
const mainKeys = document.querySelector('.main-keys');
const converterPanel = document.querySelector('.converter-panel');
const displayContainer = document.querySelector('.display-container');
const convCategory = document.getElementById('conv-category');
const convFrom = document.getElementById('conv-from');
const convTo = document.getElementById('conv-to');
const convInput = document.getElementById('conv-input');
const convOutput = document.getElementById('conv-output');
const convSwapBtn = document.getElementById('conv-swap');
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------- State ---------- */
let expr = '0';
let currentTheme = parseInt(localStorage.getItem('calc_theme'), 10) || 1;
let soundOn = localStorage.getItem('calc_sound') !== 'false';
let angleMode = localStorage.getItem('calc_angle_mode') === 'rad' ? 'rad' : 'deg';
let memoryValue = parseFloat(localStorage.getItem('calc_memory')) || 0;
let historyData = [];
try {
    historyData = JSON.parse(localStorage.getItem('calc_history') || '[]');
    if (!Array.isArray(historyData)) historyData = [];
} catch (e) {
    historyData = [];
}

const CONST_VALUES = {
    pi: String(Math.PI),
    e: String(Math.E)
};

/* ---------- Display Utilities ---------- */

/** Update the expression display text. */
function setExpressionDisplay(text) {
    exprEl.textContent = text || '0';
}

/** Update result display and optionally animate 3D reveal. */
function setResultDisplay(text, animate = false) {
    resultEl.textContent = text;
    if (animate) {
        resultEl.classList.remove('revealed');
        void resultEl.offsetWidth;
        resultEl.classList.add('revealed');
    }
}

/** Refresh expression + live result together */
function refreshDisplay() {
    setExpressionDisplay(prettifyForDisplay(expr));
    liveEvaluate();
}

/* ---------- Input Sanitation ---------- */

/** Pretty-print for display (convert * and / to × ÷, normalize minus, prettify functions) */
function prettifyForDisplay(s) {
    return s
        .replace(/\*/g, '×')
        .replace(/\//g, '÷')
        .replace(/sqrt\(/g, '√(')
        .replace(/-/g, '−');
}

/**
 * Validates if a character can be appended to the expression.
 */
function canAppend(char) {
    const s = expr;
    const last = s.trim().slice(-1);

    // Rule 1: Cannot start with an operator (except unary minus)
    if (s === '0' && isOp(char) && char !== '-') return false;

    // Rule 2: No double operators
    if (isOp(last) && isOp(char)) return false;

    // Rule 3: No multiple decimals in a single number
    if (char === '.') {
        const seg = s.split(/[\+\-\*\/\^\(\)]/).pop();
        if (seg.includes('.')) return false;
    }

    // Rule 4: Cannot place a '%' after an operator
    if (char === '%' && isOp(last)) return false;

    // Rule 5: Cannot place a '(' after a number or decimal
    if (char === '(' && /[0-9.]/.test(last)) return false;

    // Rule 6: Cannot place a ')' after an operator or an opening parenthesis
    if (char === ')' && (isOp(last) || last === '(')) return false;

    return true;
}

/* ---------- Real-time evaluation (debounced) ---------- */
const liveEvaluate = debounce(() => {
    const sanitized = sanitizeForParse(expr);
    const open = (sanitized.match(/\(/g) || []).length;
    const close = (sanitized.match(/\)/g) || []).length;
    if (open !== close) {
        setResultDisplay('—');
        return;
    }

    const res = safeCompute(sanitized);
    if (res.ok) {
        setResultDisplay(formatNumber(res.value, 12));
    } else {
        setResultDisplay('—');
    }
}, 140);

/* ---------- Function / constant / instant-op insertion ---------- */

function insertFunction(name) {
    const last = expr.trim().slice(-1);
    if (expr === '0') expr = '';
    else if (/[0-9.)]/.test(last)) expr += '*';
    expr += name + '(';
    refreshDisplay();
}

function insertConstant(valueStr) {
    const last = expr.trim().slice(-1);
    if (expr === '0') {
        expr = valueStr;
    } else if (/[0-9.)]/.test(last)) {
        expr += '*' + valueStr;
    } else {
        expr += valueStr;
    }
    refreshDisplay();
}

function applyInstant(type) {
    const res = safeCompute(expr);
    if (!res.ok) {
        setResultDisplay('Error');
        return;
    }
    let val = res.value;
    try {
        switch (type) {
            case 'square': val = val * val; break;
            case 'reciprocal':
                if (val === 0) throw new Error('Division by zero');
                val = 1 / val;
                break;
            case 'factorial': val = factorial(val); break;
        }
    } catch (e) {
        setResultDisplay('Error');
        return;
    }
    expr = formatNumber(val);
    refreshDisplay();
}

function toggleAngleMode() {
    angleMode = angleMode === 'deg' ? 'rad' : 'deg';
    localStorage.setItem('calc_angle_mode', angleMode);
    if (angleToggleBtn) angleToggleBtn.textContent = angleMode.toUpperCase();
    liveEvaluate();
}

/* ---------- Memory ---------- */

function updateMemoryIndicator() {
    if (!memoryIndicator) return;
    memoryIndicator.classList.toggle('show', memoryValue !== 0);
}

function handleMemory(action) {
    const res = safeCompute(expr);
    switch (action) {
        case 'mc':
            memoryValue = 0;
            break;
        case 'mr':
            insertConstant(formatNumber(memoryValue));
            break;
        case 'mplus':
            if (res.ok) memoryValue += res.value;
            break;
        case 'mminus':
            if (res.ok) memoryValue -= res.value;
            break;
        case 'ms':
            if (res.ok) memoryValue = res.value;
            break;
    }
    localStorage.setItem('calc_memory', String(memoryValue));
    updateMemoryIndicator();
}

/* ---------- History ---------- */

function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function saveHistory() {
    localStorage.setItem('calc_history', JSON.stringify(historyData));
}

function renderHistory() {
    if (!historyList) return;
    historyList.innerHTML = '';
    if (!historyData.length) {
        historyList.innerHTML = '<li class="history-empty">No calculations yet</li>';
        return;
    }
    historyData.forEach((item) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `<span class="history-expr">${escapeHtml(item.expr)}</span><span class="history-result">= ${escapeHtml(item.result)}</span>`;
        li.addEventListener('click', () => {
            expr = item.result;
            refreshDisplay();
            closeHistory();
        });
        historyList.appendChild(li);
    });
}

function pushHistory(exprText, resultText) {
    historyData.unshift({ expr: exprText, result: resultText, ts: Date.now() });
    if (historyData.length > 50) historyData.pop();
    saveHistory();
    renderHistory();
}

function openHistory() {
    historyPanel.classList.add('open');
    historyOverlay.classList.add('show');
}

function closeHistory() {
    historyPanel.classList.remove('open');
    historyOverlay.classList.remove('show');
}

if (historyBtn) historyBtn.addEventListener('click', openHistory);
if (historyCloseBtn) historyCloseBtn.addEventListener('click', closeHistory);
if (historyOverlay) historyOverlay.addEventListener('click', closeHistory);
if (historyClearBtn) {
    historyClearBtn.addEventListener('click', () => {
        historyData = [];
        saveHistory();
        renderHistory();
    });
}

/* ---------- Sound effects ---------- */

let audioCtx = null;

function playClick() {
    if (!soundOn) return;
    try {
        audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = 620;
        g.gain.value = 0.05;
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start();
        g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.08);
        o.stop(audioCtx.currentTime + 0.09);
    } catch (e) {
        /* ignore audio errors (e.g. autoplay restrictions) */
    }
}

function updateSoundIcon() {
    if (!soundBtn) return;
    soundBtn.innerHTML = soundOn
        ? '<i class="fas fa-volume-high"></i>'
        : '<i class="fas fa-volume-xmark"></i>';
}

if (soundBtn) {
    soundBtn.addEventListener('click', () => {
        soundOn = !soundOn;
        localStorage.setItem('calc_sound', String(soundOn));
        updateSoundIcon();
    });
}

/* ---------- Copy to clipboard ---------- */

function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => toastEl.classList.remove('show'), 1600);
}

async function copyResult() {
    const text = resultEl.textContent;
    if (!text || text === '—' || text === 'Error') return;
    try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard!');
    } catch (e) {
        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast('Copied to clipboard!');
        } catch (err) {
            showToast('Copy failed');
        }
    }
}

if (copyBtn) copyBtn.addEventListener('click', copyResult);

/* ---------- Mode switching (Standard / Scientific / Converter) ---------- */

function setMode(mode) {
    if (modeTabs) {
        modeTabs.querySelectorAll('.mode-btn').forEach(b => {
            const active = b.dataset.mode === mode;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
        });
    }
    const isConverter = mode === 'converter';
    if (sciRow) sciRow.style.display = (mode === 'scientific') ? 'grid' : 'none';
    if (memRow) memRow.style.display = isConverter ? 'none' : 'grid';
    if (mainKeys) mainKeys.style.display = isConverter ? 'none' : 'grid';
    if (displayContainer) displayContainer.style.display = isConverter ? 'none' : 'flex';
    if (converterPanel) converterPanel.style.display = isConverter ? 'flex' : 'none';
    localStorage.setItem('calc_mode', mode);
}

if (modeTabs) {
    modeTabs.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => setMode(btn.dataset.mode));
    });
}

/* ---------- Unit Converter ---------- */

const UNIT_LABELS = {
    m: 'Meters', km: 'Kilometers', cm: 'Centimeters', mm: 'Millimeters',
    mile: 'Miles', yard: 'Yards', foot: 'Feet', inch: 'Inches',
    kg: 'Kilograms', g: 'Grams', mg: 'Milligrams', lb: 'Pounds', oz: 'Ounces',
    c: 'Celsius', f: 'Fahrenheit', k: 'Kelvin'
};

function populateUnitSelects(category) {
    if (!convFrom || !convTo) return;
    let keys;
    if (category === 'temperature') keys = ['c', 'f', 'k'];
    else keys = Object.keys(UNIT_DATA[category]);

    convFrom.innerHTML = keys.map(k => `<option value="${k}">${UNIT_LABELS[k]}</option>`).join('');
    convTo.innerHTML = keys.map(k => `<option value="${k}">${UNIT_LABELS[k]}</option>`).join('');
    convFrom.value = keys[0];
    convTo.value = keys[1] || keys[0];
}

function runConversion() {
    if (!convCategory || !convInput || !convOutput) return;
    const category = convCategory.value;
    const from = convFrom.value;
    const to = convTo.value;
    const value = parseFloat(convInput.value);

    if (!Number.isFinite(value)) {
        convOutput.textContent = '—';
        return;
    }

    const out = convert(category, from, to, value);
    convOutput.textContent = Number.isFinite(out) ? formatNumber(out, 8) : '-';
}

if (convCategory) {
    convCategory.addEventListener('change', () => {
        populateUnitSelects(convCategory.value);
        runConversion();
    });
}
[convInput, convFrom, convTo].forEach(el => {
    if (el) el.addEventListener('input', runConversion);
});
if (convSwapBtn) {
    convSwapBtn.addEventListener('click', () => {
        const f = convFrom.value;
        convFrom.value = convTo.value;
        convTo.value = f;
        runConversion();
    });
}

/* ---------- Button Handling ---------- */

/**
 * Handles the logic for the single parentheses button.
 */
function handleParentheses() {
    const s = expr;
    const last = s.trim().slice(-1);
    const openCount = (s.match(/\(/g) || []).length;
    const closeCount = (s.match(/\)/g) || []).length;
    const isLastCharNumOrParen = /[0-9.)]/.test(last);

    if (s === '0') {
        expr = '(';
    } else if (openCount > closeCount && !isOp(last) && last !== '(') {
        // Condition to add a closing parenthesis
        expr += ')';
    } else if (isLastCharNumOrParen) {
        // Condition to add an opening parenthesis with implicit multiplication
        expr += '*(';
    } else {
        // Default condition to add an opening parenthesis
        expr += '(';
    }

    refreshDisplay();
}

/**
 * Main function to handle all button clicks.
 */
function handleButtonClick(btn) {
    playClick();

    const action = btn.dataset.action;
    const value = btn.dataset.value;
    const func = btn.dataset.func;
    const constName = btn.dataset.const;
    const instant = btn.dataset.instant;
    const mem = btn.dataset.mem;

    if (mem) {
        handleMemory(mem);
        return;
    }
    if (func) {
        insertFunction(func);
        return;
    }
    if (constName) {
        insertConstant(CONST_VALUES[constName]);
        return;
    }
    if (instant) {
        applyInstant(instant);
        return;
    }
    if (action === 'deg-rad') {
        toggleAngleMode();
        return;
    }

    if (action === 'clear') {
        expr = '0';
        setExpressionDisplay('0');
        setResultDisplay('—');
    } else if (action === 'backspace') {
        if (expr.length <= 1 || expr === '0') expr = '0';
        else expr = expr.slice(0, -1);
        refreshDisplay();
    } else if (action === 'equals') {
        const exprBefore = prettifyForDisplay(expr);
        const res = safeCompute(expr);
        if (res.ok) {
            const out = formatNumber(res.value);
            setResultDisplay(out);
            if (exprBefore !== out) pushHistory(exprBefore, out);
            expr = out;
            setExpressionDisplay(prettifyForDisplay(expr));
        } else {
            setResultDisplay('Error');
        }
    } else if (action === 'parentheses') {
        handleParentheses();
    } else if (value != null) {
        if (canAppend(value)) {
            if (expr === '0' && /[0-9.]/.test(value)) {
                expr = value;
            } else {
                expr += value;
            }
            refreshDisplay();
        }
    }
}

/* Button events (delegated across memory/scientific/main key rows) */
if (keypad) {
    keypad.addEventListener('click', (e) => {
        const btn = e.target.closest('button');
        if (!btn) return;
        handleButtonClick(btn);
    });
}

/* ---------- Keyboard Shortcuts ---------- */
const keyMap = {};
document.querySelectorAll('.keys button').forEach(btn => {
    const k = btn.dataset.key;
    if (k) keyMap[k] = btn;
});

window.addEventListener('keydown', (e) => {
    // Preserve native editing in the converter.
    if (e.target?.matches?.('input, select, textarea, [contenteditable]') ||
        converterPanel?.style.display === 'flex') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key;
    let targetBtn = keyMap[key];

    if (!targetBtn && /^[0-9]$/.test(key)) targetBtn = document.querySelector(`.keys [data-key="${key}"]`);
    if (!targetBtn && ['.', '+', '-', '*', '/', '%', '^'].includes(key)) {
        targetBtn = document.querySelector(`.keys [data-key="${CSS.escape(key)}"]`);
    }
    if (!targetBtn && (key === 'Backspace' || key === 'Escape')) {
        targetBtn = document.querySelector(`.keys [data-key="${key}"]`);
    }

    if (targetBtn) {
        e.preventDefault();
        handleButtonClick(targetBtn);
    }
});

/* ---------- Theme-switching logic ---------- */
if (themeBtn) {
    themeBtn.addEventListener('click', () => {
        currentTheme++;
        if (currentTheme > 20) currentTheme = 1;
        document.body.className = `theme${currentTheme}`;
        localStorage.setItem('calc_theme', String(currentTheme));
    });
}

/* ---------- Initialize defaults ---------- */
document.body.className = `theme${currentTheme}`;
setExpressionDisplay(expr);
setResultDisplay('—');
updateSoundIcon();
updateMemoryIndicator();
renderHistory();
if (angleToggleBtn) angleToggleBtn.textContent = angleMode.toUpperCase();
setMode(localStorage.getItem('calc_mode') || 'standard');
if (convCategory) {
    populateUnitSelects(convCategory.value);
    runConversion();
}
