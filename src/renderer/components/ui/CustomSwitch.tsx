import React from 'react';
import { motion } from 'framer-motion';

interface CustomSwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
}

export const CustomSwitch: React.FC<CustomSwitchProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}) => {
  return (
    <div
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={`flex items-start justify-between cursor-pointer select-none group space-x-4 ${
        disabled ? 'opacity-40 cursor-not-allowed' : ''
      }`}
    >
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

      <div className="relative pt-0.5 flex-shrink-0">
        <motion.div
          animate={{
            backgroundColor: checked
              ? 'rgba(6, 182, 212, 1)'
              : 'var(--switch-bg, rgba(148, 163, 184, 0.25))',
            boxShadow: checked
              ? '0 0 15px rgba(6, 182, 212, 0.4)'
              : 'none',
          }}
          transition={{ duration: 0.2 }}
          className="w-10 h-5 rounded-full p-0.5 flex items-center border border-black/10 dark:border-white/10"
        >
          <motion.div
            animate={{
              x: checked ? 20 : 0,
            }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            className="w-4 h-4 rounded-full bg-white shadow-md"
          />
        </motion.div>
      </div>
    </div>
  );
};
