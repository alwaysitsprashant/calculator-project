class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '';
        this.previousOperand = '';
        this.operation = undefined;
        this.updateDisplay();
    }

    delete() {
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        this.updateDisplay();
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        this.currentOperand = this.currentOperand.toString() + number.toString();
        this.updateDisplay();
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
        this.updateDisplay();
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                if (current === 0) {
                    alert('Cannot divide by zero!');
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }
        this.currentOperand = computation;
        this.operation = undefined;
        this.previousOperand = '';
        this.updateDisplay();
    }

    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en-US', {
                maximumFractionDigits: 0
            });
        }
        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandElement.innerText = this.getDisplayNumber(this.currentOperand) || '0';
        if (this.operation != null) {
            this.previousOperandElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandElement.innerText = '';
        }
        
        // Add animation to display
        this.currentOperandElement.classList.add('display-update');
        setTimeout(() => {
            this.currentOperandElement.classList.remove('display-update');
        }, 200);
    }
}

// Initialize calculator
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');

const calculator = new Calculator(previousOperandElement, currentOperandElement);

// Button event listeners
const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-action]');

numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.innerText);
        addButtonPressEffect(button);
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.getAttribute('data-action');
        
        switch (action) {
            case 'clear':
                calculator.clear();
                break;
            case 'delete':
                calculator.delete();
                break;
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
            case 'percentage':
                calculator.chooseOperation(button.innerText);
                break;
            case 'equals':
                calculator.compute();
                break;
        }
        addButtonPressEffect(button);
    });
});

// Button press animation
function addButtonPressEffect(button) {
    button.classList.add('btn-press');
    setTimeout(() => {
        button.classList.remove('btn-press');
    }, 100);
}

// Keyboard support
document.addEventListener('keydown', (e) => {
    // Numbers and decimal point
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        calculator.appendNumber(e.key);
        highlightButton(e.key);
    }
    
    // Operations
    switch (e.key) {
        case '+':
            calculator.chooseOperation('+');
            highlightButton('+');
            break;
        case '-':
            calculator.chooseOperation('-');
            highlightButton('-');
            break;
        case '*':
            calculator.chooseOperation('×');
            highlightButton('×');
            break;
        case '/':
            e.preventDefault(); // Prevent browser search
            calculator.chooseOperation('÷');
            highlightButton('÷');
            break;
        case '%':
            calculator.chooseOperation('%');
            highlightButton('%');
            break;
        case 'Enter':
        case '=':
            e.preventDefault();
            calculator.compute();
            highlightButton('=');
            break;
        case 'Escape':
            calculator.clear();
            highlightButton('C');
            break;
        case 'Backspace':
            calculator.delete();
            highlightButton('⌫');
            break;
    }
});

// Highlight button on keyboard press
function highlightButton(key) {
    let button;
    
    if (key >= '0' && key <= '9') {
        button = document.querySelector(`[data-number="${key}"]`);
    } else if (key === '.') {
        button = document.querySelector('[data-number="."]');
    } else {
        switch (key) {
            case '+':
                button = document.querySelector('[data-action="add"]');
                break;
            case '-':
                button = document.querySelector('[data-action="subtract"]');
                break;
            case '*':
                button = document.querySelector('[data-action="multiply"]');
                break;
            case '/':
                button = document.querySelector('[data-action="divide"]');
                break;
            case '%':
                button = document.querySelector('[data-action="percentage"]');
                break;
            case '=':
            case 'Enter':
                button = document.querySelector('[data-action="equals"]');
                break;
            case 'Escape':
                button = document.querySelector('[data-action="clear"]');
                break;
            case 'Backspace':
                button = document.querySelector('[data-action="delete"]');
                break;
        }
    }
    
    if (button) {
        addButtonPressEffect(button);
    }
}

// Prevent context menu on right click for better mobile experience
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
});

// Add touch support for mobile devices
let touchStartY = 0;
let touchEndY = 0;

document.addEventListener('touchstart', (e) => {
    touchStartY = e.changedTouches[0].screenY;
});

document.addEventListener('touchend', (e) => {
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
});

function handleSwipe() {
    const swipeThreshold = 50;
    const diff = touchStartY - touchEndY;
    
    if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
            // Swipe up - clear calculator
            calculator.clear();
        } else {
            // Swipe down - delete last character
            calculator.delete();
        }
    }
}

// Add visual feedback for button states
operationButtons.forEach(button => {
    button.addEventListener('mousedown', () => {
        button.style.transform = 'scale(0.95)';
    });
    
    button.addEventListener('mouseup', () => {
        button.style.transform = '';
    });
    
    button.addEventListener('mouseleave', () => {
        button.style.transform = '';
    });
});

// Error handling for edge cases
window.addEventListener('error', (e) => {
    console.error('Calculator error:', e.error);
    calculator.clear();
    currentOperandElement.innerText = 'Error';
});

// Add haptic feedback for mobile devices (if supported)
function addHapticFeedback() {
    if ('vibrate' in navigator) {
        navigator.vibrate(50);
    }
}

// Add haptic feedback to button clicks
document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('click', addHapticFeedback);
});
