import { useState, useMemo, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';
import GanttTaskList from './GanttTaskList';
import GanttTimeline from './GanttTimeline';

const GanttChart = ({ filteredTasks, statuses, openTaskModal, handleDeleteTask }) => {
  const [ganttViewMode, setGanttViewMode] = useState('Day');
  const [cellWidth, setCellWidth] = useState(50);
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const timelineRef = useRef(null);

  const getMinDate = () => {
    if (filteredTasks.length === 0) return new Date();
    const dates = filteredTasks.map(t => new Date(t.start));
    return new Date(Math.min(...dates));
  };

  const getMaxDate = () => {
    if (filteredTasks.length === 0) return new Date();
    const dates = filteredTasks.map(t => new Date(t.end));
    return new Date(Math.max(...dates));
  };

  const getTaskDuration = (task) => {
    const start = new Date(task.start);
    const end = new Date(task.end);
    const diffTime = end - start;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const timelineDates = useMemo(() => {
    const minDate = getMinDate();
    const maxDate = getMaxDate();

    if (ganttViewMode === 'Month') {
        minDate.setFullYear(minDate.getFullYear() - 1);
        minDate.setDate(1);
        
        maxDate.setFullYear(maxDate.getFullYear() + 1);
        maxDate.setDate(1);
        maxDate.setMonth(maxDate.getMonth() + 1);
        maxDate.setDate(0);
    } else {
        minDate.setFullYear(minDate.getFullYear() - 1);
        maxDate.setFullYear(maxDate.getFullYear() + 1);
    }

    const dates = [];
    let currentDate = new Date(minDate);

    while (currentDate <= maxDate) {
      dates.push(new Date(currentDate));
      currentDate.setDate(currentDate.getDate() + 1);
    }
    return dates;
  }, [filteredTasks, ganttViewMode]);

  const startDateTimeline = timelineDates.length > 0 ? timelineDates[0] : new Date();

  const getTaskPosition = (task) => {
    const start = new Date(task.start);
    const diffTime = Math.abs(start - startDateTimeline);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    let left = diffDays * cellWidth;
    const duration = getTaskDuration(task);
    let width = duration * cellWidth;

    if (ganttViewMode === 'Week') {
        left /= 7;
        width /= 7;
    } else if (ganttViewMode === 'Month') {
        left /= 30;
        width /= 30;
        if (width < 5) width = 5;
    }

    return { left, width };
  };

  const calculateDependencies = () => {
    const lines = [];
    const rowHeight = 48;
    const barHeight = 28;
    const barTopPadding = (rowHeight - barHeight) / 2;
    const sourceOffsetY = barTopPadding + barHeight;
    const targetOffsetY = rowHeight / 2; 

    filteredTasks.forEach((task, index) => {
      if (task.dependencies?.length > 0) {
        const targetPos = getTaskPosition(task);
        const targetY = (index * rowHeight) + targetOffsetY;
        const targetX = targetPos.left;

        task.dependencies.forEach(depId => {
          const sourceTaskIndex = filteredTasks.findIndex(t => t.id === depId);
          if (sourceTaskIndex !== -1) {
            const sourceTask = filteredTasks[sourceTaskIndex];
            const sourcePos = getTaskPosition(sourceTask);
            const sourceY = (sourceTaskIndex * rowHeight) + sourceOffsetY;
            const sourceX = sourcePos.left + (sourcePos.width / 2);
            const downGap = 8;
            const leftBuffer = ganttViewMode === 'Month' ? 5 : 10;
            let path = `M ${sourceX} ${sourceY} v ${downGap} H ${targetX - leftBuffer} V ${targetY} H ${targetX}`;
            lines.push({ id: `${depId}-${task.id}`, path, sourceId: depId, targetId: task.id });
          }
        });
      }
    });
    return lines;
  };

  const dependencyLines = calculateDependencies();
  const rowHeight = 48;

  const scrollToToday = () => {
    if (timelineRef.current) {
      const today = new Date();
      const diffTime = today - startDateTimeline;
      // If today is before start, it will be negative, which is fine (scroll to 0 or negative?)
      // But usually we want to scroll to where today is.
      
      if (diffTime < 0) return; // Or handle differently

      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      let left = diffDays * cellWidth;
      
      if (ganttViewMode === 'Week') {
          left /= 7;
      } else if (ganttViewMode === 'Month') {
          left /= 30;
      }
      
      const containerWidth = timelineRef.current.clientWidth;
      timelineRef.current.scrollTo({ left: left - (containerWidth / 2), behavior: 'smooth' });
    }
  };

  // Store previous cellWidth to detect zoom changes
  const prevCellWidthRef = useRef(cellWidth);

  useEffect(() => {
    if (prevCellWidthRef.current !== cellWidth && timelineRef.current) {
        // Zooming happened
        const container = timelineRef.current;
        const centerOffset = container.scrollLeft + (container.clientWidth / 2);
        
        // Calculate the ratio of the center position relative to the old cell width
        // Position = DayIndex * OldCellWidth
        // DayIndex = Position / OldCellWidth
        const dayIndex = centerOffset / prevCellWidthRef.current;

        // New Position = DayIndex * NewCellWidth
        const newCenterOffset = dayIndex * cellWidth;
        
        container.scrollLeft = newCenterOffset - (container.clientWidth / 2);
        prevCellWidthRef.current = cellWidth;
    }
  }, [cellWidth]);

  useEffect(() => {
    // We use setTimeout to ensure the DOM is ready and layout is calculated
    setTimeout(scrollToToday, 100);
  }, [ganttViewMode]);

  return (
    <div className="flex flex-col h-full">
        <div className="flex items-center justify-end gap-2 px-4 py-2 border-b border-[#E9E9E8] bg-white">
             <button onClick={scrollToToday} className="text-sm font-medium text-[#37352F] hover:bg-[#EFEFED] px-2 py-1 rounded transition-colors mr-2">
                Today
             </button>
             <div className="flex bg-[#F7F7F5] p-0.5 rounded">
                <button onClick={() => setGanttViewMode('Day')} className={`px-2 py-0.5 text-xs rounded-sm transition-all ${ganttViewMode === 'Day' ? 'bg-white shadow-sm text-[#37352F]' : 'text-[#9B9A97] hover:text-[#37352F]'}`}>Hari</button>
                <button onClick={() => setGanttViewMode('Week')} className={`px-2 py-0.5 text-xs rounded-sm transition-all ${ganttViewMode === 'Week' ? 'bg-white shadow-sm text-[#37352F]' : 'text-[#9B9A97] hover:text-[#37352F]'}`}>Minggu</button>
                <button onClick={() => setGanttViewMode('Month')} className={`px-2 py-0.5 text-xs rounded-sm transition-all ${ganttViewMode === 'Month' ? 'bg-white shadow-sm text-[#37352F]' : 'text-[#9B9A97] hover:text-[#37352F]'}`}>Bulan</button>
            </div>
            <div className="h-4 w-px bg-[#E9E9E8] mx-1"></div>
            <button onClick={() => setCellWidth(Math.max(30, cellWidth - 10))} className="p-1 hover:bg-[#EFEFED] rounded text-[#787774]"><ZoomOut size={16} /></button>
            <button onClick={() => setCellWidth(Math.min(100, cellWidth + 10))} className="p-1 hover:bg-[#EFEFED] rounded text-[#787774]"><ZoomIn size={16} /></button>
        </div>
        <div className="flex flex-1 overflow-hidden">
            <GanttTaskList 
                tasks={filteredTasks} 
                rowHeight={rowHeight} 
                hoveredTaskId={hoveredTaskId} 
                setHoveredTaskId={setHoveredTaskId} 
                openTaskModal={openTaskModal} 
                handleDeleteTask={handleDeleteTask}
            />
            <GanttTimeline 
                tasks={filteredTasks}
                timelineDates={timelineDates}
                cellWidth={cellWidth}
                ganttViewMode={ganttViewMode}
                rowHeight={rowHeight}
                hoveredTaskId={hoveredTaskId}
                setHoveredTaskId={setHoveredTaskId}
                openTaskModal={openTaskModal}
                dependencyLines={dependencyLines}
                getTaskPosition={getTaskPosition}
                timelineRef={timelineRef}
                statuses={statuses}
            />
        </div>
    </div>
  );
};

export default GanttChart;
