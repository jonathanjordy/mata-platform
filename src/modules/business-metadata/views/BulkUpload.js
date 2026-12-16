'use client';

import { useEffect, useRef, useState, useTransition } from 'react';
import Link from 'next/link';
import { CircleAlert, CircleCheck, Download, FileUp } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs';
import Button, { buttonClass } from '@/components/Button';
import { MAX_FILE_SIZE, MAX_ROWS, count, describeAmounts } from '../bulkUploadFormat';
import BulkUploadPreview, { rowsToFixIn } from './BulkUploadPreview';
import ConfirmAddDialog from './ConfirmAddDialog';
import { Stepper } from './FormParts';

const STEPS = [{ label: 'Upload File' }, { label: 'Preview and Add' }];
const SIZE_LIMIT = `${MAX_FILE_SIZE / 1024 / 1024} MB`;
const headingClass = 'text-2xl font-semibold text-[#1A1A1A] focus:outline-none focus-visible:shadow-none';

const formDataOf = (file) => {
  const data = new FormData();
  data.set('file', file);
  return data;
};

/** Step 1: get the template, then give Mata the filled-in file. */
const UploadStep = ({ headingRef, templateHref, error, isChecking, onChoose, onDrop }) => {
  const [dragging, setDragging] = useState(false);
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 bg-white border border-gray-200 rounded-lg" data-testid="bulk-upload-step-1">
      <section className="p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-gray-200">
        <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
          Fill in the template
        </h2>
        <p className="mt-2 text-base leading-relaxed text-gray-600">An Excel file with three sheets:</p>
        <dl className="mt-4 space-y-4 text-sm leading-relaxed">
          {[
            ['Read Me', 'What each column needs, with examples, and the values you can use.'],
            ['Datasets', 'One row per dataset, naming the data elements in it.'],
            ['Data Elements', 'One row per new data element. Those already in the repository need no row.'],
          ].map(([name, text]) => (
            <div key={name}>
              <dt className="font-medium text-[#1A1A1A]">{name}</dt>
              <dd className="text-gray-600">{text}</dd>
            </div>
          ))}
        </dl>
        <a href={templateHref} download className={`${buttonClass('secondary')} mt-6`} data-testid="download-template-button">
          <Download className="w-5 h-5 text-gray-500" aria-hidden="true" />
          Download Template
        </a>
      </section>

      <section className="flex flex-col p-6 sm:p-8">
        <h2 className={headingClass}>Upload it</h2>
        <p className="mt-2 text-base leading-relaxed text-gray-600">You see everything in the file before anything is added.</p>
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget) && setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!isChecking) onDrop(event.dataTransfer.files[0]);
          }}
          className={`flex flex-1 flex-col items-center justify-center mt-4 px-6 py-12 text-center border border-dashed rounded-lg transition-colors ${
            dragging ? 'border-[#A7D129] bg-[#A7D129]/15' : error ? 'border-destructive' : 'border-gray-300'
          }`}
          data-testid="bulk-upload-dropzone"
        >
          <FileUp className="w-6 h-6 text-gray-500" aria-hidden="true" />
          <p className="mt-3 mb-6 text-sm font-medium text-[#1A1A1A]">Drop your Excel file here, or choose it</p>
          <Button onClick={onChoose} disabled={isChecking} aria-describedby="bulk-upload-limits" data-testid="choose-file-button">
            {isChecking ? 'Checking…' : 'Choose File'}
          </Button>
          <p id="bulk-upload-limits" className="mt-4 text-xs text-gray-500">
            .xlsx, up to {SIZE_LIMIT}, {count(MAX_ROWS.datasets, 'dataset')} and {count(MAX_ROWS.elements, 'data element')}
          </p>
        </div>
        <div aria-live="polite">
          {error && (
            <p className="flex items-start gap-2 mt-4 text-sm font-medium text-destructive [overflow-wrap:anywhere]" data-testid="bulk-upload-error">
              <CircleAlert className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="min-w-0">{error}</span>
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

/** What was added, in place of the steps. */
const AddedMessage = ({ added, isOne, onUploadAnother, uploadAnotherRef }) => (
  <div className="p-6 sm:p-8 bg-white border border-gray-200 rounded-lg" role="status" data-testid="bulk-upload-added">
    <CircleCheck className="w-8 h-8 text-[#5A7416]" aria-hidden="true" />
    <h2 className="mt-4 text-2xl font-semibold text-[#1A1A1A]">
      {describeAmounts(added)} {isOne ? 'is' : 'are'} in the repository
    </h2>
    <p className="mt-2 text-base leading-relaxed text-gray-600">
      Everyone can see {isOne ? 'it' : 'them'} now, with you as {isOne ? 'its' : 'their'} submitter and approver. Approval
      Management records {isOne ? 'it' : 'them'} in{' '}
      {added.ticketIds.length <= 3 ? added.ticketIds.join(', ') : `${added.ticketIds.length} tickets, under your outgoing submissions`}.
    </p>
    <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 mt-6">
      <Link
        href={added.datasets ? '/repository' : '/repository?tab=elements'}
        className={buttonClass('secondary')}
        data-testid="bulk-view-repository-button"
      >
        View Repository
      </Link>
      <Button ref={uploadAnotherRef} onClick={onUploadAnother} data-testid="bulk-upload-another-button">
        Upload Another File
      </Button>
    </div>
  </div>
);

/**
 * Bulk upload (PRD 6.8): Manual Entry for many records at once. A platform administrator downloads the template, uploads
 * it filled in, looks through everything in it, and adds it straight to the repository (AP-51). `onPreview` and `onAdd`
 * are server actions that take the file as form data: the first returns what the file would add, or { error }, and the
 * second { datasets, elements, ticketIds }, or { error }.
 */
const BulkUpload = ({ templateHref, onPreview, onAdd }) => {
  const [step, setStep] = useState(1);
  const [upload, setUpload] = useState(null); // The last file that could be read: { id, file, preview }
  const [error, setError] = useState(null);
  const [isChecking, startChecking] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [isSaving, startSaving] = useTransition();
  const [added, setAdded] = useState(null);
  const inputRef = useRef(null);
  const headingRef = useRef(null);
  const uploadAnotherRef = useRef(null);

  // Each new step or file starts at its heading, but not the page itself.
  const view = `${step}-${upload?.id}-${added !== null}`;
  const shownView = useRef(view);
  useEffect(() => {
    if (shownView.current === view) return;
    shownView.current = view;
    headingRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [view]);

  const refuse = (message) => {
    setError(message);
    setStep(1);
  };

  const check = (chosen) => {
    if (!chosen) return;
    setError(null);
    if (!/\.xlsx$/i.test(chosen.name)) {
      refuse(`${chosen.name} isn’t an Excel workbook (.xlsx). Save it as one, or use the template.`);
      return;
    }
    if (chosen.size > MAX_FILE_SIZE) {
      refuse(`${chosen.name} is larger than ${SIZE_LIMIT}. Split it into smaller files.`);
      return;
    }
    startChecking(async () => {
      try {
        // A copy, so what is added is what was previewed, even if the file is saved again in between.
        const file = new File([await chosen.arrayBuffer()], chosen.name, { type: chosen.type });
        const preview = await onPreview(formDataOf(file));
        if (preview.error) {
          refuse(preview.error);
          return;
        }
        setUpload((last) => ({ id: (last?.id ?? 0) + 1, file, preview }));
        setStep(2);
      } catch {
        refuse('The file could not be checked. Make sure you are connected and the file is still there, then try again.');
      }
    });
  };

  const add = () =>
    startSaving(async () => {
      setSaveError(null);
      try {
        const result = await onAdd(formDataOf(upload.file));
        if (result.error) {
          setSaveError(result.error);
          return;
        }
        setAdded(result);
        setConfirming(false);
      } catch {
        setSaveError('It could not be confirmed. Look in the Metadata Repository before you try again.');
      }
    });

  const startOver = () => {
    setAdded(null);
    setUpload(null);
    setError(null);
    setStep(1);
  };

  const choose = () => inputRef.current?.click();
  const amounts = upload && { datasets: upload.preview.datasets.length, elements: upload.preview.elements.length };
  const canAdd = upload && rowsToFixIn(upload.preview) === 0;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="bulk-upload-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <Breadcrumbs
          items={[
            { label: 'Admin Panel', href: '/admin' },
            { label: 'Manual Entry', href: '/admin?section=manual-entry' },
            { label: 'Bulk Upload' },
          ]}
        />
        <h1 className="text-3xl font-semibold tracking-tight text-[#1A1A1A]">Bulk Upload</h1>
        <p className="mt-2 mb-8 max-w-3xl text-base leading-relaxed text-gray-600 text-pretty">
          Add many datasets and data elements to the Metadata Repository from one Excel file. They skip approval: everyone sees
          them at once, with you named as their submitter and approver.
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".xlsx"
          onChange={(event) => {
            const [chosen] = event.target.files;
            event.target.value = ''; // So the same file can be chosen again once it is corrected
            check(chosen);
          }}
          className="hidden"
          aria-label="Excel file to upload"
          data-testid="bulk-upload-input"
        />

        {added ? (
          <AddedMessage added={added} isOne={added.datasets + added.elements === 1} onUploadAnother={startOver} uploadAnotherRef={uploadAnotherRef} />
        ) : (
          <>
            <Stepper steps={STEPS} current={step} reached={upload ? 2 : 1} isComplete={(number) => number < 2 && upload !== null} onSelect={setStep} />
            {step === 1 ? (
              <UploadStep
                headingRef={headingRef}
                templateHref={templateHref}
                error={error}
                isChecking={isChecking}
                onChoose={choose}
                onDrop={check}
              />
            ) : (
              <div className="bg-white border border-gray-200 rounded-lg" data-testid="bulk-upload-step-2">
                <div className="p-6 sm:p-8">
                  <h2 ref={headingRef} tabIndex={-1} className={headingClass}>
                    {describeAmounts(amounts)}
                  </h2>
                  <p className="mt-1 text-sm text-gray-600 [overflow-wrap:anywhere]" data-testid="bulk-upload-file-name">
                    From {upload.file.name}
                  </p>
                  <BulkUploadPreview key={upload.id} preview={upload.preview} />
                </div>
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 px-6 sm:px-8 py-4 border-t border-gray-200">
                  {canAdd ? (
                    <>
                      <Button variant="secondary" onClick={choose} disabled={isChecking} data-testid="choose-another-file-button">
                        {isChecking ? 'Checking…' : 'Choose Another File'}
                      </Button>
                      <Button
                        onClick={() => {
                          setSaveError(null);
                          setConfirming(true);
                        }}
                        disabled={isChecking}
                        data-testid="bulk-add-button"
                      >
                        Add to Repository
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button variant="secondary" onClick={() => setStep(1)} data-testid="bulk-previous-button">
                        Previous
                      </Button>
                      <Button onClick={choose} disabled={isChecking} data-testid="upload-corrected-file-button">
                        {isChecking ? 'Checking…' : 'Upload Corrected File'}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {upload && (
          <ConfirmAddDialog
            open={confirming}
            record={{
              name: describeAmounts(amounts),
              facts: [
                ['Datasets', amounts.datasets],
                ['New Data Elements', amounts.elements],
                ['File', upload.file.name],
              ],
            }}
            many={amounts.datasets + amounts.elements > 1}
            error={saveError}
            isBusy={isSaving}
            onConfirm={add}
            onCancel={() => setConfirming(false)}
            addAnotherRef={uploadAnotherRef}
          />
        )}
      </div>
    </div>
  );
};

export default BulkUpload;
