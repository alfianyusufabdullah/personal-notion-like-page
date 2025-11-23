import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Calendar, Link as LinkIcon, GripVertical } from 'lucide-react';
import { cn } from '../../../lib/utils';

const KanbanCard = ({ task, index, onClick }) => {
  return (
    <Draggable draggableId={task.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={onClick}
          className={cn(
            "bg-white p-3 rounded-[3px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-[#E9E9E8] cursor-grab active:cursor-grabbing hover:bg-[#FDFDFD] transition-all group relative mb-2",
            snapshot.isDragging ? 'opacity-40 rotate-1 shadow-lg' : 'opacity-100'
          )}
          style={provided.draggableProps.style}
        >
          <div className="flex justify-between items-start mb-1">
            <h4 className="font-medium text-[#37352F] text-sm leading-tight hover:underline decoration-[#37352F]/30 underline-offset-2">{task.name}</h4>
            <div className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 bg-white/80 rounded px-1">
                <GripVertical size={14} className="text-[#9B9A97]" />
            </div>
          </div>
          <div className="flex flex-col gap-1 mt-2">
            <div className="flex items-center gap-2 text-xs text-[#787774]">
                <Calendar size={12} />
                <span>{new Date(task.end).toLocaleDateString('id-ID', { day: 'numeric', month: 'short'})}</span>
            </div>
            {task.dependencies && task.dependencies.length > 0 && (
                <div className="flex items-center gap-2 text-xs text-[#787774]">
                    <LinkIcon size={12} />
                    <span>{task.dependencies.length} Dep.</span>
                </div>
            )}
          </div>
        </div>
      )}
    </Draggable>
  );
};

export default KanbanCard;
