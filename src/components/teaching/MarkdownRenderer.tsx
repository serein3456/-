import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';

interface MarkdownRendererProps {
  content: string;
  className?: string;
}

/**
 * Markdown + LaTeX 渲染组件
 * 支持:
 * - 标准 Markdown 语法
 * - 行内公式 $...$
 * - 块级公式 $$...$$
 */
const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // 自定义段落样式
          p: ({ children }) => (
            <p className="text-sm text-gray-600 leading-relaxed mb-2 last:mb-0">{children}</p>
          ),
          // 自定义标题样式
          h1: ({ children }) => (
            <h1 className="text-lg font-bold text-gray-800 mb-2">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-base font-bold text-gray-800 mb-2">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-sm font-bold text-gray-800 mb-1">{children}</h3>
          ),
          // 自定义列表样式
          ul: ({ children }) => (
            <ul className="list-disc list-inside text-sm text-gray-600 space-y-1 mb-2">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="list-decimal list-inside text-sm text-gray-600 space-y-1 mb-2">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed">{children}</li>
          ),
          // 强调
          strong: ({ children }) => (
            <strong className="font-semibold text-gray-800">{children}</strong>
          ),
          // 代码块
          code: ({ className: codeClassName, children }) => {
            const isInline = !codeClassName;
            if (isInline) {
              return (
                <code className="px-1 py-0.5 bg-gray-100 rounded text-xs font-mono text-gray-700">
                  {children}
                </code>
              );
            }
            return (
              <pre className="bg-gray-50 rounded-lg p-2 overflow-x-auto mb-2">
                <code className={codeClassName}>{children}</code>
              </pre>
            );
          },
          // KaTeX 公式块已经有 rehype-katex 处理，这里确保块级公式居中
          // rehype-katex 会将 $$...$$ 转为 <math> 标签
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
