import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useFetcher } from 'react-router';
import Button from '../ui/Button';
import { NOTION_COLORS } from '../../lib/constants';

const StatusManager = ({ statuses, onClose, workspaceId }) => {
  const [localStatuses, setLocalStatuses] = useState(statuses);
  const fetcher = useFetcher();

  const updateName = (id, name) => {
      setLocalStatuses(prev => prev.map(s => s.id === id ? { ...s, label: name } : s));
  };
  
  const updateColor = (id, colorObj) => {
      setLocalStatuses(prev => prev.map(s => s.id === id ? { ...s, color: colorObj } : s));
  };

  const addStatus = () => {
      const newId = `temp-${Date.now()}`;
      setLocalStatuses([...localStatuses, { id: newId, label: 'New Status', color: NOTION_COLORS[0], order: localStatuses.length }]);
  };

  const deleteStatus = (id) => {
      if (localStatuses.length <= 1) { alert("Minimal satu status harus ada."); return; }
      setLocalStatuses(prev => prev.filter(s => s.id !== id));
  };
  
  const saveChanges = () => {
      const formData = new FormData();
      formData.append("intent", "update_statuses");
      formData.append("statuses", JSON.stringify(localStatuses));
      
      fetcher.submit(formData, { 
          method: "post",
          action: `/workspace/${workspaceId}`
      });
      onClose();
  }

  return (
      <div className="space-y-4">
          <div className="text-sm text-[#9B9A97] mb-2">Atur nama kolom dan warna untuk board Anda.</div>
          {localStatuses.map((status) => (
              <div key={status.id} className="flex items-center gap-2 p-2 border border-[#E9E9E8] rounded-md bg-[#F7F7F5]">
                  <div className="group relative">
                      <div className={`w-6 h-6 rounded border ${status.color.bg} ${status.color.border} cursor-pointer`}></div>
                      <div className="absolute top-8 left-0 z-50 bg-white border border-[#E9E9E8] shadow-lg rounded p-2 grid grid-cols-5 gap-1 hidden group-hover:grid w-[140px]">
                          {NOTION_COLORS.map(c => (
                              <div 
                                key={c.name} 
                                onClick={() => updateColor(status.id, c)}
                                className={`w-5 h-5 rounded-sm cursor-pointer ${c.bg} border ${c.border} hover:scale-110`}
                                title={c.name}
                              ></div>
                          ))}
                      </div>
                  </div>
                  
                  <input 
                    value={status.label} 
                    onChange={(e) => updateName(status.id, e.target.value)}
                    className="flex-1 bg-transparent border-b border-transparent focus:border-[#2383E2] text-sm px-1 outline-none"
                  />
                  
                  <button onClick={() => deleteStatus(status.id)} className="text-[#9B9A97] hover:text-[#EB5757]">
                      <Trash2 size={14} />
                  </button>
              </div>
          ))}
          <Button variant="secondary" onClick={addStatus} className="w-full justify-center mt-2">+ Tambah Status</Button>
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8]">
              <Button variant="ghost" onClick={onClose}>Batal</Button>
              <Button variant="primary" onClick={saveChanges}>Simpan Perubahan</Button>
          </div>
      </div>
  )
};

export default StatusManager;
