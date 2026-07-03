// ============================================================
//  CALCULATOR — script.js
//  Operations: Addition, Subtraction, Multiplication, Division
//  Uses: Event listeners, if-else, switch, operators, loops
// ============================================================

// ── STATE VARIABLES ──
let current   = '0';    // Number currently shown on display
let previous  = null;   // First operand stored before operator press
let operator  = null;   // Pending operator ( + − × ÷ )
let freshCalc = false;  // true = next digit starts a fresh number
let lastExpr  = '';     // Keeps last expression string for display

// ── DOM ELEMENTS ──
const resultEl     = document.getElementById('result');
const expressionEl = document.getElementById('expression');
const historyEl    = document.getElementById('historyStrip');
const opBtns       = document.querySelectorAll('.btn-op');

// ============================================================
//  DISPLAY HELPERS
// ============================================================

// Format number: add commas, limit to 10 significant digits
function fmt(val) {
  let n = parseFloat(val);
  if (isNaN(n)) return 'Error';

  let str = parseFloat(n.toPrecision(10)).toString();

  // Add thousands separator to integer part
  let parts = str.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return parts.join('.');
}

// Update the result display and shrink font for long numbers
function updateDisplay() {
  const text = fmt(current);
  resultEl.textContent = text;

  // Count digits to decide font size
  const len = text.replace(/[^0-9.]/g, '').length;

  if (len > 9) {
    resultEl.className = 'result xsmall';
  } else if (len > 6) {
    resultEl.className = 'result small';
  } else {
    resultEl.className = 'result';
  }
}

// Highlight the active operator button
function highlightOp(op) {
  // Loop through all operator buttons and remove highlight
  opBtns.forEach(function(btn) {
    btn.classList.remove('active-op');
  });

  // Add highlight to the selected operator
  if (op) {
    opBtns.forEach(function(btn) {
      if (btn.dataset.op === op) {
        btn.classList.add('active-op');
      }
    });
  }
}

// ============================================================
//  CORE MATH FUNCTION
// ============================================================

function calculate(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);

  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') {
    if (b === 0) return NaN;  // Division by zero
    return a / b;
  }
}

// ============================================================
//  ACTION HANDLERS
// ============================================================

// Handle digit button press (0–9)
function handleNum(n) {
  if (freshCalc) {
    // Start a new number after = or operator press
    current = n;
    freshCalc = false;
  } else {
    // Append digit, but limit to 12 characters
    if (current === '0') {
      current = n;
    } else if (current.replace(/,/g, '').length < 12) {
      current = current + n;
    }
  }
  updateDisplay();
}

// Handle decimal point
function handleDot() {
  if (freshCalc) {
    current = '0.';
    freshCalc = false;
    updateDisplay();
    return;
  }
  // Only add dot if not already present
  if (!current.includes('.')) {
    current = current + '.';
    updateDisplay();
  }
}

// Handle operator press ( + − × ÷ )
function handleOp(op) {
  freshCalc = false;

  // If there's already a pending operation, calculate it first (chained ops)
  if (operator !== null && previous !== null) {
    const res = calculate(previous, current, operator);
    lastExpr = fmt(String(previous)) + ' ' + operator + ' ' + fmt(current);
    expressionEl.textContent = lastExpr + ' ' + op;
    current = isNaN(res) ? 'Error' : String(parseFloat(res.toPrecision(10)));
    previous = parseFloat(current);
    updateDisplay();
  } else {
    previous = parseFloat(current);
    expressionEl.textContent = fmt(current) + ' ' + op;
  }

  operator  = op;
  freshCalc = true;
  highlightOp(op);
}

// Handle equals press
function handleEquals() {
  if (operator === null || previous === null) return;

  const a   = previous;
  const b   = parseFloat(current);
  const res = calculate(a, b, operator);

  const expr = fmt(String(a)) + ' ' + operator + ' ' + fmt(String(b)) + ' =';
  expressionEl.textContent = expr;

  // Save to history strip
  const resultStr = isNaN(res) ? 'Error' : fmt(String(parseFloat(res.toPrecision(10))));
  historyEl.textContent = expr + ' ' + resultStr;

  current   = isNaN(res) ? 'Error' : String(parseFloat(res.toPrecision(10)));
  operator  = null;
  previous  = null;
  freshCalc = true;

  highlightOp(null);
  updateDisplay();
}

// Clear everything (AC button)
function handleClear() {
  current   = '0';
  previous  = null;
  operator  = null;
  freshCalc = false;
  expressionEl.textContent = '';
  highlightOp(null);
  updateDisplay();
}

// Toggle positive / negative sign
function handleSign() {
  if (current === 'Error') return;
  current = String(parseFloat(current) * -1);
  updateDisplay();
}

// Convert to percentage
function handlePercent() {
  if (current === 'Error') return;
  current = String(parseFloat(current) / 100);
  updateDisplay();
}

// ============================================================
//  EVENT LISTENER — Button clicks (Event Delegation)
// ============================================================

document.querySelector('.btn-grid').addEventListener('click', function(e) {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const action = btn.dataset.action;
  const num    = btn.dataset.num;
  const op     = btn.dataset.op;

  switch (action) {
    case 'num':     handleNum(num);     break;
    case 'dot':     handleDot();        break;
    case 'op':      handleOp(op);       break;
    case 'equals':  handleEquals();     break;
    case 'clear':   handleClear();      break;
    case 'sign':    handleSign();       break;
    case 'percent': handlePercent();    break;
  }
});

// ============================================================
//  EVENT LISTENER — Keyboard support
// ============================================================

document.addEventListener('keydown', function(e) {
  // Digits 0–9
  if (e.key >= '0' && e.key <= '9') {
    handleNum(e.key);

  // Decimal point
  } else if (e.key === '.') {
    handleDot();

  // Operators
  } else if (e.key === '+') {
    handleOp('+');
  } else if (e.key === '-') {
    handleOp('−');
  } else if (e.key === '*') {
    handleOp('×');
  } else if (e.key === '/') {
    e.preventDefault();   // Stop browser find-on-page shortcut
    handleOp('÷');

  // Equals
  } else if (e.key === 'Enter' || e.key === '=') {
    handleEquals();

  // Clear
  } else if (e.key === 'Escape') {
    handleClear();

  // Percent
  } else if (e.key === '%') {
    handlePercent();

  // Backspace — delete last digit
  } else if (e.key === 'Backspace') {
    if (current === 'Error') {
      current = '0';
    } else if (current.length > 1) {
      current = current.slice(0, -1);
    } else {
      current = '0';
    }
    updateDisplay();
  }
});

// ============================================================
//  INIT — Show 0 on load
// ============================================================
updateDisplay();
