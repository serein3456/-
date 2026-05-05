import { useState } from 'react';

interface FormulaEditorProps {
  onInsert: (latex: string) => void;
}

const QUICK_SYMBOLS = [
  { label: '∫', latex: '\\int_{}^{}', display: '∫' },
  { label: 'dx', latex: 'dx', display: 'dx' },
  { label: 'dy', latex: 'dy', display: 'dy' },
  { label: 'dz', latex: 'dz', display: 'dz' },
  { label: '上限', latex: '^{', display: 'ⁿ' },
  { label: '下限', latex: '_{', display: 'ₙ' },
  { label: '分数', latex: '\\frac{}{}', display: '¹⁄₂' },
  { label: '√', latex: '\\sqrt{}', display: '√' },
  { label: 'sin', latex: '\\sin', display: 'sin' },
  { label: 'cos', latex: '\\cos', display: 'cos' },
  { label: 'x²', latex: 'x^2', display: 'x²' },
  { label: 'y²', latex: 'y^2', display: 'y²' },
  { label: 'z²', latex: 'z^2', display: 'z²' },
  { label: 'π', latex: '\\pi', display: 'π' },
  { label: '∞', latex: '\\infty', display: '∞' },
];

function FormulaEditor({ onInsert }: FormulaEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mt-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="text-xs text-gray-400 hover:text-blue-500 transition-colors flex items-center gap-1"
      >
        <svg
          className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
        公式编辑器
      </button>

      {isExpanded && (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_SYMBOLS.map((symbol) => (
              <button
                key={symbol.label}
                onClick={() => onInsert(symbol.latex)}
                className="
                  px-2 py-1 text-sm bg-white border border-gray-300 rounded
                  hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600
                  active:bg-blue-100 transition-all duration-150
                  min-w-[36px] text-center
                "
                title={symbol.latex}
              >
                {symbol.display}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-gray-400">
            点击符号将 LaTeX 代码插入到光标位置
          </p>
        </div>
      )}
    </div>
  );
}

export default FormulaEditor;
