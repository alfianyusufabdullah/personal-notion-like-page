import React from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import KanbanColumn from './KanbanColumn';

const KanbanBoard = ({ filteredTasks, statuses, openTaskModal, openStatusManager, onTaskMove }) => {
  
  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const startStatusId = source.droppableId;
    const finishStatusId = destination.droppableId;

    // Calculate new order
    // This is a simplified version. For real DB reordering, we need to handle it carefully.
    // Here we just pass the new status and index (order) to the parent.
    // The parent (workspace.jsx) should handle the logic or we calculate the exact order number here.
    
    // Let's assume the new order is simply the destination index for now, 
    // but in a real app with gaps, we might need to look at surrounding tasks.
    // Since we re-fetch data, we can just send the new index and let the server handle re-indexing if needed.
    // Or better, send the task ID and new status.
    
    onTaskMove(draggableId, finishStatusId, destination.index);
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
        <div className="flex-1 overflow-x-auto overflow-y-hidden bg-white p-6 border-t border-[#E9E9E8]">
            <div className="flex h-full gap-4 min-w-max">
                {statuses.map(status => (
                    <KanbanColumn 
                        key={status.id} 
                        status={status} 
                        tasks={filteredTasks.filter(t => t.status === status.id).sort((a, b) => a.order - b.order)}
                        openTaskModal={openTaskModal}
                        openStatusManager={openStatusManager}
                    />
                ))}
                <div className="w-[100px] flex-shrink-0">
                     <button onClick={openStatusManager} className="flex items-center gap-2 text-sm text-[#9B9A97] hover:bg-[#EFEFED] px-2 py-1 rounded w-full text-left">
                        <Plus size={14}/> Tambah Status
                     </button>
                 </div>
            </div>
        </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
