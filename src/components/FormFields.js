'use client';

import { useState } from 'react';
import { ChevronDown, CircleAlert, X } from 'lucide-react';
import Button from '@/components/Button';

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

/** One line of text. */
export const TextField = ({ value, onChange, placeholder, testId, ...field }) => (
  <FieldShell {...field}>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoComplete="off"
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

/** One choice from a list. `options` is an array of strings. */
export const SelectField = ({ value, onChange, options, placeholder, testId, ...field }) => (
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
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none"
        aria-hidden="true"
      />
    </div>
  </FieldShell>
);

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
