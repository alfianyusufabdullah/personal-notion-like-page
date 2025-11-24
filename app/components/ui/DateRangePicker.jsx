import { useRef } from 'react';
import Flatpickr from "react-flatpickr";
import "flatpickr/dist/flatpickr.css";
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

const DateRangePicker = ({ dateRange, onSelect, className }) => {
  const flatpickrRef = useRef(null);

  const flatpickrDates = [
      dateRange?.from,
      dateRange?.to
  ].filter(Boolean);

  return (
    <div className={cn("relative", className)}>
        <style>{`
            .flatpickr-calendar {
                font-family: inherit !important;
                border: 1px solid #E9E9E8 !important;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08) !important;
                border-radius: 8px !important;
                margin-top: 4px !important;
                width: auto !important;
                padding: 8px !important;
                background: white !important;
            }
            .flatpickr-calendar:before, .flatpickr-calendar:after {
                display: none !important;
            }
            .flatpickr-months {
                padding: 0 0 8px 0 !important;
                align-items: center !important;
            }
            .flatpickr-month {
                height: 28px !important;
                overflow: visible !important;
            }
            .flatpickr-current-month {
                padding: 0 !important;
                font-size: 14px !important;
                font-weight: 600 !important;
                color: #37352F !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                left: 0 !important;
                width: 100% !important;
            }
            .flatpickr-current-month .flatpickr-monthDropdown-months {
                font-weight: 600 !important;
                padding: 0 !important;
                margin: 0 4px 0 0 !important;
                appearance: none !important;
                background: transparent !important;
            }
            .flatpickr-current-month input.cur-year {
                font-weight: 600 !important;
                padding: 0 !important;
                margin: 0 !important;
            }
            .flatpickr-weekdays {
                height: 28px !important;
            }
            span.flatpickr-weekday {
                font-size: 12px !important;
                color: #9B9A97 !important;
                font-weight: 400 !important;
            }
            .flatpickr-day {
                height: 32px !important;
                line-height: 32px !important;
                max-width: 32px !important;
                font-size: 13px !important;
                border-radius: 6px !important;
                border: none !important;
                color: #37352F !important;
                margin: 2px !important;
            }
            .flatpickr-day.today {
                border: 1px solid #E9E9E8 !important;
                font-weight: 600 !important;
            }
            .flatpickr-day:hover, .flatpickr-day.prevMonthDay:hover, .flatpickr-day.nextMonthDay:hover {
                background: #EFEFED !important;
            }
            .flatpickr-day.selected, .flatpickr-day.startRange, .flatpickr-day.endRange {
                background: #2383E2 !important;
                color: white !important;
                border-color: #2383E2 !important;
            }
            .flatpickr-day.inRange {
                box-shadow: -5px 0 0 #F0F7FF, 5px 0 0 #F0F7FF !important;
                background: #F0F7FF !important;
                border-color: #F0F7FF !important;
                color: #37352F !important;
            }
            .flatpickr-prev-month, .flatpickr-next-month {
                padding: 0 !important;
                height: 24px !important;
                width: 24px !important;
                top: 10px !important;
            }
            .flatpickr-prev-month { left: 10px !important; }
            .flatpickr-next-month { right: 10px !important; }
            .flatpickr-prev-month svg, .flatpickr-next-month svg {
                width: 10px !important;
                height: 10px !important;
                fill: #9B9A97 !important;
            }
            .flatpickr-prev-month:hover svg, .flatpickr-next-month:hover svg {
                fill: #37352F !important;
            }
        `}</style>
      
      <Flatpickr
        ref={flatpickrRef}
        options={{
            mode: "range",
            dateFormat: "Y-m-d",
            showMonths: 1,
            monthSelectorType: 'static',
            prevArrow: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
            nextArrow: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
        }}
        value={flatpickrDates}
        onChange={(selectedDates) => {
            if (selectedDates.length === 2) {
                onSelect({ from: selectedDates[0], to: selectedDates[1] });
            }
        }}
        render={({defaultValue, value, ...props}, ref) => {
            return (
                <button 
                    type="button"
                    {...props} 
                    ref={ref}
                    className="flex items-center gap-2 w-full hover:bg-[#EFEFED] rounded px-2 py-1 text-sm text-[#37352F] outline-none text-left transition-colors"
                >
                    <span className="truncate font-medium">
                        {dateRange?.from ? (
                            dateRange.to && dateRange.to.getTime() !== dateRange.from.getTime() ? (
                                <>
                                    {format(dateRange.from, 'MMM d')} 
                                    <span className="text-[#9B9A97] mx-1">→</span> 
                                    {format(dateRange.to, 'MMM d, yyyy')}
                                </>
                            ) : (
                                format(dateRange.from, 'MMM d, yyyy')
                            )
                        ) : (
                            <span className="text-[#9B9A97]">Empty</span>
                        )}
                    </span>
                </button>
            )
        }}
      />
    </div>
  );
};

export default DateRangePicker;
