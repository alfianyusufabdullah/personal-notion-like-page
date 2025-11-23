import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { Plus, Settings } from 'lucide-react';
import KanbanCard from './KanbanCard';
import { cn } from '../../../lib/utils';

const KanbanColumn = ({ status, tasks, openTaskModal, openStatusManager }) => {
  return (
    <div className="flex flex-col w-[260px] rounded-sm transition-colors duration-200 h-full flex-shrink-0">
        <div className="p-2 flex justify-between items-center mb-1">
            <div className="flex items-center gap-2">
                <span className={cn("w-3 h-3 rounded-full opacity-60", status.color.bg.replace('bg-', 'bg-opacity-100 bg-'))}></span>
                <h3 className="font-medium text-[#37352F] text-sm">{status.label}</h3>
                <span className="text-[#9B9A97] text-xs font-normal ml-1">{tasks.length}</span>
            </div>
            <div className="flex items-center gap-1">
                <button onClick={() => openTaskModal(null, status.id)} className="text-[#9B9A97] hover:text-[#37352F]"><Plus size={14}/></button>
                <button onClick={openStatusManager} className="text-[#9B9A97] hover:text-[#37352F]" title="Edit Status"><Settings size={14}/></button>
            </div>
        </div>
        
        <Droppable droppableId={status.id}>
            {(provided, snapshot) => (
                <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={cn(
                        "flex-1 overflow-y-auto px-2 pb-4 space-y-2 custom-scrollbar rounded-sm min-h-[150px]",
                        snapshot.isDraggingOver ? 'bg-[#EFEFED]/50' : 'bg-[#F7F7F5]/50'
                    )}
                >
                    {tasks.map((task, index) => (
                        <KanbanCard key={task.id} task={task} index={index} onClick={() => openTaskModal(task)} />
                    ))}
                    {provided.placeholder}
                    
                    <button onClick={() => openTaskModal(null, status.id)} className="flex items-center gap-2 text-xs text-[#9B9A97] hover:text-[#37352F] p-1 mt-1 transition-colors w-full text-left">
                        <Plus size={12} /> Baru
                    </button>
                </div>
            )}
        </Droppable>
    </div>
  );
};

export default KanbanColumn;
