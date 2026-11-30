import React, { useRef } from 'react';
import { motion } from 'framer-motion';

interface CustomSliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  formatTooltip?: (val: number) => string;
  className?: string;
}

export const CustomSlider: React.FC<CustomSliderProps> = ({
  value,
  min,
  max,
  step = 1,
  onChange,
  formatTooltip,
  className = '',
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className={`relative flex items-center select-none py-2 ${className}`}>
      <div className="relative w-full h-2 rounded-full bg-slate-200 dark:bg-black/50 overflow-hidden border border-slate-300 dark:border-white/[0.08]">
        <motion.div
          className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />

      {/* Floating thumb handle */}
      <div
        className="absolute w-4 h-4 rounded-full bg-white dark:bg-cyan-400 border-2 border-cyan-500 shadow-md pointer-events-none transform -translate-x-1/2"
        style={{ left: `${percentage}%` }}
      />
    </div>
  );
};
