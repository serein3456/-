import type { IntegralRangeAnalysisResult } from '../store/types';

export function normalizeVariableOrder(variableOrder: string[]) {
  return variableOrder.map((v) => (v === 'x' || v === 'y' || v === 'z' ? v : null)).filter(Boolean) as ('x' | 'y' | 'z')[];
}

export type IntegrationOrder = 'xyz' | 'xzy' | 'yxz' | 'yzx' | 'zxy' | 'zyx' | string;

export function getAxisFromOrderChar(char: string): 'x' | 'y' | 'z' | null {
  if (char === 'x' || char === 'y' || char === 'z') return char;
  return null;
}

export function buildRangeAnalysisFallback(regionDescription: string, integrationOrder: string): IntegralRangeAnalysisResult {
  const order = normalizeVariableOrder(integrationOrder.replace(/\s+/g, '').split(''));
  const createRange = (variable: 'x' | 'y' | 'z' | undefined, position: 'inner' | 'middle' | 'outer', label: string) => ({
    axis: variable || 'z',
    variable: variable || 'z',
    orderPosition: position,
    fixedVariables: [],
    lineDirection: '',
    entrySurface: '',
    exitSurface: '',
    lower: '不确定',
    upper: '不确定',
    explanation: `${label}：AI 失败时无法可靠推断，请检查区域描述“${regionDescription}”是否足够完整。`,
  });

  const inner = order[0];
  const middle = order[1];
  const outer = order[2];

  return {
    projectionMethod: {
      summary: `投影法兜底：当前输入“${regionDescription}”与顺序“${integrationOrder}”未能被 AI 稳定解析。`,
      ranges: [
        createRange(inner, 'inner', '投影法内层'),
        createRange(middle, 'middle', '投影法中层'),
        createRange(outer, 'outer', '投影法外层'),
      ],
    },
    sectionMethod: {
      summary: `截面法兜底：当前输入“${regionDescription}”与顺序“${integrationOrder}”未能被 AI 稳定解析。`,
      ranges: [
        createRange(inner, 'inner', '截面法内层'),
        createRange(middle, 'middle', '截面法中层'),
        createRange(outer, 'outer', '截面法外层'),
      ],
    },
    warnings: ['AI 分析失败，请检查输入或 API 配置。'],
  };
}
