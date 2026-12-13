import { Check, Clock, Minus, Undo2, X } from 'lucide-react';

// How each approver looks. A check is always lime, a rejection red, and every state has its word.
const looks = {
  approved: { icon: Check, word: 'Approved', circle: 'bg-[#A7D129] border-[#A7D129] text-[#1A1A1A]' },
  automatic: { icon: Check, word: 'Approved automatically', circle: 'bg-[#A7D129] border-[#A7D129] text-[#1A1A1A]' },
  rejected: { icon: X, word: 'Rejected', circle: 'bg-white border-destructive text-destructive' },
  // AP-30: the submitter's retraction stops the chain like a rejection.
  retracted: { icon: Undo2, word: 'Retracted', circle: 'bg-white border-destructive text-destructive' },
  waiting: { icon: Clock, word: 'Waiting for approval', circle: 'bg-white border-gray-300 text-gray-500' },
  not_started: { icon: Clock, word: 'Not yet', circle: 'bg-white border-dashed border-gray-300 text-gray-500' },
  // PRD AP-48: the division has nobody in this role, so the step is passed over.
  skipped: { icon: Minus, word: 'Skipped: nobody in this role', circle: 'bg-white border-dashed border-gray-300 text-gray-500' },
};

const isDone = ({ status }) => ['approved', 'automatic', 'skipped'].includes(status);

// Lines are lime once the approval before them is given. `bg` draws a straight line, `border` a bend.
const bg = (reached) => (reached ? 'bg-[#A7D129]' : 'bg-gray-200');
const border = (reached) => (reached ? 'border-[#A7D129]' : 'border-gray-200');

// From the approver above to this one: the row height plus the gap between rows (gap-5).
const bend = 'absolute top-[calc(-100%-1.25rem+15px)] h-[calc(100%+1.25rem+2px)] border-b-2';

/** One approver: their state as an icon and a word, their name, and what they approve for. */
const Approver = ({ name, detail, status }) => {
  const { icon: Icon, word, circle } = looks[status];
  return (
    <>
      <span
        className={`relative flex items-center justify-center w-8 h-8 shrink-0 rounded-full border ${circle}`}
        aria-hidden="true"
      >
        <Icon className="w-4 h-4" />
      </span>
      <span className="min-w-0 -mt-0.5 break-words text-sm text-gray-900">
        <span className="block font-medium">{name}</span>
        <span className="block text-xs text-gray-500">{detail}</span>
        <span className={`block text-xs ${['rejected', 'retracted'].includes(status) ? 'text-destructive' : 'text-gray-500'}`}>{word}</span>
      </span>
    </>
  );
};

/**
 * Who approves a ticket, drawn as a path from left to right, and top to bottom on phones. Each row of a stage is
 * a branch: a stage with as many approvers as the one before continues each branch, one approver gathers them
 * (AP-8), and several after one split them.
 */
const ApprovalChain = ({ stages, label }) => (
  <ol className="grid grid-cols-1 md:grid-cols-3" aria-label={label}>
    {stages.map(({ label: stageLabel, approvers }, index) => {
      const previous = stages[index - 1]?.approvers;
      const next = stages[index + 1]?.approvers;
      const isFirst = !previous;
      const isLast = !next;
      const gathers = previous && approvers.length === 1 && previous.length > 1;
      const splits = previous && previous.length === 1 && approvers.length > 1;
      // Whether the line into this row is lime.
      const reached = (row) => (gathers ? previous.every(isDone) : isDone(previous[splits ? 0 : row]));

      return (
        <li key={stageLabel} className="relative min-w-0 pb-5 last:pb-0 md:pb-0">
          <span className="md:hidden" aria-hidden="true">
            {!isFirst && <span className={`absolute left-[15px] top-0 h-6 w-0.5 ${bg(previous.every(isDone))}`} />}
            {!isLast && (
              <span className={`absolute left-[15px] top-6 bottom-0 w-0.5 ${bg(approvers.every(isDone))}`} />
            )}
          </span>

          <p className={`mb-2 pl-11 text-xs font-medium text-gray-500 ${isFirst ? 'md:pl-0' : 'md:pl-6'}`}>
            {stageLabel}
          </p>
          <ul className="grid auto-rows-fr gap-5">
            {approvers.map((approver, row) => {
              const outgoingBends = next && next.length === 1 && approvers.length > 1 && row > 0;
              return (
                <li key={approver.key} className={`relative flex items-start gap-3 ${isFirst ? '' : 'md:pl-6'}`}>
                  {!isFirst && (
                    <span
                      className={`hidden md:block ${
                        splits && row > 0
                          ? `${bend} left-0 w-6 border-l-2 rounded-bl-lg ${border(reached(row))}`
                          : `absolute left-0 top-[15px] w-6 h-0.5 ${bg(reached(row))}`
                      }`}
                      aria-hidden="true"
                    />
                  )}
                  <Approver name={approver.name} detail={approver.detail} status={approver.status} />
                  {!isLast && (
                    <span className="hidden md:block relative self-stretch flex-1 min-w-3" aria-hidden="true">
                      <span
                        className={
                          outgoingBends
                            ? `${bend} inset-x-0 border-r-2 rounded-br-lg ${border(isDone(approver))}`
                            : `absolute inset-x-0 top-[15px] h-0.5 ${bg(isDone(approver))}`
                        }
                      />
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </li>
      );
    })}
  </ol>
);

export default ApprovalChain;
