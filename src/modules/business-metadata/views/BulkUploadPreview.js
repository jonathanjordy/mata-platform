import { useState } from 'react';
import { CircleAlert, CircleCheck, Eye, Info } from 'lucide-react';
import Button from '@/components/Button';
import DataElementPeek from '@/components/DataElementPeek';
import DatasetSubmissionPeek from '@/components/DatasetSubmissionPeek';
import { SHEETS, count } from '../bulkUploadFormat';

// Everything an uploaded file would add (PRD 6.8), as the server read and checked it: see checkRows in ../bulkUpload.js.

const PAGE = 50; // Rows shown before "Show all"

const nameOf = ({ form }) => form.title ?? form.name;

const ConfidentialityBadge = ({ level }) =>
  level ? <span className={`badge badge-c${level.slice(-1)}`}>{level}</span> : <NotSet />;

const NotSet = () => <span className="text-gray-500">Not set</span>;

const Message = ({ icon: Icon, tone = 'text-gray-500', children, testId }) => (
  <p className="flex items-start gap-3 text-sm leading-relaxed text-gray-700" data-testid={testId}>
    <Icon className={`w-5 h-5 shrink-0 ${tone}`} aria-hidden="true" />
    <span className="min-w-0 [overflow-wrap:anywhere]">{children}</span>
  </p>
);

/** Whether the file can be added, and what to look at first. */
const Summary = ({ preview, rowsToFix }) => {
  const sameTitle = preview.datasets.filter(({ notes }) => notes.length > 0).length;
  return (
    <div className="space-y-3 mt-4" role="status" data-testid="bulk-upload-summary">
      {rowsToFix > 0 ? (
        <Message icon={CircleAlert} tone="text-destructive" testId="bulk-upload-needs-fixing">
          <span className="font-medium text-[#1A1A1A]">{count(rowsToFix, 'row needs', 'rows need')} fixing.</span> Correct{' '}
          {rowsToFix === 1 ? 'it' : 'them'} in your Excel file, save it, and upload it again. Nothing is added until every row
          is right.
        </Message>
      ) : (
        <Message icon={CircleCheck} tone="text-[#5A7416]" testId="bulk-upload-ready">
          <span className="font-medium text-[#1A1A1A]">Every row is ready to add.</span> Look through them first: what you add
          skips approval, and everyone sees it at once.
        </Message>
      )}
      {sameTitle > 0 && (
        <Message icon={Info} testId="bulk-upload-same-title">
          {count(sameTitle, 'dataset has', 'datasets have')} the same title as another one. If you uploaded this file before,
          don’t add it again.
        </Message>
      )}
      {preview.extraColumns.map(({ sheet, columns }) => (
        <Message key={sheet} icon={Info} testId="bulk-upload-extra-columns">
          The {sheet} sheet has {count(columns.length, 'column')} that {columns.length === 1 ? 'isn’t' : 'aren’t'} in the
          template, left out here: {columns.join(', ')}.
        </Message>
      ))}
    </div>
  );
};

const headClass = 'px-4 sm:px-6 py-4 text-left text-xs font-semibold text-gray-500 whitespace-nowrap';
const cellClass = 'px-4 sm:px-6 py-4 align-top text-sm text-gray-600';

/** A table of `rows`, the first ones until "Show all" is chosen. `columns` are its headers; `children(row)` is a row. */
const PreviewTable = ({ columns, rows, noun, children, testId }) => {
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? rows : rows.slice(0, PAGE);
  return (
    <>
      <div className="border border-gray-200 rounded-lg overflow-x-auto" data-testid={testId}>
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {columns.map((column) => (
                <th key={column} scope="col" className={headClass}>
                  {column === 'Actions' ? <span className="sr-only">{column}</span> : column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">{shown.map(children)}</tbody>
        </table>
      </div>
      {shown.length < rows.length && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
          <p className="text-sm text-gray-600">
            Showing {shown.length} of {count(rows.length, noun)}
          </p>
          <Button variant="secondary" onClick={() => setShowAll(true)} data-testid={`${testId}-show-all`}>
            Show All
          </Button>
        </div>
      )}
    </>
  );
};

/** A record's name and definition, with what is wrong with its row under them. */
const RecordCell = ({ record }) => (
  <td className={`${cellClass} min-w-72 max-w-md`}>
    <p className="font-medium text-[#1A1A1A] [overflow-wrap:anywhere]">{nameOf(record) || 'No name'}</p>
    {record.form.definition && <p className="mt-1 line-clamp-2 [overflow-wrap:anywhere]">{record.form.definition}</p>}
    {record.problems.length > 0 && (
      <ul className="mt-2 space-y-1">
        {record.problems.map(({ column, message }) => (
          <li key={column} className="flex items-start gap-1.5 text-xs font-medium text-destructive [overflow-wrap:anywhere]">
            <CircleAlert className="w-3.5 h-3.5 mt-px shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              {column}: {message}
            </span>
          </li>
        ))}
      </ul>
    )}
    {record.notes.map((note) => (
      <p key={note} className="flex items-start gap-1.5 mt-2 text-xs text-gray-600">
        <Info className="w-3.5 h-3.5 mt-px shrink-0 text-gray-500" aria-hidden="true" />
        {note}
      </p>
    ))}
  </td>
);

const ViewCell = ({ record, onView, testId }) => (
  <td className="px-2 py-2 align-top text-right">
    <button
      type="button"
      onClick={onView}
      className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-100 transition-colors"
      aria-label={`View ${nameOf(record) || `row ${record.row}`}`}
      data-testid={testId}
    >
      <Eye className="w-5 h-5" aria-hidden="true" />
    </button>
  </td>
);

const RowNumber = ({ children }) => <td className={`${cellClass} w-16 tabular-nums`}>{children}</td>;

const Datasets = ({ datasets, onView }) => (
  <PreviewTable
    columns={['Row', 'Dataset', 'Dataset Type', 'Data Owner', 'Confidentiality', 'Data Elements', 'Actions']}
    rows={datasets}
    noun="dataset"
    testId="preview-datasets"
  >
    {(dataset) => {
      const created = dataset.form.elements.filter(({ isNew }) => isNew).length;
      return (
        <tr key={dataset.row} className="hover:bg-gray-50 transition-colors" data-testid={`preview-dataset-${dataset.row}`}>
          <RowNumber>{dataset.row}</RowNumber>
          <RecordCell record={dataset} />
          <td className={cellClass}>{dataset.form.type || <NotSet />}</td>
          <td className={cellClass}>{dataset.form.ownerDivision || <NotSet />}</td>
          <td className={cellClass}>
            <ConfidentialityBadge level={dataset.form.confidentialityLevel} />
          </td>
          <td className={`${cellClass} whitespace-nowrap`}>
            {dataset.form.elements.length}
            {created > 0 && ` (${created} new)`}
          </td>
          <ViewCell record={dataset} onView={() => onView({ kind: 'dataset', record: dataset })} testId={`view-dataset-${dataset.row}`} />
        </tr>
      );
    }}
  </PreviewTable>
);

const Elements = ({ elements, onView }) => (
  <PreviewTable
    columns={['Row', 'Data Element', 'Data Type', 'Data Domain', 'Data Owner', 'Confidentiality', 'Used In', 'Actions']}
    rows={elements}
    noun="data element"
    testId="preview-elements"
  >
    {(element) => (
      <tr key={element.row} className="hover:bg-gray-50 transition-colors" data-testid={`preview-element-${element.row}`}>
        <RowNumber>{element.row}</RowNumber>
        <RecordCell record={element} />
        <td className={cellClass}>{element.form.dataType || <NotSet />}</td>
        <td className={cellClass}>{element.form.dataDomain || <NotSet />}</td>
        <td className={cellClass}>{element.form.dataOwner || <NotSet />}</td>
        <td className={cellClass}>
          <ConfidentialityBadge level={element.form.confidentialityLevel} />
        </td>
        <td className={`${cellClass} whitespace-nowrap`}>
          {element.usedIn.length > 0 ? count(element.usedIn.length, 'dataset') : 'No dataset'}
        </td>
        <ViewCell record={element} onView={() => onView({ kind: 'element', record: element })} testId={`view-element-${element.row}`} />
      </tr>
    )}
  </PreviewTable>
);

/** Every problem in the file, by sheet and row, to work through beside Excel. */
const Problems = ({ problems }) => (
  <PreviewTable columns={['Sheet', 'Row', 'Name', 'Column', 'What to fix']} rows={problems} noun="problem" testId="preview-problems">
    {({ sheet, row, name, column, message }) => (
      <tr key={`${sheet}-${row}-${column}`} className="hover:bg-gray-50 transition-colors">
        <td className={`${cellClass} whitespace-nowrap`}>{sheet}</td>
        <td className={`${cellClass} tabular-nums`}>{row}</td>
        <td className={`${cellClass} min-w-40 max-w-xs font-medium text-[#1A1A1A] [overflow-wrap:anywhere]`}>{name || <NotSet />}</td>
        <td className={`${cellClass} whitespace-nowrap`}>{column}</td>
        <td className={`${cellClass} min-w-72 text-gray-900 [overflow-wrap:anywhere]`}>{message}</td>
      </tr>
    )}
  </PreviewTable>
);

/** How many of a file's rows have a problem. */
export const rowsToFixIn = ({ datasets, elements }) => [...datasets, ...elements].filter(({ problems }) => problems.length > 0).length;

/** `preview` is what previewBulkUpload returns: { datasets, elements, extraColumns }. */
const BulkUploadPreview = ({ preview }) => {
  const { datasets, elements } = preview;
  const problems = [[SHEETS.datasets, datasets], [SHEETS.elements, elements]].flatMap(([sheet, records]) =>
    records.flatMap((record) => record.problems.map((problem) => ({ ...problem, sheet, row: record.row, name: nameOf(record) })))
  );
  const tabs = [
    problems.length > 0 && { id: 'problems', label: `To Fix (${problems.length})` },
    datasets.length > 0 && { id: 'datasets', label: `Datasets (${datasets.length})` },
    elements.length > 0 && { id: 'elements', label: `Data Elements (${elements.length})` },
  ].filter(Boolean);
  const [tab, setTab] = useState(tabs[0].id);
  const [viewing, setViewing] = useState(null); // The record in the pop-up: { kind, record }; kept while it fades out
  const [viewOpen, setViewOpen] = useState(false);
  const view = (next) => {
    setViewing(next);
    setViewOpen(true);
  };
  const form = viewing?.record.form;

  return (
    <div data-testid="bulk-upload-preview">
      <Summary preview={preview} rowsToFix={rowsToFixIn(preview)} />

      <div className="pill-nav max-w-full overflow-x-auto mt-6 mb-4" role="group" aria-label="What to show" data-testid="preview-tabs">
        {tabs.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`whitespace-nowrap ${tab === id ? 'active' : ''}`}
            aria-pressed={tab === id}
            data-testid={`preview-tab-${id}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'problems' && <Problems problems={problems} />}
      {tab === 'datasets' && <Datasets datasets={datasets} onView={view} />}
      {tab === 'elements' && <Elements elements={elements} onView={view} />}

      {viewing?.kind === 'dataset' && (
        <DatasetSubmissionPeek
          dataset={{ ...form, title: form.title || 'No title', isNew: true }}
          elements={form.elements}
          open={viewOpen}
          onOpenChange={setViewOpen}
        />
      )}
      {viewing?.kind === 'element' && (
        <DataElementPeek element={{ ...form, name: form.name || 'No name', isCustom: true }} open={viewOpen} onOpenChange={setViewOpen} />
      )}
    </div>
  );
};

export default BulkUploadPreview;
