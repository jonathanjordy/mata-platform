import 'server-only';
import { isDuplicate, lockFor, query, transaction } from '@/lib/db';
import {
  canEditMetadata,
  canSubmitMetadata,
  getDivisions as getAllDivisions,
  getFormOptions,
  getMissingForMetadata,
  isPlatformAdministrator,
} from '@/modules/admin';
import {
  createApprovedTickets,
  createElementEditTicket,
  createSubmissionTickets,
  getApprovalHistory,
  getOpenEdits,
  getWaitingPicks,
  getSubmissionForEdit,
  resubmitElementEditTicket,
  resubmitSubmission,
} from '@/modules/approvals';
import { checkRows, readWorkbook, writeTemplate } from './bulkUpload';
import { SHEETS } from './bulkUploadFormat';
import {
  DATASET_FIELDS,
  ELEMENT_FIELDS,
  fieldChanges,
  isChanged,
  nameKey,
  nameTakenMessage,
  pick,
  validateDataset,
  validateElement,
} from './submissionFields';

// The Business Metadata module's public functions: the only way the rest of the app gets its data.

// Two sets of tables in PostgreSQL (docs/ERD.md, Business Metadata): the repository, which everyone browses, and the
// submissions, what was sent for approval (datasets, new data elements and proposed edits). The decision that approves
// a ticket copies its submissions into the repository, in the same transaction (publishApproved, below).
//
// Sending something for approval saves the submissions here, then passes the transaction to the Approvals module,
// which opens the tickets in it: both are saved, or neither.
//
// Records come out with the field names of the Add Metadata form, ids as text, and names rather than ids for
// divisions, people and list values, so the pages read them as they always have.

// Business Metadata and Approvals changes wait for each other, so checks such as "no other edit is waiting" hold.
const LOCK = 'mata.metadata';

const text = (id) => (id == null ? null : String(id));
const omit = (record, keys) => Object.fromEntries(Object.entries(record).filter(([key]) => !keys.includes(key)));
/** A record id from an address or a form, or null if it can't be one. */
const toId = (value) => (/^\d+$/.test(String(value ?? '')) ? Number(value) : null);

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
/** A date as the repository shows it, such as "15 Jan 2025". */
const shortDate = (date) => (date ? dateFormat.format(new Date(date)) : null);

/** A data element name as it is compared for uniqueness in SQL, the same way as nameKey (PRD AP-49). */
const nameKeySql = (expression) => `lower(regexp_replace(btrim(${expression}), '\\s+', ' ', 'g'))`;

// ---------- Reading rows ----------

const DATASET_SELECT = (table) => `
  SELECT r.*, ty.name AS type, cl.name AS confidentiality_level, dv.name AS owner_division, st.name AS steward
    FROM ${table} r
    JOIN dataset_types ty ON ty.id = r.dataset_type_id
    JOIN confidentiality_levels cl ON cl.id = r.confidentiality_level_id
    JOIN divisions dv ON dv.id = r.owner_division_id
    LEFT JOIN users st ON st.id = r.steward_id`;

const ELEMENT_SELECT = (table) => `
  SELECT r.*, dt.name AS data_type, dm.name AS data_domain, cl.name AS confidentiality_level,
         ow.name AS owner_division, pr.name AS producer_division, st.name AS steward
    FROM ${table} r
    JOIN data_types dt ON dt.id = r.data_type_id
    JOIN data_domains dm ON dm.id = r.data_domain_id
    JOIN confidentiality_levels cl ON cl.id = r.confidentiality_level_id
    JOIN divisions ow ON ow.id = r.owner_division_id
    JOIN divisions pr ON pr.id = r.producer_division_id
    LEFT JOIN users st ON st.id = r.steward_id`;

// A submission is an edit when it points at a repository record that was there before it was published. A new
// record's first submission points at it too, once approved, but the record was made when it was published. A deleted
// record keeps its row (AP-54), so this holds for its tickets too.
const IS_EDIT = (records, column) => `
  CASE WHEN r.${column} IS NULL THEN false
       WHEN r.published_at IS NULL THEN true
       ELSE EXISTS (SELECT 1 FROM ${records} x WHERE x.id = r.${column} AND x.created_at < r.published_at)
  END AS is_edit`;

const DATASET_SUBMISSION_SELECT = DATASET_SELECT('dataset_submissions').replace(
  'SELECT r.*,',
  `SELECT r.*, ${IS_EDIT('datasets', 'dataset_id')},`,
);
const ELEMENT_SUBMISSION_SELECT = ELEMENT_SELECT('data_element_submissions').replace(
  'SELECT r.*,',
  `SELECT r.*, ${IS_EDIT('data_elements', 'data_element_id')},`,
);

/** A dataset's fields as the Add Metadata form names them. Optional ones are empty text when not filled in. */
const datasetFields = (row) => ({
  title: row.title,
  definition: row.definition,
  aliases: row.aliases ?? [],
  type: row.type,
  ownerDivision: row.owner_division,
  confidentialityLevel: row.confidentiality_level,
  technicalMetadata: row.technical_metadata ?? '',
});

/** A data element's fields as the Add Metadata form names them. Optional ones are empty text when not filled in. */
const elementFields = (row) => ({
  name: row.name,
  definition: row.definition,
  aliases: row.aliases ?? [],
  example: row.example,
  dataType: row.data_type,
  length: row.length,
  isPII: row.is_pii,
  dataDomain: row.data_domain,
  confidentialityLevel: row.confidentiality_level,
  dataOwner: row.owner_division,
  dataProducer: row.producer_division,
  businessLogic: row.business_logic ?? '',
  formulation: row.formulation ?? '',
  dataRetention: row.data_retention ?? '',
  technicalMetadata: row.technical_metadata ?? '',
  backupCriteria: row.backup_criteria ?? '',
  restoreCriteria: row.restore_criteria ?? '',
  logsCriteria: row.logs_criteria ?? '',
  slaRules: row.sla_rules ?? '',
});

/** `archived: true` on a repository record that is archived (AP-54), and nothing on an active one. */
const archivedFlag = (row) => (row.status === 'archived' ? { archived: true } : {});

/** A repository dataset as the pages show it. */
const datasetRecord = (row) => ({ id: text(row.id), ...datasetFields(row), lastUpdated: shortDate(row.updated_at), ...archivedFlag(row) });

/** A repository data element as lists show it; its technical and operational metadata and producer are shown apart. */
const elementRecord = (row) => ({
  id: text(row.id),
  ...omit(elementFields(row), ['dataProducer', 'technicalMetadata', 'backupCriteria', 'restoreCriteria', 'logsCriteria', 'slaRules']),
  lastUpdated: shortDate(row.updated_at),
  ...archivedFlag(row),
});

/** A repository data element with every field of the Add Metadata form, for Pick Existing and the edit form. */
const elementForForm = (row) => ({
  id: text(row.id),
  ...elementFields(row),
  dataSteward: row.steward,
  lastUpdated: shortDate(row.updated_at),
  ...archivedFlag(row),
});

const operationalOf = (row) => ({
  backupCriteria: row.backup_criteria ?? '',
  restoreCriteria: row.restore_criteria ?? '',
  logsCriteria: row.logs_criteria ?? '',
  slaRules: row.sla_rules ?? '',
});

// Repository rows. Archived records (AP-54) are left out, as everywhere people browse and pick, unless `archived` is set.
// Deleted ones are left out unless `deleted` is set too: they keep their row only so that their tickets still name them.
const statusFilter = ({ archived = false, deleted = false }) =>
  archived && deleted ? 'true' : archived ? `r.status <> 'deleted'` : `r.status = 'active'`;
const datasetRows = (db, where = '', params = [], options = {}) =>
  db.query(`${DATASET_SELECT('datasets')} WHERE ${statusFilter(options)} ${where} ORDER BY r.id`, params);
const elementRows = (db, where = '', params = [], options = {}) =>
  db.query(`${ELEMENT_SELECT('data_elements')} WHERE ${statusFilter(options)} ${where} ORDER BY r.id`, params);

/** Who archived each of `rows` and when, by id: { [id]: { date, by } }. Active rows are left out. */
const archivesOf = async (db, rows) => {
  const archived = rows.filter((row) => row.status === 'archived');
  const ids = [...new Set(archived.map((row) => row.archived_by_id).filter((id) => id != null))];
  const names = new Map(ids.length ? (await db.query('SELECT id, name FROM users WHERE id = ANY($1::int[])', [ids])).map(({ id, name }) => [id, name]) : []);
  return Object.fromEntries(archived.map((row) => [text(row.id), { date: shortDate(row.archived_at), by: names.get(row.archived_by_id) ?? null }]));
};

/** Each repository dataset's data elements, in order: { [dataset id]: [data element ids] }. */
const linksOf = async (db, datasetIds) => {
  const rows = await db.query(
    `SELECT dataset_id, data_element_id FROM dataset_data_elements
      ${datasetIds ? 'WHERE dataset_id = ANY($1::int[])' : ''} ORDER BY dataset_id, position`,
    datasetIds ? [datasetIds.map(Number)] : [],
  );
  const links = {};
  for (const { dataset_id: datasetId, data_element_id: elementId } of rows) (links[datasetId] ??= []).push(text(elementId));
  return links;
};

/**
 * The governance panel of repository records (docs/ERD.md, Calculated or not stored): who first submitted each one and
 * when, from its oldest published submission, and who approved it and when, from its newest one that went through
 * approval. A platform administrator's direct edit in the Admin Panel (AP-53) has no ticket, so it leaves the approval
 * as it was, but its editor becomes the submitter, with the edit's date; the latest such edit counts. `kind` is dataset
 * or data_element. Returns { [id]: governance }; a record without an approved submission gets empty fields.
 */
const governanceOf = async (db, kind, ids) => {
  const [table, column, subject] =
    kind === 'dataset'
      ? ['dataset_submissions', 'dataset_id', 'dataset_submission']
      : ['data_element_submissions', 'data_element_id', 'data_element_submission'];
  const rows = await db.query(
    `SELECT s.id, s.${column} AS record_id, s.edited_by_id, s.published_at, ed.name AS editor, dv.name AS editor_division
       FROM ${table} s
       LEFT JOIN users ed ON ed.id = s.edited_by_id
       LEFT JOIN divisions dv ON dv.id = s.edited_by_division_id
      WHERE s.published_at IS NOT NULL AND s.${column} = ANY($1::int[]) ORDER BY s.published_at, s.id`,
    [ids.map(Number)],
  );
  const approved = rows.filter((row) => row.edited_by_id == null);
  const history = approved.length ? await getApprovalHistory(subject, approved.map(({ id }) => id)) : {};
  const published = {};
  const edited = {};
  for (const row of approved) (published[row.record_id] ??= []).push(row.id);
  for (const row of rows) if (row.edited_by_id != null) edited[row.record_id] = row; // Oldest first, so the latest stays

  return Object.fromEntries(
    ids.map((id) => {
      const submissions = published[id] ?? [];
      const first = history[submissions[0]] ?? {};
      const last = history[submissions.at(-1)] ?? {};
      const edit = edited[id];
      return [
        String(id),
        {
          submittedBy: edit ? edit.editor : (first.submittedBy ?? null),
          submittedByDivision: edit ? edit.editor_division : (first.submittedByDivision ?? null),
          submittedDate: shortDate(edit ? edit.published_at : first.submittedAt),
          dataSteward: last.steward ?? null,
          dataOwnerName: last.owner ?? null,
          metadataSpecialist: last.specialist ?? null,
          approvedDate: shortDate(last.approvedAt),
        },
      ];
    }),
  );
};

// ---------- Checking a form ----------

const read = { query };

/**
 * The division's data steward and data owner, who approve for it, looked up when the form is sent, never kept from a
 * draft. Either may be null: that step is then skipped (PRD AP-48). `divisions` is the Admin module's list.
 */
const approversOf = (divisions, name) => {
  const division = divisions.find((candidate) => candidate.name === name);
  if (!division?.canOwnData) throw new Error(`${name || 'This division'} can't own data any more. Pick another data owner.`);
  return {
    division: name,
    divisionId: division.id,
    steward: division.dataSteward ?? null,
    stewardId: division.dataStewardId ?? null,
    owner: division.dataOwner ?? null,
    ownerId: division.dataOwnerId ?? null,
  };
};

/** A data producer is only a label, so any division counts, hidden or not. */
const producerOf = (divisions, name) => {
  const division = divisions.find((candidate) => candidate.name === name);
  if (!division) throw new Error(`${name || 'The data producer'} isn't a division any more. Pick another data producer.`);
  return division.id;
};

/** Refuses `person` unless they may add metadata (PRD 4.1, `metadata.submit`). */
const checkCanSubmit = async (person) => {
  if (!(await canSubmitMetadata(person))) {
    throw new Error('Only data stewards, data owners, metadata specialists and platform administrators can add metadata.');
  }
};

/**
 * Refuses data elements picked from the repository that aren't in it any more (PRD 6.3), or that are archived (AP-54).
 * `keep` lists the ids of archived ones the dataset already has: a dataset keeps listing a data element that was
 * archived after it was picked, but nothing can pick one that is archived.
 */
const checkPicked = async (db, elements, keep = []) => {
  const ids = elements.map(({ id }) => toId(id));
  const status = new Map(
    (
      await db.query(`SELECT id, status FROM data_elements WHERE status <> 'deleted' AND id = ANY($1::int[])`, [ids.filter(Boolean)])
    ).map(({ id, status }) => [id, status]),
  );
  elements.forEach((element, index) => {
    const found = status.get(ids[index]);
    if (!found) throw new Error(`${element.name} is no longer available in the repository. Remove it from the dataset.`);
    if (found === 'archived' && !keep.some((id) => toId(id) === ids[index])) {
      throw new Error(`${element.name} is archived, so it can't be added to a dataset. Remove it, or ask a platform administrator to unarchive it.`);
    }
  });
};

/**
 * PRD AP-49: data element names are unique. Refuses a new or changed data element whose name a repository data element
 * already has, archived ones included (other than the ones in its `exclude`: the record it edits, or the one it became), or that another one
 * in the same form has. Each of `elements` is { name, exclude }. Data elements waiting in other submissions aren't
 * checked: the metadata specialist catches those, and the database refuses a second one when it is approved.
 */
const checkNames = async (db, elements) => {
  const seen = new Set();
  for (const { name, exclude = [] } of elements) {
    // A deleted data element frees its name (AP-54).
    const rows = await db.query(
      `SELECT id, name, status FROM data_elements WHERE status <> 'deleted' AND ${nameKeySql('name')} = ${nameKeySql('$1')}`,
      [name ?? ''],
    );
    const taken = rows.find(({ id }) => !exclude.some((other) => String(other) === String(id)));
    // An archived data element keeps its name (AP-54), but nobody can find it, so the message says why.
    if (taken) throw new Error(nameTakenMessage({ name: taken.name, archived: taken.status === 'archived' }));
    const key = nameKey(name);
    if (seen.has(key)) throw new Error(`Two new data elements are called ${name.trim()}. Give each its own name.`);
    seen.add(key);
  }
};

// ---------- Saving a form ----------

const LISTS = {
  type: ['dataset_types', 'dataset type'],
  confidentialityLevel: ['confidentiality_levels', 'confidentiality level'],
  dataType: ['data_types', 'data type'],
  dataDomain: ['data_domains', 'data domain'],
};

/** Every list value by name, as { id, hidden }, so a form's choices can be saved as ids. */
const listIds = async (db) => {
  const ids = {};
  for (const [field, [table]] of Object.entries(LISTS)) {
    ids[field] = new Map((await db.query(`SELECT id, name, hidden_at IS NOT NULL AS hidden FROM ${table}`)).map(({ name, ...value }) => [name, value]));
  }
  return ids;
};
/**
 * The id of the list value a form picked for `field`. PRD AD-5: a hidden value can't be picked for anything new, but a
 * record that already has it keeps it, so it is allowed when `before`, the record as it was, has the same one.
 */
const idIn = (ids, field, form, before) => {
  const name = form[field];
  const value = ids[field].get(name);
  if (!value || (value.hidden && before?.[field] !== name)) {
    throw new Error(name ? `${name} isn't a ${LISTS[field][1]} Mata offers any more. Pick another one.` : `Pick a ${LISTS[field][1]}.`);
  }
  return value.id;
};

/** Empty optional text is stored as nothing. */
const optional = (value) => (typeof value === 'string' ? value.trim() || null : (value ?? null));

const DATASET_COLUMNS = [
  'title', 'definition', 'aliases', 'dataset_type_id', 'confidentiality_level_id', 'owner_division_id', 'owner_id', 'steward_id',
  'technical_metadata',
];
/** A dataset form as DATASET_COLUMNS. `before` is the same record before this change, if there was one. */
const datasetValues = (form, ids, approvers, before = null) => [
  form.title.trim(),
  form.definition ?? '',
  JSON.stringify(form.aliases ?? []),
  idIn(ids, 'type', form, before),
  idIn(ids, 'confidentialityLevel', form, before),
  approvers.divisionId,
  approvers.ownerId,
  approvers.stewardId,
  optional(form.technicalMetadata),
];

const ELEMENT_COLUMNS = [
  'name', 'definition', 'aliases', 'example', 'data_type_id', 'length', 'is_pii', 'confidentiality_level_id',
  'data_domain_id', 'owner_division_id', 'producer_division_id', 'owner_id', 'steward_id', 'business_logic',
  'formulation', 'data_retention', 'technical_metadata', 'backup_criteria', 'restore_criteria', 'logs_criteria',
  'sla_rules',
];
/** A data element form as ELEMENT_COLUMNS. `before` is the same record before this change, if there was one. */
const elementValues = (form, ids, approvers, producerId, before = null) => [
  form.name.trim(),
  form.definition ?? '',
  JSON.stringify(form.aliases ?? []),
  form.example ?? '',
  idIn(ids, 'dataType', form, before),
  String(form.length ?? ''),
  form.isPII === true,
  idIn(ids, 'confidentialityLevel', form, before),
  idIn(ids, 'dataDomain', form, before),
  approvers.divisionId,
  producerId,
  approvers.ownerId,
  approvers.stewardId,
  optional(form.businessLogic),
  optional(form.formulation),
  optional(form.dataRetention),
  optional(form.technicalMetadata),
  optional(form.backupCriteria),
  optional(form.restoreCriteria),
  optional(form.logsCriteria),
  optional(form.slaRules),
];

const placeholders = (count, from = 1) => Array.from({ length: count }, (_, index) => `$${index + from}`).join(', ');

const insertRow = async (db, table, columns, values) =>
  (await db.query(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders(values.length)}) RETURNING id`, values))[0].id;

const updateRow = (db, table, id, columns, values) =>
  db.query(`UPDATE ${table} SET ${columns.map((column, index) => `${column} = $${index + 2}`).join(', ')}, updated_at = now() WHERE id = $1`, [id, ...values]);

/**
 * Saves a new data element from the form, as a submission. For an edit, `editOf` is the id of the repository data element
 * it changes, and `before` its fields now.
 * Returns what the Approvals module needs for its item: { submissionId, divisionId, stewardId, ownerId }.
 */
const saveNewElement = async (db, element, { ids, divisions }, { editOf = null, before = null } = {}) => {
  const approvers = approversOf(divisions, element.dataOwner);
  const values = elementValues(element, ids, approvers, producerOf(divisions, element.dataProducer), before);
  const submissionId = await insertRow(db, 'data_element_submissions', [...ELEMENT_COLUMNS, 'data_element_id'], [...values, editOf]);
  return { submissionId, ...approvers };
};

/**
 * Lists a submitted dataset's data elements, in the form's order (AP-3). Each of `entries` is { elementId }, picked from
 * the repository, or { submissionId }, new in this submission.
 */
const saveDatasetElements = async (db, datasetSubmissionId, entries) => {
  await db.query('DELETE FROM dataset_submission_data_elements WHERE dataset_submission_id = $1', [datasetSubmissionId]);
  for (const [index, entry] of entries.entries()) {
    await db.query(
      `INSERT INTO dataset_submission_data_elements (dataset_submission_id, data_element_id, data_element_submission_id, position)
       VALUES ($1, $2, $3, $4)`,
      [datasetSubmissionId, toId(entry.elementId), toId(entry.submissionId), index + 1],
    );
  }
};

/**
 * Saves a finished dataset form (Add Metadata, or an edit of a repository dataset when `editOf` is set, `before` being
 * its fields now) and opens its tickets, in one transaction. `openTickets` is the Approvals function that opens them.
 * Returns the ticket ids.
 */
const saveDatasetForm = async (
  db,
  form,
  person,
  { divisions, editOf = null, before = null, type = 'Submission', openTickets = createSubmissionTickets },
) => {
  const picked = form.elements.filter((element) => !element.isCustom);
  const newElements = form.elements.filter((element) => element.isCustom);
  await checkPicked(db, picked, before?.elements?.map(({ id }) => id));
  await checkNames(db, newElements.map(({ name }) => ({ name })));
  // Check every owner before keeping anything, so a bad one keeps nothing.
  const datasetApprovers = approversOf(divisions, form.ownerDivision);
  newElements.forEach(({ dataOwner }) => approversOf(divisions, dataOwner));

  // Keep everything the form said, so approvers can look at it and the submitter can edit it (PRD AP-34).
  const context = { ids: await listIds(db), divisions };
  const datasetId = await insertRow(db, 'dataset_submissions', [...DATASET_COLUMNS, 'dataset_id'], [
    ...datasetValues(form, context.ids, datasetApprovers, before),
    editOf,
  ]);
  const saved = new Map();
  for (const element of newElements) saved.set(element, await saveNewElement(db, element, context));
  await saveDatasetElements(
    db,
    datasetId,
    form.elements.map((element) => (element.isCustom ? { submissionId: saved.get(element).submissionId } : { elementId: element.id })),
  );

  return openTickets(
    { type, submittedBy: person, dataset: { submissionId: datasetId, ...datasetApprovers }, newElements: [...saved.values()] },
    db,
  );
};

// ---------- The repository ----------

/** Every dataset, as lists show it: its technical metadata is only on its own page. */
export async function getDatasets() {
  return (await datasetRows(read)).map((row) => omit(datasetRecord(row), ['technicalMetadata']));
}

export async function getDataElements() {
  return (await elementRows(read)).map(elementRecord);
}

/** Every data element, with the same fields as a new one in the Add Metadata form. Archived ones are left out. */
export async function getDataElementsForForm() {
  return (await elementRows(read)).map(elementForForm);
}

/**
 * The names of archived data elements, as [{ name, archived: true }]. A new data element can't take them (AP-49,
 * AP-54), and forms say why, since nobody can find an archived one.
 */
export async function getArchivedElementNames() {
  return (await query(`SELECT name FROM data_elements WHERE status = 'archived' ORDER BY name`)).map(({ name }) => ({ name, archived: true }));
}

/**
 * The divisions people can pick in forms, by name. One that `canOwnData` has a data steward, and a data owner who
 * approves for it. Hidden divisions are left out (PRD AD-5).
 */
export async function getDivisions() {
  return (await getAllDivisions()).filter((division) => !division.hidden);
}

/**
 * How many records use each division and each list value, by id, for the Admin Panel: a value in use can only be
 * hidden (PRD AD-5). Counts datasets and data elements, in the repository and waiting for approval; a submission that
 * was approved is counted once, as the repository record it became. Archived and deleted records count too: they keep
 * their row, and with it the value (AP-54).
 */
export async function getUsage() {
  const sets = await query(
    `SELECT owner_division_id AS owner, dataset_type_id AS type, confidentiality_level_id AS level FROM datasets
     UNION ALL
     SELECT owner_division_id, dataset_type_id, confidentiality_level_id FROM dataset_submissions WHERE published_at IS NULL`,
  );
  const elements = await query(
    `SELECT owner_division_id AS owner, producer_division_id AS producer, data_domain_id AS domain,
            data_type_id AS data_type, confidentiality_level_id AS level FROM data_elements
     UNION ALL
     SELECT owner_division_id, producer_division_id, data_domain_id, data_type_id, confidentiality_level_id
       FROM data_element_submissions WHERE published_at IS NULL`,
  );
  const count = (records, field) =>
    records.reduce((counts, record) => {
      for (const value of new Set([field(record)].flat().filter((id) => id != null).map(String))) counts[value] = (counts[value] ?? 0) + 1;
      return counts;
    }, {});

  return {
    divisions: count([...sets, ...elements], (record) => [record.owner, record.producer]),
    dataDomains: count(elements, (element) => element.domain),
    dataTypes: count(elements, (element) => element.data_type),
    datasetTypes: count(sets, (dataset) => dataset.type),
    confidentialityLevels: count([...sets, ...elements], (record) => record.level),
  };
}

/**
 * A dataset with its aliases, governance and linked data elements, or null if there is none. An archived dataset is
 * found too (AP-54): its page still opens, and `archive` says when and by whom it was archived; it is null otherwise.
 * Archived data elements stay in `linkedElements`, marked `archived`.
 */
export async function getDataset(id) {
  const datasetId = toId(id);
  const [row] = datasetId ? await datasetRows(read, 'AND r.id = $1', [datasetId], { archived: true }) : [];
  if (!row) return null;
  const elementIds = (await linksOf(read, [datasetId]))[datasetId] ?? [];
  const elements = (await elementRows(read, 'AND r.id = ANY($1::int[])', [elementIds.map(Number)], { archived: true })).map(elementRecord);

  return {
    ...datasetRecord(row),
    archive: (await archivesOf(read, [row]))[text(row.id)] ?? null,
    governance: (await governanceOf(read, 'dataset', [datasetId]))[datasetId],
    linkedElements: elementIds.map((elementId) => elements.find((element) => element.id === elementId)).filter(Boolean),
  };
}

/**
 * A data element with the datasets it is part of, its technical and operational metadata, and governance, or null if
 * there is none.
 * `usedInDatasets` is read from the datasets' own element lists, so it always matches their pages. As with getDataset,
 * an archived data element is found too, with `archive` set, and archived datasets are marked `archived`.
 */
export async function getDataElement(id) {
  const elementId = toId(id);
  const [row] = elementId ? await elementRows(read, 'AND r.id = $1', [elementId], { archived: true }) : [];
  if (!row) return null;
  const usedIn = await datasetRows(
    read,
    'AND r.id IN (SELECT dataset_id FROM dataset_data_elements WHERE data_element_id = $1)',
    [elementId],
    { archived: true },
  );

  return {
    ...elementRecord(row),
    archive: (await archivesOf(read, [row]))[text(row.id)] ?? null,
    usedInDatasets: usedIn.map((dataset) => {
      const { id: datasetId, title, type, ownerDivision, confidentialityLevel, archived } = datasetRecord(dataset);
      return { id: datasetId, title, type, ownerDivision, confidentialityLevel, ...(archived && { archived }) };
    }),
    technicalMetadata: row.technical_metadata ?? '',
    operationalMetadata: operationalOf(row),
    governance: { ...(await governanceOf(read, 'data_element', [elementId]))[elementId], dataProducer: row.producer_division },
  };
}

/**
 * Where an item matches the search text, best first (PRD 6.1): a name that starts with it, a name that contains it,
 * an alias, the definition, then the owner division or data domain. Null if it doesn't match.
 */
// A dataset's name and owner division are `title` and `ownerDivision`, as Add Metadata asks for them; a data
// element's are `name` and `dataOwner`.
const nameOf = (item) => item.title ?? item.name;
const ownerOf = (item) => item.ownerDivision ?? item.dataOwner;

const matchOf = (item, text) => {
  const has = (value) => value?.toLowerCase().includes(text);
  const name = nameOf(item);
  if (has(name)) return { field: 'name', rank: name.toLowerCase().startsWith(text) ? 0 : 1 };
  const alias = item.aliases.find(has);
  if (alias) return { field: 'alias', alias, rank: 2 };
  if (has(item.definition)) return { field: 'definition', rank: 3 };
  if (has(ownerOf(item))) return { field: 'owner', rank: 4 };
  if (has(item.dataDomain)) return { field: 'dataDomain', rank: 4 };
  return null;
};

/**
 * Datasets and data elements matching the query, best match first, each with `match`: { field, alias } saying why it
 * came up. Datasets carry their aliases, governance and data elements, and data elements everything their quick look
 * shows and how many datasets use them. Only repository items count: one waiting for approval isn't there yet.
 */
export async function searchMetadata(query) {
  const text = query.trim().toLowerCase();
  if (!text) return [];

  const datasets = (await datasetRows(read)).map(datasetRecord);
  const elements = (await elementRows(read)).map(elementForForm);
  const links = await linksOf(read);
  const governance = await governanceOf(read, 'dataset', datasets.map(({ id }) => id));
  const usedIn = (elementId) => datasets.filter((dataset) => links[dataset.id]?.includes(elementId)).length;

  const sets = datasets.map((dataset) => ({
    ...dataset,
    itemType: 'Dataset',
    dataSteward: governance[dataset.id]?.dataSteward,
    elementCount: links[dataset.id]?.length ?? 0,
    // For the quick look.
    governance: governance[dataset.id] ?? null,
    linkedElements: (links[dataset.id] ?? [])
      .map((elementId) => elements.find((element) => element.id === elementId))
      .filter(Boolean)
      .map(({ id, name, dataType, dataOwner, confidentialityLevel }) => ({ id, name, dataType, dataOwner, confidentialityLevel })),
  }));
  const found = elements.map((element) => ({ ...element, itemType: 'Data Element', usedInCount: usedIn(element.id) }));

  return [...sets, ...found]
    .map((item) => ({ item, match: matchOf(item, text) }))
    .filter(({ match }) => match)
    .sort((a, b) => a.match.rank - b.match.rank || nameOf(a.item).localeCompare(nameOf(b.item)))
    .map(({ item, match }) => ({ ...item, match: { field: match.field, alias: match.alias ?? null } }));
}

export async function getMetadataStats() {
  const [stats] = await query(
    `SELECT (SELECT count(*)::int FROM datasets WHERE status = 'active') AS datasets,
            count(*)::int AS data_elements, count(DISTINCT data_domain_id)::int AS data_domains
       FROM data_elements WHERE status = 'active'`,
  );
  return { datasets: stats.datasets, dataElements: stats.data_elements, dataDomains: stats.data_domains };
}

// ---------- Add Metadata ----------

/**
 * Sends a finished Add Metadata form for approval, as `submittedBy`. Opens a dataset ticket, and a data element
 * ticket for the new data elements if there are any (PRD 7.1). Returns the ticket ids.
 */
export async function submitMetadata(form, submittedBy) {
  await checkCanSubmit(submittedBy);
  if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');
  const divisions = await getAllDivisions();
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    return saveDatasetForm(db, form, submittedBy, { divisions });
  });
}

// ---------- Manual Entry ----------

/** Refuses a form with a field missing. Nobody looks at a manual entry before it is in the repository. */
const checkFilledIn = (errors, name) => {
  const [problem] = Object.values(errors);
  if (problem) throw new Error(`${name?.trim() || 'This form'} isn't finished: ${problem}`);
};

/** PRD AP-51, AP-53: refuses `person` unless they may add or edit (`doing`) metadata without approval. */
const checkCanAddDirectly = async (person, doing = 'add') => {
  if (!(await isPlatformAdministrator(person))) throw new Error(`Only platform administrators can ${doing} metadata without approval.`);
};

/**
 * Runs `work(openTickets, published)` for metadata that goes into the repository without approval (AP-51).
 * `openTickets` opens tickets that are approved from the start and publishes what they cover, for saveDatasetForm or on
 * its own. `published` then holds the repository ids each kind of ticket put there last: { dataset: [id],
 * data_element: [ids] }.
 */
const addDirectly = (db, work) =>
  createApprovedTickets((open) => {
    const published = {};
    const openTickets = (submission) =>
      open(submission, async (approved, publishDb) => {
        published[approved.kind] = await publishApproved(approved, publishDb);
      });
    return work(openTickets, published);
  }, db);

/**
 * Adds what a platform administrator typed in the Admin Panel's Manual Entry straight to the repository (PRD 6.8,
 * AP-51), with `person` as its submitter and as everyone who approved it. `kind` is dataset, `form` being the Add
 * Metadata form, or data_element, `form` being one data element. The checks are those of Add Metadata. It is saved
 * like any submission, with tickets that are approved from the start, so its governance panel, its history and later
 * edits work as for any other record. Returns { id, ticketIds }, `id` being the new repository record's.
 */
export async function addManualEntry({ kind, form }, person) {
  await checkCanAddDirectly(person);
  if (!['dataset', 'data_element'].includes(kind)) throw new Error('Choose to add a dataset or a data element.');
  const divisions = await getAllDivisions();

  return transaction(async (db) => {
    await lockFor(db, LOCK);
    if (kind === 'dataset') {
      checkFilledIn(validateDataset(form), form.title);
      if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');
      form.elements.filter(({ isCustom }) => isCustom).forEach((element) => checkFilledIn(validateElement(element), element.name));
    } else {
      checkFilledIn(validateElement(form), form.name);
      await checkNames(db, [{ name: form.name }]);
    }
    return addDirectly(db, async (openTickets, published) => {
      const ticketIds =
        kind === 'dataset'
          ? await saveDatasetForm(db, form, person, { divisions, openTickets })
          : await openTickets({ submittedBy: person, newElements: [await saveNewElement(db, form, { ids: await listIds(db), divisions })] });
      return { id: text(published[kind][0]), ticketIds };
    });
  });
}

// ---------- Editing in the Admin Panel ----------

// A platform administrator's direct edit of a repository record (PRD 6.8, AP-53). It is kept like any edit, as a version
// pointing at the record it changes, so later edits compare against it (AP-46); but it has no ticket, so it is published
// at once and names its editor (edited_by_id). The approval the record had stays as it was; the editor becomes its
// submitter (governanceOf).

/** The repository records an administrator can edit, by name, with the edits waiting for approval (see getOpenEdits). */
export async function getRecordsToEdit(person) {
  await checkCanAddDirectly(person, 'edit');
  const byName = (a, b) => a.name.localeCompare(b.name);
  const datasets = (await datasetRows(read)).map(datasetRecord);
  const elements = (await elementRows(read)).map(elementRecord);
  return {
    datasets: datasets
      .map(({ id, title, type, ownerDivision, confidentialityLevel, lastUpdated }) => ({
        id, name: title, detail: type, owner: ownerDivision, confidentialityLevel, lastUpdated,
      }))
      .sort(byName),
    elements: elements
      .map(({ id, name, dataType, dataOwner, confidentialityLevel, lastUpdated }) => ({
        id, name, detail: dataType, owner: dataOwner, confidentialityLevel, lastUpdated,
      }))
      .sort(byName),
    openEdits: await getOpenEdits(),
  };
}

/** Refuses an edit of a record whose changes are waiting for approval: approving them would undo this one (AP-44). */
const checkNoEditWaiting = async (db, kind, id, name) => {
  const ticketId = (await getOpenEdits(db))[kind][id];
  if (ticketId) throw new Error(`${name} has changes waiting for approval in ${ticketId}. Edit it once that ticket is approved, archived or cancelled.`);
};

/** Inserts a version of a record made by a direct edit, not published yet. Returns its id. */
const insertDirectEdit = async (db, table, columns, values, editOf, person) => {
  const [{ division_id: divisionId } = {}] = await db.query('SELECT division_id FROM users WHERE id = $1', [toId(person)]);
  const recordColumn = table === 'dataset_submissions' ? 'dataset_id' : 'data_element_id';
  return insertRow(db, table, [...columns, recordColumn, 'edited_by_id', 'edited_by_division_id'], [
    ...values, editOf, toId(person), divisionId ?? null,
  ]);
};

/**
 * Saves a platform administrator's changes to a repository record straight away, without approval (PRD 6.8, AP-53).
 * `kind` is dataset, `form` being the Add Metadata form with its data elements, or data_element, `form` being one data
 * element; `id` is the repository record's. The checks are those of Add Metadata. A dataset can gain new data elements:
 * they are added as Manual Entry adds them (AP-51), with tickets approved from the start. Returns { id, ticketIds }.
 */
export async function saveDirectEdit({ kind, id, form }, person) {
  await checkCanAddDirectly(person, 'edit');
  if (!['dataset', 'data_element'].includes(kind)) throw new Error('Choose a dataset or a data element to edit.');
  const divisions = await getAllDivisions();

  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const [{ at }] = await db.query('SELECT now() AS at');
    const ids = await listIds(db);

    if (kind === 'data_element') {
      const [row] = toId(id) ? await elementRows(db, 'AND r.id = $1', [toId(id)]) : [];
      if (!row) throw new Error('This data element is no longer in the repository.');
      await checkNoEditWaiting(db, kind, text(row.id), row.name);
      checkFilledIn(validateElement(form), form.name);
      const before = elementForm(elementForForm(row));
      if (!isChanged(before, form, ELEMENT_FIELDS)) throw new Error('Nothing has changed yet. Change something before saving.');
      await checkNames(db, [{ name: form.name, exclude: [row.id] }]);

      const values = elementValues(form, ids, approversOf(divisions, form.dataOwner), producerOf(divisions, form.dataProducer), before);
      const versionId = await insertDirectEdit(db, 'data_element_submissions', ELEMENT_COLUMNS, values, row.id, person);
      await publishElement(db, versionId, row.id, at);
      return { id: text(row.id), ticketIds: [] };
    }

    const [row] = toId(id) ? await datasetRows(db, 'AND r.id = $1', [toId(id)]) : [];
    if (!row) throw new Error('This dataset is no longer in the repository.');
    await checkNoEditWaiting(db, kind, text(row.id), row.title);
    checkFilledIn(validateDataset(form), form.title);
    if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');
    const picked = form.elements.filter(({ isCustom }) => !isCustom);
    const newElements = form.elements.filter(({ isCustom }) => isCustom);
    newElements.forEach((element) => checkFilledIn(validateElement(element), element.name));
    const before = await datasetForm(db, row);
    const listOf = (elements) => elements.map((element) => (element.isCustom ? `new:${element.name}` : element.id)).join();
    if (!isChanged(before, form, DATASET_FIELDS) && listOf(before.elements) === listOf(form.elements)) {
      throw new Error('Nothing has changed yet. Change something before saving.');
    }
    await checkPicked(db, picked, before.elements.map(({ id }) => id));
    await checkNames(db, newElements.map(({ name }) => ({ name })));
    // Check every owner before saving anything, so a bad one saves nothing.
    const approvers = approversOf(divisions, form.ownerDivision);
    newElements.forEach(({ dataOwner }) => approversOf(divisions, dataOwner));

    // New data elements first, so the dataset can list them as the repository records they became.
    const became = new Map();
    let ticketIds = [];
    if (newElements.length) {
      const saved = [];
      for (const element of newElements) saved.push(await saveNewElement(db, element, { ids, divisions }));
      ticketIds = await addDirectly(db, (openTickets) => openTickets({ submittedBy: person, newElements: saved }));
      const rows = await db.query('SELECT id, data_element_id FROM data_element_submissions WHERE id = ANY($1::int[])', [
        saved.map(({ submissionId }) => submissionId),
      ]);
      newElements.forEach((element, index) => {
        became.set(element, rows.find((published) => published.id === saved[index].submissionId).data_element_id);
      });
    }

    const versionId = await insertDirectEdit(db, 'dataset_submissions', DATASET_COLUMNS, datasetValues(form, ids, approvers, before), row.id, person);
    await saveDatasetElements(
      db,
      versionId,
      form.elements.map((element) => ({ elementId: element.isCustom ? became.get(element) : element.id })),
    );
    await publishDataset(db, versionId, row.id, at);
    return { id: text(row.id), ticketIds };
  });
}

// ---------- Archiving in the Admin Panel ----------

// A platform administrator takes a repository record out of use (PRD 6.8, AP-54): an archived record stays in its table
// with status archived, so its links, history and name stay, but nobody browses, searches, picks or edits it. It can be
// brought back, or deleted for good. A deleted record keeps its row too, with status deleted, so the tickets that name
// it still read, but nothing shows it any more and a data element's name is free again.

const KINDS = {
  dataset: { table: 'datasets', noun: 'dataset' },
  data_element: { table: 'data_elements', noun: 'data element' },
};

/** PRD AP-54: refuses `person` unless they may archive, unarchive and delete repository records. */
const checkCanArchive = async (person) => {
  if (!(await isPlatformAdministrator(person))) throw new Error('Only platform administrators can archive, unarchive or delete metadata.');
};

/** The kind of record `kind` names, or an error. */
const kindNamed = (kind) => {
  if (!KINDS[kind]) throw new Error('Choose a dataset or a data element.');
  return KINDS[kind];
};

/** Repository record `id` of `kind`, archived or not, or null. */
const anyRecord = async (db, kind, id) => {
  if (!toId(id)) return null;
  const rows = kind === 'dataset' ? datasetRows : elementRows;
  const [row] = await rows(db, 'AND r.id = $1', [toId(id)], { archived: true });
  return row ?? null;
};

/** The repository record a change of status is about, locked for it, or an error saying it is gone. */
const recordToChange = async (db, kind, id) => {
  const { noun } = kindNamed(kind);
  const row = await anyRecord(db, kind, id);
  if (!row) throw new Error(`This ${noun} is no longer in the repository. Reload the page to see the list as it is now.`);
  return { ...row, name: row.title ?? row.name };
};

/**
 * Every repository record, archived ones included, for the Admin Panel's Archive Metadata section: { datasets,
 * elements, openEdits, waitingPicks }. Each record is { id, name, detail, owner, confidentialityLevel, lastUpdated,
 * archive }, `archive` being { date, by } or null. A dataset adds `elementCount`; a data element adds `usedIn`, the
 * datasets that list it, as [{ id, name, archived, onlyElement }], `onlyElement` being set when it is the only one they
 * list. `openEdits` is as getOpenEdits gives it, and `waitingPicks` the data elements a waiting ticket lists, with the
 * ticket's id (see getWaitingPicks).
 */
export async function getRecordsToArchive(person) {
  await checkCanArchive(person);
  const byName = (a, b) => a.name.localeCompare(b.name);
  const datasetRowsAll = await datasetRows(read, '', [], { archived: true });
  const elementRowsAll = await elementRows(read, '', [], { archived: true });
  const archives = await archivesOf(read, datasetRowsAll);
  const elementArchives = await archivesOf(read, elementRowsAll);
  const links = await linksOf(read);
  const datasets = datasetRowsAll.map(datasetRecord);

  return {
    datasets: datasets
      .map(({ id, title, type, ownerDivision, confidentialityLevel, lastUpdated }) => ({
        id, name: title, detail: type, owner: ownerDivision, confidentialityLevel, lastUpdated,
        archive: archives[id] ?? null,
        elementCount: links[id]?.length ?? 0,
      }))
      .sort(byName),
    elements: elementRowsAll
      .map(elementRecord)
      .map(({ id, name, dataType, dataOwner, confidentialityLevel, lastUpdated }) => ({
        id, name, detail: dataType, owner: dataOwner, confidentialityLevel, lastUpdated,
        archive: elementArchives[id] ?? null,
        usedIn: datasets
          .filter((dataset) => links[dataset.id]?.includes(id))
          .map((dataset) => ({
            id: dataset.id,
            name: dataset.title,
            ...(dataset.archived && { archived: true }),
            ...(links[dataset.id].length === 1 && { onlyElement: true }),
          })),
      }))
      .sort(byName),
    openEdits: await getOpenEdits(),
    waitingPicks: await getWaitingPicks(),
  };
}

/**
 * Archives repository record `id` of `kind` (dataset or data_element) as `person`, a platform administrator (AP-54). It
 * leaves the repository, Search and every picker, but its page still opens, marked archived. A dataset's data elements
 * stay as they are; datasets that list an archived data element keep it, marked archived. A record with an edit waiting
 * for approval can't be archived until that ticket is concluded (AP-44). Returns { id, name }.
 */
export async function archiveRecord({ kind, id }, person) {
  await checkCanArchive(person);
  const { table } = kindNamed(kind);
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const row = await recordToChange(db, kind, id);
    if (row.status === 'archived') throw new Error(`${row.name} is already archived.`);
    const ticketId = (await getOpenEdits(db))[kind][text(row.id)];
    if (ticketId) {
      throw new Error(`${row.name} has changes waiting for approval in ${ticketId}. Archive it once that ticket is approved, archived or cancelled.`);
    }
    await db.query(`UPDATE ${table} SET status = 'archived', archived_at = now(), archived_by_id = $2 WHERE id = $1`, [row.id, toId(person)]);
    return { id: text(row.id), name: row.name };
  });
}

/** Brings archived record `id` of `kind` back into use, as it was before (AP-54). Returns { id, name }. */
export async function unarchiveRecord({ kind, id }, person) {
  await checkCanArchive(person);
  const { table } = kindNamed(kind);
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const row = await recordToChange(db, kind, id);
    if (row.status !== 'archived') throw new Error(`${row.name} isn't archived.`);
    await db.query(`UPDATE ${table} SET status = 'active', archived_at = NULL, archived_by_id = NULL WHERE id = $1`, [row.id]);
    return { id: text(row.id), name: row.name };
  });
}

/**
 * Deletes archived record `id` of `kind` for good, as `person` (AP-54). Only an archived record can be deleted, and
 * `confirmName` must be its full name. Deleting a dataset leaves its data elements in the repository; deleting a data
 * element takes it out of every dataset that lists it. A data element that a ticket waiting for approval lists can't be
 * deleted, since approving that ticket links it. The record keeps its row, with status deleted, so its tickets and
 * submissions still name it, and a deleted data element's name is free again (AP-49). A deleted dataset keeps its own
 * data element list, which nothing shows. `unlinkFromCatalog({ kind, id }, db)` is the Catalog function that drops the catalog's links to it,
 * in this transaction. Returns { name, emptied }, `emptied` being the titles of datasets left with no data element.
 */
export async function deleteArchivedRecord({ kind, id, confirmName }, person, unlinkFromCatalog) {
  await checkCanArchive(person);
  const { table, noun } = kindNamed(kind);
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const row = await recordToChange(db, kind, id);
    if (row.status !== 'archived') throw new Error(`Archive ${row.name} before deleting it for good.`);
    if (String(confirmName ?? '').trim() !== row.name.trim()) {
      throw new Error(`Type the full name of the ${noun}, ${row.name}, to delete it.`);
    }

    let emptied = [];
    if (kind === 'data_element') {
      const ticketId = (await getWaitingPicks(db))[text(row.id)];
      if (ticketId) {
        throw new Error(`${row.name} is in ${ticketId}, which is waiting for approval: approving it adds ${row.name} to a dataset. Delete it once that ticket is concluded.`);
      }
      emptied = (
        await db.query(
          `SELECT d.title FROM datasets d
            WHERE d.status <> 'deleted' AND d.id IN (SELECT dataset_id FROM dataset_data_elements WHERE data_element_id = $1)
              AND (SELECT count(*) FROM dataset_data_elements l WHERE l.dataset_id = d.id) = 1
            ORDER BY d.title`,
          [row.id],
        )
      ).map(({ title }) => title);
    }

    await unlinkFromCatalog?.({ kind, id: row.id }, db);
    // A deleted data element is taken out of every dataset that lists it (AP-54).
    if (kind === 'data_element') await db.query('DELETE FROM dataset_data_elements WHERE data_element_id = $1', [row.id]);
    await db.query(`UPDATE ${table} SET status = 'deleted', deleted_at = now(), deleted_by_id = $2 WHERE id = $1`, [row.id, toId(person)]);
    return { name: row.name, emptied };
  });
}

// ---------- Bulk upload ----------

// Manual Entry for many records at once, from an Excel file (PRD 6.8). The file is read and checked twice: for the
// preview, and again when it is added, so what is saved is what the file says and the repository is as it is then.

/** The bulk upload template, as the bytes of an Excel workbook. */
export async function getBulkUploadTemplate(person) {
  await checkCanAddDirectly(person);
  return writeTemplate({ options: await getFormOptions(), divisions: await getDivisions() });
}

/**
 * Reads the uploaded workbook `data` (its bytes) and what forms offer now. Returns { sheets, check }: `check(db)` checks
 * every row against the repository (see checkRows).
 */
const openUpload = async (data) => {
  const sheets = await readWorkbook(data);
  const offered = { options: await getFormOptions(), divisions: await getDivisions() };
  const check = async (db) => {
    const repository = {
      elements: (await db.query(`SELECT id, name, status FROM data_elements WHERE status <> 'deleted'`)).map(({ id, name, status }) => ({
        id: text(id),
        name,
        ...(status === 'archived' && { archived: true }),
      })),
      datasetTitles: (await db.query(`SELECT title FROM datasets WHERE status = 'active'`)).map(({ title }) => title),
      archivedTitles: (await db.query(`SELECT title FROM datasets WHERE status = 'archived'`)).map(({ title }) => title),
    };
    return checkRows(sheets, { ...offered, repository });
  };
  return { sheets, check };
};

/**
 * What an uploaded file would add, for the preview: { datasets, elements, extraColumns }, the first two as checkRows
 * gives them and `extraColumns` the columns Mata leaves out, as [{ sheet, columns }]. Saves nothing.
 */
export async function previewBulkUpload(data, person) {
  await checkCanAddDirectly(person);
  const { sheets, check } = await openUpload(data);
  const { datasets, elements } = await check(read);
  return {
    datasets,
    elements,
    extraColumns: Object.entries(sheets)
      .filter(([, { extraColumns }]) => extraColumns.length)
      .map(([key, { extraColumns }]) => ({ sheet: SHEETS[key], columns: extraColumns })),
  };
}

/**
 * Adds everything in an uploaded file straight to the repository, as Manual Entry does (PRD AP-51): all of it, or
 * nothing when any row has a problem. Each dataset gets its tickets in the order of the file. A new data element goes
 * with the first dataset that lists it, and later ones pick it from the repository; those no dataset lists share one
 * ticket. Returns { datasets, elements, ticketIds }, the first two as amounts.
 */
export async function addBulkUpload(data, person) {
  await checkCanAddDirectly(person);
  const divisions = await getAllDivisions();
  const { check } = await openUpload(data);

  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const { datasets, elements } = await check(db);
    for (const [sheet, rows] of [[SHEETS.datasets, datasets], [SHEETS.elements, elements]]) {
      const wrong = rows.find(({ problems }) => problems.length);
      if (wrong) {
        throw new Error(`Nothing was added, because Mata has changed since the preview. ${sheet}, row ${wrong.row}: ${wrong.problems[0].message} Choose the file again to check every row.`);
      }
    }

    const ticketIds = await addDirectly(db, async (openTickets, published) => {
      const opened = [];
      const waiting = new Map(elements.map(({ form }) => [nameKey(form.name), form])); // New ones not in the repository yet
      const added = new Map(); // New ones that are, by name: their repository id

      for (const { form } of datasets) {
        const listed = form.elements.map(({ name, isNew, id }) => {
          const key = nameKey(name);
          if (!isNew) return { id, name };
          return added.has(key) ? { id: added.get(key), name } : { ...waiting.get(key), isCustom: true };
        });
        published.data_element = [];
        opened.push(...(await saveDatasetForm(db, { ...form, elements: listed }, person, { divisions, openTickets })));
        const rows = await db.query('SELECT id, name FROM data_elements WHERE id = ANY($1::int[])', [published.data_element]);
        for (const { id, name } of rows) {
          added.set(nameKey(name), text(id));
          waiting.delete(nameKey(name));
        }
      }

      if (waiting.size) {
        const context = { ids: await listIds(db), divisions };
        const newElements = [];
        for (const form of waiting.values()) newElements.push(await saveNewElement(db, form, context));
        opened.push(...(await openTickets({ submittedBy: person, newElements })));
      }
      return opened;
    });
    return { datasets: datasets.length, elements: elements.length, ticketIds };
  });
}

/** A submitted dataset's fields as the form holds them, or null. */
const datasetSubmissionForm = async (db, id) => {
  const [row] = toId(id) ? await db.query(`${DATASET_SUBMISSION_SELECT} WHERE r.id = $1`, [toId(id)]) : [];
  return row ? { id: text(row.id), ...datasetFields(row), isEdit: row.is_edit, publishedAt: row.published_at, datasetId: text(row.dataset_id) } : null;
};

/** Submitted data elements as the form holds them, by id: { [id]: element }. */
const elementSubmissionForms = async (db, ids) => {
  const rows = await db.query(`${ELEMENT_SUBMISSION_SELECT} WHERE r.id = ANY($1::int[])`, [ids.map(toId).filter(Boolean)]);
  return Object.fromEntries(
    rows.map((row) => [
      text(row.id),
      {
        id: text(row.id),
        ...elementFields(row),
        dataSteward: row.steward,
        editOf: row.is_edit ? text(row.data_element_id) : null,
        becameId: row.is_edit ? null : text(row.data_element_id),
        publishedAt: row.published_at,
      },
    ]),
  );
};

/**
 * A submission as the Add Metadata form holds it, for editing (PRD AP-34): the dataset's fields and its data elements,
 * in order. `elements` lists each as { id, isNew }: a repository data element, or a new one waiting for approval.
 */
export async function getSubmissionForm({ datasetId, elements }) {
  const dataset = await datasetSubmissionForm(read, datasetId);
  if (!dataset) return null;
  // A picked data element archived or deleted since is kept, but marked unavailable, so the form asks to remove it
  // (AP-54) instead of dropping it unsaid. A deleted one keeps its row, so it is still named.
  const repository = (await elementRows(read, '', [], { archived: true, deleted: true })).map((row) =>
    row.status === 'active' ? elementForForm(row) : { ...elementForForm(row), unavailable: true },
  );
  const submitted = await elementSubmissionForms(read, elements.filter(({ isNew }) => isNew).map(({ id }) => id));
  return {
    ...pick(dataset, DATASET_FIELDS),
    elements: elements
      .map(({ id, isNew }) => {
        if (!isNew) return repository.find((element) => element.id === id);
        return submitted[id] && { ...omit(submitted[id], ['editOf', 'becameId', 'publishedAt']), isCustom: true };
      })
      .filter((element) => element?.id),
  };
}

/**
 * Resubmits an edited submission as `person` (PRD AP-38). Saves the changed fields, then tells the Approvals module
 * what changed so it can restart only those items, all in one transaction. Returns { ids, revision }.
 */
export async function resubmitMetadata({ ticketId, form }, person) {
  await checkCanSubmit(person);
  const divisions = await getAllDivisions();
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const edit = await getSubmissionForEdit(ticketId, person, db);
    if (!edit) throw new Error("You can't edit this submission. Reload the ticket to see where it is.");
    if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');
    const picked = form.elements.filter(({ isCustom }) => !isCustom);
    const custom = form.elements.filter(({ isCustom }) => isCustom);
    await checkPicked(db, picked);

    const isKept = (element) => edit.newElementIds.includes(String(element.id));
    const kept = await elementSubmissionForms(db, custom.filter(isKept).map(({ id }) => id));
    // A new data element doesn't clash with the repository record it became, if it was approved already.
    await checkNames(db, custom.map(({ id, name }) => ({ name, exclude: isKept({ id }) ? [kept[id]?.becameId].filter(Boolean) : [] })));

    const dataset = await datasetSubmissionForm(db, edit.datasetId);
    const datasetChanged = isChanged(dataset, form, DATASET_FIELDS);
    // Check every owner before changing anything, so a bad one changes nothing.
    const datasetApprovers = approversOf(divisions, form.ownerDivision);
    custom.forEach(({ dataOwner }) => approversOf(divisions, dataOwner));

    const context = { ids: await listIds(db), divisions };
    await updateRow(db, 'dataset_submissions', toId(edit.datasetId), DATASET_COLUMNS, datasetValues(form, context.ids, datasetApprovers, dataset));
    const elements = [];
    const submissionIds = new Map();
    for (const element of custom) {
      if (!isKept(element)) {
        const saved = await saveNewElement(db, element, context);
        submissionIds.set(element, saved.submissionId);
        elements.push({ ...saved, changed: true });
        continue;
      }
      const approvers = approversOf(divisions, element.dataOwner);
      const changed = isChanged(kept[element.id], element, ELEMENT_FIELDS);
      await updateRow(db, 'data_element_submissions', toId(element.id), ELEMENT_COLUMNS, elementValues(element, context.ids, approvers, producerOf(divisions, element.dataProducer), kept[element.id]));
      submissionIds.set(element, toId(element.id));
      elements.push({ submissionId: toId(element.id), ...approvers, changed });
    }

    const result = await resubmitSubmission(
      {
        ticketId,
        dataset: { ...datasetApprovers, changed: datasetChanged },
        existingElements: picked.map(({ id }) => ({ id })),
        elements,
      },
      person,
      db,
    );
    // After the tickets, which compare the dataset's data elements before and after for the history.
    await saveDatasetElements(
      db,
      toId(edit.datasetId),
      form.elements.map((element) => (element.isCustom ? { submissionId: submissionIds.get(element) } : { elementId: element.id })),
    );
    return result;
  });
}

/**
 * PRD AP-49: submitted data elements whose name a repository data element already has, so a metadata specialist can't
 * approve them: { [submitted id]: the repository data element's name }. Happens when another submission with the same
 * name was approved first. `ids` are submitted data element ids, as tickets name them.
 */
export async function getNameClashes(ids) {
  const rows = await query(
    `SELECT s.id, d.name AS taken
       FROM data_element_submissions s
       JOIN data_elements d ON ${nameKeySql('d.name')} = ${nameKeySql('s.name')} AND d.id IS DISTINCT FROM s.data_element_id
                            AND d.status <> 'deleted'
      WHERE s.id = ANY($1::int[]) AND s.published_at IS NULL`,
    [ids.map(toId).filter(Boolean)],
  );
  return Object.fromEntries(rows.map(({ id, taken }) => [text(id), taken]));
}

/**
 * Data elements sent through Add Metadata or an edit, by id: { [id]: element }. `isCustom` is set on new ones, not
 * on the proposed version of an edit (PRD 6.2), since the data element itself isn't new.
 */
export async function getSubmittedDataElements(ids) {
  const forms = await elementSubmissionForms(read, ids);
  return Object.fromEntries(
    Object.entries(forms).map(([id, element]) => [id, { ...omit(element, ['becameId', 'publishedAt']), isCustom: !element.editOf }]),
  );
}

/**
 * A dataset as it was sent through Add Metadata or an edit, for approvers to look at on its ticket (PRD AP-29), or null:
 * { id, title, definition, aliases, type, ownerDivision, confidentialityLevel, technicalMetadata, isNew }. `isNew` is
 * false for the proposed version of an edit, since the dataset itself is already in the repository.
 */
export async function getSubmittedDataset(id) {
  const record = await datasetSubmissionForm(read, id);
  if (!record) return null;
  return { ...pick(record, DATASET_FIELDS), id: record.id, isNew: !record.isEdit };
}

// ---------- Editing what is approved (PRD 6.2) ----------

// An edit is kept like a submission, as a proposed version pointing at the repository record it changes, and goes
// through approval in an Edit ticket. The repository record stays as it is until then.

/**
 * A repository dataset as the Add Metadata form holds it, with its data elements in order. Archived ones stay, marked
 * `archived`: the dataset still lists them (AP-54).
 */
const datasetForm = async (db, row) => {
  const elementIds = (await linksOf(db, [row.id]))[row.id] ?? [];
  const elements = (await elementRows(db, 'AND r.id = ANY($1::int[])', [elementIds.map(Number)], { archived: true })).map(elementForForm);
  return {
    ...datasetFields(row),
    elements: elementIds.map((elementId) => elements.find((element) => element.id === elementId)).filter(Boolean),
  };
};

/** A repository data element with every field of the data element form, empty ones as the form starts them. */
const elementForm = (element) => ({
  ...Object.fromEntries(ELEMENT_FIELDS.map((field) => [field, field === 'aliases' ? [] : field === 'isPII' ? null : ''])),
  ...Object.fromEntries(ELEMENT_FIELDS.filter((field) => element[field] != null).map((field) => [field, element[field]])),
});

// Edit Metadata is under development: nobody can start an edit until the fixes in docs/TODO.md are done.
const EDITING_ENABLED = false;

/**
 * Refuses an edit `person` may not make, or one of a record that already has an edit waiting. `kind` is dataset or
 * data_element.
 */
const checkCanEdit = async (db, kind, id, name, person) => {
  if (!EDITING_ENABLED) throw new Error('Edit Metadata is still under development.');
  if (!(await canEditMetadata(person))) {
    throw new Error('Only data stewards, data owners, metadata specialists and platform administrators can edit metadata.');
  }
  const ticketId = (await getOpenEdits(db))[kind][id];
  if (ticketId) throw new Error(`${name} already has changes waiting for approval in ${ticketId}.`);
};

/**
 * What the Configure Metadata pop-up needs to offer an edit (PRD 6.2): whether editing is switched on
 * (`editingEnabled`) and `person` may edit, the repository datasets and data elements by name, and which of them
 * already have an edit waiting, by kind (see getOpenEdits). `setup` is what Add Metadata still needs (getSetupNeeds).
 */
export async function getEditChoices(person) {
  const byName = (a, b) => a.name.localeCompare(b.name);
  const datasets = (await datasetRows(read)).map(datasetRecord);
  const elements = (await elementRows(read)).map(elementRecord);
  return {
    canSubmit: await canSubmitMetadata(person),
    canEdit: await canEditMetadata(person),
    editingEnabled: EDITING_ENABLED,
    datasets: datasets.map(({ id, title, type, ownerDivision }) => ({ id, name: title, detail: `${type} · ${ownerDivision}` })).sort(byName),
    elements: elements.map(({ id, name, dataType, dataOwner }) => ({ id, name, detail: `${dataType} · ${dataOwner}` })).sort(byName),
    openEdits: await getOpenEdits(),
    setup: await getSetupNeeds(person),
  };
}

/**
 * AD-11: what Add Metadata, Manual Entry and Bulk Upload still need before a first dataset can be added, as
 * { missing, isAdministrator }: `missing` lists 'division' and 'dataDomain', and is empty once both exist.
 * `isAdministrator` says whether `person` can add them in the Admin Panel.
 */
export async function getSetupNeeds(person) {
  return { missing: await getMissingForMetadata(), isAdministrator: await isPlatformAdministrator(person) };
}

/**
 * Whether `person` can start an edit of repository record `id` now: null if they can, otherwise { reason, ticketId }
 * where `ticketId` is the edit already waiting, if that is the reason. `kind` is dataset or data_element.
 */
export async function getEditBlocker(kind, id, person) {
  if (!EDITING_ENABLED) return { reason: 'development', ticketId: null };
  if (!(await canEditMetadata(person))) return { reason: 'role', ticketId: null };
  const ticketId = (await getOpenEdits())[kind][id];
  return ticketId ? { reason: 'waiting', ticketId } : null;
}

/** A repository dataset ready to edit in the Add Metadata steps: { id, name, form }, or null if there is none. */
export async function getDatasetForEdit(id) {
  const datasetId = toId(id);
  const [row] = datasetId ? await datasetRows(read, 'AND r.id = $1', [datasetId]) : [];
  return row ? { id: text(row.id), name: row.title, form: await datasetForm(read, row) } : null;
}

/** A repository data element ready to edit: { id, name, form, usedInDatasets, takenNames }, or null if there is none. */
export async function getDataElementForEdit(id) {
  const elementId = toId(id);
  const [row] = elementId ? await elementRows(read, 'AND r.id = $1', [elementId]) : [];
  if (!row) return null;
  const usedIn = await datasetRows(read, 'AND r.id IN (SELECT dataset_id FROM dataset_data_elements WHERE data_element_id = $1)', [elementId]);
  const others = await query(`SELECT name, status FROM data_elements WHERE id <> $1 AND status <> 'deleted' ORDER BY name`, [elementId]);
  return {
    id: text(row.id),
    name: row.name,
    form: elementForm(elementForForm(row)),
    usedInDatasets: usedIn.map(({ id: datasetId, title }) => ({ id: text(datasetId), name: title })),
    // PRD AP-49: names it can't take, for the form to warn about before sending. Archived ones say so (AP-54).
    takenNames: others.map(({ name, status }) => (status === 'archived' ? { name, archived: true } : name)),
  };
}

/**
 * Sends changes to repository dataset `datasetId` for approval, as `person` (PRD 6.2). Opens an Edit ticket for the
 * dataset, and one for any new data elements, exactly as Add Metadata does. Returns the ticket ids.
 */
export async function submitDatasetEdit({ datasetId, form }, person) {
  const divisions = await getAllDivisions();
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const [row] = toId(datasetId) ? await datasetRows(db, 'AND r.id = $1', [toId(datasetId)]) : [];
    if (!row) throw new Error('This dataset is no longer in the repository.');
    await checkCanEdit(db, 'dataset', text(row.id), row.title, person);
    if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');

    const before = await datasetForm(db, row);
    const ids = (elements) => elements.map(({ id }) => id).join();
    if (!isChanged(before, form, DATASET_FIELDS) && ids(before.elements) === ids(form.elements)) {
      throw new Error('Nothing has changed yet. Change something before sending it for approval.');
    }
    return saveDatasetForm(db, form, person, { divisions, editOf: row.id, before, type: 'Edit' });
  });
}

/**
 * Sends changes to repository data element `elementId` for approval, as `person` (PRD 6.2). The division that owns
 * it after the change approves it. Returns the ticket ids.
 */
export async function submitElementEdit({ elementId, form }, person) {
  const divisions = await getAllDivisions();
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const [row] = toId(elementId) ? await elementRows(db, 'AND r.id = $1', [toId(elementId)]) : [];
    if (!row) throw new Error('This data element is no longer in the repository.');
    await checkCanEdit(db, 'data_element', text(row.id), row.name, person);
    const before = elementForm(elementForForm(row));
    if (!isChanged(before, form, ELEMENT_FIELDS)) {
      throw new Error('Nothing has changed yet. Change something before sending it for approval.');
    }
    await checkNames(db, [{ name: form.name, exclude: [row.id] }]);

    const saved = await saveNewElement(db, form, { ids: await listIds(db), divisions }, { editOf: row.id, before });
    return [await createElementEditTicket({ submittedBy: person, element: saved }, db)];
  });
}

/** The proposed version of a data element Edit ticket, for editing it again (PRD AP-34): { form, original, usedInDatasets }. */
export async function getElementEditForm({ elementId, of }) {
  const record = (await elementSubmissionForms(read, [elementId]))[elementId];
  const original = await getDataElementForEdit(of);
  if (!record || !original) return null;
  return { form: elementForm(record), original, usedInDatasets: original.usedInDatasets };
}

/** Resubmits an edited data element Edit ticket as `person` (PRD AP-38). Returns { ids, revision }. */
export async function resubmitElementEdit({ ticketId, form }, person) {
  const divisions = await getAllDivisions();
  return transaction(async (db) => {
    await lockFor(db, LOCK);
    const edit = await getSubmissionForEdit(ticketId, person, db);
    const record = edit?.elementEdit && (await elementSubmissionForms(db, [edit.elementEdit.elementId]))[edit.elementEdit.elementId];
    if (!record) throw new Error("You can't edit this ticket. Reload it to see where it is.");
    await checkNames(db, [{ name: form.name, exclude: [record.editOf] }]);

    const approvers = approversOf(divisions, form.dataOwner);
    const changed = isChanged(record, form, ELEMENT_FIELDS);
    await updateRow(db, 'data_element_submissions', toId(record.id), ELEMENT_COLUMNS, elementValues(form, await listIds(db), approvers, producerOf(divisions, form.dataProducer), record));
    return resubmitElementEditTicket({ ticketId, element: { ...approvers, changed } }, person, db);
  });
}

/** A published dataset submission's data elements, as the repository records they are or became: [{ id, name }]. */
const submittedDatasetElements = async (db, submissionId) =>
  (
    await db.query(
      `SELECT coalesce(l.data_element_id, s.data_element_id) AS id, coalesce(d.name, s.name) AS name
         FROM dataset_submission_data_elements l
         LEFT JOIN data_elements d ON d.id = l.data_element_id
         LEFT JOIN data_element_submissions s ON s.id = l.data_element_submission_id
        WHERE l.dataset_submission_id = $1 ORDER BY l.position`,
      [submissionId],
    )
  ).map(({ id, name }) => ({ id: text(id), name }));

/**
 * What an Edit ticket changes, for its approvers (PRD 6.2). `edit` is the ticket's { kind, of, recordId }, and
 * `elements` a dataset ticket's data elements as { name, elementId, isNew }. Returns { name, href, fields, added,
 * removed }: each changed field as { label, before, after }, and for a dataset the names of the data elements it gains
 * and loses; `href` is null once the record is deleted. Null if either version is gone. Once the edit is approved, the repository holds the change, so it is
 * compared with the version it replaced: the record's published submission before it (AP-46).
 */
export async function getEditChanges(edit, elements = []) {
  // The record is read whatever its status: an Edit ticket still shows its changes once the record is archived or
  // deleted (AP-54). A deleted one has no page to link to.
  const anyStatus = { archived: true, deleted: true };
  const hrefOf = (row, path) => (row.status === 'deleted' ? null : `/repository/${path}/${row.id}`);
  if (edit.kind === 'dataset') {
    const [row] = toId(edit.of) ? await datasetRows(read, 'AND r.id = $1', [toId(edit.of)], anyStatus) : [];
    const proposed = await datasetSubmissionForm(read, edit.recordId);
    if (!row || !proposed) return null;
    let before;
    if (proposed.publishedAt) {
      const [previous] = await query(
        `${DATASET_SUBMISSION_SELECT} WHERE r.dataset_id = $1 AND r.published_at < $2 ORDER BY r.published_at DESC LIMIT 1`,
        [row.id, proposed.publishedAt],
      );
      if (previous) before = { ...datasetFields(previous), elements: await submittedDatasetElements(read, previous.id) };
    }
    before ??= await datasetForm(read, row);
    // A new data element is new to the dataset; a repository one is new if the version before didn't have it.
    const kept = elements.filter(({ isNew }) => !isNew).map(({ elementId }) => elementId);
    return {
      name: row.title, // As the repository has it now: after approval, the changed one
      href: hrefOf(row, 'dataset'),
      fields: fieldChanges(before, proposed, DATASET_FIELDS),
      added: elements.filter(({ isNew, elementId }) => isNew || !before.elements.some(({ id }) => id === elementId)).map(({ name }) => name),
      removed: before.elements.filter(({ id }) => !kept.includes(id)).map(({ name }) => name),
    };
  }

  const [row] = toId(edit.of) ? await elementRows(read, 'AND r.id = $1', [toId(edit.of)], anyStatus) : [];
  const proposed = (await elementSubmissionForms(read, [edit.recordId]))[edit.recordId];
  if (!row || !proposed) return null;
  let before;
  if (proposed.publishedAt) {
    const [previous] = await query(
      `${ELEMENT_SUBMISSION_SELECT} WHERE r.data_element_id = $1 AND r.published_at < $2 ORDER BY r.published_at DESC LIMIT 1`,
      [row.id, proposed.publishedAt],
    );
    if (previous) before = elementFields(previous);
  }
  return {
    name: row.name,
    href: hrefOf(row, 'element'),
    fields: fieldChanges(before ?? elementForm(elementForForm(row)), proposed, ELEMENT_FIELDS),
    added: [],
    removed: [],
  };
}

// ---------- Publishing approved tickets ----------

/**
 * Copies what an approved ticket covers into the repository (PRD AP-28, AP-43), in the transaction `db` of the decision
 * that approved it: the Approvals module calls this from `decide`, given { kind, approvedAt, records }, where each of
 * `records` is { recordId, editOf }. A new dataset or data element becomes a repository record, and its submission
 * points at it; an approved edit overwrites the record it changes, which keeps its id. Last Updated is the approval.
 * Returns the repository ids of what it published.
 */
export async function publishApproved({ kind, approvedAt, records }, db) {
  const publish = kind === 'dataset' ? publishDataset : publishElement;
  const ids = [];
  for (const { recordId, editOf } of records) ids.push(await publish(db, toId(recordId), toId(editOf), approvedAt));
  return ids;
}

const publishDataset = async (db, submissionId, editOf, at) => {
  const [submission] = await db.query('SELECT * FROM dataset_submissions WHERE id = $1', [submissionId]);
  if (!submission || submission.published_at) return editOf ?? submission?.dataset_id ?? null;
  const values = DATASET_COLUMNS.map((column) => (column === 'aliases' ? JSON.stringify(submission.aliases) : submission[column]));
  let id = editOf;
  if (editOf) {
    await db.query(
      `UPDATE datasets SET ${DATASET_COLUMNS.map((column, index) => `${column} = $${index + 2}`).join(', ')}, updated_at = $${values.length + 2} WHERE id = $1`,
      [editOf, ...values, at],
    );
  } else {
    id = await insertRow(db, 'datasets', [...DATASET_COLUMNS, 'created_at', 'updated_at'], [...values, at, at]);
  }
  await db.query('UPDATE dataset_submissions SET dataset_id = $2, published_at = $3 WHERE id = $1', [submissionId, id, at]);

  // Its data elements: picked ones, and new ones as the repository records they became (approved first, AP-12).
  await db.query('DELETE FROM dataset_data_elements WHERE dataset_id = $1', [id]);
  await db.query(
    `INSERT INTO dataset_data_elements (dataset_id, data_element_id, position)
     SELECT $1, element_id, row_number() OVER (ORDER BY position)
       FROM (SELECT coalesce(l.data_element_id, s.data_element_id) AS element_id, l.position
               FROM dataset_submission_data_elements l
               LEFT JOIN data_element_submissions s ON s.id = l.data_element_submission_id
              WHERE l.dataset_submission_id = $2) listed
      WHERE element_id IS NOT NULL
     ON CONFLICT DO NOTHING`,
    [id, submissionId],
  );
  return id;
};

const publishElement = async (db, submissionId, editOf, at) => {
  const [submission] = await db.query('SELECT * FROM data_element_submissions WHERE id = $1', [submissionId]);
  if (!submission || submission.published_at) return editOf ?? submission?.data_element_id ?? null;
  const values = ELEMENT_COLUMNS.map((column) => (column === 'aliases' ? JSON.stringify(submission.aliases) : submission[column]));
  let id = editOf;
  try {
    if (editOf) {
      await db.query(
        `UPDATE data_elements SET ${ELEMENT_COLUMNS.map((column, index) => `${column} = $${index + 2}`).join(', ')}, updated_at = $${values.length + 2} WHERE id = $1`,
        [editOf, ...values, at],
      );
    } else {
      id = await insertRow(db, 'data_elements', [...ELEMENT_COLUMNS, 'created_at', 'updated_at'], [...values, at, at]);
    }
  } catch (error) {
    // PRD AP-49: another data element with this name was approved first.
    if (isDuplicate(error)) {
      throw new Error(`${submission.name} can't be approved: the repository already has a data element with that name. Reject it so the submitter can rename it or pick the existing one.`);
    }
    throw error;
  }
  await db.query('UPDATE data_element_submissions SET data_element_id = $2, published_at = $3 WHERE id = $1', [submissionId, id, at]);
  return id;
};

// ---------- Drafts ----------

// Unfinished Add Metadata forms (PRD 6.3), kept in metadata_drafts for the person who saved them. A draft is
// { id, savedAt, step, reached, form }: the step it opens on, the furthest step reached, and the form as it was typed,
// with divisions and list values by name. Opening one checks the form against what is offered now (the page does).

const STEPS = 3;
const MAX_DRAFT_SIZE = 500_000; // Characters of JSON: far more than any form, so a mistake can't fill the database

const draftView = (row) => ({
  id: text(row.id),
  savedAt: new Date(row.saved_at).toISOString(),
  step: row.step,
  reached: row.furthest_step,
  form: row.form,
});

/** The parts of a draft that are stored, checked. */
const draftFields = ({ step, reached, form }) => {
  const at = Number(step);
  const furthest = Math.max(Number(reached) || at, at);
  if (!Number.isInteger(at) || at < 1 || at > STEPS || furthest > STEPS) throw new Error('This draft is on a step the form doesn’t have.');
  if (!form || typeof form !== 'object' || !Array.isArray(form.elements)) throw new Error('This draft has no form to save.');
  const json = JSON.stringify(form);
  if (json.length > MAX_DRAFT_SIZE) throw new Error('This draft is too large to save.');
  return [at, furthest, json];
};

/** The drafts `person` saved, newest first. Someone who can't add metadata has none. */
export async function getDrafts(person) {
  if (!(await canSubmitMetadata(person))) return [];
  const rows = await query(
    'SELECT * FROM metadata_drafts WHERE saved_by_id = $1 ORDER BY saved_at DESC, id DESC',
    [toId(person)],
  );
  return rows.map(draftView);
}

/**
 * Saves a draft for `person`: replaces their draft `id`, or adds a new one when there is no `id`, or it was deleted in
 * the meantime. Returns the draft as saved.
 */
export async function saveDraft({ id, step, reached, form }, person) {
  await checkCanSubmit(person);
  const values = draftFields({ step, reached, form });
  const owner = toId(person);
  if (toId(id)) {
    const [row] = await query(
      `UPDATE metadata_drafts SET step = $3, furthest_step = $4, form = $5::jsonb, saved_at = now()
        WHERE id = $1 AND saved_by_id = $2 RETURNING *`,
      [toId(id), owner, ...values],
    );
    if (row) return draftView(row);
  }
  const [row] = await query(
    'INSERT INTO metadata_drafts (saved_by_id, step, furthest_step, form) VALUES ($1, $2, $3, $4::jsonb) RETURNING *',
    [owner, ...values],
  );
  return draftView(row);
}

/** Puts back a draft `person` just deleted, with the time it was saved then. Returns it, with a new id. */
export async function restoreDraft({ step, reached, form, savedAt }, person) {
  await checkCanSubmit(person);
  const values = draftFields({ step, reached, form });
  const when = new Date(savedAt);
  const [row] = await query(
    `INSERT INTO metadata_drafts (saved_by_id, step, furthest_step, form, saved_at)
     VALUES ($1, $2, $3, $4::jsonb, least(coalesce($5::timestamptz, now()), now())) RETURNING *`,
    [toId(person), ...values, Number.isNaN(when.getTime()) ? null : when.toISOString()],
  );
  return draftView(row);
}

/** Deletes one of `person`'s drafts. A draft that is already gone, or someone else's, is left alone. */
export async function deleteDraft(id, person) {
  await query('DELETE FROM metadata_drafts WHERE id = $1 AND saved_by_id = $2', [toId(id) ?? 0, toId(person) ?? 0]);
}
