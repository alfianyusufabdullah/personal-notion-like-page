import React, { useState } from 'react';
import { ChevronDown, Plus, Settings, GripVertical, Trash2 } from 'lucide-react';
import { useNavigate, useFetcher } from 'react-router';
import { cn } from '../../lib/utils';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const Sidebar = ({ isOpen, setIsOpen, workspaces, activeWorkspaceId }) => {
  const navigate = useNavigate();
  const fetcher = useFetcher();

  // Modal state for workspace
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleWorkspaceClick = (id) => {
    navigate(`/workspace/${id}`);
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();
    if (confirm('Hapus workspace ini? Semua tugas di dalamnya akan hilang.')) {
        fetcher.submit({ intent: "delete_workspace", id }, { method: "post", action: "/" });
        if (activeWorkspaceId === id) navigate('/');
    }
  };

  const openModal = () => {
    setIsModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    fetcher.submit(formData, { method: "post", action: "/" });
    setIsModalOpen(false);
  };

  const handleDragEnd = (result) => {
    if (!result.destination) return;

    const items = Array.from(workspaces);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Create ordered workspace data for backend
    const orderedWorkspaces = items.map((workspace, index) => ({
      id: workspace.id,
      order: index
    }));

    // Send order update to backend
    const formData = new FormData();
    formData.append("intent", "update_workspace_order");
    formData.append("workspaces", JSON.stringify(orderedWorkspaces));

    fetcher.submit(formData, { method: "post", action: "/" });
  };

  return (
    <>
      <div 
        className={cn(
          "bg-[#F7F7F5] border-r border-[#E9E9E8] flex-shrink-0 flex flex-col transition-all duration-300 h-screen sticky top-0",
          isOpen ? 'w-60' : 'w-0 overflow-hidden'
        )}
      >
          <div className="p-3 mb-2">
             <div className="flex items-center gap-2 px-2 py-1 hover:bg-[#EFEFED] rounded cursor-pointer transition-colors text-[#37352F]">
                 <div className="w-5 h-5 bg-[#E3E2E0] rounded flex items-center justify-center text-xs font-bold">U</div>
                 <span className="text-sm font-medium truncate">User's Notion</span>
                 <ChevronDown size={14} className="text-[#9B9A97] ml-auto"/>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto px-2 space-y-0.5 custom-scrollbar">
              <div className="px-2 py-1 text-xs font-semibold text-[#9B9A97] mb-1">WORKSPACES</div>
              <DragDropContext onDragEnd={handleDragEnd}>
                  <Droppable droppableId="workspaces">
                      {(provided) => (
                          <div
                              {...provided.droppableProps}
                              ref={provided.innerRef}
                              className="space-y-0.5"
                          >
                              {workspaces.map((w, index) => (
                                  <Draggable key={w.id} draggableId={w.id} index={index}>
                                      {(provided, snapshot) => (
                                          <div
                                              ref={provided.innerRef}
                                              {...provided.draggableProps}
                                              onClick={() => handleWorkspaceClick(w.id)}
                                              className={cn(
                                                  "group flex items-center gap-2 px-2 py-1.5 rounded-[4px] cursor-pointer text-sm transition-all relative",
                                                  activeWorkspaceId === w.id
                                                      ? 'bg-[#EFEFED] text-[#37352F] font-medium'
                                                      : 'text-[#6B6B6B] hover:bg-[#EFEFED]',
                                                  snapshot.isDragging && 'bg-[#EFEFED] shadow-lg opacity-90'
                                              )}
                                          >
                                              <div
                                                  {...provided.dragHandleProps}
                                                  className="w-0 overflow-hidden group-hover:w-5 group-hover:opacity-100 opacity-0 hover:bg-[#D3D1CB] rounded transition-all duration-200 cursor-grab active:cursor-grabbing flex items-center justify-center"
                                              >
                                                  <GripVertical size={12} className="text-[#9B9A97]" />
                                              </div>
                                              <span className="text-base select-none">{w.icon}</span>
                                              <span className="truncate flex-1 select-none">{w.name}</span>
                                              <button
                                                  onClick={(e) => handleDelete(e, w.id)}
                                                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-[#D3D1CB] rounded transition-opacity"
                                              >
                                                  <Trash2 size={12} />
                                              </button>
                                          </div>
                                      )}
                                  </Draggable>
                              ))}
                              {provided.placeholder}
                          </div>
                      )}
                  </Droppable>
              </DragDropContext>
              <button
                  onClick={() => openModal()}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-[4px] cursor-pointer text-sm text-[#9B9A97] hover:bg-[#EFEFED] w-full mt-2"
              >
                  <Plus size={16} />
                  <span>Tambah Workspace</span>
              </button>
          </div>

          <div className="p-2 border-t border-[#E9E9E8] space-y-0.5">
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-[4px] cursor-pointer text-sm text-[#6B6B6B] hover:bg-[#EFEFED]">
                  <Settings size={16} />
                  <span>Settings</span>
              </div>
          </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Workspace Baru">
          <form onSubmit={handleSave} className="flex flex-col gap-5">
                <input type="hidden" name="intent" value="create_workspace" />
                <div>
                    <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Nama Workspace</label>
                    <input name="name" required className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] outline-none" placeholder="Contoh: Pekerjaan Kantor..." />
                </div>
                <div>
                    <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Ikon</label>
                    <input name="icon" defaultValue="📁" className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] outline-none" placeholder="Pilih emoji..." />
                </div>
                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8]">
                    <Button variant="primary" type="submit">Mulai</Button>
                </div>
          </form>
      </Modal>
    </>
  );
};

export default Sidebar;
