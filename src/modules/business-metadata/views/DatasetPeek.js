import Link from 'next/link';
import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import { withSearch } from '../searchLink';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const Value = ({ children }) => children || <span className="text-gray-500">Not set</span>;

const Person = ({ name, division }) =>
  name ? (
    <>
      <span className="block font-medium">{name}</span>
      {division && <span className="block text-xs text-gray-500">{division}</span>}
    </>
  ) : (
    <Value />
  );

/**
 * A pop-up with the essentials of one dataset, for a quick look without leaving the page: its aliases, overview,
 * governance, data elements and technical metadata. The same layout as the data element's quick look (DataElementPeek).
 * `trigger` is the button that opens it; `footer` stays in place under the details while they scroll. `fromSearch`,
 * when it is opened from Search, goes along to its data element links so their Back button returns to the results.
 */
const DatasetPeek = ({ dataset, trigger, footer = null, fromSearch = null }) => {
  const { aliases, governance, linkedElements } = dataset;

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent
        className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85dvh] p-0 rounded-xl overflow-hidden"
        data-testid="dataset-dialog"
      >
        <div className="shrink-0 pl-6 sm:pl-8 pr-16 pt-6 pb-4 border-b border-gray-200">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <DialogTitle className="min-w-0 text-2xl leading-8 tracking-normal break-words">{dataset.title}</DialogTitle>
            <span className="badge badge-dataset">Dataset</span>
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
          {aliases.length > 0 && (
            <dl className="mt-6 pt-6 border-t border-gray-200">
              <Field label="Aliases">
                <span className="flex flex-wrap gap-2 mt-1">
                  {aliases.map((alias) => (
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
              <Field label="Type"><Value>{dataset.type}</Value></Field>
              <Field label="Confidentiality Level">
                <span className={`badge badge-c${dataset.confidentialityLevel.slice(-1)}`}>{dataset.confidentialityLevel}</span>
              </Field>
              <Field label="Last Updated"><Value>{dataset.lastUpdated}</Value></Field>
            </FieldGroup>

            <FieldGroup title="Governance">
              <Field label="Data Owner"><Person name={governance?.dataOwnerName} /></Field>
              <Field label="Data Steward"><Person name={governance?.dataSteward} /></Field>
              <Field label="Metadata Specialist"><Person name={governance?.metadataSpecialist} /></Field>
              <Field label="Approved Date"><Value>{governance?.approvedDate}</Value></Field>
              <Field label="Submitted By">
                <Person name={governance?.submittedBy} division={governance?.submittedByDivision} />
              </Field>
              <Field label="Submitted Date"><Value>{governance?.submittedDate}</Value></Field>
            </FieldGroup>

            <section className="mt-6 pt-6 border-t border-gray-200" data-testid="dataset-dialog-elements">
              <div className="flex items-center justify-between gap-4 mb-4">
                <h2 className="text-base font-semibold text-[#1A1A1A]">Data Elements</h2>
                <span className="text-sm text-gray-500 tabular-nums">{linkedElements.length}</span>
              </div>
              {linkedElements.length > 0 ? (
                <ul className="border border-gray-200 rounded-lg divide-y divide-gray-100">
                  {linkedElements.map((element) => (
                    <li key={element.id}>
                      <Link
                        href={withSearch(`/repository/element/${element.id}?fromDataset=${dataset.id}`, fromSearch)}
                        data-testid={`dataset-dialog-element-${element.id}`}
                        className="flex flex-wrap items-center gap-x-4 gap-y-1 min-h-12 px-4 py-3 hover:bg-gray-50 transition-colors"
                      >
                        <span className="flex-1 min-w-0 text-sm font-medium text-[#1A1A1A] break-words">{element.name}</span>
                        <span className="text-sm text-gray-600">{element.dataType}</span>
                        <span className={`badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                          {element.confidentialityLevel}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-gray-500">No data elements yet.</p>
              )}
            </section>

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
};

export default DatasetPeek;
