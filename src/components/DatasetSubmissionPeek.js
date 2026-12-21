import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import NewElementTag from '@/components/NewElementTag';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';

const Value = ({ children }) => children || <span className="text-gray-500">Not set</span>;

/**
 * A pop-up with everything a dataset submission says, for approvers to check before deciding (PRD AP-29). The same
 * layout as DataElementPeek. `dataset` is { title, definition, aliases, type, ownerDivision, confidentialityLevel,
 * technicalMetadata, isNew }, as Business Metadata keeps it; `isNew` is false for the proposed version of an edit.
 * `elements` lists its data elements as { name, isNew }. Opened with `open` and `onOpenChange`; `badge` sits beside the title, and
 * `footer` stays in place under the details while they scroll.
 */
const DatasetSubmissionPeek = ({ dataset, elements = [], badge = null, footer = null, open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85dvh] p-0 rounded-xl overflow-hidden"
      data-testid="dataset-review-dialog"
    >
      <div className="shrink-0 pl-6 sm:pl-8 pr-16 pt-6 pb-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DialogTitle className="min-w-0 text-2xl leading-8 tracking-normal break-words">{dataset.title}</DialogTitle>
          <span className="badge badge-dataset">Dataset</span>
          {dataset.isNew && <NewElementTag />}
          {badge}
        </div>
      </div>

      <div className="overflow-y-auto px-6 sm:px-8 py-6">
        <dl>
          <Field label="Definition">
            {/* The definition sits in its own section, under the name: it is what the pop-up describes. */}
            <DialogDescription className="text-sm text-gray-900 leading-relaxed break-words">
              <Value>{dataset.definition}</Value>
            </DialogDescription>
          </Field>
        </dl>
        {dataset.aliases.length > 0 && (
          <dl className="mt-6 pt-6 border-t border-gray-200">
            <Field label="Aliases">
              <span className="flex flex-wrap gap-2 mt-1">
                {dataset.aliases.map((alias) => (
                  <span key={alias} className="px-3 py-1 bg-gray-50 text-gray-700 text-sm rounded-lg border border-gray-200">
                    {alias}
                  </span>
                ))}
              </span>
            </Field>
          </dl>
        )}

        <div>
          <FieldGroup title="Overview">
            <Field label="Data Owner"><Value>{dataset.ownerDivision}</Value></Field>
            <Field label="Dataset Type"><Value>{dataset.type}</Value></Field>
            <Field label="Confidentiality Level">
              {dataset.confidentialityLevel ? (
                <span className={`badge badge-c${dataset.confidentialityLevel.slice(-1)}`}>
                  {dataset.confidentialityLevel}
                </span>
              ) : (
                <Value />
              )}
            </Field>
          </FieldGroup>

          {elements.length > 0 && (
            // Laid out like a FieldGroup, but a list: a FieldGroup holds a <dl>.
            <section className="mt-6 pt-6 border-t border-gray-200">
              <h2 className="mb-4 text-base font-semibold text-[#1A1A1A]">Data Elements ({elements.length})</h2>
              <ul className="flex flex-wrap gap-2" data-testid="dataset-review-elements">
                {elements.map(({ name, isNew }) => (
                  <li
                    key={name}
                    className="inline-flex items-center gap-2 px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-700"
                  >
                    {name}
                    {isNew && <NewElementTag />}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <FieldGroup title="Technical Metadata">
            <Field label="Technical Metadata Information" className="col-span-full whitespace-pre-line">
              <Value>{dataset.technicalMetadata}</Value>
            </Field>
          </FieldGroup>
        </div>
      </div>

      {footer && <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-gray-200 bg-white">{footer}</div>}
    </DialogContent>
  </Dialog>
);

export default DatasetSubmissionPeek;
