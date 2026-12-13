import { Check, Info } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

// Pieces shared by the Add Metadata form and the edit pages.

/**
 * The form's steps. Every step reached so far stays open, so people can go back and return without losing their
 * place. `steps` is [{ label }].
 */
export const Stepper = ({ steps, current, reached, isComplete, onSelect }) => (
  <nav aria-label="Form steps" className="mb-6" data-testid="submission-steps">
    <ol className="flex items-center gap-3 md:gap-4">
      {steps.map(({ label }, index) => {
        const number = index + 1;
        const active = number === current;
        const open = number <= reached;
        const done = open && !active && isComplete(number);
        return (
          <li key={label} className={`flex items-center gap-3 md:gap-4 ${index > 0 ? 'flex-1' : ''}`}>
            {index > 0 && (
              <span
                className={`flex-1 h-0.5 rounded-full ${open ? 'bg-[#A7D129]' : 'bg-gray-200'}`}
                aria-hidden="true"
              />
            )}
            <button
              type="button"
              onClick={() => onSelect(number)}
              disabled={!open || active}
              aria-current={active ? 'step' : undefined}
              aria-label={`Step ${number}: ${label}${done ? ' (done)' : ''}`}
              className="flex items-center gap-3 rounded-lg enabled:hover:underline decoration-[#A7D129] decoration-2 underline-offset-4"
              data-testid={`step-${number}`}
            >
              <span
                className={`flex items-center justify-center w-8 h-8 shrink-0 rounded-full border text-sm font-semibold ${
                  done || active
                    ? 'bg-[#A7D129] border-[#A7D129] text-[#1A1A1A]'
                    : `bg-white ${open ? 'border-[#A7D129] text-[#1A1A1A]' : 'border-gray-300 text-gray-500'}`
                }`}
              >
                {done ? <Check className="w-4 h-4" aria-hidden="true" /> : number}
              </span>
              <span
                className={`hidden md:inline text-sm whitespace-nowrap ${
                  active ? 'font-semibold text-[#1A1A1A]' : 'text-gray-500'
                }`}
              >
                {label}
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  </nav>
);

/** Asks before leaving an edit that wasn't sent. Edits have no drafts: leaving drops the changes (AP-40). */
export const DiscardChangesDialog = ({ open, description, onDiscard, onKeepEditing }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onKeepEditing()}>
    <DialogContent className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl" data-testid="discard-changes-dialog">
      <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">Discard your changes?</DialogTitle>
      <DialogDescription className="mt-2 text-base text-gray-600">{description}</DialogDescription>
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6 sm:mt-8">
        <Button variant="secondary" onClick={onDiscard} data-testid="discard-changes-button">
          Discard Changes
        </Button>
        <Button onClick={onKeepEditing} data-testid="keep-editing-button">
          Keep Editing
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

/** Says, above the first step of an edit of a repository record, that the change goes for approval (PRD 6.2). */
export const EditNotice = ({ name, kind }) => (
  <p
    className="flex items-start gap-3 mb-6 p-4 border border-gray-200 rounded-lg text-sm leading-relaxed text-gray-700"
    data-testid="edit-notice"
  >
    <Info className="w-5 h-5 shrink-0 text-gray-500" aria-hidden="true" />
    <span>
      <span className="font-medium text-[#1A1A1A]">Your changes go for approval.</span> Until they are approved, the{' '}
      {kind} page shows {name} as it is now.
    </span>
  </p>
);
