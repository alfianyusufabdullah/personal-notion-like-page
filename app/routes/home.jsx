import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useFetcher } from 'react-router';

export default function Home() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const fetcher = useFetcher();

  const handleSave = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    fetcher.submit(formData, { method: "post", action: "/" });
    setIsModalOpen(false);
  };

  return (
      <div className="flex h-full items-center justify-center bg-white">
          <div className="text-center p-8 max-w-md">
              <div className="bg-[#F7F7F5] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase size={40} className="text-[#9B9A97]" />
              </div>
              <h1 className="text-2xl font-bold text-[#37352F] mb-2">Welcome</h1>
              <p className="text-[#9B9A97] mb-8">No workspace yet. Create your first workspace to start managing tasks.</p>
              <Button variant="primary" onClick={() => setIsModalOpen(true)} className="w-full justify-center py-2 text-base">
                  Create New Workspace
              </Button>
              <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="New Workspace">
                  <form onSubmit={handleSave} className="flex flex-col gap-5">
                        <input type="hidden" name="intent" value="create_workspace" />
                        <div>
                            <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Workspace Name</label>
                            <input name="name" required className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] outline-none" placeholder="e.g., Office Work..." />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-[#9B9A97] uppercase tracking-wider mb-1">Icon</label>
                            <input name="icon" defaultValue="📁" className="w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] outline-none" placeholder="Choose emoji..." />
                        </div>
                        <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8]">
                            <Button variant="primary" type="submit">Start</Button>
                        </div>
                  </form>
              </Modal>
          </div>
      </div>
  )
};
