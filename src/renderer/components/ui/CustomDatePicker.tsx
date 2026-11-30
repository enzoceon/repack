import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, ChevronLeft, ChevronRight, Check } from 'lucide-react';

interface CustomDatePickerProps {
  selectedDate: Date;
  onChange: (date: Date) => void;
  label?: string;
  className?: string;
}

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  selectedDate,
  onChange,
  label = 'Filter by Date & Time',
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date(selectedDate));
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleSelectDay = (day: number) => {
    const updated = new Date(selectedDate);
    updated.setFullYear(year, month, day);
    onChange(updated);
  };

  const handleHourChange = (delta: number) => {
    const updated = new Date(selectedDate);
    let h = (updated.getHours() + delta + 24) % 24;
    updated.setHours(h);
    onChange(updated);
  };

  const handleMinuteChange = (delta: number) => {
    const updated = new Date(selectedDate);
    let m = (updated.getMinutes() + delta + 60) % 60;
    updated.setMinutes(m);
    onChange(updated);
  };

  const formattedDate = `${monthNames[selectedDate.getMonth()].slice(0, 3)} ${selectedDate.getDate()}, ${selectedDate.getFullYear()} ${String(selectedDate.getHours()).padStart(2, '0')}:${String(selectedDate.getMinutes()).padStart(2, '0')}`;

  return (
    <div ref={containerRef} className={`relative select-none ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="px-3 py-1.5 rounded-xl bg-slate-100/90 dark:bg-[#0C121D] border border-slate-300 dark:border-white/[0.08] hover:border-cyan-500/50 flex items-center space-x-2 text-xs transition-all shadow-sm focus:outline-none"
      >
        <CalendarIcon className="w-3.5 h-3.5 text-cyan-500" />
        <span className="text-slate-700 dark:text-slate-200 font-mono text-[11px] font-medium">
          {formattedDate}
        </span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 right-0 mt-2 p-4 rounded-2xl bg-white/95 dark:bg-[#121824]/95 border border-slate-200 dark:border-white/[0.1] shadow-2xl backdrop-blur-2xl w-72 space-y-3"
          >
            {/* Header: Month / Year Navigation */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/[0.08]">
              <span className="text-xs font-bold text-slate-900 dark:text-white font-mono">
                {monthNames[month]} {year}
              </span>
              <div className="flex items-center space-x-1">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-500 dark:text-slate-400"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-500 dark:text-slate-400"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Days of week */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
              {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {Array.from({ length: firstDayIndex }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const isSelected =
                  selectedDate.getDate() === day &&
                  selectedDate.getMonth() === month &&
                  selectedDate.getFullYear() === year;

                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    className={`h-7 w-7 rounded-lg text-xs font-mono font-medium flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/[0.08]'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Time Selector */}
            <div className="pt-2 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between text-xs font-mono">
              <span className="flex items-center space-x-1.5 text-slate-500 dark:text-slate-400 text-[11px]">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>Time:</span>
              </span>

              <div className="flex items-center space-x-2">
                <div className="flex items-center bg-slate-100 dark:bg-black/40 rounded-lg border border-slate-300 dark:border-white/[0.08] px-2 py-0.5">
                  <span className="text-slate-900 dark:text-white font-bold">
                    {String(selectedDate.getHours()).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col ml-1">
                    <button type="button" onClick={() => handleHourChange(1)} className="text-[8px] hover:text-cyan-400">▲</button>
                    <button type="button" onClick={() => handleHourChange(-1)} className="text-[8px] hover:text-cyan-400">▼</button>
                  </div>
                </div>

                <span>:</span>

                <div className="flex items-center bg-slate-100 dark:bg-black/40 rounded-lg border border-slate-300 dark:border-white/[0.08] px-2 py-0.5">
                  <span className="text-slate-900 dark:text-white font-bold">
                    {String(selectedDate.getMinutes()).padStart(2, '0')}
                  </span>
                  <div className="flex flex-col ml-1">
                    <button type="button" onClick={() => handleMinuteChange(5)} className="text-[8px] hover:text-cyan-400">▲</button>
                    <button type="button" onClick={() => handleMinuteChange(-5)} className="text-[8px] hover:text-cyan-400">▼</button>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="w-full py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-all shadow-md"
            >
              Apply Selection
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
