import type { TeachingCard } from '../store/types';

/**
 * 示例教学卡片数据
 * 实际使用时由 LLM 根据积分表达式和目标顺序动态生成
 */
export const sampleTeachingCards: TeachingCard[] = [
  {
    type: 'core',
    title: '确定目标积分顺序',
    text: '原积分顺序为 dx → dy → dz（从外到内）。现在我们要换序为 dz → dy → dx。首先需要分析积分区域的边界条件。',
    formula: '\\int_0^1 dx \\int_0^x dy \\int_0^y dz \\Rightarrow \\int_?^? dz \\int_?^? dy \\int_?^? dx',
    highlight3D: ['outer-boundary'],
  },
  {
    type: 'core',
    title: '内层积分限（穿线法）',
    text: '从 z 轴正方向看，固定点 (x, y)，z 的范围从 0 到 y。换序后，z 成为最外层变量，范围是 [0, 1]。',
    formula: 'z \\in [0, 1]',
    highlight3D: ['z-axis', 'z-bounds'],
  },
  {
    type: 'core',
    title: '中层积分限（面投影）',
    text: '固定 z 后，在 xy 平面上投影。y 的范围从 z 到 1（因为 z ≤ y ≤ 1）。',
    formula: 'y \\in [z, 1]',
    highlight3D: ['xy-plane', 'y-bounds'],
  },
  {
    type: 'core',
    title: '外层积分限（点投影）',
    text: '固定 (y, z) 后，x 的范围从 y 到 1（因为 y ≤ x ≤ 1）。',
    formula: 'x \\in [y, 1]',
    highlight3D: ['x-axis', 'x-bounds'],
  },
  {
    type: 'core',
    title: '最终表达式',
    text: '换序后的三重积分表达式如下。注意积分限的变化：原来依赖外层变量的内层限，现在变成了常数或仅依赖更内层变量。',
    formula: '\\int_0^1 dz \\int_z^1 dy \\int_y^1 dx = \\frac{1}{6}',
    highlight3D: [],
  },
];
