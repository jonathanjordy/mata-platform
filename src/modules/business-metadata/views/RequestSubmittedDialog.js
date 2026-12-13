import { CircleCheck } from 'lucide-react';
import Button from '@/components/Button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

/**
 * Confirms that a submission was sent for approval. `request` is { ids, title }: the dataset ticket, and the data
 * element ticket if there is one, plus `revision` when an edited submission was resubmitted (PRD AP-38), or `edit`
 * when the changes are to something already in the repository (PRD 6.2).
 */
const RequestSubmittedDialog = ({ open, request, onClose, onViewRequests, onCloseAutoFocus }) => {
  const ids = request?.ids ?? [];
  const resubmitted = Boolean(request?.revision);
  const edit = Boolean(request?.edit) && !resubmitted;
  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent
        // A stray click should not hide the request ID.
        onInteractOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onCloseAutoFocus();
        }}
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-xl p-6 sm:p-8 rounded-xl"
        data-testid="request-submitted-dialog"
      >
        <CircleCheck className="w-8 h-8 mb-4 text-[#5A7416]" aria-hidden="true" />
        <DialogTitle className="pr-10 text-2xl leading-8 tracking-normal text-[#1A1A1A]">
          {resubmitted
            ? 'Your changes have been resubmitted'
            : edit
              ? 'Your changes have been sent for approval'
              : 'Your request has been submitted'}
        </DialogTitle>
        <DialogDescription className="mt-2 text-base text-gray-600 [overflow-wrap:anywhere]">
          {resubmitted
            ? `${request.title} is waiting for approval again as revision ${request.revision}, under the same ${
                ids.length > 1 ? 'IDs' : 'ID'
              }. What you changed starts again from the data steward; the rest keeps its approvals.`
            : edit
            ? `Your changes to ${request.title} are waiting for approval. Until they are approved, the repository shows it as it is now. Follow ${
                ids.length > 1 ? 'them' : 'it'
              } in Approval Management with ${ids.length > 1 ? 'these IDs' : 'this ID'}.`
            : ids.length > 1
            ? `${request?.title} is now waiting for approval. The dataset and its new data elements are approved in two linked tickets. Follow them in Approval Management with these IDs.`
            : `${request?.title} is now waiting for approval. Follow it in Approval Management with this ID.`}
        </DialogDescription>

        <dl className="flex flex-wrap gap-x-10 gap-y-4 mt-6">
          {ids.map((id) => (
            <div key={id}>
              <dt className="text-xs font-medium text-gray-500">{id.startsWith('DG-DS-') ? 'Dataset Ticket' : 'Data Element Ticket'}</dt>
              <dd className="mt-1 text-3xl font-bold text-[#1A1A1A]" data-testid={`request-id-${id}`}>
                {id}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6 sm:mt-8">
          {resubmitted ? (
            <span aria-hidden="true" />
          ) : edit ? (
            <Button variant="secondary" onClick={onClose} data-testid="done-button">
              Done
            </Button>
          ) : (
            <Button variant="secondary" onClick={onClose} data-testid="add-another-button">
              Add Another
            </Button>
          )}
          <Button onClick={onViewRequests} data-testid="view-requests-button">
            {resubmitted || edit ? 'View Ticket' : 'Go to Approval Management'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RequestSubmittedDialog;
