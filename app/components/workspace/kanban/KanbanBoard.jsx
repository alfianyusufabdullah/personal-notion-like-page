import { DragDropContext } from '@hello-pangea/dnd';
import KanbanColumn from './KanbanColumn';

const KanbanBoard = ({ filteredTasks, statuses, openTaskModal, onTaskMove }) => {
  const onDragEnd = (result) => {
    const { destination, source, draggableId } = result;

    if (!destination) return;

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    const finishStatusId = destination.droppableId;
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
                    />
                ))}
            </div>
        </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
