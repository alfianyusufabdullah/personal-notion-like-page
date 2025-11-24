import React, { useState, useEffect } from 'react';
import { Palette, ListTodo, LayoutGrid, Calendar, Settings } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import StatusManager from './StatusManager';
import { cn } from '../../lib/utils';

const WorkspaceHeader = ({ viewType, setViewType, workspaceName, statuses, workspaceId, onRenameWorkspace }) => {
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(workspaceName);

  useEffect(() => {
      setName(workspaceName);
  }, [workspaceName]);

  return (
    <div className="flex flex-col bg-white sticky top-0 z-20">
        <header className="px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-[#37352F]">
                     {isEditing ? (
                        <input 
                            autoFocus
                            className="font-semibold text-lg bg-transparent outline-none border-b border-[#37352F] min-w-[200px]"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onBlur={() => { setIsEditing(false); onRenameWorkspace(name); }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    setIsEditing(false);
                                    onRenameWorkspace(name);
                                }
                            }}
                        />
                     ) : (
                        <span 
                            onClick={() => setIsEditing(true)} 
                            className="font-semibold text-lg cursor-pointer hover:bg-[#EFEFED] px-2 py-0.5 rounded transition-colors"
                        >
                            {workspaceName}
                        </span>
                     )}
                </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setIsSettingsModalOpen(true)}><Settings size={16}/> Settings</Button>
            </div>
        </header>

        <div className="px-4 pb-2 border-b border-[#E9E9E8] flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1 border-b border-transparent">
                 <button onClick={() => setViewType('KANBAN')} className={cn("flex items-center gap-2 px-3 py-1.5 text-sm rounded transition-colors", viewType === 'KANBAN' ? 'bg-[#EFEFED] text-[#37352F] font-medium' : 'text-[#787774] hover:bg-[#EFEFED]')}>
                     <ListTodo size={16} /> Board
                 </button>
                 <button onClick={() => setViewType('GANTT')} className={cn("flex items-center gap-2 px-3 py-1.5 text-sm rounded transition-colors", viewType === 'GANTT' ? 'bg-[#EFEFED] text-[#37352F] font-medium' : 'text-[#787774] hover:bg-[#EFEFED]')}>
                     <LayoutGrid size={16} /> Timeline
                 </button>
                 <button onClick={() => setViewType('CALENDAR')} className={cn("flex items-center gap-2 px-3 py-1.5 text-sm rounded transition-colors", viewType === 'CALENDAR' ? 'bg-[#EFEFED] text-[#37352F] font-medium' : 'text-[#787774] hover:bg-[#EFEFED]')}>
                     <Calendar size={16} /> Calendar
                 </button>
              </div>
              <div id="header-actions" className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
                   {/* View specific actions will be injected here or handled in parent */}
              </div>
        </div>

        <Modal isOpen={isSettingsModalOpen} onClose={() => setIsSettingsModalOpen(false)} title="Workspace Settings" className="max-w-2xl">
            <div className="flex flex-col gap-6 p-1">
                <div>
                    <h3 className="text-sm font-semibold text-[#37352F] mb-4 flex items-center gap-2">
                        <Palette size={16} /> Statuses & Priorities
                    </h3>
                    <div className="bg-[#F7F7F5] p-4 rounded-lg border border-[#E9E9E8]">
                        <StatusManager statuses={statuses} workspaceId={workspaceId} onClose={() => setIsSettingsModalOpen(false)} />
                    </div>
                </div>
            </div>
        </Modal>
    </div>
  );
};

export default WorkspaceHeader;
