import { motion } from 'framer-motion';
import type { TeachingCard as TeachingCardType } from '../../store/types';
import MarkdownRenderer from './MarkdownRenderer';

interface TeachingCardProps {
  card: TeachingCardType;
}

function TeachingCard({ card }: TeachingCardProps) {
  // 将 text 和 formula 合并为一个完整的 Markdown 内容
  // text 中可能包含 $...$ 行内公式
  // formula 作为独立的块级公式区域
  const fullContent = card.formula
    ? `${card.text}\n\n$$${card.formula}$$`
    : card.text;

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -50, opacity: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm p-4"
    >
      {/* 卡片类型标签 */}
      {card.type && (
        <span className={`
          inline-block px-2 py-0.5 text-xs font-medium rounded mb-2
          ${card.type === 'core' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}
        `}>
          {card.method === 'projection' ? '投影法' : card.method === 'section' ? '截面法' : '核心步骤'}
        </span>
      )}

      {/* 标题 */}
      {!card.hiddenTitle && card.title ? (
        <h3 className="text-base font-semibold text-gray-800 mb-2">
          {card.title}
        </h3>
      ) : null}

      {/* Markdown + LaTeX 渲染内容 */}
      <MarkdownRenderer content={fullContent} />

      {/* 高亮提示 */}
      {card.highlight3D && card.highlight3D.length > 0 && (
        <div className="mt-2 text-xs text-gray-400 flex items-center gap-1">
          <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
            <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
            <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
          </svg>
          <span>高亮: {card.highlight3D.join(', ')}</span>
        </div>
      )}
    </motion.div>
  );
}

export default TeachingCard;
