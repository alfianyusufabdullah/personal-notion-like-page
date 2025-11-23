import React, { useState } from 'react';
import { Sidebar as SidebarIcon, ChevronRight, Palette, ListTodo, LayoutGrid } from 'lucide-react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import StatusManager from './StatusManager';
import { cn } from '../../lib/utils';

const WorkspaceHeader = ({ viewType, setViewType, workspaceName, openStatusManager, statuses, workspaceId }) => {
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

  return (
    <div className="flex flex-col bg-white sticky top-0 z-20">
        <header className="px-4 py-3 flex justify-between items-center">
            <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-sm text-[#37352F]">
                     <span className="font-semibold text-lg">{workspaceName}</span>
                </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setIsStatusModalOpen(true)}><Palette size={16}/> Status</Button>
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
              </div>
              <div id="header-actions" className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
                   {/* View specific actions will be injected here or handled in parent */}
              </div>
        </div>

        <Modal isOpen={isStatusModalOpen} onClose={() => setIsStatusModalOpen(false)} title="Kelola Status / Prioritas">
            <StatusManager statuses={statuses} workspaceId={workspaceId} onClose={() => setIsStatusModalOpen(false)} />
        </Modal>
    </div>
  );
};

export default WorkspaceHeader;
