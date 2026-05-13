import type { IntegralRange } from '../../store/types';

interface RangeCardProps {
  range: IntegralRange;
  levelLabel: '内层' | '中层' | '外层';
}

function RangeCard({ range, levelLabel }: RangeCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">
          {levelLabel}
        </span>
        <span className="text-sm font-mono text-gray-500">d{range.variable}</span>
      </div>
      <div className="text-sm text-gray-600">
        下限：<span className="font-mono text-gray-800">{range.lower}</span>
      </div>
      <div className="text-sm text-gray-600">
        上限：<span className="font-mono text-gray-800">{range.upper}</span>
      </div>
    </div>
  );
}

export default RangeCard;
