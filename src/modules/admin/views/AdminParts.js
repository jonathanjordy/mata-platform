'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, CircleAlert, CircleCheck, Info, ListFilter, MoreHorizontal, Search } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export const plural = (count, word, many = `${word}s`) => `${count} ${count === 1 ? word : many}`;

/**
 * Runs a server action, then refreshes the page so it shows the change. Success becomes the section's message when
 * `describeSuccess` is given; an error does too, unless the caller shows it itself (a dialog shows its own). Resolves
 * to the action's result.
 */
export const useAdminAction = () => {
  const router = useRouter();
  const [isBusy, startTransition] = useTransition();
  const [message, setMessage] = useState(null);

  const run = (action, describeSuccess, { showError = true } = {}) =>
    new Promise((resolve) =>
      startTransition(async () => {
        const result = (await action()) ?? {};
        if (result.error) {
          if (showError) setMessage({ tone: 'problem', text: result.error });
        } else {
          // Pass no describeSuccess for a change the screen already shows, such as a new order.
          if (describeSuccess) setMessage({ tone: 'success', text: describeSuccess(result) });
          router.refresh();
        }
        resolve(result);
      }),
    );

  return { run, isBusy, message, setMessage };
};

/** What the last action did, at the top of the section. */
export const ActionMessage = ({ message }) => (
  <div aria-live="polite">
    {message && (
      <p
        className={`flex items-start gap-2 mt-6 text-sm font-medium ${message.tone === 'success' ? 'text-gray-900' : 'text-destructive'}`}
        data-testid="admin-message"
      >
        {message.tone === 'success' ? (
          <CircleCheck className="w-5 h-5 shrink-0 text-[#5A7416]" aria-hidden="true" />
        ) : (
          <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
        )}
        {message.text}
      </p>
    )}
  </div>
);

export const Notice = ({ tone = 'info', testId, children }) => {
  const Icon = tone === 'problem' ? CircleAlert : Info;
  return (
    <div
      className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700"
      data-testid={testId}
    >
      <Icon className={`w-5 h-5 shrink-0 ${tone === 'problem' ? 'text-destructive' : 'text-gray-500'}`} aria-hidden="true" />
      <div className="min-w-0">{children}</div>
    </div>
  );
};

/** The section's title, what it is for, and its one primary action. */
export const SectionHeader = ({ title, description, action }) => (
  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
    <div className="min-w-0">
      <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">{title}</h1>
      <p className="mt-2 text-base leading-relaxed text-gray-600 text-pretty">{description}</p>
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

/** A search box above a table. */
export const SearchField = ({ value, onChange, placeholder, label, testId }) => (
  <div className="relative flex-1 min-w-0 sm:max-w-sm">
    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none" aria-hidden="true" />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm text-[#1A1A1A] placeholder:text-gray-500 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent transition-colors"
      data-testid={testId}
    />
  </div>
);

/**
 * A Filter button that opens checkboxes in groups. Ticking one applies it at once. `groups` is [{ id, label, options:
 * [{ id, label, count, test }] }]; `selected` lists the ticked option ids. See passesFilters for how they combine.
 */
export const FilterMenu = ({ groups, selected, onChange, label, testId }) => {
  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-2 h-12 px-4 bg-white border border-gray-200 rounded-lg text-sm font-medium text-[#1A1A1A] hover:bg-gray-50 data-[state=open]:bg-gray-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A7D129]"
          aria-label={selected.length > 0 ? `${label}, ${plural(selected.length, 'filter')} applied` : label}
          data-testid={testId}
        >
          <ListFilter className="w-5 h-5 text-gray-500" aria-hidden="true" />
          Filter
          {selected.length > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#A7D129] text-xs font-semibold text-[#1A1A1A]">
              {selected.length}
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-gray-500" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-72 p-0 bg-white border-gray-200 rounded-lg" data-testid={`${testId}-menu`}>
        {groups.map((group, index) => (
          <div
            key={group.id}
            role="group"
            aria-labelledby={`${testId}-${group.id}-label`}
            className={`p-2 ${index > 0 ? 'border-t border-gray-200' : ''}`}
          >
            <p id={`${testId}-${group.id}-label`} className="px-2 pt-1 pb-1 text-xs font-semibold text-gray-500">
              {group.label}
            </p>
            {group.options.map((option) => (
              <label
                key={option.id}
                className="flex items-center gap-3 min-h-11 px-2 rounded-md text-sm text-gray-700 hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.id)}
                  onChange={() => toggle(option.id)}
                  className="w-4 h-4 shrink-0 accent-[#A7D129]"
                  data-testid={`${testId}-${option.id}`}
                />
                <span className="flex-1">{option.label}</span>
                <span className="text-xs text-gray-500">{option.count}</span>
              </label>
            ))}
          </div>
        ))}
        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200">
          <span className="text-xs text-gray-500">{selected.length > 0 ? `${plural(selected.length, 'filter')} applied` : 'Nothing ticked: showing all'}</span>
          <button
            type="button"
            onClick={() => onChange([])}
            disabled={selected.length === 0}
            className="text-sm font-medium text-[#1A1A1A] underline decoration-2 decoration-[#A7D129] underline-offset-4 hover:decoration-[#96BD24] disabled:opacity-50 disabled:no-underline disabled:cursor-not-allowed"
            data-testid={`${testId}-clear`}
          >
            Clear
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
};

/** Whether `item` passes the ticked filters: within a group it matches any ticked option, and it passes every group. */
export const passesFilters = (item, groups, selected) =>
  groups.every((group) => {
    const ticked = group.options.filter((option) => selected.includes(option.id));
    return ticked.length === 0 || ticked.some((option) => option.test(item));
  });

/** Adds to each filter option how many items it matches on its own. */
export const withCounts = (groups, items) =>
  groups.map((group) => ({
    ...group,
    options: group.options.map((option) => ({ ...option, count: items.filter(option.test).length })),
  }));

/** How many rows show, once a search or filter narrows the table. */
export const ShownCount = ({ shown, total, noun, many }) =>
  shown === total ? null : (
    <p className="text-sm text-gray-500" aria-live="polite" data-testid="shown-count">
      Showing {shown} of {plural(total, noun, many)}
    </p>
  );

export const Table = ({ children, testId }) => (
  <div className="mt-6 border border-gray-200 rounded-lg overflow-x-auto" data-testid={testId}>
    <table className="w-full">{children}</table>
  </div>
);

export const HeaderRow = ({ children }) => (
  <thead className="bg-gray-50 border-b border-gray-200">
    <tr className="text-left text-xs font-semibold text-gray-500 whitespace-nowrap">{children}</tr>
  </thead>
);

export const EmptyRow = ({ columns, children }) => (
  <tr>
    <td colSpan={columns} className="px-6 py-10 text-center text-sm text-gray-500">
      {children}
    </td>
  </tr>
);

/** A neutral tag, such as a role someone holds. */
export const Tag = ({ children, testId }) => (
  <span
    className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-gray-200 bg-gray-50 text-xs font-medium text-gray-700"
    data-testid={testId}
  >
    {children}
  </span>
);

/** A status with its icon, always with the word. */
export const Status = ({ icon: Icon, tone = 'muted', children, detail }) => (
  <span className="inline-flex items-start gap-2 text-sm">
    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${tone === 'good' ? 'text-[#5A7416]' : 'text-gray-500'}`} aria-hidden="true" />
    <span>
      <span className={tone === 'good' ? 'text-gray-900' : 'text-gray-600'}>{children}</span>
      {detail && <span className="block text-xs text-gray-500">{detail}</span>}
    </span>
  </span>
);

export const UsedBy = ({ count }) =>
  count > 0 ? <span className="text-sm text-gray-600">{plural(count, 'record')}</span> : <span className="text-sm text-gray-500">Not used</span>;

/** A 44px icon button at the end of a row, named for the item it acts on. */
export const IconButton = ({ icon: Icon, label, onClick, disabled, testId }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
    aria-label={label}
    data-testid={testId}
  >
    <Icon className="w-5 h-5" aria-hidden="true" />
  </button>
);

/** A row's other actions, each with a line on what it does: [{ id, label, hint, icon, onSelect, disabled }]. */
export const RowMenu = ({ label, actions, testId }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
          aria-label={label}
          data-testid={testId}
        >
          <MoreHorizontal className="w-5 h-5" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-1 bg-white border-gray-200 rounded-lg" data-testid={`${testId}-menu`}>
        {actions.map(({ id, label: actionLabel, hint, icon: Icon, onSelect, disabled }) => (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => {
              setOpen(false);
              onSelect();
            }}
            className="flex items-start gap-3 w-full px-3 py-3 rounded-md text-left hover:bg-gray-50 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors"
            data-testid={`${testId}-${id}`}
          >
            <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${disabled ? 'text-gray-300' : 'text-gray-500'}`} aria-hidden="true" />
            <span>
              <span className={`block text-sm font-medium ${disabled ? 'text-gray-500' : 'text-[#1A1A1A]'}`}>{actionLabel}</span>
              <span className="block text-xs text-gray-500">{hint}</span>
            </span>
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
};

/** A read-only value inside a form, such as a name that can't change. */
export const FixedValue = ({ label, value, hint }) => (
  <div>
    <p className="text-sm font-medium text-[#1A1A1A]">{label}</p>
    <p className="mt-2 text-sm text-gray-900">{value}</p>
    {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
  </div>
);

/** A form in a pop-up. Its title stays at the top and its actions at the bottom while the fields scroll. */
export const FormDialog = ({ open, title, description, error, isBusy, submitLabel, onCancel, onSubmit, testId, children }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onCancel()}>
    <DialogContent
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl max-h-[85vh] p-0 rounded-xl overflow-hidden"
      data-testid={testId}
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="flex flex-col min-h-0"
      >
        <div className="px-6 sm:px-8 pt-6 sm:pt-8 pb-2">
          <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">{title}</DialogTitle>
          <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">{description}</DialogDescription>
        </div>
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-4 space-y-6">
          {children}
          {error && (
            <p className="flex items-start gap-2 text-sm font-medium text-destructive" role="alert" data-testid={`${testId}-error`}>
              <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 px-6 sm:px-8 py-6 border-t border-gray-200">
          <Button variant="secondary" onClick={onCancel} data-testid={`${testId}-cancel`}>
            Cancel
          </Button>
          <Button type="submit" disabled={isBusy} data-testid={`${testId}-submit`}>
            {submitLabel}
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
);

/** Asks before an action with consequences: { title, description, warning, label, run }. */
export const ConfirmDialog = ({ confirm, isBusy, onCancel }) => (
  <Dialog open={confirm !== null} onOpenChange={(isOpen) => !isOpen && onCancel()}>
    <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl" data-testid="admin-confirm-dialog">
      <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">{confirm?.title}</DialogTitle>
      <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">{confirm?.description}</DialogDescription>
      {confirm?.warning && (
        <div className="mt-6">
          <Notice tone="problem" testId="admin-confirm-warning">
            <span className="font-medium text-[#1A1A1A]">{confirm.warning}</span>
          </Notice>
        </div>
      )}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} data-testid="admin-confirm-cancel">
          Cancel
        </Button>
        <Button onClick={() => confirm?.run()} disabled={isBusy} data-testid="admin-confirm-button">
          {confirm?.label}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

/** Matches a search box's text against some fields. */
export const matches = (query, ...fields) => {
  const text = query.trim().toLowerCase();
  return !text || fields.some((field) => field?.toLowerCase().includes(text));
};
