import React from 'react';
import { motion } from 'framer-motion';

interface CustomRadioProps {
  checked: boolean;
  onChange: () => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export const CustomRadio: React.FC<CustomRadioProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) => {
  return (
    <div
      onClick={() => {
        if (!disabled) onChange();
      }}
      className={`flex items-start space-x-3 cursor-pointer select-none group ${
        disabled ? 'opacity-40 cursor-not-allowed' : ''
      }`}
    >
      <div className="relative pt-0.5 flex-shrink-0">
        <motion.div
          animate={{
            borderColor: checked ? 'rgba(6, 182, 212, 1)' : 'rgba(148, 163, 184, 0.3)',
            boxShadow: checked ? '0 0 10px rgba(6, 182, 212, 0.35)' : 'none',
          }}
          className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors group-hover:border-cyan-400"
        >
          {checked && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              className="w-2 h-2 rounded-full bg-cyan-500 shadow-sm"
            />
          )}
        </motion.div>
      </div>

      {(label || description) && (
        <div className="flex flex-col flex-1">
          {label && (
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
