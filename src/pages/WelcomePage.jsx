import React, { useState } from 'react';
import { Briefcase } from 'lucide-react';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useWorkspace } from '../context/WorkspaceContext';
import { useNavigate } from 'react-router-dom';

const WelcomePage = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { addWorkspace } = useWorkspace();
  const navigate = useNavigate();

  const handleSave = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newWorkspace = {
        id: `w${Date.now()}`,
        name: formData.get('name'),
        icon: formData.get('icon') || '📁'
    };
    addWorkspace(newWorkspace);
    navigate(`/workspace/${newWorkspace.id}`);
    setIsModalOpen(false);
  };

  return (
      <div className="flex h-full items-center justify-center bg-white">
          <div className="text-center p-8 max-w-md">
              <div className="bg-[#F7F7F5] w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Briefcase size={40} className="text-[#9B9A97]" />
              </div>
              <h1 className="text-2xl font-bold text-[#37352F] mb-2">Selamat Datang</h1>
              <p className="text-[#9B9A97] mb-8">Belum ada workspace. Buat workspace pertama Anda untuk mulai mengatur tugas.</p>
              <Button variant="primary" onClick={() => setIsModalOpen(true)} className="w-full justify-center py-2 text-base">
                  Buat Workspace Baru
              </Button>
              <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Workspace Baru">
                  <form onSubmit={handleSave} className="flex flex-col gap-5">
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
          </div>
      </div>
  )
};

export default WelcomePage;
