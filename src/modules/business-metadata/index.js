import 'server-only';
import { sampleStore } from '@/lib/sampleStore';
import { canEditMetadata, canSubmitMetadata, getDivisions as getAllDivisions, getPerson } from '@/modules/admin';
import {
  createElementEditTicket,
  createSubmissionTickets,
  getApprovedTickets,
  getOpenEdits,
  getSubmissionForEdit,
  resubmitElementEditTicket,
  resubmitSubmission,
} from '@/modules/approvals';
import * as seed from './mockData';
import { DATASET_FIELDS, ELEMENT_FIELDS, OPERATIONAL_FIELDS, fieldChanges, isChanged, nameKey, pick } from './submissionFields';

// The Business Metadata module's public functions: the only way the rest of the app gets its data.

// Two kinds of records live in memory until there is a database: the repository, which everyone browses, and what was
// sent for approval (datasets, new data elements and proposed edits). An approved ticket's records are copied into the
// repository (see publish, below). Reloading a page brings back the sample data, so nothing done while trying GAMMA
// out is kept (see sampleStore).
const stores = {
  datasets: sampleStore('gammaRepositoryDatasets', seed.datasets),
  dataElements: sampleStore('gammaRepositoryElements', seed.dataElements),
  datasetAliases: sampleStore('gammaRepositoryDatasetAliases', seed.datasetAliases),
  datasetLinkedElements: sampleStore('gammaRepositoryDatasetElements', seed.datasetLinkedElements),
  datasetGovernance: sampleStore('gammaRepositoryDatasetGovernance', seed.datasetGovernance),
  dataElementGovernance: sampleStore('gammaRepositoryElementGovernance', seed.dataElementGovernance),
  dataElementOperationalMetadata: sampleStore('gammaRepositoryElementOperations', seed.dataElementOperationalMetadata),
  submitted: sampleStore('gammaSubmittedElements', seed.submittedElements),
  submittedSets: sampleStore('gammaSubmittedDatasets', seed.submittedDatasets),
};
const datasets = stores.datasets.data;
const dataElements = stores.dataElements.data;
const datasetAliases = stores.datasetAliases.data;
const datasetLinkedElements = stores.datasetLinkedElements.data;
const datasetGovernance = stores.datasetGovernance.data;
const dataElementGovernance = stores.dataElementGovernance.data;
const dataElementOperationalMetadata = stores.dataElementOperationalMetadata.data;
const submitted = stores.submitted.data;
const submittedSets = stores.submittedSets.data;
/**
 * Brings the stores up to date. Every approved ticket whose records aren't in the repository yet is copied there
 * (PRD AP-28, AP-43): on sample data that happens on the first read after the decision, which is the page that shows
 * it, and it covers the sample tickets that start out approved.
 */
const sync = async () => {
  await Promise.all(Object.values(stores).map((store) => store.sync()));
  (await getApprovedTickets()).forEach(publish);
};

const nextNumber = (records) => Math.max(100, ...records.map(({ id }) => Number(id.split('-')[1]))) + 1;

// Divisions, with their data steward and data owner, come from the Admin module. Loaded at the start of each
// submission, so a change in the Admin Panel applies to the next one.
let divisions = [];
const loadDivisions = async () => (divisions = await getAllDivisions());

/**
 * The division's data steward and data owner, who approve for it, looked up when the form is sent, never kept from a
 * draft. Either may be null: that step is then skipped (PRD AP-48).
 */
const approversOf = (name) => {
  const division = divisions.find((candidate) => candidate.name === name);
  if (!division?.canOwnData) throw new Error(`${name || 'This division'} can't own data any more. Pick another data owner.`);
  return { division: name, steward: division.dataSteward ?? null, owner: division.dataOwner ?? null };
};

/** Refuses `person` unless they may add metadata (PRD 4.1, `metadata.submit`). */
const checkCanSubmit = async (person) => {
  if (!(await canSubmitMetadata(person))) {
    throw new Error('Only data stewards, data owners and metadata specialists can add metadata.');
  }
};

/** Refuses data elements picked from the repository that aren't in it any more (PRD 6.3). */
const checkPicked = (elements) => {
  const gone = elements.find((element) => !dataElements.some(({ id }) => id === element.id));
  if (gone) throw new Error(`${gone.name} is no longer available in the repository. Remove it from the dataset.`);
};

/**
 * PRD AP-49: data element names are unique. Refuses a new or changed data element whose name a repository data element
 * already has (other than the one it is, or edits), or that another one in the same form has. Each of `elements` is
 * { id, name, editOf }. Data elements waiting in other submissions aren't checked: the metadata specialist catches those.
 */
const checkNames = (elements) => {
  const seen = new Set();
  for (const element of elements) {
    const key = nameKey(element.name);
    const taken = dataElements.find(({ id, name }) => nameKey(name) === key && id !== element.id && id !== element.editOf);
    if (taken) {
      throw new Error(`A data element called ${taken.name} is already in the repository. Pick it instead, or choose another name.`);
    }
    if (seen.has(key)) throw new Error(`Two new data elements are called ${element.name.trim()}. Give each its own name.`);
    seen.add(key);
  }
};

/** Keeps a new data element from the form and returns the record, with the id it is saved under. */
const saveNewElement = (element) => {
  const record = { ...pick(element, ELEMENT_FIELDS), id: `de-${nextNumber(submitted)}`, dataSteward: approversOf(element.dataOwner).steward };
  submitted.push(record);
  return record;
};

export async function getDatasets() {
  await sync();
  return datasets;
}

export async function getDataElements() {
  await sync();
  return dataElements;
}

/** Every repository data element, with the same fields as a new one in the Add Metadata form. Doesn't sync. */
const elementsForForm = () =>
  dataElements.map((element) => ({
    ...element,
    dataProducer: dataElementGovernance[element.id]?.dataProducer,
    dataSteward: dataElementGovernance[element.id]?.dataSteward,
    ...dataElementOperationalMetadata[element.id],
  }));

/** Every data element, with the same fields as a new one in the Add Metadata form. */
export async function getDataElementsForForm() {
  await sync();
  return elementsForForm();
}

/**
 * The divisions people can pick in forms, by name. One that `canOwnData` has a data steward, and a data owner who
 * approves for it. Hidden divisions are left out (PRD AD-5).
 */
export async function getDivisions() {
  return (await getAllDivisions()).filter((division) => !division.hidden);
}

/**
 * How many records use each division and each list value, for the Admin Panel: a value in use can only be hidden
 * (PRD AD-5). Counts datasets and data elements, in the repository and waiting for approval.
 */
export async function getUsage() {
  await sync();
  // A submitted record that was approved is counted once, as the repository record it became.
  const waiting = (record) => !record.publishedAt;
  const elements = [
    ...dataElements.map((element) => ({ ...element, dataProducer: dataElementGovernance[element.id]?.dataProducer })),
    ...submitted.filter(waiting),
  ];
  const sets = [...datasets, ...submittedSets.filter(waiting)];
  const count = (records, field) =>
    records.reduce((counts, record) => {
      for (const value of new Set([field(record)].flat().filter(Boolean))) counts[value] = (counts[value] ?? 0) + 1;
      return counts;
    }, {});

  return {
    divisions: count([...sets, ...elements], (record) => [record.ownerDivision ?? record.dataOwner, record.dataProducer]),
    dataDomains: count(elements, (element) => element.dataDomain),
    dataTypes: count(elements, (element) => element.dataType),
    datasetTypes: count(sets, (dataset) => dataset.type),
    confidentialityLevels: count([...sets, ...elements], (record) => record.confidentialityLevel),
    // Data elements have no category for now; the Admin Panel's list is kept for when they do.
    elementCategories: {},
  };
}

/**
 * Sends a finished Add Metadata form for approval, as `submittedBy`. Opens a dataset ticket, and a data element
 * ticket for the new data elements if there are any (PRD 7.1). Returns the ticket ids.
 */
export async function submitMetadata(form, submittedBy) {
  await sync();
  await loadDivisions();
  await checkCanSubmit(submittedBy);
  const { title, ownerDivision, elements } = form;
  if (elements.length === 0) throw new Error('A dataset needs at least one data element.');

  // Data elements picked from the repository are already approved.
  const newElements = elements.filter((element) => element.isCustom);
  checkPicked(elements.filter((element) => !element.isCustom));
  checkNames(newElements.map(({ name }) => ({ name })));
  // Check every owner before keeping anything, so a bad one keeps nothing.
  [ownerDivision, ...newElements.map(({ dataOwner }) => dataOwner)].forEach(approversOf);

  // Keep everything the form said, so approvers can look at it and the submitter can edit it (PRD AP-34).
  const dataset = { ...pick(form, DATASET_FIELDS), id: `ds-${nextNumber(submittedSets)}` };
  submittedSets.push(dataset);
  const saved = newElements.map(saveNewElement);

  return createSubmissionTickets({
    submittedBy,
    submittedByDivision: (await getPerson(submittedBy))?.division ?? null,
    dataset: { id: dataset.id, name: title, ...approversOf(ownerDivision) },
    existingElements: elements.filter((element) => !element.isCustom).map(({ id, name }) => ({ id, name })),
    newElements: saved.map(({ id, name, dataOwner }) => ({ elementId: id, name, ...approversOf(dataOwner) })),
  });
}

/**
 * A submission as the Add Metadata form holds it, for editing (PRD AP-34): the dataset's fields and its data elements,
 * in order. `elements` lists each as { id, isNew }: a repository data element, or a new one waiting for approval.
 */
export async function getSubmissionForm({ datasetId, elements }) {
  await sync();
  const dataset = submittedSets.find(({ id }) => id === datasetId);
  if (!dataset) return null;
  const repository = await getDataElementsForForm();
  return {
    ...pick(dataset, DATASET_FIELDS),
    elements: elements
      .map(({ id, isNew }) =>
        isNew
          ? { ...submitted.find((record) => record.id === id), isCustom: true }
          : repository.find((element) => element.id === id)
      )
      .filter((element) => element?.id),
  };
}

/**
 * Resubmits an edited submission as `person` (PRD AP-38). Saves the changed fields, then tells the Approvals module
 * what changed so it can restart only those items. Returns { ids, revision }.
 */
export async function resubmitMetadata({ ticketId, form }, person) {
  await sync();
  await loadDivisions();
  await checkCanSubmit(person);
  const edit = await getSubmissionForEdit(ticketId, person);
  if (!edit) throw new Error("You can't edit this submission. Reload the ticket to see where it is.");
  if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');
  checkPicked(form.elements.filter(({ isCustom }) => !isCustom));
  // A new data element keeps its id once approved, so it doesn't clash with itself.
  checkNames(form.elements.filter(({ isCustom }) => isCustom).map(({ id, name }) => ({ id, name })));

  const dataset = submittedSets.find(({ id }) => id === edit.datasetId);
  const datasetChanged = isChanged(dataset, form, DATASET_FIELDS);
  const datasetApprovers = approversOf(form.ownerDivision);

  // Check every owner before changing anything, so a bad one changes nothing.
  form.elements.filter(({ isCustom }) => isCustom).forEach(({ dataOwner }) => approversOf(dataOwner));

  Object.assign(dataset, pick(form, DATASET_FIELDS));
  const elements = form.elements
    .filter(({ isCustom }) => isCustom)
    .map((element) => {
      const record = edit.newElementIds.includes(element.id) && submitted.find(({ id }) => id === element.id);
      if (!record) {
        const saved = saveNewElement(element);
        return { elementId: saved.id, name: saved.name, changed: true, ...approversOf(saved.dataOwner) };
      }
      const changed = isChanged(record, element, ELEMENT_FIELDS);
      Object.assign(record, pick(element, ELEMENT_FIELDS), { dataSteward: approversOf(element.dataOwner).steward });
      return { elementId: record.id, name: record.name, changed, ...approversOf(record.dataOwner) };
    });

  return resubmitSubmission(
    {
      ticketId,
      dataset: { name: form.title, ...datasetApprovers, changed: datasetChanged },
      existingElements: form.elements.filter(({ isCustom }) => !isCustom).map(({ id, name }) => ({ id, name })),
      elements,
    },
    person
  );
}

/**
 * PRD AP-49: submitted data elements whose name a repository data element already has, so a metadata specialist can't
 * approve them: { [submitted id]: the repository data element's name }. Happens when another submission with the same
 * name was approved first. `ids` are submitted data element ids, as tickets name them.
 */
export async function getNameClashes(ids) {
  await sync();
  return Object.fromEntries(
    submitted
      .filter((record) => ids.includes(record.id) && !record.publishedAt)
      .map((record) => {
        const taken = dataElements.find(
          ({ id, name }) => nameKey(name) === nameKey(record.name) && id !== record.id && id !== record.editOf
        );
        return taken && [record.id, taken.name];
      })
      .filter(Boolean)
  );
}

/**
 * Data elements sent through Add Metadata and not in the repository yet, by id: { [id]: element }. The proposed
 * version of an edit (PRD 6.2) is included too, without `isCustom`, since the data element itself isn't new.
 */
export async function getSubmittedDataElements(ids) {
  await sync();
  return Object.fromEntries(
    submitted
      .filter(({ id }) => ids.includes(id))
      .map((element) => [element.id, { ...element, isCustom: !element.editOf }])
  );
}

/**
 * A dataset as it was sent through Add Metadata or an edit, for approvers to look at on its ticket (PRD AP-29), or null:
 * { id, title, definition, aliases, type, ownerDivision, confidentialityLevel, isNew }. `isNew` is false for the
 * proposed version of an edit, since the dataset itself is already in the repository.
 */
export async function getSubmittedDataset(id) {
  await sync();
  const record = submittedSets.find((candidate) => candidate.id === id);
  if (!record) return null;
  return { ...pick(record, DATASET_FIELDS), aliases: record.aliases ?? [], id: record.id, isNew: !record.editOf };
}

/** A dataset with its aliases, governance and linked data elements, or null if there is none. */
export async function getDataset(id) {
  await sync();
  const dataset = datasets.find((item) => item.id === id);
  if (!dataset) return null;

  const linkedElementIds = datasetLinkedElements[id] ?? [];

  return {
    ...dataset,
    aliases: datasetAliases[id] ?? [],
    governance: datasetGovernance[id],
    linkedElements: dataElements.filter((element) => linkedElementIds.includes(element.id)),
  };
}

/**
 * A data element with the datasets it is part of, its operational metadata and governance, or null if there is none.
 * `usedInDatasets` is read from the datasets' own element lists, so it always matches their pages. Only repository
 * datasets count: one still waiting for approval isn't there yet.
 */
export async function getDataElement(id) {
  await sync();
  const dataElement = dataElements.find((item) => item.id === id);
  if (!dataElement) return null;

  return {
    ...dataElement,
    usedInDatasets: datasets
      .filter((dataset) => datasetLinkedElements[dataset.id]?.includes(id))
      .map(({ id: datasetId, title, type, ownerDivision, confidentialityLevel }) => ({
        id: datasetId,
        title,
        type,
        ownerDivision,
        confidentialityLevel,
      })),
    operationalMetadata: dataElementOperationalMetadata[id],
    governance: dataElementGovernance[id],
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
 * shows and how many datasets use them. Only repository items count: one waiting for approval isn't there
 * yet.
 */
export async function searchMetadata(query) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  await sync();

  const sets = datasets.map((dataset) => ({
    ...dataset,
    itemType: 'Dataset',
    aliases: datasetAliases[dataset.id] ?? [],
    dataSteward: datasetGovernance[dataset.id]?.dataSteward,
    elementCount: datasetLinkedElements[dataset.id]?.length ?? 0,
    // For the quick look.
    governance: datasetGovernance[dataset.id] ?? null,
    linkedElements: dataElements
      .filter((element) => datasetLinkedElements[dataset.id]?.includes(element.id))
      .map(({ id, name, dataType, dataOwner, confidentialityLevel }) => ({ id, name, dataType, dataOwner, confidentialityLevel })),
  }));
  const elements = (await getDataElementsForForm()).map((element) => ({
    ...element,
    itemType: 'Data Element',
    usedInCount: datasets.filter((dataset) => datasetLinkedElements[dataset.id]?.includes(element.id)).length,
  }));

  return [...sets, ...elements]
    .map((item) => ({ item, match: matchOf(item, text) }))
    .filter(({ match }) => match)
    .sort((a, b) => a.match.rank - b.match.rank || nameOf(a.item).localeCompare(nameOf(b.item)))
    .map(({ item, match }) => ({ ...item, match: { field: match.field, alias: match.alias ?? null } }));
}

export async function getMetadataStats() {
  await sync();
  return {
    datasets: datasets.length,
    dataElements: dataElements.length,
    dataDomains: new Set(dataElements.map((element) => element.dataDomain)).size,
  };
}

// Editing what is already in the repository (PRD 6.2). An edit is kept like a submission, as a proposed version with
// `editOf` naming the repository record, and goes through approval in an Edit ticket. The repository record stays as
// it is until then.

// These three don't sync, so the copy of an approved edit (publish, run while syncing) can use them too.
const repositoryElement = (id) => elementsForForm().find((element) => element.id === id) ?? null;

/** A repository dataset as the Add Metadata form holds it. */
const datasetForm = (dataset) => {
  const repository = elementsForForm();
  return {
    ...pick(dataset, DATASET_FIELDS),
    aliases: datasetAliases[dataset.id] ?? [],
    elements: (datasetLinkedElements[dataset.id] ?? []).map((id) => repository.find((element) => element.id === id)).filter(Boolean),
  };
};

/** A repository data element with every field of the data element form, empty ones as the form starts them. */
const elementForm = (element) => ({
  ...Object.fromEntries(ELEMENT_FIELDS.map((field) => [field, field === 'aliases' ? [] : field === 'isPII' ? null : ''])),
  ...Object.fromEntries(ELEMENT_FIELDS.filter((field) => element[field] != null).map((field) => [field, element[field]])),
});

/** Refuses an edit `person` may not make, or one of a record that already has an edit waiting. */
const checkCanEdit = async (id, name, person) => {
  if (!(await canEditMetadata(person))) {
    throw new Error('Only data stewards, data owners and metadata specialists can edit metadata.');
  }
  const ticketId = (await getOpenEdits())[id];
  if (ticketId) throw new Error(`${name} already has changes waiting for approval in ${ticketId}.`);
};

/**
 * What the Configure Metadata pop-up needs to offer an edit (PRD 6.2): whether `person` may edit, the repository
 * datasets and data elements by name, and which of them already have an edit waiting ({ [id]: ticket id }).
 */
export async function getEditChoices(person) {
  await sync();
  const byName = (a, b) => a.name.localeCompare(b.name);
  return {
    canSubmit: await canSubmitMetadata(person),
    canEdit: await canEditMetadata(person),
    datasets: datasets.map(({ id, title, type, ownerDivision }) => ({ id, name: title, detail: `${type} · ${ownerDivision}` })).sort(byName),
    elements: dataElements.map(({ id, name, dataType, dataOwner }) => ({ id, name, detail: `${dataType} · ${dataOwner}` })).sort(byName),
    openEdits: await getOpenEdits(),
  };
}

/**
 * Whether `person` can start an edit of repository record `id` now: null if they can, otherwise { reason, ticketId }
 * where `ticketId` is the edit already waiting, if that is the reason.
 */
export async function getEditBlocker(id, person) {
  if (!(await canEditMetadata(person))) return { reason: 'role', ticketId: null };
  const ticketId = (await getOpenEdits())[id];
  return ticketId ? { reason: 'waiting', ticketId } : null;
}

/** A repository dataset ready to edit in the Add Metadata steps: { id, name, form }, or null if there is none. */
export async function getDatasetForEdit(id) {
  await sync();
  const dataset = datasets.find((item) => item.id === id);
  return dataset ? { id, name: dataset.title, form: datasetForm(dataset) } : null;
}

/** A repository data element ready to edit: { id, name, form, usedInDatasets }, or null if there is none. */
export async function getDataElementForEdit(id) {
  await sync();
  const element = repositoryElement(id);
  if (!element) return null;
  const usedIn = datasets.filter((dataset) => datasetLinkedElements[dataset.id]?.includes(id));
  return {
    id,
    name: element.name,
    form: elementForm(element),
    usedInDatasets: usedIn.map(({ id: datasetId, title }) => ({ id: datasetId, name: title })),
    // PRD AP-49: names it can't take, for the form to warn about before sending.
    takenNames: dataElements.filter((other) => other.id !== id).map(({ name }) => name),
  };
}

/**
 * Sends changes to repository dataset `datasetId` for approval, as `person` (PRD 6.2). Opens an Edit ticket for the
 * dataset, and one for any new data elements, exactly as Add Metadata does. Returns the ticket ids.
 */
export async function submitDatasetEdit({ datasetId, form }, person) {
  await sync();
  await loadDivisions();
  const dataset = datasets.find(({ id }) => id === datasetId);
  if (!dataset) throw new Error('This dataset is no longer in the repository.');
  await checkCanEdit(datasetId, dataset.title, person);
  if (form.elements.length === 0) throw new Error('A dataset needs at least one data element.');

  const before = datasetForm(dataset);
  const ids = (elements) => elements.map(({ id }) => id).join();
  if (!isChanged(before, form, DATASET_FIELDS) && ids(before.elements) === ids(form.elements)) {
    throw new Error('Nothing has changed yet. Change something before sending it for approval.');
  }

  const newElements = form.elements.filter((element) => element.isCustom);
  checkPicked(form.elements.filter((element) => !element.isCustom));
  checkNames(newElements.map(({ name }) => ({ name })));
  [form.ownerDivision, ...newElements.map(({ dataOwner }) => dataOwner)].forEach(approversOf);

  const proposed = { ...pick(form, DATASET_FIELDS), id: `ds-${nextNumber(submittedSets)}`, editOf: datasetId };
  submittedSets.push(proposed);
  const saved = newElements.map(saveNewElement);

  return createSubmissionTickets({
    type: 'Edit',
    submittedBy: person,
    submittedByDivision: (await getPerson(person))?.division ?? null,
    dataset: { id: proposed.id, editOf: datasetId, name: form.title, ...approversOf(form.ownerDivision) },
    existingElements: form.elements.filter((element) => !element.isCustom).map(({ id, name }) => ({ id, name })),
    newElements: saved.map(({ id, name, dataOwner }) => ({ elementId: id, name, ...approversOf(dataOwner) })),
  });
}

/**
 * Sends changes to repository data element `elementId` for approval, as `person` (PRD 6.2). The division that owns
 * it after the change approves it. Returns the ticket ids.
 */
export async function submitElementEdit({ elementId, form }, person) {
  await sync();
  await loadDivisions();
  const element = repositoryElement(elementId);
  if (!element) throw new Error('This data element is no longer in the repository.');
  await checkCanEdit(elementId, element.name, person);
  if (!isChanged(elementForm(element), form, ELEMENT_FIELDS)) {
    throw new Error('Nothing has changed yet. Change something before sending it for approval.');
  }
  checkNames([{ name: form.name, editOf: elementId }]);

  const approvers = approversOf(form.dataOwner);
  const proposed = saveNewElement(form);
  proposed.editOf = elementId;
  const ticketId = await createElementEditTicket({
    submittedBy: person,
    submittedByDivision: (await getPerson(person))?.division ?? null,
    element: { elementId: proposed.id, editOf: elementId, name: proposed.name, ...approvers },
  });
  return [ticketId];
}

/** The proposed version of a data element Edit ticket, for editing it again (PRD AP-34): { form, of, usedInDatasets }. */
export async function getElementEditForm({ elementId, of }) {
  await sync();
  const record = submitted.find(({ id }) => id === elementId);
  const original = await getDataElementForEdit(of);
  if (!record || !original) return null;
  return { form: elementForm(record), original, usedInDatasets: original.usedInDatasets };
}

/** Resubmits an edited data element Edit ticket as `person` (PRD AP-38). Returns { ids, revision }. */
export async function resubmitElementEdit({ ticketId, form }, person) {
  await sync();
  await loadDivisions();
  const edit = await getSubmissionForEdit(ticketId, person);
  const record = edit?.elementEdit && submitted.find(({ id }) => id === edit.elementEdit.elementId);
  if (!record) throw new Error("You can't edit this ticket. Reload it to see where it is.");
  checkNames([{ name: form.name, editOf: record.editOf }]);

  const approvers = approversOf(form.dataOwner);
  const changed = isChanged(record, form, ELEMENT_FIELDS);
  Object.assign(record, pick(form, ELEMENT_FIELDS), { dataSteward: approvers.steward });
  return resubmitElementEditTicket({ ticketId, element: { name: record.name, ...approvers, changed } }, person);
}

/**
 * What an Edit ticket changes, for its approvers (PRD 6.2). `edit` is the ticket's { kind, of, recordId }, and
 * `elements` a dataset ticket's data elements as { name, elementId }. Returns { name, href, fields, added, removed }:
 * each changed field as { label, before, after }, and for a dataset the names of the data elements it gains and
 * loses. Null if either version is gone.
 */
export async function getEditChanges(edit, elements = []) {
  await sync();
  if (edit.kind === 'dataset') {
    const dataset = datasets.find(({ id }) => id === edit.of);
    const proposed = submittedSets.find(({ id }) => id === edit.recordId);
    if (!dataset || !proposed) return null;
    // Once approved, the repository holds the change, so compare with the version it replaced.
    const before = proposed.before ?? datasetForm(dataset);
    const now = elements.map(({ elementId }) => elementId);
    return {
      name: dataset.title, // As the repository has it now: after approval, the changed one
      href: `/repository/dataset/${dataset.id}`,
      fields: fieldChanges(before, proposed, DATASET_FIELDS),
      added: elements.filter(({ elementId }) => !before.elements.some(({ id }) => id === elementId)).map(({ name }) => name),
      removed: before.elements.filter(({ id }) => !now.includes(id)).map(({ name }) => name),
    };
  }
  const element = repositoryElement(edit.of);
  const proposed = submitted.find(({ id }) => id === edit.recordId);
  if (!element || !proposed) return null;
  return {
    name: element.name,
    href: `/repository/element/${element.id}`,
    fields: fieldChanges(proposed.before ?? elementForm(element), proposed, ELEMENT_FIELDS),
    added: [],
    removed: [],
  };
}

// Approved tickets join the repository (PRD AP-28, AP-43). Everything the repository shows comes from the submission
// and its ticket: the fields from what the form said, Last Updated from the date the ticket was approved, and the
// governance panel from who submitted and approved it.

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
/** A ticket's ISO time as the repository shows dates, such as "15 Jan 2025". */
const repositoryDate = (iso) => dateFormat.format(new Date(iso));

/**
 * The governance panel of an approved record. An edit keeps who first submitted the record and when, and takes the
 * approvers of the edit, since they approved the version now shown.
 */
const governanceOf = (approval, record, previous) => ({
  ...(previous ?? {
    submittedBy: approval.submittedBy,
    submittedByDivision: approval.submittedByDivision,
    submittedDate: repositoryDate(approval.submittedAt),
  }),
  dataSteward: record.steward,
  dataOwnerName: record.owner,
  metadataSpecialist: record.specialist,
  approvedDate: repositoryDate(approval.approvedAt),
});

/** Puts a repository record in place: an edit replaces `editOf` and keeps its id, anything else is added. */
const putRecord = (list, id, fields) => {
  const existing = list.find((item) => item.id === id);
  if (existing) Object.assign(existing, fields);
  else list.push({ id, ...fields });
};

/**
 * Copies what an approved ticket covers into the repository (PRD AP-28, AP-43), once: `approval` is what the Approvals
 * module's getApprovedTickets gives for it. New datasets and data elements keep the id they were submitted under; an
 * approved edit replaces the repository record it changes, which keeps its own id.
 */
function publish(approval) {
  const lastUpdated = repositoryDate(approval.approvedAt);

  for (const record of approval.records) {
    const id = record.editOf ?? record.recordId;

    if (approval.kind === 'dataset') {
      const proposed = submittedSets.find((item) => item.id === record.recordId);
      if (!proposed || proposed.publishedAt) continue;
      const replaced = record.editOf && datasets.find((item) => item.id === id);
      // The version an edit replaced, so its ticket can still show what changed (AP-46).
      if (replaced) {
        const before = datasetForm(replaced);
        proposed.before = { ...before, elements: before.elements.map(({ id: elementId, name }) => ({ id: elementId, name })) };
      }
      const { aliases, ...fields } = pick(proposed, DATASET_FIELDS);
      putRecord(datasets, id, { ...fields, lastUpdated });
      datasetAliases[id] = aliases ?? [];
      datasetLinkedElements[id] = approval.elementIds;
      datasetGovernance[id] = governanceOf(approval, record, record.editOf && datasetGovernance[id]);
      proposed.publishedAt = approval.approvedAt;
      continue;
    }

    const proposed = submitted.find((item) => item.id === record.recordId);
    if (!proposed || proposed.publishedAt) continue;
    const replaced = record.editOf && repositoryElement(id);
    if (replaced) proposed.before = elementForm(replaced);
    const { dataProducer, ...fields } = pick(proposed, ELEMENT_FIELDS);
    OPERATIONAL_FIELDS.forEach((field) => delete fields[field]);
    putRecord(dataElements, id, { ...fields, lastUpdated });
    dataElementOperationalMetadata[id] = pick(proposed, OPERATIONAL_FIELDS);
    dataElementGovernance[id] = { ...governanceOf(approval, record, record.editOf && dataElementGovernance[id]), dataProducer };
    proposed.publishedAt = approval.approvedAt;
  }
}
