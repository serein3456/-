import { useRef, useEffect } from 'react';
import type { QAItem } from '../../store/types';
import MarkdownRenderer from './MarkdownRenderer';

interface OutputBoxProps {
  qaHistory: QAItem[];
  isLoading: boolean;
}

function OutputBox({ qaHistory, isLoading }: OutputBoxProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // 新消息时自动滚动到底部
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [qaHistory, isLoading]);

  if (qaHistory.length === 0 && !isLoading) {
    return null;
  }

  return (
    <div className="border border-gray-200 rounded-xl bg-gray-50 overflow-hidden">
      {/* 标题栏 */}
      <div className="px-3 py-2 bg-white border-b border-gray-100 flex items-center gap-2">
        <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
        <span className="text-xs font-medium text-gray-600">AI 问答</span>
      </div>

      {/* 消息列表 */}
      <div className="max-h-[300px] overflow-y-auto p-3 space-y-3">
        {qaHistory.map((item) => (
          <div key={item.timestamp} className="space-y-2">
            {/* 学生问题 */}
            <div className="flex justify-end">
              <div className="max-w-[80%] px-3 py-2 bg-blue-500 text-white rounded-2xl rounded-br-md text-sm">
                {item.question}
              </div>
            </div>

            {/* AI 回答 */}
            <div className="flex justify-start">
              <div className="max-w-[85%] px-3 py-2 bg-white border border-gray-200 rounded-2xl rounded-bl-md text-sm shadow-sm">
                <MarkdownRenderer content={item.answer} />
              </div>
            </div>
          </div>
        ))}

        {/* 加载中指示器 */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="px-4 py-3 bg-white border border-gray-200 rounded-2xl rounded-bl-md shadow-sm">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}

export default OutputBox;
