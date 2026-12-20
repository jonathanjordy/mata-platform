import { Check, CircleAlert, Clock, Pencil, Trash2, Undo2, X } from 'lucide-react';
import { validateElement } from '../submissionFields';
import DataElementDialog from './DataElementDialog';
import ArchivedBadge from '@/components/ArchivedBadge';
import NewElementTag from '@/components/NewElementTag';
import ChangeTag from './ChangeTag';

/** Where a data element is in its approval, while its submission is edited (PRD AP-35). */
const ApprovalState = ({ state }) => {
  const Icon = { approved: Check, rejected: X, retracted: Undo2 }[state.status] ?? Clock;
  const stopped = ['rejected', 'retracted'].includes(state.status);
  return (
    <div className="flex items-start gap-2 mt-3 text-xs" data-testid="element-approval-state">
      <Icon
        className={`w-4 h-4 shrink-0 ${stopped ? 'text-destructive' : state.status === 'approved' ? 'text-[#5A7416]' : 'text-gray-500'}`}
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="font-medium text-gray-900">
          {state.label}
          {state.detail && <span className="font-normal text-gray-500"> · {state.detail}</span>}
        </p>
        {state.reason && <p className="mt-1 text-gray-600 break-words">&ldquo;{state.reason}&rdquo;</p>}
        {state.hasApprovals && !stopped && (
          <p className="mt-1 text-gray-500">Changing it restarts its approval.</p>
        )}
      </div>
    </div>
  );
};

/** A grey tag beside a data element's name, for something the submitter has to deal with. */
const ProblemTag = ({ children, testId }) => (
  <span
    className="inline-flex items-center gap-1 px-2 py-0.5 bg-white border border-gray-200 rounded text-xs font-medium text-destructive"
    data-testid={testId}
  >
    <CircleAlert className="w-3 h-3" aria-hidden="true" />
    {children}
  </span>
);

/**
 * A data element picked from the repository that isn't there any more (PRD 6.3), or that was archived since (AP-54): it
 * can only be removed.
 */
const UnavailableRow = ({ element, onRemove }) => (
  <tr className="bg-gray-50" aria-disabled="true" data-testid={`added-element-${element.id}`}>
    <td className="px-4 sm:px-6 py-4" colSpan={4}>
      <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-500">
        <span className="min-w-0 line-through [overflow-wrap:anywhere]">{element.name}</span>
        <ProblemTag testId={`unavailable-tag-${element.id}`}>{element.archived ? 'Archived' : 'No longer available'}</ProblemTag>
      </div>
      <div className="mt-1 text-sm text-gray-500">
        {element.archived
          ? 'It was archived after it was picked, so no dataset can add it. Remove it to continue.'
          : 'It was removed from the repository after this draft was saved. Remove it to continue.'}
      </div>
    </td>
    <td className="px-2 py-4 text-right whitespace-nowrap">
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(element.id)}
          className="p-3 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
          aria-label={`Remove ${element.name}`}
          data-testid={`remove-element-${element.id}`}
        >
          <Trash2 className="w-5 h-5" />
        </button>
      )}
    </td>
  </tr>
);

/**
 * The data elements of a submission. Without `onRemove` they can only be viewed; with `onEdit`, new ones can be
 * changed. While a submission is edited, `states` holds each new one's approval progress and `changes` what the
 * edit did to it ('new', 'added', 'changed' or 'unchanged'), both by id. `takenNamesFor(id)` gives the names a new
 * one can't take, so one that needs fixing is marked.
 */
const ElementsTable = ({ elements, onRemove, onEdit, states = {}, changes = {}, takenNamesFor }) => (
  <div className="border border-gray-200 rounded-lg overflow-hidden">
    <table className="w-full">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr className="text-left text-xs font-semibold text-gray-500 whitespace-nowrap">
          <th className="px-4 sm:px-6 py-4">Name</th>
          <th className="hidden md:table-cell px-6 py-4">Data Type</th>
          <th className="hidden md:table-cell px-6 py-4">Data Owner</th>
          <th className="hidden sm:table-cell px-6 py-4">Confidentiality</th>
          <th className="px-2 py-4">
            <span className="sr-only">Actions</span>
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {elements.map((element) =>
          element.unavailable ? (
            <UnavailableRow key={element.id} element={element} onRemove={onRemove} />
          ) : (
          <tr key={element.id} className="hover:bg-gray-50 transition-colors" data-testid={`added-element-${element.id}`}>
            <td className="px-4 sm:px-6 py-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-[#1A1A1A]">
                <span className="min-w-0 [overflow-wrap:anywhere]">{element.name}</span>
                {element.isCustom && <NewElementTag testId={`new-tag-${element.id}`} />}
                {/* AP-54: a dataset keeps a data element archived after it was added. */}
                {element.archived && <ArchivedBadge testId={`archived-tag-${element.id}`} />}
                {changes[element.id] && changes[element.id] !== 'unchanged' && <ChangeTag change={changes[element.id]} />}
                {takenNamesFor &&
                  element.isCustom &&
                  Object.keys(validateElement(element, takenNamesFor(element.id))).length > 0 && (
                    <ProblemTag testId={`needs-fixing-tag-${element.id}`}>Needs fixing</ProblemTag>
                  )}
                {element.confidentialityLevel && (
                  <span className={`sm:hidden badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                    {element.confidentialityLevel}
                  </span>
                )}
              </div>
              <div className="mt-1 text-sm text-gray-600 line-clamp-2">{element.definition}</div>
              {states[element.id] && <ApprovalState state={states[element.id]} />}
            </td>
            <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-600">{element.dataType || 'Not set'}</td>
            <td className="hidden md:table-cell px-6 py-4 text-sm text-gray-600">{element.dataOwner || 'Not set'}</td>
            <td className="hidden sm:table-cell px-6 py-4">
              {element.confidentialityLevel ? (
                <span className={`badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                  {element.confidentialityLevel}
                </span>
              ) : (
                <span className="text-sm text-gray-500">Not set</span>
              )}
            </td>
            <td className="px-2 py-4 text-right whitespace-nowrap">
              <DataElementDialog element={element} />
              {onEdit && element.isCustom && (
                <button
                  type="button"
                  onClick={() => onEdit(element)}
                  className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
                  aria-label={`Edit ${element.name}`}
                  data-testid={`edit-element-${element.id}`}
                >
                  <Pencil className="w-5 h-5" />
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  onClick={() => onRemove(element.id)}
                  className="p-3 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                  aria-label={`Remove ${element.name}`}
                  data-testid={`remove-element-${element.id}`}
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
            </td>
          </tr>
          )
        )}
      </tbody>
    </table>
  </div>
);

export default ElementsTable;
