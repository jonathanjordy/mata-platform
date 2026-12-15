'use client';

import { useRef, useState } from 'react';
import { CircleAlert } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/** Asks what to do with unsaved work in the submission form. `onSave` is async and throws if it can't save. */
const SaveDraftDialog = ({ open, updatesDraft, onSave, onDiscard, onKeepEditing }) => {
  const saveButtonRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave();
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenChange = (isOpen) => {
    if (isOpen || saving) return;
    setFailed(false);
    onKeepEditing();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          saveButtonRef.current?.focus();
        }}
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
        data-testid="save-draft-dialog"
      >
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">
          {updatesDraft ? 'Save changes to this draft?' : 'Save this as a draft?'}
        </DialogTitle>
        <DialogDescription className="mt-2 text-base text-gray-600">
          {updatesDraft
            ? 'Without saving, the draft stays as you last saved it.'
            : 'Without saving, what you entered will be lost. You can load a draft whenever you add metadata.'}
        </DialogDescription>

        {failed && (
          <p
            className="flex items-start gap-1.5 mt-4 text-xs font-medium text-red-600"
            role="alert"
            data-testid="save-draft-error"
          >
            <CircleAlert className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
            The draft could not be saved. Check your connection and try again, or keep editing.
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:items-center gap-3 mt-6 sm:mt-8">
          <Button variant="secondary" onClick={onDiscard} disabled={saving} className="sm:mr-auto" data-testid="discard-draft-button">
            Don&apos;t Save
          </Button>
          <Button variant="secondary" onClick={() => handleOpenChange(false)} disabled={saving} data-testid="keep-editing-button">
            Keep Editing
          </Button>
          <Button ref={saveButtonRef} onClick={handleSave} disabled={saving} data-testid="save-draft-button">
            {saving ? 'Saving…' : 'Save Draft'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SaveDraftDialog;
