import React, { useState } from 'react';
import { FileSpreadsheet, X, Check } from 'lucide-react';

interface BulkPasteButtonProps {
  label?: string;
  placeholder: string;
  hint: string;
  onImport: (rows: string[][]) => void;
}

const BulkPasteButton: React.FC<BulkPasteButtonProps> = ({
  label = 'Paste Excel / CSV',
  placeholder,
  hint,
  onImport,
}) => {
  const [open, setOpen] = useState(false);
  const [rawText, setRawText] = useState('');

  const handleApply = () => {
    const lines = rawText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length === 0) return;

    const parsed = lines.map((line) => {
      const sep = line.includes('\t') ? '\t' : ',';
      return line.split(sep).map((cell) => cell.trim());
    });

    onImport(parsed);
    setRawText('');
    setOpen(false);
  };

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 rounded-lg text-xs font-bold transition-colors"
      >
        <FileSpreadsheet className="w-3.5 h-3.5" />
        <span>{label}</span>
      </button>

      {open && (
        <div className="mt-2 p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl space-y-3 w-80 sm:w-96 z-30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-200">
              Bulk Paste (Excel Tab or CSV)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label="Close bulk paste"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">{hint}</p>
          <textarea
            rows={5}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={placeholder}
            className="w-full p-2.5 text-xs font-mono bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApply}
              disabled={!rawText.trim()}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-colors"
            >
              <Check className="w-3.5 h-3.5" /> Import Rows
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default BulkPasteButton;
