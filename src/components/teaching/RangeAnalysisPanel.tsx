import { useState, useEffect, useMemo } from 'react';
import { useAppStore } from '../../store/useAppStore';
import { analyzeIntegralRange } from '../../services/llmService';
import type { IntegralMethodResult, IntegralRangeAnalysisResult } from '../../store/types';
import MethodRangeGroup from './MethodRangeGroup';

function isSameResult(a: IntegralRangeAnalysisResult['projectionMethod'], b: IntegralRangeAnalysisResult['sectionMethod']) {
  if (a.ranges.length !== 3 || b.ranges.length !== 3) return false;
  return a.ranges.every((range, index) => {
    const other = b.ranges[index];
    return other && range.variable === other.variable && range.lower === other.lower && range.upper === other.upper && range.explanation === other.explanation;
  });
}

function getLevelLabel(index: number): '内层' | '中层' | '外层' {
  if (index === 0) return '内层';
  if (index === 1) return '中层';
  return '外层';
}

function logMethodOrder(label: string, method?: IntegralMethodResult | null) {
  console.log(`[RangeAnalysisPanel] ${label}`, {
    order: method?.ranges.map((range, index) => ({
      index,
      variable: range.variable,
      levelLabel: getLevelLabel(index),
      lower: range.lower,
      upper: range.upper,
    })) ?? [],
  });
}

function RangeAnalysisPanel() {
  const rawInput = useAppStore((s) => s.rawInput);
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);
  const variableOrder = useAppStore((s) => s.variableOrder);
  const sectionMode = useAppStore((s) => s.sectionMode);
  const setSectionMode = useAppStore((s) => s.setSectionMode);
  const sliceValue = useAppStore((s) => s.sliceValue);
  const setSliceValue = useAppStore((s) => s.setSliceValue);
  const sliceRange = useAppStore((s) => s.sliceRange);
  const setSliceRange = useAppStore((s) => s.setSliceRange);
  const [regionDescription, setRegionDescription] = useState(rawInput.trim());
  const [integrationOrder, setIntegrationOrder] = useState(variableOrder.join(' '));
  const [result, setResult] = useState<IntegralRangeAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setRegionDescription(rawInput.trim());
  }, [rawInput]);

  useEffect(() => {
    setIntegrationOrder(variableOrder.join(' '));
  }, [variableOrder]);

  const innerVariable = useMemo(() => {
    const v = variableOrder[0];
    return v === 'x' || v === 'y' || v === 'z' ? v : 'z';
  }, [variableOrder]);

  const sectionPlaneLabel = innerVariable === 'x' ? 'yz' : innerVariable === 'y' ? 'xz' : 'xy';

  useEffect(() => {
    const min = parsedIntegral ? Number(parsedIntegral.limits.outer.lower) : 0;
    const max = parsedIntegral ? Number(parsedIntegral.limits.outer.upper) : 1;
    const lo = Number.isFinite(min) ? min : 0;
    const hi = Number.isFinite(max) && max > lo ? max : lo + 1;
    setSliceRange({ min: lo, max: hi });
    setSliceValue((lo + hi) / 2);
  }, [innerVariable, parsedIntegral, setSliceRange, setSliceValue]);

  const handleAnalyze = async () => {
    if (!regionDescription.trim()) {
      setError('请先输入积分区域描述后再分析。');
      return;
    }
    if (!integrationOrder.trim()) {
      setError('请输入积分顺序，例如 dz dy dx。');
      return;
    }

    console.log('[RangeAnalysisPanel] analyzeIntegralRange input', {
      regionDescription,
      integrationOrder,
      rawInput,
      variableOrder,
      parsedIntegral,
    });

    setLoading(true);
    setError('');
    try {
      const data = await analyzeIntegralRange(regionDescription, integrationOrder);
      console.log('[RangeAnalysisPanel] analyzeIntegralRange result', data);
      logMethodOrder('projectionMethod final render order', data.projectionMethod);
      logMethodOrder('sectionMethod final render order', data.sectionMethod);
      setResult(data);
    } catch (err) {
      console.error('[RangeAnalysisPanel] analyzeIntegralRange error', err);
      setError(err instanceof Error ? err.message : 'AI 分析失败，请检查输入或 API 配置');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const same = result ? isSameResult(result.projectionMethod, result.sectionMethod) : false;

  return (
    <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex gap-2">
        <button
          className={`px-3 py-1.5 rounded-lg text-sm ${sectionMode === 'projection' ? 'bg-blue-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => {
            console.log('[RangeAnalysisPanel] method switch -> projection');
            setSectionMode('projection');
          }}
        >
          投影法
        </button>
        <button
          className={`px-3 py-1.5 rounded-lg text-sm ${sectionMode === 'section' ? 'bg-fuchsia-500 text-white' : 'bg-gray-200 text-gray-700'}`}
          onClick={() => {
            console.log('[RangeAnalysisPanel] method switch -> section');
            setSectionMode('section');
          }}
        >
          截面法
        </button>
      </div>

      {sectionMode === 'section' && (
        <div className="rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-3 space-y-2">
          <p className="text-sm text-fuchsia-700">平行于 {sectionPlaneLabel} 平面（内层变量 {innerVariable}，切片形式 {innerVariable} = k）</p>
          <input
            type="range"
            min={sliceRange.min}
            max={sliceRange.max}
            step={(sliceRange.max - sliceRange.min) / 200 || 0.01}
            value={sliceValue}
            onChange={(e) => setSliceValue(Number(e.target.value))}
            className="w-full"
          />
          <p className="text-xs text-fuchsia-700">当前切片：{innerVariable} = {sliceValue.toFixed(3)} | 积分顺序（内到外）：{variableOrder.join(' ') || 'z y x'}</p>
        </div>
      )}

      <div className="space-y-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">积分区域描述</label>
          <textarea
            value={regionDescription}
            onChange={(e) => setRegionDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-400"
            placeholder="例如：由 z = x^2 + y^2 与 z = 4 围成的区域"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">积分顺序（从内到外）</label>
          <input
            value={integrationOrder}
            onChange={(e) => setIntegrationOrder(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-mono outline-none focus:border-blue-400"
            placeholder="例如：dz dy dx"
          />
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className="w-full rounded-lg bg-blue-500 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:bg-gray-400"
        >
          {loading ? '正在分析...' : 'AI 确认范围'}
        </button>
        {error && <p className="text-sm text-red-500">{error}</p>}
      </div>

      {result && (
        <div className="space-y-6">
          <MethodRangeGroup title="投影法" result={result.projectionMethod} consistent={same} expectedOrder={variableOrder} />
          <MethodRangeGroup title="截面法" result={result.sectionMethod} consistent={same} expectedOrder={variableOrder} />
          {result.warnings.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700 space-y-1">
              {result.warnings.map((warning, index) => (
                <p key={index}>{warning}</p>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RangeAnalysisPanel;
