import React, { useState } from 'react';
import { Trash2, ChevronDown } from 'lucide-react';
import { useFetcher } from 'react-router';
import Button from '../ui/Button';
import { NOTION_COLORS } from '../../lib/constants';

const StatusManager = ({ statuses, onClose, workspaceId }) => {
  const [localStatuses, setLocalStatuses] = useState(statuses);
  const [openColorPicker, setOpenColorPicker] = useState(null);
  const fetcher = useFetcher();

  const updateName = (id, name) => {
      setLocalStatuses(prev => prev.map(s => s.id === id ? { ...s, label: name } : s));
  };

  const updateColor = (id, colorObj) => {
      setLocalStatuses(prev => prev.map(s => s.id === id ? { ...s, color: colorObj } : s));
      setOpenColorPicker(null); // Close picker after selection
  };

  const addStatus = () => {
      const newStatus = {
          id: crypto.randomUUID(), // Generate proper UUID
          label: 'New Status',
          color: NOTION_COLORS[0],
          order: localStatuses.length,
          workspaceId: workspaceId // Include workspaceId
      };
      setLocalStatuses([...localStatuses, newStatus]);
  };

  const deleteStatus = (id) => {
      if (localStatuses.length <= 1) {
          alert("At least one status is required.");
          return;
      }
      setLocalStatuses(prev => prev.filter(s => s.id !== id));
  };

  const saveChanges = () => {
      // Reorder statuses with proper order values
      const orderedStatuses = localStatuses.map((status, index) => ({
          ...status,
          order: index
      }));

      const formData = new FormData();
      formData.append("intent", "update_statuses");
      formData.append("statuses", JSON.stringify(orderedStatuses));

      fetcher.submit(formData, {
          method: "post",
          action: `/workspace/${workspaceId}`
      });
      onClose();
  }

  const toggleColorPicker = (statusId) => {
      setOpenColorPicker(openColorPicker === statusId ? null : statusId);
  }

  return (
      <div className="space-y-4">
          <div className="text-sm text-[#9B9A97] mb-2">Configure column names and colors for your board.</div>
          {localStatuses.map((status) => (
              <div key={status.id} className="flex items-center gap-2 p-2 border border-[#E9E9E8] rounded-md bg-[#F7F7F5]">
                  <div className="relative">
                      <button
                          onClick={() => toggleColorPicker(status.id)}
                          className={`w-6 h-6 rounded border ${status.color.bg} ${status.color.border} hover:scale-110 transition-transform`}
                          title="Choose color"
                      />
                      {openColorPicker === status.id && (
                          <>
                              <div
                                  className="fixed inset-0 z-40"
                                  onClick={() => setOpenColorPicker(null)}
                              />
                              <div className="absolute top-8 left-0 z-50 bg-white border border-[#E9E9E8] shadow-lg rounded p-2 grid grid-cols-5 gap-1 w-[140px]">
                                  {NOTION_COLORS.map(c => (
                                      <div
                                        key={c.name}
                                        onClick={() => updateColor(status.id, c)}
                                        className={`w-5 h-5 rounded-sm cursor-pointer ${c.bg} border ${c.border} hover:scale-110 transition-transform`}
                                        title={c.name}
                                      />
                                  ))}
                              </div>
                          </>
                      )}
                  </div>

                  <input
                    value={status.label}
                    onChange={(e) => updateName(status.id, e.target.value)}
                    className="flex-1 bg-transparent border-b border-transparent focus:border-[#2383E2] text-sm px-1 outline-none"
                    placeholder="Status name..."
                  />

                  <button
                      onClick={() => deleteStatus(status.id)}
                      className="text-[#9B9A97] hover:text-[#EB5757] p-1"
                      title="Delete status"
                  >
                      <Trash2 size={14} />
                  </button>
              </div>
          ))}
          <Button variant="secondary" onClick={addStatus} className="w-full justify-center mt-2">+ Add Status</Button>
          <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-[#E9E9E8]">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button variant="primary" onClick={saveChanges}>Save Changes</Button>
          </div>
      </div>
  )
};

export default StatusManager;
