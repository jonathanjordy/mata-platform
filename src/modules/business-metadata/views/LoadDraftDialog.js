'use client';

import { useState } from 'react';
import { CircleAlert, FolderOpen, Trash2 } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { formatSavedAt } from '../drafts';

const titleOf = (draft) => draft.form.title.trim() || 'Untitled dataset';

/** What is in a draft so far, such as "Table with 3 data elements". */
const summaryOf = ({ form }) => {
  const count = form.elements.length;
  const elements = `${count || 'no'} data element${count === 1 ? '' : 's'}`;
  return form.type ? `${form.type} with ${elements}` : `${elements[0].toUpperCase()}${elements.slice(1)}`;
};

const DraftRow = ({ draft, isOpen, onLoad, onDelete }) => (
  <li className="flex items-center transition-colors hover:bg-gray-50" data-testid={`draft-${draft.id}`}>
    <button
      type="button"
      onClick={onLoad}
      disabled={isOpen}
      className="group min-w-0 flex-1 px-4 sm:px-6 py-4 text-left focus-visible:shadow-[inset_0_0_0_2px_#A7D129]"
      data-testid={`load-draft-${draft.id}`}
    >
      <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="min-w-0 text-sm font-medium text-[#1A1A1A] [overflow-wrap:anywhere] decoration-[#A7D129] decoration-2 underline-offset-4 group-enabled:group-hover:underline">
          {titleOf(draft)}
        </span>
        <span className="text-xs text-gray-500">
          {isOpen ? 'Open now' : `Saved ${formatSavedAt(draft)}`}
        </span>
      </span>
      <span className="block mt-1 text-sm text-gray-600">{summaryOf(draft)}</span>
    </button>
    {!isOpen && (
      <button
        type="button"
        onClick={onDelete}
        className="p-3 mr-2 shrink-0 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
        aria-label={`Delete draft ${titleOf(draft)}`}
        data-testid={`delete-draft-${draft.id}`}
      >
        <Trash2 className="w-5 h-5" />
      </button>
    )}
  </li>
);

const DeletedRow = ({ draft, onUndo }) => (
  <li
    className="flex items-center justify-between gap-4 px-4 sm:px-6 py-4 bg-gray-50 text-sm text-gray-600"
    role="status"
  >
    <span className="min-w-0 [overflow-wrap:anywhere]">{titleOf(draft)} was deleted.</span>
    <button
      type="button"
      onClick={onUndo}
      autoFocus
      className="shrink-0 px-2 py-3 -my-3 rounded font-medium text-[#1A1A1A] underline decoration-[#A7D129] decoration-2 underline-offset-4 hover:decoration-[#96BD24]"
      data-testid={`undo-delete-${draft.id}`}
    >
      Undo
    </button>
  </li>
);

/**
 * The Load Draft button of the submission form, with the pop-up to choose a draft from. `drafts` are the person's
 * saved drafts; `onDelete(id)` and `onRestore(draft)` change them on the server and throw if they can't.
 */
const LoadDraftDialog = ({ drafts, openDraftId, onLoad, onDelete, onRestore }) => {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState([]); // Deleted since the pop-up opened, so they can still be restored
  const [failed, setFailed] = useState(null); // What couldn't be done, to say so

  const rows = [...drafts, ...deleted].sort((a, b) => b.savedAt.localeCompare(a.savedAt));

  const handleOpenChange = (isOpen) => {
    setOpen(isOpen);
    setFailed(null);
    if (isOpen) setDeleted([]);
  };

  const handleDelete = async (draft) => {
    setFailed(null);
    try {
      await onDelete(draft.id);
      setDeleted((current) => [...current, draft]);
    } catch {
      setFailed(`${titleOf(draft)} could not be deleted. Check your connection and try again.`);
    }
  };

  const handleUndo = async (draft) => {
    setFailed(null);
    try {
      await onRestore(draft);
      setDeleted((current) => current.filter((item) => item !== draft));
    } catch {
      setFailed(`${titleOf(draft)} could not be put back. Check your connection and try again.`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="relative" data-testid="load-draft-button">
          <FolderOpen className="w-4 h-4" aria-hidden="true" />
          Load Draft
          {drafts.length > 0 && (
            <span
              className="absolute -top-2 -right-2 flex items-center justify-center min-w-6 h-6 px-1.5 rounded-full bg-[#A7D129] text-xs font-semibold text-[#1A1A1A]"
              data-testid="draft-count"
            >
              {drafts.length}
              <span className="sr-only"> saved</span>
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-2xl max-h-[85dvh] p-0 rounded-xl overflow-hidden"
        data-testid="load-draft-dialog"
      >
        <div className="shrink-0 pl-6 sm:pl-8 pr-16 pt-6 pb-4 border-b border-gray-200">
          <DialogTitle className="text-2xl leading-8 tracking-normal text-[#1A1A1A]">Load a draft</DialogTitle>
          <DialogDescription className="mt-1 text-base text-gray-600">
            {rows.length > 0 ? 'Pick one to carry on where you stopped.' : 'Drafts you save from this form show up here.'}
          </DialogDescription>
        </div>

        <div className="overflow-y-auto px-6 sm:px-8 py-6">
          {failed && (
            <p
              className="flex items-start gap-1.5 mb-4 text-xs font-medium text-red-600"
              role="alert"
              data-testid="draft-action-error"
            >
              <CircleAlert className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
              {failed}
            </p>
          )}
          {rows.length > 0 ? (
            <ul className="border border-gray-200 rounded-lg divide-y divide-gray-100 overflow-hidden">
              {rows.map((draft) =>
                deleted.includes(draft) ? (
                  <DeletedRow key={draft.id} draft={draft} onUndo={() => handleUndo(draft)} />
                ) : (
                  <DraftRow
                    key={draft.id}
                    draft={draft}
                    isOpen={draft.id === openDraftId}
                    onLoad={() => {
                      setOpen(false);
                      onLoad(draft);
                    }}
                    onDelete={() => handleDelete(draft)}
                  />
                )
              )}
            </ul>
          ) : (
            <div className="px-6 py-12 text-center" data-testid="no-drafts">
              <p className="text-sm font-medium text-[#1A1A1A]">No drafts yet</p>
              <p className="mt-1 text-sm text-gray-600">
                To save one, leave this form before you submit it.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LoadDraftDialog;
