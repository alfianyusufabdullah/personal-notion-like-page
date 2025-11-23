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
import Editor from '../components/ui/Editor';
import { ChevronDown, Calendar, CheckCircle2, Link as LinkIcon, AlignLeft } from 'lucide-react';
import { cn } from '../lib/utils';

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
    const description = formData.get("description");
    const dependencies = formData.get("dependencies") ? [formData.get("dependencies")] : [];
    
    const existingTasks = await db.select().from(tasks).where(eq(tasks.workspaceId, workspaceId));
    const order = existingTasks.length;

    await db.insert(tasks).values({
      name, start, end, status, description, workspaceId, order, dependencies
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
    if (formData.has("description")) updates.description = formData.get("description");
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

      for (const s of newStatuses) {
          const existing = await db.select().from(statuses).where(eq(statuses.id, s.id));
          if (existing.length > 0) {
              // Update existing status
              await db.update(statuses).set({
                  label: s.label,
                  color: s.color,
                  order: s.order
              }).where(eq(statuses.id, s.id));
          } else if (!s.id.startsWith('temp-')) {
              // Insert new status (only if it's not a temp ID)
              await db.insert(statuses).values({
                  id: s.id,
                  label: s.label,
                  color: s.color,
                  order: s.order,
                  workspaceId: workspaceId
              });
          }
      }

      // Get all current statuses to identify ones to delete
      const currentStatuses = await db.select().from(statuses).where(eq(statuses.workspaceId, workspaceId));
      const newIds = newStatuses.filter(s => !s.id.startsWith('temp-')).map(s => s.id);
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
  
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [description, setDescription] = useState('');

  const filteredTasks = initialTasks; 

  const openTaskModal = (task = null, statusId = null) => {
      setEditingTask(task);
      setPreselectedStatus(statusId);
      setStartDate(task ? new Date(task.start) : new Date());
      setEndDate(task ? new Date(task.end) : new Date());
      setDescription(task?.description || '');
      setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    formData.append("description", description);
    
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
            statuses={statuses}
            workspaceId={workspace?.id}
            openStatusManager={() => {}} 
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

        <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title={null}>
            <form onSubmit={handleSaveTask} className="flex flex-col h-full">
                <div className="mb-6">
                    <input 
                        name="name" 
                        required 
                        defaultValue={editingTask?.name} 
                        className="w-full text-3xl font-bold text-[#37352F] placeholder-[#9B9A97] border-none outline-none bg-transparent" 
                        placeholder="Nama tugas..." 
                    />
                </div>
                
                <div className="space-y-1 mb-6">
                    {/* Status Property */}
                    <div className="flex items-center h-8">
                        <div className="w-32 flex items-center gap-2 text-[#9B9A97] text-sm">
                            <CheckCircle2 size={16} />
                            <span>Status</span>
                        </div>
                        <div className="flex-1">
                             <div className="relative inline-block">
                                <select name="status" className="appearance-none bg-[#EFEFED] hover:bg-[#E3E2E0] px-2 py-1 rounded text-sm text-[#37352F] cursor-pointer outline-none pr-6 transition-colors" defaultValue={editingTask?.status || preselectedStatus || statuses[0]?.id}>
                                {statuses.map((s) => (<option key={s.id} value={s.id}>{s.label}</option>))}
                                </select>
                                <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#9B9A97] pointer-events-none" size={12}/>
                            </div>
                        </div>
                    </div>

                    {/* Start Date Property */}
                    <div className="flex items-center h-8">
                        <div className="w-32 flex items-center gap-2 text-[#9B9A97] text-sm">
                            <Calendar size={16} />
                            <span>Mulai</span>
                        </div>
                        <div className="flex-1">
                            <DatePicker date={startDate} onSelect={setStartDate} name="start" className="w-fit" />
                        </div>
                    </div>

                    {/* End Date Property */}
                    <div className="flex items-center h-8">
                        <div className="w-32 flex items-center gap-2 text-[#9B9A97] text-sm">
                            <Calendar size={16} />
                            <span>Selesai</span>
                        </div>
                        <div className="flex-1">
                            <DatePicker date={endDate} onSelect={setEndDate} name="end" className="w-fit" />
                        </div>
                    </div>

                     {/* Dependencies Property */}
                     <div className="flex items-center h-8">
                        <div className="w-32 flex items-center gap-2 text-[#9B9A97] text-sm">
                            <LinkIcon size={16} />
                            <span>Dependency</span>
                        </div>
                        <div className="flex-1">
                             <div className="relative inline-block w-full max-w-[200px]">
                                <select name="dependencies" className="w-full appearance-none bg-transparent hover:bg-[#EFEFED] px-2 py-1 rounded text-sm text-[#37352F] cursor-pointer outline-none transition-colors" defaultValue={editingTask?.dependencies?.[0] || ""}>
                                    <option value="">(Kosong)</option>
                                    {filteredTasks.filter(t => t.id !== editingTask?.id).map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="border-t border-[#E9E9E8] pt-6 flex-1 flex flex-col min-h-0">
                     <div className="flex items-center gap-2 text-[#37352F] font-semibold mb-2">
                        <AlignLeft size={18} />
                        <span>Keterangan</span>
                     </div>
                     <div className="flex-1 overflow-y-auto min-h-[200px] -mx-4 px-4">
                        <Editor content={description} onChange={setDescription} placeholder="Tulis deskripsi, tekan '/' untuk command..." />
                     </div>
                </div>

                <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8] sticky bottom-0 bg-white">
                    <Button variant="ghost" onClick={(e) => { e.preventDefault(); setIsTaskModalOpen(false); }}>Batal</Button>
                    <Button variant="primary" type="submit">Selesai</Button>
                </div>
            </form>
        </Modal>
    </div>
  );
};
