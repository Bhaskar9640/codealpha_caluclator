
const result = document.getElementById("result");
const previous = document.getElementById("previous");
const buttons = document.querySelectorAll("button");

let expression = "";
let calculated = false;

// Display expression and live result
function updateDisplay() {
    result.textContent = expression || "0";

    if (!expression) {
        previous.textContent = "";
        return;
    }

    try {
        const answer = calculate(expression);

        if (answer !== undefined) {
            previous.textContent = "= " + answer;
        } else {
            previous.textContent = "";
        }
    } catch {
        previous.textContent = "";
    }
}

// Calculate expression safely for this calculator
function calculate(exp) {
    if (!exp || !/[0-9]/.test(exp)) return undefined;

    let formatted = exp.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

    if (!/^[0-9+\-*/().\s]+$/.test(formatted)) {
        throw new Error("Invalid expression");
    }

    const answer = Function('"use strict"; return (' + formatted + ')')();

    if (!Number.isFinite(answer)) {
        throw new Error("Invalid calculation");
    }

    return Number(answer.toPrecision(12));
}

// Add values to calculator
function appendValue(value) {

    if (calculated && /[0-9.(]/.test(value)) {
        expression = "";
    }

    calculated = false;

    const last = expression.slice(-1);

    // Prevent multiple operators
    if (["+", "-", "*", "/"].includes(value)) {

        if (!expression && value !== "-") return;

        if (["+", "-", "*", "/"].includes(last)) {
            expression = expression.slice(0, -1);
        }
    }

    // Prevent multiple decimal points in one number
    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/()%()]/).pop();

        if (currentNumber.includes(".")) return;
    }

    // Prevent consecutive percentage symbols
    if (value === "%" && (!/[0-9)]$/.test(expression))) return;

    expression += value;

    updateDisplay();
}

// Clear everything
function clearCalculator() {
    expression = "";
    calculated = false;
    previous.textContent = "";
    result.textContent = "0";
}

// Delete last character
function deleteValue() {
    expression = expression.slice(0, -1);
    calculated = false;
    updateDisplay();
}

// Show final result
function showResult() {
    try {
        const answer = calculate(expression);

        if (answer === undefined) return;

        previous.textContent = expression + " =";
        expression = String(answer);
        result.textContent = expression;

        calculated = true;

    } catch {
        previous.textContent = "Invalid Expression";
    }
}

// Button click events
buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === "clear") {
            clearCalculator();
        }

        else if (action === "delete") {
            deleteValue();
        }

        else if (action === "calculate") {
            showResult();
        }

        else if (value) {
            appendValue(value);
        }

    });

});

// Keyboard support
document.addEventListener("keydown", (event) => {

    const key = event.key;

    if (/^[0-9.+\-*/()%]$/.test(key)) {
        appendValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        showResult();
    }

    else if (key === "Backspace") {
        deleteValue();
    }

    else if (key === "Escape") {
        clearCalculator();
    }

});
