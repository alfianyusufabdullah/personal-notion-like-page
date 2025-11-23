import React, { useState, useMemo } from 'react';
import { useLoaderData, useFetcher, useParams } from 'react-router';
import { db } from '../db';
import { tasks, statuses, workspaces } from '../db/schema';
import { eq, and, asc, inArray } from 'drizzle-orm';
import WorkspaceHeader from '../components/workspace/WorkspaceHeader';
import KanbanBoard from '../components/workspace/kanban/KanbanBoard';
import GanttChart from '../components/workspace/gantt/GanttChart';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import DatePicker from '../components/ui/DatePicker';
import { ChevronDown } from 'lucide-react';

export async function loader({ params }) {
  const workspaceId = params.workspaceId;
  
  const workspaceTasks = await db.select().from(tasks).where(eq(tasks.workspaceId, workspaceId)).orderBy(asc(tasks.order));
  const workspaceStatuses = await db.select().from(statuses).where(eq(statuses.workspaceId, workspaceId)).orderBy(asc(statuses.order));
  const workspace = await db.query.workspaces.findFirst({ where: eq(workspaces.id, workspaceId) });

  return { tasks: workspaceTasks, statuses: workspaceStatuses, workspace };
}

export async function action({ request, params }) {
  const formData = await request.formData();
  const intent = formData.get("intent");
  const workspaceId = params.workspaceId;

  if (intent === "create_task") {
    const name = formData.get("name");
    const start = new Date(formData.get("start"));
    const end = new Date(formData.get("end"));
    const status = formData.get("status");
    const dependencies = formData.get("dependencies") ? [formData.get("dependencies")] : [];
    
    // Calculate order
    const existingTasks = await db.select().from(tasks).where(eq(tasks.workspaceId, workspaceId));
    const order = existingTasks.length;

    await db.insert(tasks).values({
      name, start, end, status, workspaceId, order, dependencies
    });
    return null;
  }

  if (intent === "update_task") {
    const id = formData.get("id");
    const updates = {};
    if (formData.has("name")) updates.name = formData.get("name");
    if (formData.has("start")) updates.start = new Date(formData.get("start"));
    if (formData.has("end")) updates.end = new Date(formData.get("end"));
    if (formData.has("status")) updates.status = formData.get("status");
    if (formData.has("dependencies")) updates.dependencies = [formData.get("dependencies")];
    if (formData.has("order")) updates.order = parseInt(formData.get("order"));

    await db.update(tasks).set(updates).where(eq(tasks.id, id));
    return null;
  }

  if (intent === "delete_task") {
    const id = formData.get("id");
    await db.delete(tasks).where(eq(tasks.id, id));
    return null;
  }

  if (intent === "update_statuses") {
      const newStatuses = JSON.parse(formData.get("statuses"));
      
      // 1. Update existing and insert new
      for (const s of newStatuses) {
          const existing = await db.select().from(statuses).where(eq(statuses.id, s.id));
          if (existing.length > 0) {
              await db.update(statuses).set({ label: s.label, color: s.color, order: s.order }).where(eq(statuses.id, s.id));
          } else {
              // Ensure workspaceId is set
              await db.insert(statuses).values({ ...s, workspaceId });
          }
      }

      // 2. Delete removed statuses
      const newIds = newStatuses.map(s => s.id);
      const currentStatuses = await db.select().from(statuses).where(eq(statuses.workspaceId, workspaceId));
      const idsToDelete = currentStatuses.filter(s => !newIds.includes(s.id)).map(s => s.id);
      
      if (idsToDelete.length > 0) {
          await db.delete(statuses).where(inArray(statuses.id, idsToDelete));
      }
      
      return null;
  }

  return null;
}

export default function Workspace() {
  const { tasks: initialTasks, statuses, workspace } = useLoaderData();
  const fetcher = useFetcher();
  const [viewType, setViewType] = useState('KANBAN');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [preselectedStatus, setPreselectedStatus] = useState(null);
  
  // Date Picker State
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  // Optimistic UI could be implemented here, but for now relying on loader revalidation
  const filteredTasks = initialTasks; 

  const openTaskModal = (task = null, statusId = null) => {
      setEditingTask(task);
      setPreselectedStatus(statusId);
      setStartDate(task ? new Date(task.start) : new Date());
      setEndDate(task ? new Date(task.end) : new Date());
      setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    if (editingTask) {
        formData.append("intent", "update_task");
        formData.append("id", editingTask.id);
    } else {
        formData.append("intent", "create_task");
    }

    fetcher.submit(formData, { method: "post" });
    
    setIsTaskModalOpen(false);
    setEditingTask(null);
    setPreselectedStatus(null);
  };

  const handleDeleteTask = (taskId) => {
      if(confirm("Hapus tugas ini?")) {
          fetcher.submit({ intent: "delete_task", id: taskId }, { method: "post" });
      }
  }

  return (
    <div className="flex flex-col h-full">
        <WorkspaceHeader 
            viewType={viewType} 
            setViewType={setViewType} 
            workspaceName={workspace?.name} 
            openStatusManager={() => {}} // Not used directly, StatusManager is inside Header
        />
        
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
                    statuses={statuses}
                    openTaskModal={openTaskModal} 
                    handleDeleteTask={handleDeleteTask}
                />
            ) : (
                <KanbanBoard 
                    filteredTasks={filteredTasks} 
                    statuses={statuses}
                    openTaskModal={openTaskModal} 
                    openStatusManager={() => {}} 
                    onTaskMove={(taskId, newStatusId, newOrder) => {
                        fetcher.submit(
                            { intent: "update_task", id: taskId, status: newStatusId, order: newOrder },
                            { method: "post" }
                        );
                    }}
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
                        <DatePicker date={startDate} onSelect={setStartDate} name="start" />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Selesai</label>
                        <DatePicker date={endDate} onSelect={setEndDate} name="end" />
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
