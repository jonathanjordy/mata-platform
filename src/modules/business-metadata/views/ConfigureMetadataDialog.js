'use client';

import { useId, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ChevronRight, FilePenLine, FilePlus2, Lock, Search } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { SetupNeeded } from './SetupNeededDialog';

/** One of the two choices: a card that is a button. */
const ChoiceCard = ({ icon: Icon, title, description, note, disabled, onClick, testId }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="group flex flex-col items-start gap-4 h-full p-6 bg-white border border-gray-200 rounded-lg text-left transition-colors duration-200 enabled:hover:border-[#A7D129] disabled:cursor-not-allowed disabled:bg-gray-50"
    data-testid={testId}
  >
    <span
      className={`flex items-center justify-center w-11 h-11 rounded-lg ${disabled ? 'bg-gray-100 text-gray-400' : 'bg-gray-100 text-[#5A7416]'}`}
      aria-hidden="true"
    >
      <Icon className="w-5 h-5" />
    </span>
    <span className="block">
      <span className={`flex items-center gap-1 text-lg font-semibold ${disabled ? 'text-gray-500' : 'text-[#1A1A1A]'}`}>
        {title}
        {!disabled && (
          <ChevronRight
            className="w-4 h-4 text-gray-400 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
            aria-hidden="true"
          />
        )}
      </span>
      <span className="block mt-1 text-sm leading-relaxed text-gray-600">{description}</span>
    </span>
    {note && (
      <span className="flex items-start gap-2 mt-auto text-xs text-gray-500">
        <Lock className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
        {note}
      </span>
    )}
  </button>
);

// `openEdits` is the kind's key in the open edits, as the Approvals module names kinds.
const KINDS = [
  { value: 'dataset', label: 'Dataset', list: 'datasets', path: 'dataset', openEdits: 'dataset' },
  { value: 'element', label: 'Data Element', list: 'elements', path: 'element', openEdits: 'data_element' },
];

/** Step 2 of an edit: which dataset or data element to change. */
const EditPicker = ({ choices, onBack, onCancel, onContinue }) => {
  const [kind, setKind] = useState(KINDS[0]);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const groupName = useId();

  const text = query.trim().toLowerCase();
  const matches = choices[kind.list].filter(({ name }) => name.toLowerCase().includes(text));

  const pickKind = (next) => {
    setKind(next);
    setSelectedId(null);
  };

  return (
    <form
      className="flex flex-col min-h-0"
      onSubmit={(event) => {
        event.preventDefault();
        if (selectedId) onContinue(`/repository/${kind.path}/${selectedId}/edit`);
      }}
    >
      <div className="px-6 sm:px-8 pt-6 sm:pt-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 h-9 -ml-2 px-2 rounded-lg text-sm font-medium text-gray-600 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
          data-testid="configure-back-button"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back
        </button>
        <DialogTitle className="mt-3 pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">Edit Metadata</DialogTitle>
        <DialogDescription className="mt-2 text-base text-gray-600">
          What would you like to change? Your changes go for approval before anyone sees them.
        </DialogDescription>

        <div className="pill-nav mt-6" role="group" aria-label="What to edit">
          {KINDS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => pickKind(option)}
              className={kind.value === option.value ? 'active' : ''}
              aria-pressed={kind.value === option.value}
              data-testid={`edit-kind-${option.value}`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="relative mt-4">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${kind.label.toLowerCase()}s by name`}
            aria-label={`Search ${kind.label.toLowerCase()}s`}
            className="w-full h-12 pl-12 pr-4 bg-white border border-gray-200 rounded-lg text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#A7D129] focus:border-transparent"
            data-testid="edit-search-input"
          />
        </div>
      </div>

      <fieldset className="flex-1 min-h-0 mt-4 px-6 sm:px-8 overflow-y-auto">
        <legend className="sr-only">{`Choose a ${kind.label.toLowerCase()}`}</legend>
        {matches.length > 0 ? (
          <ul className="border border-gray-200 rounded-lg divide-y divide-gray-100" data-testid="edit-choice-list">
            {matches.map(({ id, name, detail }) => {
              const waitingIn = choices.openEdits[kind.openEdits][id];
              const selected = selectedId === id;
              return (
                <li key={id}>
                  <label
                    className={`flex items-start gap-4 px-4 py-3 transition-colors ${
                      waitingIn ? 'cursor-not-allowed bg-gray-50' : `cursor-pointer ${selected ? 'bg-gray-50' : 'hover:bg-gray-50'}`
                    }`}
                  >
                    <input
                      type="radio"
                      name={groupName}
                      value={id}
                      checked={selected}
                      disabled={Boolean(waitingIn)}
                      onChange={() => setSelectedId(id)}
                      className="w-4 h-4 mt-0.5 shrink-0 accent-[#A7D129]"
                      data-testid={`edit-choice-${id}`}
                    />
                    <span className="min-w-0">
                      <span className={`block text-sm font-medium ${waitingIn ? 'text-gray-500' : 'text-[#1A1A1A]'}`}>{name}</span>
                      <span className="block mt-0.5 text-xs text-gray-500">
                        {waitingIn ? `Changes already waiting for approval in ${waitingIn}` : detail}
                      </span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="py-10 text-center text-sm text-gray-500">
            No {kind.label.toLowerCase()}s match &quot;{query}&quot;.
          </p>
        )}
      </fieldset>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 px-6 sm:px-8 py-4 mt-4 border-t border-gray-200">
        <Button variant="secondary" onClick={onCancel} data-testid="configure-cancel-button">
          Cancel
        </Button>
        <Button type="submit" disabled={!selectedId} data-testid="edit-continue-button">
          Edit {kind.label}
        </Button>
      </div>
    </form>
  );
};

/**
 * What Configure Metadata opens (PRD 6.2): add something new, or edit what is already in the repository. `choices`
 * is { canSubmit, canEdit, editingEnabled, datasets, elements, openEdits, setup } from the Business Metadata module.
 * Add Metadata opens the form, or, while there is no division or data domain to pick (AD-11), says what to set up.
 */
const ConfigureMetadataDialog = ({ open, onOpenChange, choices }) => {
  const router = useRouter();
  const [stage, setStage] = useState('choose');

  const close = () => {
    onOpenChange(false);
    setStage('choose');
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen);
        if (!isOpen) setStage('choose');
      }}
    >
      <DialogContent
        className={`flex flex-col gap-0 w-[calc(100%-2rem)] p-0 rounded-xl ${
          stage === 'choose' ? 'max-w-3xl' : stage === 'setup' ? 'max-w-xl' : 'max-w-2xl h-[min(44rem,calc(100dvh-2rem))]'
        }`}
        data-testid="configure-metadata-dialog"
      >
        {stage === 'choose' ? (
          <div className="p-6 sm:p-8">
            <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">
              Configure Metadata
            </DialogTitle>
            <DialogDescription className="mt-2 text-base text-gray-600">
              Add something new to the repository, or change something already in it.
            </DialogDescription>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
              <ChoiceCard
                icon={FilePlus2}
                title="Add Metadata"
                description="Register a new dataset and its data elements. They appear in the repository once approved."
                note={
                  choices.canSubmit
                    ? null
                    : 'Only data stewards, data owners, metadata specialists and platform administrators can add metadata.'
                }
                disabled={!choices.canSubmit}
                onClick={() => (choices.setup.missing.length > 0 ? setStage('setup') : router.push('/metadata-submission'))}
                testId="configure-add-card"
              />
              <ChoiceCard
                icon={FilePenLine}
                title="Edit Metadata"
                description="Change a dataset or data element already in the repository. The change is approved the same way."
                note={
                  !choices.editingEnabled
                    ? 'Still under development.'
                    : choices.canEdit
                      ? null
                      : 'Only data stewards, data owners, metadata specialists and platform administrators can edit metadata.'
                }
                disabled={!choices.editingEnabled || !choices.canEdit}
                onClick={() => setStage('pick')}
                testId="configure-edit-card"
              />
            </div>
          </div>
        ) : stage === 'setup' ? (
          <SetupNeeded setup={choices.setup} onClose={close} />
        ) : (
          <EditPicker
            choices={choices}
            onBack={() => setStage('choose')}
            onCancel={close}
            onContinue={(href) => router.push(href)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ConfigureMetadataDialog;
