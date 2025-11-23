import React, { createContext, useState, useContext, useEffect } from 'react';

const WorkspaceContext = createContext();

const NOTION_COLORS = [
  { name: 'Gray', bg: 'bg-[#E3E2E0]', text: 'text-[#32302C]', border: 'border-[#D3D1CB]' },
  { name: 'Brown', bg: 'bg-[#EEE0DA]', text: 'text-[#442A1E]', border: 'border-[#DCC6BE]' },
  { name: 'Orange', bg: 'bg-[#FADEC9]', text: 'text-[#49290E]', border: 'border-[#EBC2A4]' },
  { name: 'Yellow', bg: 'bg-[#FDECC8]', text: 'text-[#402C1B]', border: 'border-[#EAD4A6]' },
  { name: 'Green', bg: 'bg-[#DBEDDB]', text: 'text-[#1C3829]', border: 'border-[#BDE0BD]' },
  { name: 'Blue', bg: 'bg-[#D3E5EF]', text: 'text-[#183347]', border: 'border-[#B6D6E8]' },
  { name: 'Purple', bg: 'bg-[#E8DEEE]', text: 'text-[#412454]', border: 'border-[#D3C4E0]' },
  { name: 'Pink', bg: 'bg-[#F5E0E9]', text: 'text-[#4C2337]', border: 'border-[#EBC6D6]' },
  { name: 'Red', bg: 'bg-[#FFE2DD]', text: 'text-[#5D1715]', border: 'border-[#FFCFC9]' },
];

const DEFAULT_STATUSES = [
  { id: 's1', label: 'Not Started', color: NOTION_COLORS[0], order: 0 },
  { id: 's2', label: 'In Progress', color: NOTION_COLORS[5], order: 1 },
  { id: 's3', label: 'Done', color: NOTION_COLORS[4], order: 2 },
];

export const WorkspaceProvider = ({ children }) => {
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [statuses, setStatuses] = useState(DEFAULT_STATUSES);

  // Helpers
  const addWorkspace = (workspace) => {
    setWorkspaces([...workspaces, workspace]);
    setActiveWorkspaceId(workspace.id);
  };

  const updateWorkspace = (workspace) => {
    setWorkspaces(workspaces.map(w => w.id === workspace.id ? workspace : w));
  };

  const deleteWorkspace = (id) => {
    setWorkspaces(workspaces.filter(w => w.id !== id));
    setTasks(tasks.filter(t => t.workspaceId !== id));
    if (activeWorkspaceId === id) setActiveWorkspaceId(null);
  };

  const addTask = (task) => {
    setTasks([...tasks, task]);
  };

  const updateTask = (task) => {
    setTasks(tasks.map(t => t.id === task.id ? task : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  return (
    <WorkspaceContext.Provider value={{
      workspaces, setWorkspaces,
      activeWorkspaceId, setActiveWorkspaceId,
      tasks, setTasks,
      statuses, setStatuses,
      addWorkspace, updateWorkspace, deleteWorkspace,
      addTask, updateTask, deleteTask,
      NOTION_COLORS
    }}>
      {children}
    </WorkspaceContext.Provider>
  );
};

export const useWorkspace = () => useContext(WorkspaceContext);
