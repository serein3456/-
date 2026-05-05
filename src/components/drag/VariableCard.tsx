import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface VariableCardProps {
  id: string;
  variable: string;
}

function VariableCard({ id, variable }: VariableCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 50 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="
        select-none cursor-grab active:cursor-grabbing
        px-4 py-2.5 rounded-lg
        bg-white border-2 border-blue-200
        shadow-sm hover:shadow-md hover:border-blue-400
        text-base font-semibold text-blue-700
        flex items-center justify-center
        min-w-[56px]
        transition-colors duration-150
      "
    >
      d{variable}
    </div>
  );
}

export default VariableCard;
