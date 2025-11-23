import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/workspace/Sidebar';
import { Sidebar as SidebarIcon, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

const DashboardLayout = ({ workspaces }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen bg-white font-sans text-[#37352F] overflow-hidden">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} workspaces={workspaces} />
      
      <div className="flex-1 flex flex-col min-w-0 h-full relative">
        <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
            className={cn(
                "absolute top-3 left-3 z-50 text-[#9B9A97] hover:bg-[#EFEFED] p-1 rounded transition-colors",
                !isSidebarOpen ? 'bg-[#EFEFED]' : 'hidden'
            )}
        >
            <ChevronRight size={18} />
        </button>
        
        <div className="flex-1 overflow-hidden flex flex-col">
             <Outlet context={{ isSidebarOpen, setIsSidebarOpen }} />
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
