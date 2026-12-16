import { CircleAlert } from 'lucide-react';
import Button from '@/components/Button';
import Field from '@/components/Field';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/**
 * Asks before adding to the repository without approval (PRD AP-51), in Manual Entry and bulk upload. `record` is what
 * is added, as { name, facts: [[label, value]] }; `many` says it is more than one. `error` is why the server refused, if
 * it did. `addAnotherRef` is the button that takes over the focus once it is added.
 */
const ConfirmAddDialog = ({ open, record, many = false, error, isBusy, onConfirm, onCancel, addAnotherRef }) => (
  <Dialog open={open} onOpenChange={(isOpen) => !isOpen && !isBusy && onCancel()}>
    <DialogContent
      onCloseAutoFocus={(event) => {
        // Once added, the form and its button are gone: go on to Add Another. On Cancel, focus returns to the form.
        if (!addAnotherRef.current) return;
        event.preventDefault();
        addAnotherRef.current.focus();
      }}
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
      data-testid="confirm-add-dialog"
    >
      <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A] [overflow-wrap:anywhere]">
        Add {record?.name} to the repository?
      </DialogTitle>
      <DialogDescription className="mt-2 text-base leading-relaxed text-gray-600">
        {many
          ? 'Everyone sees them at once, and nobody is asked to approve them. They name you as their submitter, data steward, data owner and metadata specialist.'
          : 'Everyone sees it at once, and nobody is asked to approve it. It names you as its submitter, data steward, data owner and metadata specialist.'}
      </DialogDescription>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 mt-6">
        {record?.facts.map(([label, value]) => (
          <Field key={label} label={label}>
            {value}
          </Field>
        ))}
      </dl>
      {error && (
        <p className="flex items-start gap-2 mt-6 text-sm font-medium text-destructive" role="alert" data-testid="confirm-add-error">
          <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-8">
        <Button variant="secondary" onClick={onCancel} disabled={isBusy} data-testid="confirm-add-cancel">
          Cancel
        </Button>
        <Button onClick={onConfirm} disabled={isBusy} data-testid="confirm-add-button">
          {isBusy ? 'Adding…' : 'Add to Repository'}
        </Button>
      </div>
    </DialogContent>
  </Dialog>
);

export default ConfirmAddDialog;
