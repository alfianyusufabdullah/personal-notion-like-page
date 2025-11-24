import GanttDependencyLine from './GanttDependencyLine';
import { cn } from '../../../lib/utils';

const GanttTimeline = ({ 
    tasks, 
    timelineDates, 
    cellWidth, 
    ganttViewMode, 
    rowHeight, 
    hoveredTaskId, 
    setHoveredTaskId, 
    openTaskModal, 
    dependencyLines,
    getTaskPosition,
    timelineRef,
    statuses
}) => {
  let headerDates = [];
  let scaleDivisor = 1;

  if (ganttViewMode === 'Month') {
      headerDates = timelineDates.filter(d => d.getDate() === 1);
      scaleDivisor = 30;
  } else if (ganttViewMode === 'Week') {
      headerDates = timelineDates.filter((d, i) => i % 7 === 0);
      scaleDivisor = 7;
  } else {
      headerDates = timelineDates;
      scaleDivisor = 1;
  }

  const totalWidth = timelineDates.length * (cellWidth / scaleDivisor);

  // Calculate month groups
  const months = [];
  let currentMonth = null;
  let currentMonthStart = 0;

  timelineDates.forEach((date, index) => {
      const monthKey = date.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
      if (monthKey !== currentMonth) {
          if (currentMonth) {
              months.push({ name: currentMonth, startIndex: currentMonthStart, count: index - currentMonthStart });
          }
          currentMonth = monthKey;
          currentMonthStart = index;
      }
  });
  if (currentMonth) {
      months.push({ name: currentMonth, startIndex: currentMonthStart, count: timelineDates.length - currentMonthStart });
  }

  return (
    <div className="flex-1 overflow-auto bg-white relative custom-scrollbar" ref={timelineRef}>
      <div style={{ width: `${totalWidth}px`, minWidth: '100%' }}>
        <div className="sticky top-0 z-10 bg-white border-b border-[#E9E9E8]">
            {/* Month Header */}
            <div className="flex h-8 border-b border-[#E9E9E8]">
                {months.map((month, i) => (
                    <div 
                        key={i} 
                        className="flex items-center text-xs font-semibold text-[#37352F] border-r border-[#E9E9E8] whitespace-nowrap"
                        style={{ width: month.count * (cellWidth / scaleDivisor) }}
                    >
                        <span className="sticky left-0 px-2 inline-block">
                            {month.name}
                        </span>
                    </div>
                ))}
            </div>
            {/* Day/Week Header */}
            <div className="flex h-8.5">
              {headerDates.map((date, i) => (
                <div key={i} className={`flex-shrink-0 border-r border-[#E9E9E8] text-[11px] flex flex-col justify-center items-center text-[#9B9A97]`}
                  style={{ width: cellWidth }}>
                  {ganttViewMode === 'Month' ? (
                      <span className="font-medium text-[#37352F]">
                        {date.toLocaleDateString('id-ID', { month: 'short' })}
                      </span>
                  ) : (
                      <>
                        <span className="font-medium text-[#37352F]">
                            {ganttViewMode === 'Week' ? `W${Math.ceil(date.getDate()/7)}` : date.getDate()}
                        </span>
                        <span className="text-[9px] uppercase">
                            {date.toLocaleDateString('id-ID', { weekday: ganttViewMode === 'Week' ? undefined : 'short', month: ganttViewMode === 'Week' ? 'short' : undefined })}
                        </span>
                      </>
                  )}
                </div>
              ))}
            </div>
        </div>
        <div className="relative">
          <div className="absolute inset-0 flex pointer-events-none">
            {headerDates.map((_, i) => <div key={i} className="border-r border-[#F0F0F0] h-full" style={{ width: cellWidth }} />)}
          </div>
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
            <defs>
              <marker id="arrowhead-gray" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto"><polygon points="0 0, 6 2, 0 4" fill="#D3D1CB" /></marker>
              <marker id="arrowhead-active" markerWidth="6" markerHeight="4" refX="5" refY="2" orient="auto"><polygon points="0 0, 6 2, 0 4" fill="#2383E2" /></marker>
            </defs>
            {dependencyLines.map(line => {
              const isRelated = hoveredTaskId && (line.sourceId === hoveredTaskId || line.targetId === hoveredTaskId);
              return <GanttDependencyLine key={line.id} line={line} isRelated={isRelated} hoveredTaskId={hoveredTaskId} />;
            })}
          </svg>
          <div className="relative z-1 py-0 border-b border-[#E9E9E8]">
            {tasks.map((task) => {
              const { left, width } = getTaskPosition(task);
              const isHovered = hoveredTaskId === task.id;
              const statusConfig = statuses.find(s => s.id === task.status) || statuses[0];
              
              return (
                <div key={task.id} className="relative flex items-center group"
                    style={{ height: rowHeight }}
                    onMouseEnter={() => setHoveredTaskId(task.id)} onMouseLeave={() => setHoveredTaskId(null)}>
                  <div className={cn("absolute inset-0 pointer-events-none", isHovered ? 'bg-[#EFEFED]/50' : '')}></div>
                  <div className={cn(
                        "absolute h-[28px] rounded-[3px] shadow-sm border cursor-pointer overflow-hidden transition-all duration-200",
                        statusConfig.color.bg, statusConfig.color.border,
                        isHovered ? 'brightness-95' : ''
                    )}
                    style={{ left: `${left}px`, width: `${width}px` }} onClick={() => openTaskModal(task)}>
                    <div className="flex items-center pl-2 h-full">
                       <span className={cn("text-xs font-medium whitespace-nowrap drop-shadow-sm truncate pr-2", statusConfig.color.text)}>{task.name}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GanttTimeline;
