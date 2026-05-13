import { DndContext, closestCenter, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, rectSortingStrategy } from '@dnd-kit/sortable';
import { useAppStore } from '../../store/useAppStore';
import VariableCard from './VariableCard';

function DragSortArea() {
  const variableOrder = useAppStore((s) => s.variableOrder);
  const setVariableOrder = useAppStore((s) => s.setVariableOrder);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = variableOrder.indexOf(active.id as string);
      const newIndex = variableOrder.indexOf(over.id as string);
      setVariableOrder(arrayMove(variableOrder, oldIndex, newIndex));
    }
  };

  if (variableOrder.length === 0) return null;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700">
        拖拽调整积分顺序（从内到外）：
      </label>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={variableOrder} strategy={rectSortingStrategy}>
          <div className="flex gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200 min-h-[52px]">
            {variableOrder.map((v) => (
              <VariableCard key={v} id={v} variable={v} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
      <p className="text-xs text-gray-400">
        当前顺序：{variableOrder.map((v) => `d${v}`).join(' → ')}
        （从内层到外层）
      </p>
    </div>
  );
}

export default DragSortArea;
