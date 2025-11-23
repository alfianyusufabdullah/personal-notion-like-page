import React, { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { DayPicker } from 'react-day-picker';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../../lib/utils';
import 'react-day-picker/dist/style.css';

const DatePicker = ({ date, onSelect, name, className }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (selectedDate) => {
      if (selectedDate) {
          onSelect(selectedDate);
          setIsOpen(false);
      }
  }

  return (
    <div className={cn("relative", className)} ref={containerRef}>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 w-full bg-[#F7F7F5] border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-[#2383E2] text-[#37352F] outline-none text-left"
      >
        <CalendarIcon size={16} className="text-[#9B9A97]" />
        <span>{date ? format(date, 'PPP') : 'Pick a date'}</span>
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-[#E9E9E8] shadow-lg rounded p-2">
            <DayPicker
                mode="single"
                selected={date}
                onSelect={handleSelect}
            />
        </div>
      )}
      <input type="hidden" name={name} value={date ? date.toISOString() : ''} />
    </div>
  );
};

export default DatePicker;
