import Field, { CodeValue as Code } from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import NewElementTag from '@/components/NewElementTag';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

const Value = ({ children }) => children || <span className="text-gray-500">Not set</span>;

/**
 * A pop-up with everything known about one data element, for a quick look without leaving the page. `trigger` is
 * the button that opens it; leave it out and pass `open` and `onOpenChange` to open it yourself. `badge` sits beside
 * the name, after the New tag of a data element that isn't in the repository yet (`isCustom`). `footer` stays in
 * place under the details while they scroll, for actions such as a decision.
 */
const DataElementPeek = ({ element, trigger, badge = null, footer = null, open, onOpenChange }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
    <DialogContent
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85dvh] p-0 rounded-xl overflow-hidden"
      data-testid="element-dialog"
    >
      <div className="shrink-0 pl-6 sm:pl-8 pr-16 pt-6 pb-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DialogTitle className="min-w-0 text-2xl leading-8 tracking-normal break-words">{element.name}</DialogTitle>
          {element.isCustom && <NewElementTag />}
          {badge}
        </div>
      </div>

      <div className="overflow-y-auto px-6 sm:px-8 py-6">
        <dl>
          <Field label="Definition">
            {/* The definition sits in its own section, under the name: it is what the pop-up describes. */}
            <DialogDescription className="text-sm text-gray-900 leading-relaxed break-words">
              <Value>{element.definition}</Value>
            </DialogDescription>
          </Field>
        </dl>
        {element.aliases.length > 0 && (
          <dl className="mt-6 pt-6 border-t border-gray-200">
            <Field label="Aliases">
              <span className="flex flex-wrap gap-2 mt-1">
                {element.aliases.map((alias) => (
                  <span
                    key={alias}
                    className="px-3 py-1 bg-gray-50 text-gray-700 text-sm rounded-lg font-mono border border-gray-200"
                  >
                    {alias}
                  </span>
                ))}
              </span>
            </Field>
          </dl>
        )}

        <div>
          <FieldGroup title="Business Context">
            <Field label="Data Owner"><Value>{element.dataOwner}</Value></Field>
            <Field label="Data Producer"><Value>{element.dataProducer}</Value></Field>
            {'dataSteward' in element && <Field label="Data Steward"><Value>{element.dataSteward ?? 'N/A'}</Value></Field>}
            <Field label="Data Domain"><Value>{element.dataDomain}</Value></Field>
          </FieldGroup>

          <FieldGroup title="Data Format">
            <Field label="Data Type"><Value>{element.dataType}</Value></Field>
            <Field label="Length"><Value>{element.length}</Value></Field>
            <Field label="Example" className="sm:col-span-2"><Code>{element.example}</Code></Field>
          </FieldGroup>

          <FieldGroup title="Business Rules">
            <Field label="Business Logic" className="col-span-full"><Value>{element.businessLogic}</Value></Field>
            <Field label="Formulation" className="col-span-full"><Code>{element.formulation}</Code></Field>
          </FieldGroup>

          <FieldGroup title="Privacy and Retention">
            <Field label="Confidentiality Level">
              {element.confidentialityLevel ? (
                <span className={`badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                  {element.confidentialityLevel}
                </span>
              ) : (
                <Value />
              )}
            </Field>
            <Field label="Is PII">
              {element.isPII === null ? (
                <Value />
              ) : (
                <span className={`font-medium ${element.isPII ? 'text-red-600' : 'text-green-700'}`}>
                  {element.isPII ? 'Contains PII' : 'Non PII'}
                </span>
              )}
            </Field>
            <Field label="Data Retention" className="sm:col-span-2"><Value>{element.dataRetention}</Value></Field>
          </FieldGroup>

          <FieldGroup title="Technical Metadata">
            <Field label="Technical Metadata Information" className="col-span-full whitespace-pre-line">
              <Value>{element.technicalMetadata}</Value>
            </Field>
          </FieldGroup>

          <FieldGroup title="Operational Metadata">
            <Field label="Backup Criteria" className="sm:col-span-2"><Value>{element.backupCriteria}</Value></Field>
            <Field label="Restore Criteria" className="sm:col-span-2"><Value>{element.restoreCriteria}</Value></Field>
            <Field label="Logs Criteria" className="sm:col-span-2"><Value>{element.logsCriteria}</Value></Field>
            <Field label="SLA Rules" className="sm:col-span-2"><Value>{element.slaRules}</Value></Field>
          </FieldGroup>
        </div>
      </div>

      {footer && <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-gray-200 bg-white">{footer}</div>}
    </DialogContent>
  </Dialog>
);

export default DataElementPeek;
