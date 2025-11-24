import React from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, className }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className={`bg-white rounded-xl shadow-2xl w-full p-0 animate-in fade-in zoom-in duration-200 border border-[#E9E9E8] max-h-[90vh] flex flex-col ${className || 'max-w-md'}`}>
        <div className="flex justify-between items-center p-4 sticky top-0 bg-white z-10 border-b border-transparent shrink-0 rounded-xl">
          <h3 className="text-lg font-semibold text-[#37352F] flex items-center gap-2">
             {title}
          </h3>
          <button onClick={onClose} className="text-[#9B9A97] hover:text-[#37352F] transition-colors p-1 hover:bg-[#EFEFED] rounded">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto custom-scrollbar flex-1 p-2 pt-0">
            {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
