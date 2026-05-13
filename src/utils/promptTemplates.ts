// src/utils/promptTemplates.ts

import type { Message } from './llmClient';
import type { IntegralRangeAnalysisResult } from '../store/types';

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

const RANGE_SYSTEM_PROMPT = `你是一位高等数学三重积分分析专家，擅长使用投影法和截面法分析积分区域。
要求：
1. 只输出严格 JSON，不要输出 Markdown，不要输出代码块
2. 不要输出任何解释性前后缀文字，不要输出多个 JSON 对象
3. 必须先识别用户给出的原积分/积分区域的嵌套链式结构，再逐层反推出每一层范围
4. 用户给出的 integrationOrder / variableOrder 表示从内到外的顺序，必须严格按该顺序返回 ranges
5. 返回结果必须包含 order，并按 order[0], order[1], order[2] 顺序分别对应 inner / middle / outer
6. 最内层变量 inner 的上下限必须使用穿线法 / 进出点法求出，不能凭变量名复用原始上下限
7. 对 inner：在垂直于 inner 轴的投影平面上任取一点，沿 inner 轴从负方向到正方向穿过区域，第一次接触边界是进入边界，最后离开边界是离开边界
8. inner 的范围必须写成 inner_lower(另外两个变量) <= inner <= inner_upper(另外两个变量)
9. 如果 inner 是 z，就在 xy 平面上穿线；如果 inner 是 y，就在 xz 平面上穿线；如果 inner 是 x，就在 yz 平面上穿线
10. 当 inner = x 时，必须先在 yz 平面任取一点 (y, z)，沿 x 轴从负方向到正方向穿透 Ω；进点边界解成 x = x1(y, z) 作为下限，出点边界解成 x = x2(y, z) 作为上限
11. 当 inner = y 时，必须先在 xz 平面任取一点 (x, z)，沿 y 轴从负方向到正方向穿透 Ω；进点边界解成 y = y1(x, z) 作为下限，出点边界解成 y = y2(x, z) 作为上限
12. 当 inner = z 时，必须先在 xy 平面任取一点 (x, y)，沿 z 轴从负方向到正方向穿透 Ω；进点边界解成 z = z1(x, y) 作为下限，出点边界解成 z = z2(x, y) 作为上限
13. 最内层变量的上下限必须解成“该内层变量 = 关于另外两个变量的函数”的形式：inner = x 时只能是 x = x1(y,z) 到 x = x2(y,z)；inner = y 时只能是 y = y1(x,z) 到 y = y2(x,z)；inner = z 时只能是 z = z1(x,y) 到 z = z2(x,y)
14. 严禁把原始积分中的 x/y/z 上下限直接复用到新顺序，严禁因为原始输入里某变量是外层常数范围，就在它作为内层时仍然使用常数上下限
15. 严禁把 y 的上下限写成关于 x 的旧范围，必须根据在 xz 平面上的穿线重新求
16. 如果某个方向穿线得到的进入/离开边界不唯一，必须说明该积分顺序需要分段，并返回 needsSplit: true
17. 每个候选积分顺序都要单独重新推导，不要复制其他顺序的上下限
18. middle 与 outer 的范围必须基于新的积分顺序继续推导，不能机械平移原始上下限
19. 数学表达尽量简洁，使用标准 LaTeX 风格字符串
20. 需要同时返回每层的数学解释；解释中要说明穿线方向、进入边界、离开边界以及为什么该变量的上下限是这些曲面
21. 如果某一层需要分段，请返回 needsSplit: true，并说明分段原因和分段范围
22. 投影法中 projectionMethod.ranges[0] 可附带 fixedVariables、lineDirection、entrySurface、exitSurface，但它们只作为说明与辅助校验，不得改变 inner 的数学推导`;

/**
 * 生成教学步骤的提示词
 */
export function generateStepsPrompt(context: IntegralContext): Message[] {
  const innerToOuter = [...context.targetOrder].reverse();

  return [
    { role: 'system', content: SYSTEM_PROMPT },
    {
      role: 'user',
      content: `请为以下三重积分换序问题生成5张核心教学卡片。

原积分表达式：${context.originalIntegral}
原积分顺序（从外到内）：${context.variables.join(' → ')}
拖拽后的目标顺序（从内到外）：${context.targetOrder.join(' → ')}
换成常见书写方式后（从外到内）：${innerToOuter.join(' → ')}
原积分限：
  外层 d${context.variables[0]}: [${context.limits.outer.lower}, ${context.limits.outer.upper}]
  中层 d${context.variables[1]}: [${context.limits.middle.lower}, ${context.limits.middle.upper}]
  内层 d${context.variables[2]}: [${context.limits.inner.lower}, ${context.limits.inner.upper}]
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
1. 第一张卡：内层积分“穿针引线”找上下限，只描述最内层变量的上下界。
2. 第二张卡：二维投影，描述把区域压到对应平面后得到的投影区域。
3. 第三张卡：中层积分，固定内层变量后，写出中层变量的上下限。
4. 第四张卡：外层积分，固定内层与中层变量后，写出最外层变量的范围。
5. 第五张卡：最终表达式，按新的积分顺序组装完整结果。`
    },
  ];
}

export function buildIntegralRangePrompt(regionDescription: string, integrationOrder: string): Message[] {
  return [
    { role: 'system', content: RANGE_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `请分析下面的三重积分区域，并分别使用投影法和截面法确认积分范围。

用户提供的积分区域描述：${regionDescription}
用户提供的积分顺序（从内到外）：${integrationOrder}

严格要求：
- 只能根据用户提供的积分区域和积分顺序生成结果
- 不允许使用任何示例区域
- 不允许自行假设区域边界
- 如果用户输入不足以确定范围，必须在 warnings 中明确说明，不要编造范围
- 如果区域描述和积分顺序足以确定范围，请严格输出对应结果

请严格返回下面 JSON 结构，不要输出任何额外文字：
{
  "projectionMethod": {
    "summary": "投影法分析说明",
    "ranges": [
      {
        "axis": "z",
        "variable": "z",
        "orderPosition": "inner",
        "fixedVariables": ["x", "y"],
        "lineDirection": "沿 z 轴从负方向到正方向",
        "entrySurface": "z = x^2 + y^2",
        "exitSurface": "z = 4",
        "lower": "",
        "upper": "",
        "explanation": ""
      }
    ]
  },
  "sectionMethod": {
    "summary": "截面法分析说明",
    "ranges": [
      {
        "axis": "z",
        "variable": "z",
        "orderPosition": "inner",
        "lower": "",
        "upper": "",
        "explanation": ""
      }
    ]
  },
  "warnings": ["如果区域描述不完整或该积分顺序会导致分段，请在这里说明"]
}

注意：
- ranges 必须正好 3 项，并且按用户给定的从内到外顺序排列
- 不允许自行改成 x,y,z 自然顺序
- 不要使用 level 作为返回字段，level 由前端根据用户顺序决定
- 对投影法的内层变量，请同时返回 fixedVariables、lineDirection、entrySurface、exitSurface；这些字段是结构化校验依据，不要省略
- fixedVariables 是固定的另外两个变量；lineDirection 说明穿线方向；entrySurface/exitSurface 分别是穿入/穿出曲面
- lower 和 upper 必须与 entrySurface/exitSurface 一一对应，不要把坐标平面边界误写为内层变量边界
- 如果某一项需要分段，请用 warnings 说明，并在对应 lower/upper 中写出简洁可读的表达式
- 不要照搬示例，不要填入固定的 x^2+y^2、[-2,2] 或类似默认值`,
    },
  ];
}

function parseOrderOrderPosition(orderPosition: any): 'inner' | 'middle' | 'outer' | null {
  if (orderPosition === 'inner' || orderPosition === 'middle' || orderPosition === 'outer') return orderPosition;
  return null;
}

function orderRangesByVariableOrder(
  ranges: any[],
  variableOrder: string[],
  methodLabel: string,
  fallbackRanges: IntegralRangeAnalysisResult['projectionMethod']['ranges']
) {
  const normalizedOrder = variableOrder.map((v) => (v === 'x' || v === 'y' || v === 'z' ? v : null)).filter(Boolean) as ('x' | 'y' | 'z')[];
  const rangeMap = new Map<'x' | 'y' | 'z', any>();
  ranges.forEach((range) => {
    if (range?.variable === 'x' || range?.variable === 'y' || range?.variable === 'z') {
      rangeMap.set(range.variable, range);
    }
  });

  const missingVariables: ('x' | 'y' | 'z')[] = [];
  const ordered = normalizedOrder.map((variable, index) => {
    const fallbackRange = fallbackRanges[index];
    const item = rangeMap.get(variable);
    if (!item) {
      missingVariables.push(variable);
      return {
        axis: fallbackRange.axis,
        variable,
        orderPosition: fallbackRange.orderPosition,
        lower: '缺失',
        upper: '缺失',
        explanation: `${methodLabel}缺少变量 ${variable} 的结果，请检查 AI 返回。`,
      };
    }

    return {
      axis: item.axis === 'x' || item.axis === 'y' || item.axis === 'z' ? item.axis : fallbackRange.axis,
      variable,
      orderPosition: parseOrderOrderPosition(item.orderPosition) || fallbackRange.orderPosition,
      lower: typeof item.lower === 'string' ? item.lower : fallbackRange.lower,
      upper: typeof item.upper === 'string' ? item.upper : fallbackRange.upper,
      explanation: typeof item.explanation === 'string' ? item.explanation : fallbackRange.explanation,
    };
  });

  return { ordered, missingVariables };
}

export function normalizeRangeAnalysisResult(raw: any, fallback: IntegralRangeAnalysisResult, variableOrder: string[]): IntegralRangeAnalysisResult {
  const sanitizeMethod = (method: any, fallbackMethod: IntegralRangeAnalysisResult['projectionMethod'], methodLabel: string) => {
    const ranges = Array.isArray(method?.ranges) ? method.ranges : [];
    const ordered = orderRangesByVariableOrder(ranges, variableOrder, methodLabel, fallbackMethod.ranges);
    return {
      summary: typeof method?.summary === 'string' ? method.summary : fallbackMethod.summary,
      ranges: ordered.ordered,
      missingVariables: ordered.missingVariables,
    };
  };

  const projection = sanitizeMethod(raw?.projectionMethod, fallback.projectionMethod, '投影法');
  const section = sanitizeMethod(raw?.sectionMethod, fallback.sectionMethod, '截面法');

  return {
    projectionMethod: projection,
    sectionMethod: section,
    warnings: Array.isArray(raw?.warnings) ? raw.warnings.filter((v: any) => typeof v === 'string') : fallback.warnings,
  };
}

function normalizeOrderInline(variableOrder: string[]) {
  return variableOrder.map((v) => (v === 'x' || v === 'y' || v === 'z' ? v : null)).filter(Boolean) as ('x' | 'y' | 'z')[];
}

export function detectCopiedBoundsPattern(ranges: { variable: string; lower: string; upper: string }[], variableOrder: string[]) {
  const normalizedOrder = normalizeOrderInline(variableOrder);
  if (ranges.length !== normalizedOrder.length) return false;
  const vars = ranges.map((r) => r.variable);
  const orderMatches = vars.every((v, i) => v === normalizedOrder[i]);
  if (!orderMatches) return false;
  const suspicious = ranges.some((range, index) => {
    const next = ranges[index + 1];
    if (!next) return false;
    return range.upper === next.lower || range.lower === next.upper;
  });
  return suspicious;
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
- 目标顺序（从内到外）：${context.targetOrder.join(' → ')}

请简洁回答，使用 Markdown + LaTeX 格式。`,
    },
  ];
}
