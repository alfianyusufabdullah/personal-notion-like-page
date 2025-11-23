import React from 'react';
import { Edit2, Trash2 } from 'lucide-react';
import { cn } from '../../../lib/utils';

const GanttTaskList = ({ tasks, rowHeight, hoveredTaskId, setHoveredTaskId, openTaskModal, handleDeleteTask }) => {
  return (
    <div className="w-80 flex-shrink-0 bg-white border-r border-[#E9E9E8] flex flex-col z-10">
      <div className="h-10 bg-white border-b border-[#E9E9E8] flex items-center px-4 font-medium text-xs text-[#9B9A97]">DAFTAR TUGAS ({tasks.length})</div>
      <div className="overflow-y-auto flex-1 custom-scrollbar">
        {tasks.map((task) => (
          <div 
            key={task.id} 
            className={cn(
                "border-b border-[#E9E9E8] px-4 flex items-center justify-between group hover:bg-[#F7F7F5] transition-colors",
                hoveredTaskId === task.id ? 'bg-[#EFEFED]' : ''
            )}
            style={{ height: rowHeight }}
            onMouseEnter={() => setHoveredTaskId(task.id)} 
            onMouseLeave={() => setHoveredTaskId(null)}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[#37352F] text-sm truncate">{task.name}</span>
            </div>
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button onClick={() => openTaskModal(task)} className="text-[#9B9A97] hover:text-[#37352F] p-1"><Edit2 size={14} /></button>
               <button onClick={() => handleDeleteTask(task.id)} className="text-[#9B9A97] hover:text-[#EB5757] p-1"><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        <div 
            className="border-b border-[#E9E9E8] px-4 flex items-center text-sm text-[#9B9A97] italic hover:bg-[#F7F7F5] cursor-pointer" 
            style={{ height: rowHeight }}
            onClick={() => openTaskModal()}
        >
           + Baru
        </div>
      </div>
    </div>
  );
};

export default GanttTaskList;
