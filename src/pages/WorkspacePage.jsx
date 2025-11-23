import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWorkspace } from '../context/WorkspaceContext';
import WorkspaceHeader from '../components/workspace/WorkspaceHeader';
import KanbanBoard from '../components/workspace/kanban/KanbanBoard';
import GanttChart from '../components/workspace/gantt/GanttChart';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import { ChevronDown } from 'lucide-react';

const WorkspacePage = () => {
  const { workspaceId } = useParams();
  const { workspaces, setActiveWorkspaceId, tasks, addTask, updateTask, deleteTask, statuses } = useWorkspace();
  const navigate = useNavigate();
  
  const [viewType, setViewType] = useState('KANBAN');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [preselectedStatus, setPreselectedStatus] = useState(null);

  useEffect(() => {
    if (workspaceId) {
        const exists = workspaces.find(w => w.id === workspaceId);
        if (exists) {
            setActiveWorkspaceId(workspaceId);
        } else {
            navigate('/');
        }
    }
  }, [workspaceId, workspaces, setActiveWorkspaceId, navigate]);

  const filteredTasks = useMemo(() => {
    if (!workspaceId) return [];
    return tasks
      .filter(t => t.workspaceId === workspaceId)
      .sort((a, b) => a.order - b.order); 
  }, [tasks, workspaceId]);

  const openTaskModal = (task = null, statusId = null) => {
      setEditingTask(task);
      setPreselectedStatus(statusId);
      setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const start = formData.get('start');
    const end = formData.get('end');
    
    if (new Date(end) < new Date(start)) { alert("Tanggal selesai tidak valid."); return; }

    const newTask = {
        id: editingTask ? editingTask.id : Date.now().toString(),
        workspaceId: workspaceId,
        name: formData.get('name'),
        start: start,
        end: end,
        status: formData.get('status'),
        order: editingTask ? editingTask.order : (tasks.length > 0 ? Math.max(...tasks.map(t => t.order)) + 1 : 0),
        dependencies: formData.get('dependencies') ? [formData.get('dependencies')] : []
    };

    if (editingTask) {
        updateTask(newTask);
    } else {
        addTask(newTask);
    }
    
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setPreselectedStatus(null);
  };

  return (
    <div className="flex flex-col h-full">
        <WorkspaceHeader viewType={viewType} setViewType={setViewType} />
        
        {filteredTasks.length === 0 && !isTaskModalOpen ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#9B9A97]">
                <div className="text-4xl mb-2">📭</div>
                <p>Belum ada tugas di workspace ini.</p>
                <Button variant="ghost" onClick={() => openTaskModal()} className="mt-2">Buat Tugas Pertama</Button>
            </div>
        ) : (
            viewType === 'GANTT' ? (
                <GanttChart 
                    filteredTasks={filteredTasks} 
                    openTaskModal={openTaskModal} 
                    handleDeleteTask={deleteTask}
                />
            ) : (
                <KanbanBoard 
                    filteredTasks={filteredTasks} 
                    openTaskModal={openTaskModal} 
                    openStatusManager={() => {}} // Status manager is in header now
                />
            )
        )}

        <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title={editingTask ? "Edit Tugas" : "Tugas Baru"}>
            <form onSubmit={handleSaveTask} className="flex flex-col gap-5">
                <div>
                    <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Nama Tugas</label>
                    <input name="name" required defaultValue={editingTask?.name} className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] outline-none" placeholder="Nama tugas..." />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Mulai</label>
                        <input type="date" name="start" required defaultValue={editingTask?.start || new Date().toISOString().split('T')[0]} className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] text-[#37352F] outline-none" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Selesai</label>
                        <input type="date" name="end" required defaultValue={editingTask?.end || new Date().toISOString().split('T')[0]} className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] text-[#37352F] outline-none" />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                    <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Status</label>
                    <div className="relative">
                        <select name="status" className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] appearance-none cursor-pointer outline-none" defaultValue={editingTask?.status || preselectedStatus || statuses[0]?.id}>
                        {statuses.map((s) => (<option key={s.id} value={s.id}>{s.label}</option>))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B9A97] pointer-events-none" size={14}/>
                    </div>
                    </div>
                    <div>
                    <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Dependency</label>
                    <div className="relative">
                        <select name="dependencies" className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] appearance-none cursor-pointer outline-none" defaultValue={editingTask?.dependencies?.[0] || ""}>
                            <option value="">(Kosong)</option>
                            {filteredTasks.filter(t => t.id !== editingTask?.id).map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9B9A97] pointer-events-none" size={14}/>
                    </div>
                    </div>
                </div>

                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8]">
                    <Button variant="ghost" onClick={(e) => { e.preventDefault(); setIsTaskModalOpen(false); }}>Batal</Button>
                    <Button variant="primary" type="submit">Selesai</Button>
                </div>
            </form>
        </Modal>
    </div>
  );
};

export default WorkspacePage;
