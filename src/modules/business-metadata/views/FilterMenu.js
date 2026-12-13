'use client';

import { ChevronDown } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/**
 * One filter as a dropdown, like a search engine's tools: the button says what is picked, and opens a list of options
 * with how many results each has. Several can be picked.
 */
const FilterMenu = ({ title, name, options, selected, onChange, renderLabel = (value) => value }) => {
  const active = selected.length > 0;
  const summary = active ? (selected.length === 1 ? selected[0] : `${selected.length} picked`) : null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          data-testid={`filter-menu-${name}`}
          className={`inline-flex items-center gap-2 h-11 pl-4 pr-3 rounded-full border text-sm transition-colors ${
            active
              ? 'border-[#A7D129] bg-[#A7D129]/15 font-semibold text-[#1A1A1A]'
              : 'border-gray-200 bg-white font-medium text-gray-700 hover:bg-gray-50'
          }`}
        >
          <span className="truncate max-w-[16rem]">{summary ? `${title}: ${summary}` : title}</span>
          <ChevronDown className="w-4 h-4 shrink-0 text-gray-500" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 max-w-[calc(100vw-2rem)] p-2 rounded-lg border-gray-200" data-testid={`filter-options-${name}`}>
        <fieldset>
          <legend className="sr-only">{title}</legend>
          <ul className="max-h-80 overflow-y-auto">
            {options.map(({ value, count }) => {
              const checked = selected.includes(value);
              return (
                <li key={value}>
                  <label className="flex items-center gap-3 min-h-11 px-3 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#A7D129]">
                    <input
                      type="checkbox"
                      name={name}
                      value={value}
                      checked={checked}
                      onChange={() => onChange(checked ? selected.filter((v) => v !== value) : [...selected, value])}
                      data-testid={`filter-${name}-${slug(value)}`}
                      className="w-4 h-4 shrink-0 rounded border-gray-300 accent-[#A7D129] focus-visible:shadow-none"
                    />
                    <span className={`flex-1 min-w-0 text-sm break-words ${checked ? 'font-semibold text-[#1A1A1A]' : 'text-gray-700'}`}>
                      {renderLabel(value)}
                    </span>
                    <span className="text-xs text-gray-500 tabular-nums">{count}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
        {active && (
          <div className="mt-1 pt-1 border-t border-gray-200">
            <button
              type="button"
              onClick={() => onChange([])}
              data-testid={`filter-clear-${name}`}
              className="w-full min-h-11 px-3 rounded-lg text-left text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Any {title.toLowerCase()}
            </button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default FilterMenu;
