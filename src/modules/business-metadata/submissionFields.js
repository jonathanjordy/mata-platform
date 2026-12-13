// The fields of the Add Metadata form that a submission keeps, used to save it and to tell what an edit changed.
// Shared by the module's functions and its views.

/** Step 1: the dataset. */
export const DATASET_FIELDS = ['title', 'definition', 'aliases', 'type', 'ownerDivision', 'confidentialityLevel'];

/** A new data element, as the Create New side panel fills it in. */
export const ELEMENT_FIELDS = [
  'name', 'definition', 'aliases', 'example', 'dataType', 'length', 'isPII', 'dataDomain', 'confidentialityLevel',
  'dataOwner', 'dataProducer', 'businessLogic', 'formulation', 'dataRetention', 'backupCriteria', 'restoreCriteria',
  'logsCriteria', 'slaRules',
];

/** The data element fields the repository keeps apart, as its operational metadata. */
export const OPERATIONAL_FIELDS = ['backupCriteria', 'restoreCriteria', 'logsCriteria', 'slaRules'];

/** A data element name as it is compared for uniqueness (PRD AP-49): case, spacing and surrounding spaces don't count. */
export const nameKey = (name = '') => name.trim().replace(/\s+/g, ' ').toLowerCase();

const same = (a, b) => JSON.stringify(a ?? '') === JSON.stringify(b ?? '');

/** Whether any of `fields` differs between `before` and `after`. */
export const isChanged = (before, after, fields) => fields.some((field) => !same(before[field], after[field]));

export const pick = (record, fields) => Object.fromEntries(fields.map((field) => [field, record[field]]));

/** What each field is called on the page, for lists of changes. */
export const FIELD_LABELS = {
  title: 'Dataset Title',
  type: 'Dataset Type',
  ownerDivision: 'Data Owner',
  name: 'Name',
  definition: 'Definition',
  aliases: 'Aliases',
  example: 'Example',
  dataType: 'Data Type',
  length: 'Length',
  isPII: 'Is PII',
  dataDomain: 'Data Domain',
  confidentialityLevel: 'Confidentiality Level',
  dataOwner: 'Data Owner',
  dataProducer: 'Data Producer',
  businessLogic: 'Business Logic',
  formulation: 'Formulation',
  dataRetention: 'Data Retention',
  backupCriteria: 'Backup Criteria',
  restoreCriteria: 'Restore Criteria',
  logsCriteria: 'Logs Criteria',
  slaRules: 'SLA Rules',
};

const shown = (value) => {
  if (Array.isArray(value)) return value.length ? value.join(', ') : '';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  return value ?? '';
};

/** Each of `fields` that differs between `before` and `after`, as { field, label, before, after } in words. */
export const fieldChanges = (before, after, fields) =>
  fields
    .filter((field) => !same(before[field], after[field]))
    .map((field) => ({ field, label: FIELD_LABELS[field], before: shown(before[field]), after: shown(after[field]) }));
