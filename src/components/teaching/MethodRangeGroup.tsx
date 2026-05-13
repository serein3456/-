import type { IntegralMethodResult } from '../../store/types';
import RangeCard from './RangeCard';

interface MethodRangeGroupProps {
  title: string;
  result?: IntegralMethodResult | null;
  consistent?: boolean;
  expectedOrder?: string[];
}

const LEVEL_LABELS = ['内层', '中层', '外层'] as const;

function MethodRangeGroup({ title, result, consistent, expectedOrder }: MethodRangeGroupProps) {
  const hasOrderMismatch = Boolean(expectedOrder && result && result.ranges.length === 3 && result.ranges.some((range, index) => range.variable !== expectedOrder[index]));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-gray-800">{title}</h3>
        {consistent && result && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600">
            结果一致
          </span>
        )}
      </div>

      {!result ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">
          当前方法没有返回范围结果。
        </div>
      ) : (
        <>
          <p className="text-sm text-gray-600">{result.summary}</p>
          {hasOrderMismatch && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-700">
              AI 返回顺序与用户顺序不一致，已按用户顺序重新排序。
            </div>
          )}
          {result.ranges.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-300 bg-white p-4 text-sm text-gray-500">
              当前方法没有可展示的三个范围卡片。
            </div>
          ) : (
            <div className="grid gap-3 md:grid-cols-3">
              {result.ranges.map((range, index) => (
                <RangeCard key={`${index}-${range.variable}`} range={range} levelLabel={LEVEL_LABELS[index] || '内层'} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MethodRangeGroup;
