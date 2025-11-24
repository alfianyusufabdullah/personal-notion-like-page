import React, { useState } from 'react';
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import format from 'date-fns/format';
import parse from 'date-fns/parse';
import startOfWeek from 'date-fns/startOfWeek';
import getDay from 'date-fns/getDay';
import enUS from 'date-fns/locale/en-US';
import "react-big-calendar/lib/css/react-big-calendar.css";
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../../lib/utils';

const locales = {
  'en-US': enUS,
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const CustomToolbar = (toolbar) => {
    const goToBack = () => {
        toolbar.onNavigate('PREV');
    };

    const goToNext = () => {
        toolbar.onNavigate('NEXT');
    };

    const goToCurrent = () => {
        toolbar.onNavigate('TODAY');
    };

    const label = () => {
        const date = toolbar.date;
        return (
            <span className="text-lg font-semibold text-[#37352F]">
                {format(date, 'MMMM yyyy')}
            </span>
        );
    };

    return (
        <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
                {label()}
                <div className="flex items-center gap-1 ml-2">
                    <button onClick={goToBack} className="p-1 hover:bg-[#EFEFED] rounded transition-colors text-[#9B9A97] hover:text-[#37352F]">
                        <ChevronLeft size={18} />
                    </button>
                    <button onClick={goToNext} className="p-1 hover:bg-[#EFEFED] rounded transition-colors text-[#9B9A97] hover:text-[#37352F]">
                        <ChevronRight size={18} />
                    </button>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="flex bg-[#F7F7F5] p-0.5 rounded-md">
                    <button 
                        onClick={() => toolbar.onView('month')} 
                        className={cn(
                            "px-3 py-1 text-xs font-medium rounded transition-colors",
                            toolbar.view === 'month' ? "bg-white text-[#37352F] shadow-sm" : "text-[#9B9A97] hover:text-[#37352F]"
                        )}
                    >
                        Month
                    </button>
                    <button 
                        onClick={() => toolbar.onView('week')} 
                        className={cn(
                            "px-3 py-1 text-xs font-medium rounded transition-colors",
                            toolbar.view === 'week' ? "bg-white text-[#37352F] shadow-sm" : "text-[#9B9A97] hover:text-[#37352F]"
                        )}
                    >
                        Week
                    </button>
                </div>
                <button onClick={goToCurrent} className="text-sm font-medium text-[#37352F] hover:bg-[#EFEFED] px-2 py-1 rounded transition-colors">
                    Today
                </button>
            </div>
        </div>
    );
};

const CalendarView = ({ tasks, statuses, openTaskModal }) => {
    const [view, setView] = useState('month');

    // Transform tasks to calendar events
    const events = tasks.map(task => ({
        id: task.id,
        title: task.name,
        start: new Date(task.start),
        end: new Date(task.end),
        resource: task,
        status: statuses.find(s => s.id === task.status),
        allDay: true
    }));

    const eventPropGetter = (event) => {
        const statusColor = event.status?.color?.bg || 'bg-gray-200';
        return {
            className: cn(
                "text-xs font-medium px-2 py-1 rounded border-none outline-none truncate",
                statusColor,
                "text-[#37352F]"
            ),
            style: {
                backgroundColor: 'transparent', 
            }
        };
    };

    const components = {
        toolbar: CustomToolbar,
        event: ({ event }) => {
             const statusColor = event.status?.color?.bg || 'bg-gray-200';
             return (
                 <div className={cn("w-full h-full px-2 py-0.5 rounded text-xs font-medium truncate text-[#37352F]", statusColor)}>
                     {event.title}
                 </div>
             )
        }
    };

    return (
        <div className="flex-1 bg-white p-6 overflow-hidden flex flex-col h-full">
            <style>{`
                .rbc-calendar { font-family: inherit; }
                .rbc-header { padding: 8px 0; font-weight: 500; color: #9B9A97; font-size: 14px; border-bottom: 1px solid #E9E9E8; }
                .rbc-month-view { border: none; }
                .rbc-day-bg { border-left: 1px solid #E9E9E8; }
                .rbc-month-row { border-top: 1px solid #E9E9E8; }
                .rbc-off-range-bg { background: #F7F7F5; }
                .rbc-today { background: transparent; }
                .rbc-date-cell { padding: 8px; font-size: 14px; color: #37352F; font-weight: 500; }
                .rbc-event { background: transparent; padding: 0; }
                .rbc-row-segment { padding: 1px 4px; }
                .rbc-current-time-indicator { display: none; }
                .rbc-time-view { border: none; }
                .rbc-time-header { border-bottom: 1px solid #E9E9E8; }
                .rbc-time-content { border-top: 1px solid #E9E9E8; }
                .rbc-timeslot-group { border-bottom: 1px solid #E9E9E8; }
                .rbc-day-slot { border-left: 1px solid #E9E9E8; }
                .rbc-time-column { border-right: 1px solid #E9E9E8; }
                .rbc-label { color: #9B9A97; font-size: 12px; font-weight: 500; }
            `}</style>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                style={{ height: '100%' }}
                views={['month', 'week']}
                view={view}
                onView={setView}
                defaultView='month'
                components={components}
                eventPropGetter={() => ({ style: { backgroundColor: 'transparent', padding: 0 } })}
                onSelectEvent={(event) => openTaskModal(event.resource)}
            />
        </div>
    );
};

export default CalendarView;
