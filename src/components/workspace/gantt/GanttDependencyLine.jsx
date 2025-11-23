import React from 'react';

const GanttDependencyLine = ({ line, isRelated, hoveredTaskId }) => {
  let strokeColor = "#D3D1CB"; 
  let markerId = "url(#arrowhead-gray)"; 
  let zIndex = 1;
  
  if (hoveredTaskId === line.sourceId || hoveredTaskId === line.targetId) { 
      strokeColor = "#2383E2"; 
      markerId = "url(#arrowhead-active)"; 
      zIndex = 10; 
  }

  return (
    <path 
        d={line.path} 
        stroke={strokeColor} 
        strokeWidth={isRelated ? "1.5" : "1"} 
        fill="none" 
        markerEnd={markerId} 
        style={{ opacity: hoveredTaskId && !isRelated ? 0.2 : 1, position: 'relative', zIndex }} 
        className="transition-all duration-300" 
    />
  );
};

export default GanttDependencyLine;
