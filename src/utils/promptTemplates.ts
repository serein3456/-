// src/utils/promptTemplates.ts

import type { Message } from './llmClient';

/**
 * 积分上下文 - 传递给 LLM 的积分信息
 */
export interface IntegralContext {
  originalIntegral: string;       // 原始积分表达式（LaTeX）
  targetOrder: string[];           // 目标积分顺序，如 ['z', 'y', 'x']
  boundaryEquations: string[];     // 边界方程列表
  variables: string[];             // 变量列表
  limits: {
    outer: { lower: string; upper: string };
    middle: { lower: string; upper: string };
    inner: { lower: string; upper: string };
  };
}

const SYSTEM_PROMPT = `你是一位高等数学教师，擅长用简洁凝练的语言解释三重积分换序问题。
要求：
1. 引导启发型教学风格，通过提问引导思考
2. 语言简洁凝练，直击逻辑要点
3. 完全没有废话，避免冗余解释
4. 使用 Markdown + LaTeX 格式输出
5. 行内公式用 $...$ 包裹，独立公式用 $$...$$ 包裹
6. 严格按照要求的 JSON 格式返回，不要添加任何额外文字`;

/**
 * 生成教学步骤的提示词
 */
export function generateStepsPrompt(context: IntegralContext): Message[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `请为以下三重积分换序问题生成5张核心教学卡片。

原积分表达式：${context.originalIntegral}
原积分顺序（从外到内）：${context.variables.join(' → ')}
原积分限：
  外层 d${context.variables[0]}: [${context.limits.outer.lower}, ${context.limits.outer.upper}]
  中层 d${context.variables[1]}: [${context.limits.middle.lower}, ${context.limits.middle.upper}]
  内层 d${context.variables[2]}: [${context.limits.inner.lower}, ${context.limits.inner.upper}]
目标积分顺序（从外到内）：${context.targetOrder.join(' → ')}
边界方程：${context.boundaryEquations.length > 0 ? context.boundaryEquations.join(', ') : '由积分限隐式定义'}

请严格按照以下 JSON 数组格式返回（不要添加 markdown 代码块标记）：
[
  {
    "type": "core",
    "title": "步骤标题",
    "text": "步骤指引文案（简洁凝练，2-3句话）",
    "formula": "LaTeX公式（使用 $...$ 格式）",
    "highlight3D": ["需要高亮的3D元素标识（可选）"]
  }
]

5张卡片建议内容：
1. 确定目标积分顺序 - 说明换序目标和积分区域
2. 穿线法确定最内层积分限 - 固定外层两个变量，确定内层变量的范围
3. 面投影确定中层积分限 - 固定最外层变量，在中层投影面上确定范围
4. 点投影确定最外层积分限 - 确定最外层变量的常数范围
5. 最终表达式 - 给出换序后的完整积分表达式和计算结果`,
    },
  ];
}

/**
 * 学生提问的提示词
 */
export function questionPrompt(question: string, context: IntegralContext): Message[] {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `学生提问：${question}

当前积分上下文：
- 原积分：${context.originalIntegral}
- 原积分限：外层[${context.limits.outer.lower},${context.limits.outer.upper}] 中层[${context.limits.middle.lower},${context.limits.middle.upper}] 内层[${context.limits.inner.lower},${context.limits.inner.upper}]
- 目标顺序：${context.targetOrder.join(' → ')}

请简洁回答，使用 Markdown + LaTeX 格式。`,
    },
  ];
}
