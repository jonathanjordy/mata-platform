// The fields of the Add Metadata form that a submission keeps, used to check it, save it and tell what an edit changed.
// Shared by the module's functions and its views.

/** Step 1: the dataset. */
export const DATASET_FIELDS = ['title', 'definition', 'aliases', 'type', 'ownerDivision', 'confidentialityLevel', 'technicalMetadata'];

/** A new data element, as the Create New side panel fills it in. */
export const ELEMENT_FIELDS = [
  'name', 'definition', 'aliases', 'example', 'dataType', 'length', 'isPII', 'dataDomain', 'confidentialityLevel',
  'dataOwner', 'dataProducer', 'businessLogic', 'formulation', 'dataRetention', 'technicalMetadata',
  'backupCriteria', 'restoreCriteria', 'logsCriteria', 'slaRules',
];

/** The data element fields the repository keeps apart, as its operational metadata. */
export const OPERATIONAL_FIELDS = ['backupCriteria', 'restoreCriteria', 'logsCriteria', 'slaRules'];

/** A data element name as it is compared for uniqueness (PRD AP-49): case, spacing and surrounding spaces don't count. */
export const nameKey = (name = '') => name.trim().replace(/\s+/g, ' ').toLowerCase();

/** The problems with the dataset's own fields, as { field: message }. The keys are also the ids of the fields. */
export const validateDataset = (form) => {
  const errors = {};
  if (!form.title.trim()) errors.title = 'Enter a dataset title.';
  if (!form.type) errors.type = 'Select a dataset type.';
  if (!form.ownerDivision) errors.ownerDivision = 'Select a data owner.';
  if (!form.confidentialityLevel) errors.confidentialityLevel = 'Select a confidentiality level.';
  if (!form.definition.trim()) errors.definition = 'Enter a definition.';
  return errors;
};

/**
 * Why a data element can't take a name another one has (PRD AP-49). An archived one keeps its name (AP-54) but can't be
 * found or picked, so the message says it is archived.
 */
export const nameTakenMessage = ({ name, archived }, { canPick = true } = {}) =>
  archived
    ? `A data element called ${name} already exists, but it is archived. Ask a platform administrator to unarchive it, or choose another name.`
    : `A data element called ${name} already exists. ${canPick ? 'Pick it instead, or choose' : 'Choose'} another name.`;

/**
 * The problems with a data element, as { field: message }, in the order the fields appear, so the first is the one
 * nearest the top. `canPick` says whether the form can use the existing data element instead when the name is taken.
 * `takenNames` lists the names it can't take: text, or { name, archived } for an archived data element.
 */
export const validateElement = (element, takenNames = [], { canPick = true } = {}) => {
  const errors = {};
  const taken = takenNames
    .map((taken) => (typeof taken === 'string' ? { name: taken } : taken))
    .find(({ name }) => nameKey(name) === nameKey(element.name));
  if (!element.name.trim()) errors.name = 'Enter a name.';
  // PRD AP-49: data element names are unique.
  else if (taken) errors.name = nameTakenMessage(taken, { canPick });
  if (!element.definition.trim()) errors.definition = 'Enter a definition.';
  if (!element.dataDomain) errors.dataDomain = 'Select a data domain.';
  if (!element.dataOwner) errors.dataOwner = 'Select a data owner.';
  if (!element.dataProducer) errors.dataProducer = 'Select a data producer.';
  if (!element.dataType) errors.dataType = 'Select a data type.';
  if (!element.length.trim()) errors.length = 'Enter a length.';
  if (!element.example.trim()) errors.example = 'Enter an example.';
  if (element.isPII === null) errors.isPII = 'Answer Yes or No.';
  if (!element.confidentialityLevel) errors.confidentialityLevel = 'Select a confidentiality level.';
  return errors;
};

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
  technicalMetadata: 'Technical Metadata Information',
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
