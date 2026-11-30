import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface CustomCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
  description?: string;
  disabled?: boolean;
  className?: string;
}

export const CustomCheckbox: React.FC<CustomCheckboxProps> = ({
  checked,
  onChange,
  label,
  description,
  disabled = false,
  className = '',
}) => {
  return (
    <div
      onClick={() => {
        if (!disabled) onChange(!checked);
      }}
      className={`inline-flex items-start space-x-3 cursor-pointer select-none group ${
        disabled ? 'opacity-40 cursor-not-allowed' : ''
      } ${className}`}
    >
      <div className="relative flex items-center justify-center pt-0.5">
        <motion.div
          animate={{
            backgroundColor: checked
              ? 'rgba(6, 182, 212, 1)'
              : 'var(--checkbox-bg, rgba(255, 255, 255, 0.05))',
            borderColor: checked
              ? 'rgba(6, 182, 212, 1)'
              : 'var(--checkbox-border, rgba(255, 255, 255, 0.15))',
            boxShadow: checked
              ? '0 0 12px rgba(6, 182, 212, 0.4)'
              : 'none',
          }}
          transition={{ duration: 0.15 }}
          className="w-4 h-4 rounded-md border flex items-center justify-center transition-all group-hover:border-cyan-400/60"
        >
          {checked && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <Check className="w-3 h-3 text-slate-950 stroke-[3]" />
            </motion.div>
          )}
        </motion.div>
      </div>

      {(label || description) && (
        <div className="flex flex-col">
          {label && (
            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
              {label}
            </span>
          )}
          {description && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
