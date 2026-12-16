'use client';

import { useId, useRef, useState } from 'react';
import { Check, ChevronDown, CircleAlert, Search, X } from 'lucide-react';
import Button from '@/components/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

// Text is 16px on phones, because iOS zooms the page in on anything smaller.
const controlClass =
  'w-full bg-white border border-gray-200 rounded-lg px-4 text-base sm:text-sm text-[#1A1A1A] hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent aria-[invalid=true]:border-red-600 transition-colors';

const messageId = (id) => `${id}-message`;

const controlProps = ({ id, required, hint, error }) => ({
  id,
  name: id,
  'aria-required': required || undefined,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error || hint ? messageId(id) : undefined,
});

const RequiredMark = () => (
  <span className="text-red-600" aria-hidden="true">
    {' '}
    *
  </span>
);

const FieldMessage = ({ id, hint, error }) => {
  if (error) {
    return (
      <p id={messageId(id)} className="flex items-center gap-1.5 mt-2 text-xs font-medium text-red-600">
        <CircleAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        {error}
      </p>
    );
  }
  if (!hint) return null;
  return (
    <p id={messageId(id)} className="mt-2 text-xs text-gray-500">
      {hint}
    </p>
  );
};

const FieldShell = ({ id, label, required, hint, error, className = '', children }) => (
  <div className={`min-w-0 ${className}`}>
    <label htmlFor={id} className="block text-sm font-medium text-[#1A1A1A] mb-2">
      {label}
      {required && <RequiredMark />}
    </label>
    {children}
    <FieldMessage id={id} hint={hint} error={error} />
  </div>
);

/** One line of text. `type` can be email or password; `autoComplete` lets the browser or a password manager fill it in. */
export const TextField = ({ value, onChange, placeholder, type = 'text', autoComplete = 'off', testId, ...field }) => (
  <FieldShell {...field}>
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete={autoComplete}
      className={`${controlClass} h-12`}
      data-testid={testId ?? field.id}
      {...controlProps(field)}
    />
  </FieldShell>
);

/** Several lines of text. */
export const TextAreaField = ({ value, onChange, placeholder, rows = 3, testId, ...field }) => (
  <FieldShell {...field}>
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`${controlClass} py-3 leading-relaxed resize-y block`}
      data-testid={testId ?? field.id}
      {...controlProps(field)}
    />
  </FieldShell>
);

const optionOf = (option) => (typeof option === 'string' ? { value: option, label: option } : option);

const optionTags = (options) =>
  options.map((option) => (
    <option key={option.value} value={option.value}>
      {option.label}
    </option>
  ));

/**
 * One choice from a list. `options` holds strings, or { value, label, group } to show something other than the value
 * and to sort options under group headings. A value that is no longer offered, such as one hidden since it was
 * picked, still shows.
 */
export const SelectField = ({ value, onChange, options: offered, placeholder, testId, ...field }) => {
  const options = offered.map(optionOf);
  if (value && !options.some((option) => option.value === value)) options.push({ value, label: value });
  return (
  <FieldShell {...field}>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${controlClass} h-12 pr-10 appearance-none ${value ? '' : 'text-gray-500'}`}
        data-testid={testId ?? field.id}
        {...controlProps(field)}
      >
        <option value="">{placeholder}</option>
        {options.some((option) => option.group)
          ? [...new Set(options.map((option) => option.group))].map((group) => (
              <optgroup key={group} label={group}>
                {optionTags(options.filter((option) => option.group === group))}
              </optgroup>
            ))
          : optionTags(options)}
      </select>
      <ChevronDown
        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  </FieldShell>
  );
};

/** Whether every word of `query` appears in the option's label or detail, ignoring case. */
const optionMatches = (option, query) => {
  const text = `${option.label} ${option.detail ?? ''}`.toLowerCase();
  return query.toLowerCase().split(/\s+/).filter(Boolean).every((word) => text.includes(word));
};

/**
 * One choice from a long list, picked from a dropdown with a search box. `options` are { value, label, detail, group }:
 * `detail` is a second, smaller line, such as a person's division, and is searched too; `group` sorts options under
 * headings. With `allowEmpty`, the list starts with the placeholder, which clears the choice. A value that is no
 * longer offered still shows.
 * Keyboard: type to search, the up and down arrows move, Enter picks, Escape closes.
 */
export const SearchSelectField = ({
  value,
  onChange,
  options: offered,
  placeholder,
  searchPlaceholder = 'Search',
  allowEmpty = false,
  testId,
  ...field
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();
  const searchRef = useRef(null);
  const baseTestId = testId ?? field.id;

  const options = [...offered];
  if (value && !options.some((option) => option.value === value)) options.push({ value, label: value });
  const selected = options.find((option) => option.value === value);
  const empty = { value: '', label: placeholder };
  const shown = [...(allowEmpty && !query.trim() ? [empty] : []), ...options.filter((option) => optionMatches(option, query))];
  const groups = [...new Set(shown.map((option) => option.group))];
  const optionId = (index) => `${listId}-option-${index}`;

  const openWith = (text) => {
    const startAt = text ? 0 : Math.max(0, shown.indexOf(selected ?? empty));
    setQuery(text);
    setActive(text ? 0 : startAt);
    setOpen(true);
    if (!text) requestAnimationFrame(() => document.getElementById(optionId(startAt))?.scrollIntoView({ block: 'nearest' }));
  };
  const pick = (option) => {
    onChange(option.value);
    setOpen(false);
  };
  const moveTo = (index) => {
    setActive(index);
    document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' });
  };

  const onSearchKeyDown = (event) => {
    if (!open) return; // Closing: the list fades out and takes no more keys.
    const last = shown.length - 1;
    const next = { ArrowDown: Math.min(active + 1, last), ArrowUp: Math.max(active - 1, 0), Home: 0, End: last }[event.key];
    if (next !== undefined && shown.length > 0) {
      event.preventDefault();
      moveTo(next);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (shown[active]) pick(shown[active]);
    }
  };

  const onTriggerKeyDown = (event) => {
    if (['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      openWith('');
    } else if (event.key.length === 1 && event.key !== ' ' && !event.ctrlKey && !event.metaKey && !event.altKey) {
      // Typing on the closed field starts a search with that letter.
      event.preventDefault();
      openWith(event.key);
    }
  };

  const renderOption = (option) => {
    const index = shown.indexOf(option);
    const isSelected = option.value === (value ?? '');
    return (
      <li
        key={option.value || 'empty'}
        id={optionId(index)}
        role="option"
        aria-selected={isSelected}
        onMouseDown={(event) => event.preventDefault()}
        onMouseMove={() => active !== index && setActive(index)}
        onClick={() => pick(option)}
        className={`flex items-center gap-3 min-h-11 px-3 py-2 rounded-md text-sm cursor-pointer transition-colors ${
          isSelected ? 'bg-[#A7D129]/15 font-semibold text-[#1A1A1A]' : `text-gray-700 ${index === active ? 'bg-gray-100' : ''}`
        }`}
        data-testid={`${baseTestId}-option-${option.value || 'empty'}`}
      >
        <span className="flex-1 min-w-0">
          <span className={`block truncate ${option.value ? '' : 'text-gray-500'}`}>{option.label}</span>
          {option.detail && <span className="block truncate text-xs font-normal text-gray-500">{option.detail}</span>}
        </span>
        {isSelected && <Check className="w-4 h-4 shrink-0 text-[#5A7416]" aria-hidden="true" />}
      </li>
    );
  };

  return (
    <FieldShell {...field}>
      {/* Modal, so the list scrolls inside a dialog: a dialog otherwise blocks scrolling outside itself. */}
      <Popover open={open} onOpenChange={(isOpen) => (isOpen ? openWith('') : setOpen(false))} modal>
        <PopoverTrigger asChild>
          <button
            type="button"
            role="combobox"
            aria-expanded={open}
            aria-haspopup="listbox"
            aria-controls={open ? listId : undefined}
            onKeyDown={onTriggerKeyDown}
            className={`${controlClass} flex items-center gap-2 h-12 pr-3 text-left data-[state=open]:ring-2 data-[state=open]:ring-[#A7D129] data-[state=open]:border-transparent`}
            data-testid={baseTestId}
            {...controlProps(field)}
          >
            {selected ? (
              <span className="flex-1 min-w-0 truncate">
                {selected.label}
                {selected.detail && <span className="text-gray-500"> · {selected.detail}</span>}
              </span>
            ) : (
              <span className="flex-1 min-w-0 truncate text-gray-500">{placeholder}</span>
            )}
            <ChevronDown className="w-4 h-4 shrink-0 text-gray-500" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          // Focus the search without selecting its text: opened by typing a letter, the next letter adds to it.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            const search = searchRef.current;
            search?.focus();
            search?.setSelectionRange(search.value.length, search.value.length);
          }}
          className="w-[var(--radix-popover-trigger-width)] min-w-64 p-0 bg-white border-gray-200 rounded-lg"
          data-testid={`${baseTestId}-menu`}
        >
          <div className="relative p-2 border-b border-gray-200">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              role="combobox"
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={shown[active] ? optionId(active) : undefined}
              aria-label={`${searchPlaceholder}, then pick ${field.label}`}
              ref={searchRef}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder={searchPlaceholder}
              autoComplete="off"
              className={`${controlClass} h-12 pl-10`}
              data-testid={`${baseTestId}-search`}
            />
          </div>
          {/* At most 18rem tall, less on a short screen: the rest of the space minus the search box. */}
          <ul
            id={listId}
            role="listbox"
            aria-label={field.label}
            className="max-h-[min(18rem,calc(var(--radix-popover-content-available-height)-4.5rem))] min-h-24 overflow-y-auto p-2"
          >
            {shown.length === 0 && (
              <li className="px-3 py-3 text-sm text-gray-500" data-testid={`${baseTestId}-no-match`}>
                Nothing matches “{query.trim()}”.
              </li>
            )}
            {groups.map((group) =>
              group ? (
                <li key={group} role="presentation">
                  <p className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-500" aria-hidden="true">
                    {group}
                  </p>
                  <ul role="group" aria-label={group}>
                    {shown.filter((option) => option.group === group).map(renderOption)}
                  </ul>
                </li>
              ) : (
                shown.filter((option) => !option.group).map(renderOption)
              ),
            )}
          </ul>
        </PopoverContent>
      </Popover>
    </FieldShell>
  );
};

/** A yes-or-no answer that starts unanswered. `value` is true, false or null. */
export const YesNoField = ({ value, onChange, testId, id, label, required, hint, error, className = '' }) => (
  <fieldset
    className={`min-w-0 ${className}`}
    aria-describedby={error || hint ? messageId(id) : undefined}
    data-testid={testId ?? id}
  >
    <legend className="block text-sm font-medium text-[#1A1A1A] mb-2">
      {label}
      {required && <RequiredMark />}
    </legend>
    <div className="grid grid-cols-2 gap-3">
      {[true, false].map((answer) => (
        <label
          key={String(answer)}
          className={`flex items-center gap-3 h-12 px-4 bg-white border rounded-lg text-sm text-[#1A1A1A] cursor-pointer transition-colors ${
            value === answer
              ? 'border-[#A7D129] bg-[#A7D129]/10 font-medium'
              : error
                ? 'border-red-600'
                : 'border-gray-200 hover:bg-gray-50'
          }`}
        >
          <input
            type="radio"
            id={answer ? id : `${id}-no`}
            name={id}
            checked={value === answer}
            onChange={() => onChange(answer)}
            className="w-4 h-4 rounded-full accent-[#A7D129]"
            data-testid={`${testId ?? id}-${answer ? 'yes' : 'no'}`}
          />
          {answer ? 'Yes' : 'No'}
        </label>
      ))}
    </div>
    <FieldMessage id={id} hint={hint} error={error} />
  </fieldset>
);

/** A list of short texts, such as aliases. `value` is an array of strings. */
export const TagField = ({ value, onChange, placeholder, testId, tagTestId, ...field }) => {
  const [text, setText] = useState('');
  const inputTestId = testId ?? field.id;

  const addTag = () => {
    const tag = text.trim();
    if (tag && !value.includes(tag)) onChange([...value, tag]);
    setText('');
  };

  return (
    <FieldShell {...field}>
      <div className="flex gap-3">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter') return;
            e.preventDefault();
            addTag();
          }}
          // Keep a tag the user typed but did not confirm.
          onBlur={addTag}
          placeholder={placeholder}
          autoComplete="off"
          className={`${controlClass} h-12 min-w-0 flex-1`}
          data-testid={inputTestId}
          {...controlProps(field)}
        />
        <Button variant="secondary" onClick={addTag} data-testid={`${inputTestId}-add`}>
          Add
        </Button>
      </div>
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2 mt-3">
          {value.map((tag, index) => (
            <li
              key={tag}
              className="inline-flex items-center gap-1 pl-3 pr-1 py-1 bg-gray-50 border border-gray-200 rounded-lg font-mono text-sm text-gray-700"
              data-testid={`${tagTestId}-${index}`}
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(value.filter((item) => item !== tag))}
                className="p-1.5 rounded text-gray-500 hover:text-red-600 transition-colors"
                aria-label={`Remove ${tag}`}
                data-testid={`${tagTestId}-${index}-remove`}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </FieldShell>
  );
};
