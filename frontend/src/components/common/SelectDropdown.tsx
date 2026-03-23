import { Listbox, ListboxButton, ListboxOption, ListboxOptions, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { clsx } from 'clsx';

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

export default function SelectDropdown({
  value,
  onChange,
  options,
  placeholder = 'Select...',
}: SelectDropdownProps) {
  const selected = options.find((o) => o.value === value);

  return (
    <Listbox value={value} onChange={onChange}>
      <div className="relative">
        <ListboxButton className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-left text-base text-slate-50 focus:outline-none focus:border-indigo-500 transition-colors flex items-center justify-between gap-2">
          <span className={clsx('truncate', !selected && 'text-slate-400')}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown size={16} className="text-slate-400 shrink-0" />
        </ListboxButton>

        <Transition
          as={Fragment}
          leave="transition ease-in duration-100"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <ListboxOptions className="absolute z-[100] mt-1 w-full max-h-60 overflow-y-auto rounded-lg bg-slate-800 border border-slate-600 py-1 shadow-xl focus:outline-none">
            {options.map((option) => (
              <ListboxOption
                key={option.value}
                value={option.value}
                className={({ focus, selected: sel }) =>
                  clsx(
                    'relative cursor-pointer select-none py-2.5 pl-10 pr-4 text-sm',
                    focus ? 'bg-indigo-500/20 text-slate-50' : 'text-slate-300',
                    sel && 'text-indigo-300',
                  )
                }
              >
                {({ selected: sel }) => (
                  <>
                    <span className={clsx('block truncate', sel ? 'font-medium' : 'font-normal')}>
                      {option.label}
                    </span>
                    {sel && (
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-indigo-400">
                        <Check size={16} />
                      </span>
                    )}
                  </>
                )}
              </ListboxOption>
            ))}
          </ListboxOptions>
        </Transition>
      </div>
    </Listbox>
  );
}
