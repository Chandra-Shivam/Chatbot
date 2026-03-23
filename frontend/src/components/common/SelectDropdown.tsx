import { ChevronDown, Check } from 'lucide-react';
import { clsx } from 'clsx';
import { useState, useRef, useEffect, useCallback } from 'react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
}

/**
 * Hybrid select: native <select> on mobile (iOS/Android native pickers always work),
 * custom styled dropdown on desktop.
 */
export default function SelectDropdown({
  value,
  onChange,
  options,
  placeholder = 'Select...',
}: SelectDropdownProps) {
  const selected = options.find((o) => o.value === value);

  return (
    <div className="relative">
      {/* Desktop: custom dropdown */}
      <div className="hidden md:block">
        <DesktopDropdown
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          selected={selected}
        />
      </div>
      {/* Mobile: native select (iOS picker wheel, Android native picker) */}
      <div className="block md:hidden">
        <NativeSelect
          value={value}
          onChange={onChange}
          options={options}
          placeholder={placeholder}
          selected={selected}
        />
      </div>
    </div>
  );
}

function NativeSelect({
  value,
  onChange,
  options,
  placeholder,
  selected,
}: SelectDropdownProps & { selected: SelectOption | undefined }) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-base text-slate-50 focus:outline-none focus:border-indigo-500 transition-colors pr-10"
        style={{ fontSize: '16px', color: selected ? '#f8fafc' : '#94a3b8' }}
      >
        {!selected && <option value="" disabled>{placeholder}</option>}
        {options.map((option) => (
          <option
            key={option.value || '__empty__'}
            value={option.value}
            style={{ backgroundColor: '#1e293b', color: '#f8fafc' }}
          >
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
      />
    </div>
  );
}

function DesktopDropdown({
  value,
  onChange,
  options,
  placeholder,
  selected,
}: SelectDropdownProps & { selected: SelectOption | undefined }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  const handleSelect = useCallback((optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  }, [onChange]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-left text-base text-slate-50 focus:outline-none focus:border-indigo-500 transition-colors flex items-center justify-between gap-2"
      >
        <span className={clsx('truncate', !selected && 'text-slate-400')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown size={16} className={clsx('text-slate-400 shrink-0 transition-transform', isOpen && 'rotate-180')} />
      </button>

      {isOpen && (
        <div className="absolute z-[9999] mt-1 w-full max-h-60 overflow-y-auto rounded-lg bg-slate-800 border border-slate-600 py-1 shadow-2xl">
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value || '__empty__'}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={clsx(
                  'w-full text-left relative cursor-pointer py-2.5 pl-10 pr-4 text-sm transition-colors hover:bg-indigo-500/20',
                  isSelected ? 'text-indigo-300 bg-indigo-500/10' : 'text-slate-300',
                )}
              >
                <span className={clsx('block truncate', isSelected ? 'font-medium' : 'font-normal')}>
                  {option.label}
                </span>
                {isSelected && (
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-indigo-400">
                    <Check size={16} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
