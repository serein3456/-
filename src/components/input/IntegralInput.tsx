import { useState, useRef, useEffect, useCallback } from 'react';
import katex from 'katex';
import ParseButton from './ParseButton';
import FormulaEditor from './FormulaEditor';
import { useAppStore } from '../../store/useAppStore';
import { parseLatexIntegral } from '../../utils/latexParser';

function IntegralInput() {
  const rawInput = useAppStore((s) => s.rawInput);
  const setRawInput = useAppStore((s) => s.setRawInput);
  const setParsedIntegral = useAppStore((s) => s.setParsedIntegral);
  const setVariableOrder = useAppStore((s) => s.setVariableOrder);
  const appFlow = useAppStore((s) => s.appFlow);

  const [previewHtml, setPreviewHtml] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isReadOnly = appFlow === 'teaching';

  // KaTeX 实时预览
  useEffect(() => {
    if (!rawInput.trim()) {
      setPreviewHtml('');
      return;
    }
    try {
      const html = katex.renderToString(rawInput, {
        throwOnError: false,
        displayMode: true,
        output: 'html',
      });
      setPreviewHtml(html);
      setError(null);
    } catch {
      // 输入过程中的不完整表达式不报错
      try {
        const html = katex.renderToString(rawInput, {
          throwOnError: false,
          displayMode: true,
          output: 'html',
          strict: false,
        });
        setPreviewHtml(html);
      } catch {
        setPreviewHtml('');
      }
    }
  }, [rawInput]);

  // 插入 LaTeX 符号到光标位置
  const handleInsert = useCallback((latex: string) => {
    const textarea = textareaRef.current;
    if (!textarea || isReadOnly) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = rawInput.substring(0, start);
    const after = rawInput.substring(end);

    const newInput = before + latex + after;
    setRawInput(newInput);

    // 设置光标位置
    requestAnimationFrame(() => {
      const cursorPos = start + latex.length;
      textarea.setSelectionRange(cursorPos, cursorPos);
      textarea.focus();
    });
  }, [rawInput, setRawInput, isReadOnly]);

  // 解析积分
  const handleParse = useCallback(() => {
    if (!rawInput.trim()) {
      setError('请输入积分表达式');
      return;
    }

    setIsParsing(true);
    setError(null);

    try {
      const parsed = parseLatexIntegral(rawInput);
      setParsedIntegral(parsed);
      // 这里把拖拽数组统一定义成“从内到外”顺序。
      // 为什么要反转：解析器读出来的原始顺序通常是从外到内；但页面拖拽和后续教学都要按内层先、外层后理解。
      // 例如 [z, y, x] 表示先对 z 积分，再对 y 积分，最后对 x 积分。
      setVariableOrder([...parsed.variables].reverse());
    } catch (err) {
      const message = err instanceof Error ? err.message : '解析失败，请检查输入格式';
      setError(message);
      setParsedIntegral(null);
    } finally {
      setIsParsing(false);
    }
  }, [rawInput, setParsedIntegral, setVariableOrder]);

  return (
    <div className="w-full">
      {/* 输入区 */}
      <div className="flex gap-2">
        <textarea
          ref={textareaRef}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          readOnly={isReadOnly}
          placeholder={'请输入三重积分表达式，如：\\int_{0}^{1}dx\\int_{0}^{x}dy\\int_{0}^{y}dz'}
          className={`
            flex-1 px-3 py-2 border rounded-lg text-sm font-mono
            resize-none overflow-x-auto
            transition-colors duration-200
            ${isReadOnly
              ? 'bg-gray-50 border-gray-200 text-gray-600 cursor-default'
              : 'bg-white border-gray-300 text-gray-800 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none'
            }
            ${error ? 'border-red-300' : ''}
          `}
          rows={2}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !isReadOnly) {
              e.preventDefault();
              handleParse();
            }
          }}
        />
        {!isReadOnly && (
          <ParseButton onClick={handleParse} disabled={!rawInput.trim()} isLoading={isParsing} />
        )}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mt-1.5 flex items-start gap-1.5 text-red-500 text-xs">
          <svg className="w-3.5 h-3.5 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z" clipRule="evenodd" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {/* 公式编辑器 */}
      {!isReadOnly && <FormulaEditor onInsert={handleInsert} />}

      {/* KaTeX 实时预览 */}
      {previewHtml && (
        <div className="mt-2 p-3 bg-gray-50 rounded-lg border border-gray-100 min-h-[48px] flex items-center justify-center overflow-x-auto">
          <div
            className="katex-preview"
            dangerouslySetInnerHTML={{ __html: previewHtml }}
          />
        </div>
      )}
    </div>
  );
}

export default IntegralInput;
