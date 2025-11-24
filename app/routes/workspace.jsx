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
import DateRangePicker from '../components/ui/DateRangePicker';
import Editor from '../components/ui/Editor';
import { ChevronDown, Calendar, CheckCircle2, Link as LinkIcon, AlignLeft, ArrowRight, Trash2 } from 'lucide-react';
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
    const name = formData.get("name") || "Untitled";
    const start = formData.get("start") ? new Date(formData.get("start")) : new Date();
    const end = formData.get("end") ? new Date(formData.get("end")) : new Date();
    const status = formData.get("status");
    const description = formData.get("description") || "";
    const dependencies = formData.get("dependencies") ? [formData.get("dependencies")] : [];
    
    const existingTasks = await db.select().from(tasks).where(eq(tasks.workspaceId, workspaceId));
    const order = existingTasks.length;

    const result = await db.insert(tasks).values({
      name, start, end, status, description, workspaceId, order, dependencies
    }).returning({ insertedId: tasks.id });
    
    return { newTaskId: result[0].insertedId };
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

  if (intent === "update_workspace") {
      const name = formData.get("name");
      await db.update(workspaces).set({ name }).where(eq(workspaces.id, workspaceId));
      return null;
  }

  return null;
}

export function meta() {
    return [{
        title: "Workspace",
    }];
}

export default function Workspace() {
  const { tasks: initialTasks, statuses, workspace } = useLoaderData();
  const fetcher = useFetcher();
  const [viewType, setViewType] = useState('KANBAN');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [preselectedStatus, setPreselectedStatus] = useState(null);
  
  const [dateRange, setDateRange] = useState({ from: new Date(), to: new Date() });
  const [description, setDescription] = useState('');
  
  // Refs for debouncing
  const nameDebounceRef = React.useRef(null);
  const descDebounceRef = React.useRef(null);

  const filteredTasks = initialTasks; 

  // Watch for new task creation to open modal
  React.useEffect(() => {
    if (fetcher.data?.newTaskId) {
        const newTask = initialTasks.find(t => t.id === fetcher.data.newTaskId);
        if (newTask) {
            setEditingTask(newTask);
            setDateRange({ 
                from: new Date(newTask.start), 
                to: new Date(newTask.end) 
            });
            setDescription(newTask.description || '');
            setIsTaskModalOpen(true);
        }
    }
  }, [fetcher.data, initialTasks]);

  const openTaskModal = (task = null, statusId = null) => {
      if (task) {
          setEditingTask(task);
          setPreselectedStatus(statusId);
          setDateRange({ 
              from: task ? new Date(task.start) : new Date(), 
              to: task ? new Date(task.end) : new Date() 
          });
          setDescription(task?.description || '');
          setIsTaskModalOpen(true);
      } else {
          // Create immediately
          const formData = new FormData();
          formData.append("intent", "create_task");
          formData.append("name", "Untitled");
          if (statusId) formData.append("status", statusId);
          // Default dates are handled in action if missing, or we can send them
          formData.append("start", new Date().toISOString());
          formData.append("end", new Date().toISOString());
          
          fetcher.submit(formData, { method: "post" });
      }
  };

  const handleUpdateTask = (updates) => {
      if (!editingTask) return;
      fetcher.submit(
          { intent: "update_task", id: editingTask.id, ...updates }, 
          { method: "post" }
      );
  };

  const handleDateRangeSelect = (range) => {
      setDateRange(range);
      if (range?.from && range?.to) {
          handleUpdateTask({ 
              start: range.from, 
              end: range.to 
          });
      } else if (range?.from) {
           // Optionally update just start, or wait for both. 
           // Notion usually updates immediately. Let's update start, and keep end as null or same?
           // For simplicity and safety with DB constraints, we might wait for both or set end=start if single day.
           // Let's assume we wait for a complete range or at least 'from'.
           // If 'to' is undefined, it might mean single day selection.
           handleUpdateTask({
               start: range.from,
               end: range.to || range.from // Default to single day if no end selected yet
           });
      }
  };

  const handleNameChange = (e) => {
      const val = e.target.value;
      if (nameDebounceRef.current) clearTimeout(nameDebounceRef.current);
      nameDebounceRef.current = setTimeout(() => {
          handleUpdateTask({ name: val });
      }, 500);
  };

  const handleDescriptionChange = (content) => {
      setDescription(content);
      if (descDebounceRef.current) clearTimeout(descDebounceRef.current);
      descDebounceRef.current = setTimeout(() => {
          handleUpdateTask({ description: content });
      }, 1000);
  };

  const handleDeleteTask = (taskId) => {
      if(confirm("Delete this task?")) {
          fetcher.submit({ intent: "delete_task", id: taskId }, { method: "post" });
          setIsTaskModalOpen(false);
      }
  }

  const handleRenameWorkspace = (newName) => {
      fetcher.submit({ intent: "update_workspace", name: newName }, { method: "post" });
  }

  return (
    <div className="flex flex-col h-full">
        {/* ... (Header and Board/Gantt remain same) */}
        <WorkspaceHeader 
            viewType={viewType} 
            setViewType={setViewType} 
            workspaceName={workspace?.name} 
            statuses={statuses}
            workspaceId={workspace?.id}
            openStatusManager={() => {}} 
            onRenameWorkspace={handleRenameWorkspace}
        />
        
        {filteredTasks.length === 0 && !isTaskModalOpen ? (
            <div className="flex-1 flex flex-col items-center justify-center text-[#9B9A97]">
                <div className="text-4xl mb-2">📭</div>
                <p>No tasks in this workspace yet.</p>
                <Button variant="ghost" onClick={() => openTaskModal()} className="mt-2">Create First Task</Button>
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

        <Modal isOpen={isTaskModalOpen} onClose={() => setIsTaskModalOpen(false)} title={null} className="max-w-5xl h-[90vh]">
            <div className="flex flex-col h-full px-8 py-4">
                {/* Title Section */}
                <div className="mb-8 group flex items-start justify-between gap-4">
                    <input 
                        name="name" 
                        required 
                        defaultValue={editingTask?.name} 
                        onChange={handleNameChange}
                        className="w-full text-5xl font-bold text-[#37352F] placeholder-[#9B9A97] border-none outline-none bg-transparent leading-tight" 
                        placeholder="Untitled" 
                        autoFocus
                    />
                    <button 
                        onClick={() => handleDeleteTask(editingTask?.id)}
                        className="p-2 text-[#9B9A97] hover:text-red-500 hover:bg-red-50 rounded transition-colors"
                        title="Delete task"
                    >
                        <Trash2 size={20} />
                    </button>
                </div>
                
                {/* Properties Section - Notion Style (Vertical List) */}
                <div className="space-y-1 mb-8 max-w-3xl">
                    {/* Status Property */}
                    <div className="flex items-center min-h-[34px] group">
                        <div className="w-[160px] flex items-center gap-2 text-[#9B9A97] text-sm">
                            <div className="flex items-center justify-center w-5 h-5">
                                <CheckCircle2 size={16} />
                            </div>
                            <span>Status</span>
                        </div>
                        <div className="flex-1">
                             <div className="relative inline-block">
                                <select 
                                    name="status" 
                                    className="appearance-none bg-[#EFEFED] hover:bg-[#E3E2E0] px-2 py-1 rounded text-sm text-[#37352F] cursor-pointer outline-none transition-colors min-w-[120px]" 
                                    defaultValue={editingTask?.status || preselectedStatus || statuses[0]?.id}
                                    onChange={(e) => handleUpdateTask({ status: e.target.value })}
                                >
                                {statuses.map((s) => (<option key={s.id} value={s.id}>{s.label}</option>))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Date Property (Combined) */}
                    <div className="flex items-center min-h-[34px] group">
                        <div className="w-[160px] flex items-center gap-2 text-[#9B9A97] text-sm">
                            <div className="flex items-center justify-center w-5 h-5">
                                <Calendar size={16} />
                            </div>
                            <span>Date</span>
                        </div>
                        <div className="flex-1">
                            <DateRangePicker 
                                dateRange={dateRange} 
                                onSelect={handleDateRangeSelect} 
                                className="w-fit" 
                            />
                        </div>
                    </div>

                     {/* Dependencies Property */}
                     <div className="flex items-center min-h-[34px] group">
                        <div className="w-[160px] flex items-center gap-2 text-[#9B9A97] text-sm">
                            <div className="flex items-center justify-center w-5 h-5">
                                <LinkIcon size={16} />
                            </div>
                            <span>Dependency</span>
                        </div>
                        <div className="flex-1">
                             <div className="relative inline-block w-full max-w-[300px]">
                                <select 
                                    name="dependencies" 
                                    className="w-full appearance-none bg-transparent hover:bg-[#EFEFED] px-2 py-1 rounded text-sm text-[#37352F] cursor-pointer outline-none transition-colors truncate" 
                                    defaultValue={editingTask?.dependencies?.[0] || ""}
                                    onChange={(e) => handleUpdateTask({ dependencies: e.target.value })}
                                >
                                    <option value="">(Empty)</option>
                                    {filteredTasks.filter(t => t.id !== editingTask?.id).map(t => (<option key={t.id} value={t.id}>{t.name}</option>))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <div className="h-px bg-[#E9E9E8] mb-8 w-full" />

                {/* Description Area */}
                <div className="flex-1 flex flex-col min-h-0">
                     <div className="flex items-center gap-2 text-[#37352F] font-semibold mb-4 text-lg">
                        <AlignLeft size={20} />
                        <span>Description</span>
                     </div>
                     <div className="flex-1 -mx-2 px-2">
                        <Editor content={description} onChange={handleDescriptionChange} placeholder="Press '/' for commands..." />
                     </div>
                </div>
            </div>
        </Modal>
    </div>
  );
};
