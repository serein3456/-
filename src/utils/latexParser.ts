import type { ParsedIntegral } from '../store/types';

/**
 * 解析三重积分的 LaTeX 表达式
 * 支持格式示例：
 *   \int_{0}^{1}dx\int_{0}^{x}dy\int_{0}^{y}dz
 *   \int_{0}^{1} \int_{0}^{x} \int_{0}^{y} f(x,y,z) dz dy dx
 */
export function parseLatexIntegral(latex: string): ParsedIntegral {
  const cleaned = latex.trim().replace(/\s+/g, ' ');

  // 提取所有积分符号及其上下限
  const integralPattern = /\\int(?:_\{([^}]*)\}\^\{([^}]*)\})?/g;
  const integrals: Array<{ lower: string; upper: string }> = [];
  let match: RegExpExecArray | null;

  while ((match = integralPattern.exec(cleaned)) !== null) {
    integrals.push({
      lower: match[1] || '',
      upper: match[2] || '',
    });
  }

  if (integrals.length < 3) {
    throw new Error(`无法识别三重积分，当前检测到 ${integrals.length} 个积分符号。请确保输入包含 3 个 \\int。`);
  }

  // 提取积分变量 (dx, dy, dz 等)
  const variablePattern = /d([a-z])\b/g;
  const variables: string[] = [];
  let varMatch: RegExpExecArray | null;

  while ((varMatch = variablePattern.exec(cleaned)) !== null) {
    variables.push(varMatch[1]);
  }

  if (variables.length < 3) {
    throw new Error('无法识别积分变量。请确保输入包含 dx、dy、dz 等积分变量。');
  }

  // 提取被积函数（移除所有积分符号和变量后剩余的部分）
  let integrand = cleaned;
  integrand = integrand.replace(/\\int(?:_\{[^}]*\}\^\{[^}]*\})?/g, '');
  integrand = integrand.replace(/d[a-z]\b/g, '');
  integrand = integrand.trim();

  // 检测是否包含隐式方程（包含等号的边界）
  const boundaryEquations: string[] = [];
  const implicitPattern = /([a-z]\^?\d*\s*[+\u2212-]\s*[a-z]\^?\d*\s*[=]\s*[^\s,;]+)/g;
  let implMatch: RegExpExecArray | null;
  while ((implMatch = implicitPattern.exec(cleaned)) !== null) {
    boundaryEquations.push(implMatch[1].trim());
  }

  // 从积分限提取边界方程
  integrals.forEach((integ) => {
    if (integ.lower && !/^[0-9]+$/.test(integ.lower)) {
      boundaryEquations.push(integ.lower);
    }
    if (integ.upper && !/^[0-9]+$/.test(integ.upper)) {
      boundaryEquations.push(integ.upper);
    }
  });

  const isImplicit = boundaryEquations.length > 0;

  // 变量顺序：variables 数组按出现顺序 = [dx的变量, dy的变量, dz的变量]
  // 在 LaTeX 中，第一个 \int 对应第一个 d变量（最外层），最后一个 \int 对应最后一个 d变量（最内层）
  // 所以 variables 本身就是 [outer, middle, inner] 顺序
  // integrals[0] 对应 variables[0]（外层），integrals[1] 对应 variables[1]（中层），integrals[2] 对应 variables[2]（内层）

  return {
    variables: variables, // [outer, middle, inner]
    limits: {
      outer: { lower: integrals[0]?.lower || '', upper: integrals[0]?.upper || '' },
      middle: { lower: integrals[1]?.lower || '', upper: integrals[1]?.upper || '' },
      inner: { lower: integrals[2]?.lower || '', upper: integrals[2]?.upper || '' },
    },
    integrand: integrand || '1',
    isImplicit,
    boundaryEquations,
  };
}

/**
 * 将解析结果转换为可读的积分表达式
 */
export function formatParsedIntegral(parsed: ParsedIntegral): string {
  const { limits, variables, integrand } = parsed;
  const [outer, middle, inner] = variables;

  return (
    `\\int_{${limits.outer.lower}}^{${limits.outer.upper}} d${outer}` +
    `\\int_{${limits.middle.lower}}^{${limits.middle.upper}} d${middle}` +
    `\\int_{${limits.inner.lower}}^{${limits.inner.upper}} ${integrand} d${inner}`
  );
}
