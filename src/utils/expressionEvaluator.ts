/**
 * Simple math expression evaluator - NO new Function()
 * Supports: numbers, variables, +, -, *, /, **, sqrt(), sin(), cos(), tan(), pi
 */

// Token types
type Token = { type: 'num' | 'var' | 'op' | 'lparen' | 'rparen' | 'func'; value: string };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (ch === ' ' || ch === '\t') { i++; continue; }
    if (ch === '(') { tokens.push({ type: 'lparen', value: '(' }); i++; continue; }
    if (ch === ')') { tokens.push({ type: 'rparen', value: ')' }); i++; continue; }
    if ('+-*/'.includes(ch)) { tokens.push({ type: 'op', value: ch }); i++; continue; }
    if (ch === '^') { tokens.push({ type: 'op', value: '**' }); i++; continue; }

    // Number
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) { num += expr[i]; i++; }
      tokens.push({ type: 'num', value: num });
      continue;
    }

    // Function name or variable
    if (/[a-zA-Z]/.test(ch)) {
      let name = '';
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) { name += expr[i]; i++; }
      const funcs = ['sqrt', 'sin', 'cos', 'tan', 'abs', 'log', 'ln', 'exp', 'pi'];
      if (funcs.includes(name)) {
        tokens.push({ type: 'func', value: name });
      } else {
        tokens.push({ type: 'var', value: name });
      }
      continue;
    }

    i++; // skip unknown
  }
  return tokens;
}

// Recursive descent parser
class Parser {
  private tokens: Token[];
  private pos: number;
  private vars: Record<string, number>;

  constructor(tokens: Token[], vars: Record<string, number>) {
    this.tokens = tokens;
    this.pos = 0;
    this.vars = vars;
  }

  parse(): number {
    const result = this.parseExpr();
    return result;
  }

  private parseExpr(): number {
    return this.parseAddSub();
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      if (t.type === 'op' && (t.value === '+' || t.value === '-')) {
        this.pos++;
        const right = this.parseMulDiv();
        left = t.value === '+' ? left + right : left - right;
      } else break;
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parsePower();
    while (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      if (t.type === 'op' && (t.value === '*' || t.value === '/')) {
        this.pos++;
        const right = this.parsePower();
        left = t.value === '*' ? left * right : left / right;
      } else if (
        // implicit multiplication: 2x, 2(, x(, )(, num var, var num
        (t.type === 'num' && this.pos + 1 < this.tokens.length && this.tokens[this.pos + 1].type === 'var') ||
        (t.type === 'var' && this.pos + 1 < this.tokens.length && (this.tokens[this.pos + 1].type === 'var' || this.tokens[this.pos + 1].type === 'num' || this.tokens[this.pos + 1].type === 'lparen' || this.tokens[this.pos + 1].type === 'func'))
      ) {
        const right = this.parsePower();
        left = left * right;
      } else break;
    }
    return left;
  }

  private parsePower(): number {
    let base = this.parseUnary();
    if (this.pos < this.tokens.length) {
      const t = this.tokens[this.pos];
      if (t.type === 'op' && t.value === '**') {
        this.pos++;
        const exp = this.parsePower(); // right-associative
        base = Math.pow(base, exp);
      }
    }
    return base;
  }

  private parseUnary(): number {
    const t = this.tokens[this.pos];
    if (t.type === 'op' && t.value === '-') {
      this.pos++;
      return -this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): number {
    const t = this.tokens[this.pos];
    if (!t) return 0;

    // Number
    if (t.type === 'num') {
      this.pos++;
      return parseFloat(t.value);
    }

    // Variable
    if (t.type === 'var') {
      this.pos++;
      return this.vars[t.value] ?? 0;
    }

    // Function call
    if (t.type === 'func') {
      this.pos++;
      if (t.value === 'pi') return Math.PI;

      // Expect lparen
      if (this.tokens[this.pos]?.type === 'lparen') this.pos++;
      const arg = this.parseExpr();
      if (this.tokens[this.pos]?.type === 'rparen') this.pos++;

      switch (t.value) {
        case 'sqrt': return Math.sqrt(arg);
        case 'sin': return Math.sin(arg);
        case 'cos': return Math.cos(arg);
        case 'tan': return Math.tan(arg);
        case 'abs': return Math.abs(arg);
        case 'log': case 'ln': return Math.log(arg);
        case 'exp': return Math.exp(arg);
        default: return 0;
      }
    }

    // Parenthesized expression
    if (t.type === 'lparen') {
      this.pos++;
      const result = this.parseExpr();
      if (this.tokens[this.pos]?.type === 'rparen') this.pos++;
      return result;
    }

    this.pos++;
    return 0;
  }
}

/**
 * Preprocess LaTeX expression to simple math notation
 */
function preprocessLatex(expr: string): string {
  return expr
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
    .replace(/\\sqrt\{([^}]*)\}/g, 'sqrt($1)')
    .replace(/\\sin/g, 'sin')
    .replace(/\\cos/g, 'cos')
    .replace(/\\tan/g, 'tan')
    .replace(/\\ln/g, 'ln')
    .replace(/\\log/g, 'log')
    .replace(/\\exp/g, 'exp')
    .replace(/\\pi/g, 'pi')
    .replace(/\\cdot/g, '*')
    .replace(/\{/g, '(')
    .replace(/\}/g, ')')
    .trim();
}

/**
 * Create an evaluator function from a math expression string
 */
export function createEvaluator(
  expr: string,
  _varNames?: string[]
): (vars: Record<string, number>) => number {
  const processed = preprocessLatex(expr);

  return (vars: Record<string, number>): number => {
    try {
      const tokens = tokenize(processed);
      const parser = new Parser(tokens, vars);
      return parser.parse();
    } catch {
      return 0;
    }
  };
}

/**
 * Safe evaluation with fallback for NaN/Infinity
 */
export function safeEval(
  fn: (vars: Record<string, number>) => number,
  vars: Record<string, number>,
  fallback: number = 0
): number {
  const result = fn(vars);
  if (!isFinite(result) || isNaN(result)) return fallback;
  return result;
}
