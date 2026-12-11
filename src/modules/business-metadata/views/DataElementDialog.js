import { Eye } from 'lucide-react';
import Field from '@/components/Field';
import FieldGroup from '@/components/FieldGroup';
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import NewElementTag from './NewElementTag';

const Value = ({ children }) => children || <span className="text-gray-500">Not set</span>;

const Code = ({ children }) =>
  children ? (
    <code className="inline-block max-w-full px-3 py-1 bg-gray-50 rounded-lg border border-gray-200">{children}</code>
  ) : (
    <Value />
  );

/** An eye button that opens everything known about one data element of the submission form. */
const DataElementDialog = ({ element }) => (
  <Dialog>
    <DialogTrigger asChild>
      <button
        type="button"
        className="p-3 rounded-lg text-gray-500 hover:text-[#1A1A1A] hover:bg-gray-50 transition-colors"
        aria-label={`View ${element.name}`}
        data-testid={`view-element-${element.id}`}
      >
        <Eye className="w-5 h-5" />
      </button>
    </DialogTrigger>
    <DialogContent
      className="flex flex-col gap-0 w-[calc(100%-2rem)] max-w-3xl max-h-[85dvh] p-0 rounded-xl overflow-hidden"
      data-testid="element-dialog"
    >
      <div className="shrink-0 pl-6 sm:pl-8 pr-16 pt-6 pb-4 border-b border-gray-200">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <DialogTitle className="min-w-0 text-2xl leading-8 tracking-normal break-words">{element.name}</DialogTitle>
          {element.isCustom && <NewElementTag />}
        </div>
        <DialogDescription className="mt-1 text-base text-gray-600 break-words">{element.definition}</DialogDescription>
      </div>

      <div className="overflow-y-auto px-6 sm:px-8 py-6">
        {element.aliases.length > 0 && (
          <dl>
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

        <div
          className={
            element.aliases.length > 0
              ? ''
              : '[&>section:first-child]:mt-0 [&>section:first-child]:pt-0 [&>section:first-child]:border-t-0'
          }
        >
          <FieldGroup title="Business Context">
            <Field label="Data Owner"><Value>{element.dataOwner}</Value></Field>
            <Field label="Data Producer"><Value>{element.dataProducer}</Value></Field>
            {!element.isCustom && <Field label="Data Steward"><Value>{element.dataSteward}</Value></Field>}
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
              <span className={`badge badge-c${element.confidentialityLevel.slice(-1)}`}>
                {element.confidentialityLevel}
              </span>
            </Field>
            <Field label="Is PII">
              <span className={`font-medium ${element.isPII ? 'text-red-600' : 'text-green-700'}`}>
                {element.isPII ? 'Contains PII' : 'Non PII'}
              </span>
            </Field>
            <Field label="Data Retention" className="sm:col-span-2"><Value>{element.dataRetention}</Value></Field>
          </FieldGroup>

          <FieldGroup title="Operational Metadata">
            <Field label="Backup Criteria" className="sm:col-span-2"><Value>{element.backupCriteria}</Value></Field>
            <Field label="Restore Criteria" className="sm:col-span-2"><Value>{element.restoreCriteria}</Value></Field>
            <Field label="Logs Criteria" className="sm:col-span-2"><Value>{element.logsCriteria}</Value></Field>
            <Field label="SLA Rules" className="sm:col-span-2"><Value>{element.slaRules}</Value></Field>
          </FieldGroup>
        </div>
      </div>
    </DialogContent>
  </Dialog>
);

export default DataElementDialog;
