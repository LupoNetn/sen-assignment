/**
 * Calculator utility functions for safe expression parsing and evaluation
 * Implements proper operator precedence without using eval()
 */

export type CalculatorOperation = '+' | '-' | '×' | '÷' | '%' | '±';

export interface CalculatorState {
  display: string;
  expression: string;
  result: string | null;
  lastOperation: CalculatorOperation | null;
  shouldResetDisplay: boolean;
}

/**
 * Token types for the expression parser
 */
type TokenType = 'NUMBER' | 'OPERATOR' | 'PARENTHESIS';

interface Token {
  type: TokenType;
  value: string;
}

/**
 * Convert display operators to JavaScript operators
 */
const operatorMap: Record<string, string> = {
  '×': '*',
  '÷': '/',
};

/**
 * Parse a mathematical expression into tokens
 */
function tokenizeExpression(expression: string): Token[] {
  const tokens: Token[] = [];
  let currentNumber = '';
  
  for (let i = 0; i < expression.length; i++) {
    const char = expression[i];
    
    if (char === '.' || (char >= '0' && char <= '9') || char === '-') {
      currentNumber += char;
    } else if (char === '+' || char === '-' || char === '×' || char === '÷') {
      if (currentNumber) {
        tokens.push({ type: 'NUMBER', value: currentNumber });
        currentNumber = '';
      }
      tokens.push({ type: 'OPERATOR', value: char });
    }
  }
  
  if (currentNumber) {
    tokens.push({ type: 'NUMBER', value: currentNumber });
  }
  
  return tokens;
}

/**
 * Get operator precedence (higher number = higher precedence)
 */
function getPrecedence(operator: string): number {
  switch (operator) {
    case '×':
    case '÷':
      return 2;
    case '+':
    case '-':
      return 1;
    default:
      return 0;
  }
}

/**
 * Apply an operator to two operands
 */
function applyOperator(operator: string, a: number, b: number): number {
  switch (operator) {
    case '+':
      return a + b;
    case '-':
      return a - b;
    case '×':
      return a * b;
    case '÷':
      if (b === 0) {
        throw new Error('Division by zero');
      }
      return a / b;
    default:
      throw new Error(`Unknown operator: ${operator}`);
  }
}

/**
 * Evaluate a mathematical expression using the Shunting Yard algorithm
 */
export function evaluateExpression(expression: string): string {
  if (!expression.trim()) {
    return '0';
  }
  
  try {
    const tokens = tokenizeExpression(expression);
    
    // Convert to postfix notation (Shunting Yard algorithm)
    const outputQueue: Token[] = [];
    const operatorStack: Token[] = [];
    
    for (const token of tokens) {
      if (token.type === 'NUMBER') {
        outputQueue.push(token);
      } else if (token.type === 'OPERATOR') {
        while (
          operatorStack.length > 0 &&
          operatorStack[operatorStack.length - 1].type === 'OPERATOR' &&
          getPrecedence(operatorStack[operatorStack.length - 1].value) >= getPrecedence(token.value)
        ) {
          outputQueue.push(operatorStack.pop()!);
        }
        operatorStack.push(token);
      }
    }
    
    while (operatorStack.length > 0) {
      outputQueue.push(operatorStack.pop()!);
    }
    
    // Evaluate postfix expression
    const evaluationStack: number[] = [];
    
    for (const token of outputQueue) {
      if (token.type === 'NUMBER') {
        evaluationStack.push(parseFloat(token.value));
      } else if (token.type === 'OPERATOR') {
        if (evaluationStack.length < 2) {
          throw new Error('Invalid expression');
        }
        const b = evaluationStack.pop()!;
        const a = evaluationStack.pop()!;
        const result = applyOperator(token.value, a, b);
        evaluationStack.push(result);
      }
    }
    
    if (evaluationStack.length !== 1) {
      throw new Error('Invalid expression');
    }
    
    const result = evaluationStack[0];
    
    // Format the result
    if (Number.isInteger(result)) {
      return result.toString();
    }
    
    // Round to avoid floating point precision issues
    const rounded = Math.round(result * 1000000000) / 1000000000;
    return rounded.toString();
  } catch (error) {
    if (error instanceof Error && error.message === 'Division by zero') {
      return 'Error';
    }
    return 'Error';
  }
}

/**
 * Calculate percentage of current value
 */
export function calculatePercentage(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return '0';
  return (num / 100).toString();
}

/**
 * Toggle positive/negative
 */
export function toggleSign(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return '0';
  return (num * -1).toString();
}

/**
 * Format display value for better readability
 */
export function formatDisplayValue(value: string): string {
  if (value === 'Error' || value === '0') return value;
  
  const num = parseFloat(value);
  if (isNaN(num)) return value;
  
  // If it's a whole number, remove decimal
  if (Number.isInteger(num)) {
    return num.toString();
  }
  
  // Otherwise keep as is
  return value;
}

/**
 * Validate if a character can be added to the display
 */
export function canAddCharacter(display: string, char: string): boolean {
  // Prevent multiple decimal points in the same number
  if (char === '.') {
    const parts = display.split(/[\+\-\×\÷]/);
    const lastPart = parts[parts.length - 1];
    return !lastPart.includes('.');
  }
  
  // Prevent multiple operators in a row
  if (['+', '-', '×', '÷'].includes(char)) {
    const lastChar = display.slice(-1);
    return !['+', '-', '×', '÷'].includes(lastChar) && display.length > 0;
  }
  
  return true;
}
