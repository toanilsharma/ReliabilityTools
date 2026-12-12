import React, { useState, useEffect, useRef } from 'react';
import { HelpCircle, Info, Calculator, X } from 'lucide-react';

interface HelpTooltipProps {
  text: string;
  why?: string;
  formula?: string;
}

const HelpTooltip: React.FC<HelpTooltipProps> = ({ text, why, formula }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      className="group relative inline-flex items-center ml-1.5 align-middle"
    >
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label="More information"
        aria-expanded={isOpen}
        className="p-1 -m-1 rounded-full text-slate-400 hover:text-cyan-600 dark:hover:text-cyan-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 transition-colors cursor-pointer"
      >
        <HelpCircle className="w-4 h-4" />
      </button>

      <div
        role="tooltip"
        className={`${
          isOpen
            ? 'visible opacity-100 pointer-events-auto'
            : 'invisible opacity-0 pointer-events-none group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100'
        } transition-all duration-200 absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 max-w-[85vw] p-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden text-left`}
      >
        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-500 shrink-0" />
            <span className="font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wider text-[10px]">
              Information
            </span>
          </div>
          {isOpen && (
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close tooltip"
              className="p-0.5 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="p-4 space-y-3">
          <div className="text-slate-600 dark:text-slate-300 leading-relaxed text-[11px]">
            {text}
          </div>

          {why && (
            <div className="p-2.5 bg-cyan-50/50 dark:bg-cyan-950/20 rounded-lg border border-cyan-100/50 dark:border-cyan-900/30">
              <div className="font-bold text-cyan-700 dark:text-cyan-400 mb-1 text-[10px] uppercase">
                Why It Matters
              </div>
              <div className="text-slate-600 dark:text-slate-400 text-[10px] italic">
                {why}
              </div>
            </div>
          )}

          {formula && (
            <div className="p-2 bg-slate-50 dark:bg-slate-800/80 rounded border border-slate-200 dark:border-slate-700 font-mono text-[10px] flex items-start gap-2">
              <Calculator className="w-3 h-3 text-slate-400 mt-0.5 shrink-0" />
              <code className="text-slate-700 dark:text-slate-300">{formula}</code>
            </div>
          )}
        </div>

        <div className="absolute top-full left-1/2 -translate-x-1/2 border-[6px] border-transparent border-t-white dark:border-t-slate-900 drop-shadow-sm"></div>
      </div>
    </div>
  );
};

export default HelpTooltip;
