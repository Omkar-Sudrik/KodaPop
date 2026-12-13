import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Check } from 'lucide-react';
import { playUiTick } from '../../utils/soundEngine';

export interface OptionItem {
  value: string;
  label: string;
  icon?: string;
  desc?: string;
}

interface ThemeSelectProps {
  value: string;
  options: OptionItem[];
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export const ThemeSelect: React.FC<ThemeSelectProps> = ({
  value,
  options,
  onChange,
  placeholder = 'Select option',
  disabled = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent | TouchEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('touchstart', handleOutsideClick);
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
    };
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div ref={dropdownRef} className={`relative inline-block ${className}`}>
      {/* Trigger Pill */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            playUiTick();
            setIsOpen((prev) => !prev);
          }
        }}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        className={`bg-[#FFF9D6] hover:bg-white border border-white rounded-[16px] px-3.5 py-2 text-sm font-bold text-[#4A3B18] shadow-[0_3px_0_#DDCAB3] flex items-center justify-between gap-2.5 cursor-pointer active:translate-y-0.5 transition-all select-none ${
          disabled ? 'opacity-50 cursor-not-allowed' : ''
        }`}
      >
        <span className="flex items-center gap-2 truncate">
          {selectedOption?.icon && <span className="text-base">{selectedOption.icon}</span>}
          <span>{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#FF9B54] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : 'rotate-0'
          }`}
        />
      </button>

      {/* Floating Droplist */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.96 }}
            transition={{ duration: 0.16, ease: [0.32, 0.72, 0, 1] }}
            role="listbox"
            className="absolute right-0 mt-2 min-w-[200px] w-full max-w-xs rounded-[20px] bg-[#FFFAF0]/95 backdrop-blur-2xl border border-white shadow-[0_16px_32px_-8px_rgba(74,59,24,0.2)] p-1.5 z-50 space-y-0.5"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <div
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    playUiTick();
                    onChange(opt.value);
                    setIsOpen(false);
                  }}
                  className={`rounded-[12px] px-3 py-2 text-sm font-bold cursor-pointer flex items-center justify-between transition-colors select-none ${
                    isSelected
                      ? 'bg-[#FFF5B8] text-[#38290E]'
                      : 'text-[#4A3B18] hover:bg-[#FFF5B8]/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    {opt.icon && <span className="text-base">{opt.icon}</span>}
                    <div className="text-left">
                      <span className="block leading-tight">{opt.label}</span>
                      {opt.desc && (
                        <span className="block text-[10px] text-[#5A451E]/75 font-normal">
                          {opt.desc}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-[#FF9B54] flex-shrink-0 ml-2" />}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemeSelect;

