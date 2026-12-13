import 'server-only';
import { sampleStore } from '@/lib/sampleStore';
import { divisions as seedDivisions, listValues as seedValues, people as seedPeople } from './mockData';

// The Admin module's public functions: the divisions, people, roles and lists the rest of GAMMA is set up with.
// The rules are in section 6.8 of docs/PRD.md; comments name them as AD-1, AD-2 and so on.

// Kept in memory until there is a database. Reloading a page brings back the sample settings, so nothing done
// while trying GAMMA out is kept (see sampleStore).
const divisionStore = sampleStore('gammaDivisions', seedDivisions);
const peopleStore = sampleStore('gammaPeople', seedPeople);
const valueStore = sampleStore('gammaListValues', seedValues);
const divisions = divisionStore.data;
const people = peopleStore.data;
const values = valueStore.data;
const sync = () => Promise.all([divisionStore.sync(), peopleStore.sync(), valueStore.sync()]);

const LISTS = ['dataDomains', 'dataTypes', 'datasetTypes', 'confidentialityLevels', 'elementCategories'];
const ROLES = {
  metadataSpecialist: 'isMetadataSpecialist',
  catalogAdministrator: 'isCatalogAdministrator',
  platformAdministrator: 'isPlatformAdministrator',
};

const byName = (a, b) => a.name.localeCompare(b.name);
const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const personById = (id) => people.find((candidate) => candidate.id === id);
const nameOf = (id) => personById(id)?.name ?? null;
const findDivision = (id) => divisions.find((candidate) => candidate.id === id);
const valuesOf = (list) => values.filter((value) => value.list === list);
const nextId = (records, prefix) =>
  `${prefix}-${Math.max(0, ...records.map(({ id }) => Number(id.split('-').pop()) || 0)) + 1}`;

const required = (text, what) => {
  if (!text?.trim()) throw new Error(`Enter ${what}.`);
  return text.trim();
};

/** AD-1: only an active platform administrator changes settings. */
const requireAdministrator = (name) => {
  const person = people.find((candidate) => candidate.name === name && candidate.active);
  if (!person?.isPlatformAdministrator) throw new Error('Only platform administrators can change these settings.');
};

// Any division that isn't hidden can own data (AD-5). One without a data steward or data owner skips that approval
// step, and goes to the metadata specialist when it has neither (PRD AP-48).
const canOwnData = (division) => !division.hidden;

const divisionView = (division) => ({
  id: division.id,
  name: division.name,
  dataSteward: nameOf(division.dataSteward),
  dataStewardId: division.dataSteward,
  dataOwner: nameOf(division.dataOwner),
  dataOwnerId: division.dataOwner,
  hidden: division.hidden,
  canOwnData: canOwnData(division),
  people: people.filter((person) => person.division === division.id && person.active).length,
});

const personView = (person) => ({
  id: person.id,
  name: person.name,
  divisionId: person.division,
  division: findDivision(person.division)?.name ?? null,
  active: person.active,
  isMetadataSpecialist: person.isMetadataSpecialist,
  isCatalogAdministrator: person.isCatalogAdministrator,
  isPlatformAdministrator: person.isPlatformAdministrator,
  stewardOf: divisions.filter((division) => division.dataSteward === person.id).map(({ name }) => name).sort(),
  ownerOf: divisions.filter((division) => division.dataOwner === person.id).map(({ name }) => name).sort(),
});

/** Every division, by name, with its data steward and data owner. Hidden ones are included and marked. */
export async function getDivisions() {
  await sync();
  return [...divisions].sort(byName).map(divisionView);
}

/** Everyone, by name, with their division and every role they hold. Deactivated people are included and marked. */
export async function getPeople() {
  await sync();
  return [...people].sort(byName).map(personView);
}

/** One person by name, as getPeople describes them, or null. */
export async function getPerson(name) {
  await sync();
  const person = people.find((candidate) => candidate.name === name);
  return person ? personView(person) : null;
}

/** The names of the metadata specialist council's active members. */
export async function getMetadataSpecialists() {
  await sync();
  return people.filter((person) => person.active && person.isMetadataSpecialist).map(({ name }) => name);
}

/** Whether `name` may open the Admin Panel (AD-1). */
export async function isPlatformAdministrator(name) {
  await sync();
  return people.some((person) => person.name === name && person.active && person.isPlatformAdministrator);
}

/**
 * Whether `name` may add metadata through Add Metadata, and resubmit what they sent (PRD 4.1, `metadata.submit`): the
 * same people who may edit it.
 */
export async function canSubmitMetadata(name) {
  return canEditMetadata(name);
}

/**
 * Whether `name` may edit approved datasets and data elements (PRD 6.2): the data steward or data owner of any
 * division, or a metadata specialist. It becomes the `metadata.edit` permission (PRD 4.1).
 */
export async function canEditMetadata(name) {
  await sync();
  const person = people.find((candidate) => candidate.name === name);
  if (!person?.active) return false;
  return person.isMetadataSpecialist || divisions.some(({ dataSteward, dataOwner }) => [dataSteward, dataOwner].includes(person.id));
}

/** Every list people pick from, each in its order, hidden values included and marked. */
export async function getListValues() {
  await sync();
  return Object.fromEntries(
    LISTS.map((list) => [list, valuesOf(list).map(({ id, name, label, description, hidden }) => ({ id, name, label, description, hidden }))]),
  );
}

/**
 * What forms offer: each list's visible values, in order (AD-5). Confidentiality levels carry their name too, such as
 * "C4 · Restricted", so submitters know which to pick.
 */
export async function getFormOptions() {
  await sync();
  const visible = (list) => valuesOf(list).filter((value) => !value.hidden);
  return {
    ...Object.fromEntries(LISTS.map((list) => [list, visible(list).map(({ name }) => name)])),
    confidentialityLevels: visible('confidentialityLevels').map(({ name, label }) => ({ value: name, label: `${name} · ${label}` })),
  };
}

/**
 * Adds a division, or changes one. `dataSteward` and `dataOwner` are person ids. `usedBy` counts the records that
 * name it: on sample data a name can only change while nothing uses it (AD-7 needs the database). Returns the role
 * changes, so waiting approval steps can move to the new person (AD-3).
 */
export async function saveDivision({ id, name, dataSteward, dataOwner }, actor, usedBy = 0) {
  await sync();
  requireAdministrator(actor);
  const newName = required(name, 'a name for the division');
  if (divisions.some((division) => division.id !== id && sameName(division.name, newName))) {
    throw new Error(`There is already a division called ${newName}.`);
  }
  for (const personId of [dataSteward, dataOwner].filter(Boolean)) {
    if (!personById(personId)?.active) throw new Error('Choose someone who is active.');
  }

  const division = id ? findDivision(id) : null;
  if (id && !division) throw new Error('This division no longer exists.');
  if (!division) {
    const added = { id: nextId(divisions, 'div'), name: newName, dataSteward: dataSteward || null, dataOwner: dataOwner || null, hidden: false };
    divisions.push(added);
    return { id: added.id, handovers: [] };
  }

  if (newName !== division.name && usedBy > 0) throw new Error(`${division.name} is in use, so its name can't change yet.`);
  // AD-2: a role can be handed to someone else, not left empty, so waiting steps always have someone.
  if ((division.dataSteward && !dataSteward) || (division.dataOwner && !dataOwner)) {
    throw new Error('A data steward or data owner can be replaced, not removed. Hide the division to stop it owning data.');
  }

  const handovers = [
    ['steward', division.dataSteward, dataSteward || null],
    ['owner', division.dataOwner, dataOwner || null],
  ]
    .filter(([, from, to]) => from && from !== to)
    .map(([role, from, to]) => ({ division: division.name, role, from: nameOf(from), to: nameOf(to) }));
  Object.assign(division, { name: newName, dataSteward: dataSteward || null, dataOwner: dataOwner || null });
  return { id: division.id, handovers };
}

/** AD-5: a hidden division can't be picked for anything new, but records keep showing it. */
export async function setDivisionHidden({ id, hidden }, actor) {
  await sync();
  requireAdministrator(actor);
  const division = findDivision(id);
  if (!division) throw new Error('This division no longer exists.');
  division.hidden = Boolean(hidden);
}

/** AD-5: only a division nothing uses can be deleted. `usedBy` counts the records that name it. */
export async function deleteDivision({ id }, actor, usedBy = 0) {
  await sync();
  requireAdministrator(actor);
  const division = findDivision(id);
  if (!division) throw new Error('This division no longer exists.');
  const members = people.filter((person) => person.division === id).length;
  if (usedBy > 0 || members > 0) throw new Error(`${division.name} is in use, so it can only be hidden.`);
  divisions.splice(divisions.indexOf(division), 1);
}

/** Adds a person, or moves one to another division. On sample data a name is fixed once added (AD-7). */
export async function savePerson({ id, name, divisionId }, actor) {
  await sync();
  requireAdministrator(actor);
  const division = findDivision(divisionId);
  if (!division) throw new Error('Choose a division.');

  if (id) {
    const person = personById(id);
    if (!person) throw new Error('This person no longer exists.');
    if (division.hidden && person.division !== divisionId) throw new Error(`${division.name} is hidden. Choose another division.`);
    person.division = divisionId;
    return { id };
  }

  const newName = required(name, 'their name');
  if (people.some((person) => sameName(person.name, newName))) throw new Error(`${newName} is already in GAMMA.`);
  if (division.hidden) throw new Error(`${division.name} is hidden. Choose another division.`);
  const added = { id: nextId(people, 'p'), name: newName, division: divisionId, active: true };
  Object.values(ROLES).forEach((flag) => (added[flag] = false));
  people.push(added);
  return { id: added.id };
}

const assertRoleCanLose = (person, flag) => {
  const others = people.filter((other) => other.id !== person.id && other.active && other[flag]);
  if (flag === 'isPlatformAdministrator' && others.length === 0) {
    throw new Error('GAMMA needs at least one platform administrator.'); // AD-1
  }
  if (flag === 'isMetadataSpecialist' && others.length === 0) {
    throw new Error('The metadata specialist council needs at least one member.'); // AD-4
  }
};

/**
 * AD-6: deactivates or reactivates a person. Deactivating takes them off every council and group; it is refused while
 * they are a division's data steward or data owner. Returns `leftCouncil` when they were a metadata specialist, so the
 * tickets they took can be released (AD-4).
 */
export async function setPersonActive({ id, active }, actor) {
  await sync();
  requireAdministrator(actor);
  const person = personById(id);
  if (!person) throw new Error('This person no longer exists.');
  if (active) {
    person.active = true;
    return { leftCouncil: null };
  }
  if (person.name === actor) throw new Error('You can’t deactivate yourself.');
  const roles = divisions.filter((division) => [division.dataSteward, division.dataOwner].includes(id));
  if (roles.length > 0) {
    throw new Error(`${person.name} looks after ${roles.map(({ name }) => name).join(', ')}. Choose someone else for that role first.`);
  }
  Object.values(ROLES).forEach((flag) => person[flag] && assertRoleCanLose(person, flag));
  const wasSpecialist = person.isMetadataSpecialist;
  Object.values(ROLES).forEach((flag) => (person[flag] = false));
  person.active = false;
  return { leftCouncil: wasSpecialist ? person.name : null };
}

/**
 * Adds a person to a role's members, or takes them off. `role` is metadataSpecialist, catalogAdministrator or
 * platformAdministrator. Returns `leftCouncil` when a metadata specialist left, so their tickets can be released (AD-4).
 */
export async function setRole({ personId, role, member }, actor) {
  await sync();
  requireAdministrator(actor);
  const flag = ROLES[role];
  const person = personById(personId);
  if (!flag) throw new Error('This role doesn’t exist.');
  if (!person) throw new Error('This person no longer exists.');
  if (member) {
    if (!person.active) throw new Error(`${person.name} is deactivated.`);
    person[flag] = true;
    return { leftCouncil: null };
  }
  if (!person[flag]) return { leftCouncil: null };
  if (flag === 'isPlatformAdministrator' && person.name === actor) {
    throw new Error('You can’t remove yourself. Another platform administrator has to.');
  }
  assertRoleCanLose(person, flag);
  person[flag] = false;
  return { leftCouncil: flag === 'isMetadataSpecialist' ? person.name : null };
}

const findValue = (list, id) => {
  if (!LISTS.includes(list)) throw new Error('This list doesn’t exist.');
  const value = valuesOf(list).find((candidate) => candidate.id === id);
  if (id && !value) throw new Error('This value no longer exists.');
  return value;
};

/**
 * Adds a value to a list, or changes one. `usedBy` counts the records that use it: on sample data its name can only
 * change while nothing uses it (AD-7 needs the database). There are always four confidentiality levels (AD-8).
 */
export async function saveListValue({ list, id, name, label, description }, actor, usedBy = 0) {
  await sync();
  requireAdministrator(actor);
  const value = findValue(list, id);
  const isLevel = list === 'confidentialityLevels';
  const newName = required(name, 'a name');
  if (valuesOf(list).some((other) => other.id !== id && sameName(other.name, newName))) {
    throw new Error(`${newName} is already in this list.`);
  }
  const fields = { name: newName, description: description?.trim() ?? '', ...(isLevel && { label: required(label, 'what the level is called') }) };

  if (!value) {
    if (isLevel) throw new Error('A new confidentiality level needs a new badge color in the design system first.');
    const prefix = seedValues.find((seed) => seed.list === list).id.split('-')[0];
    values.push({ list, id: nextId(values.filter((other) => other.list === list), prefix), hidden: false, ...fields });
    return;
  }
  if (newName !== value.name && usedBy > 0) throw new Error(`${value.name} is in use, so its name can't change yet.`);
  Object.assign(value, fields);
}

/** Puts a list in a new order, which is the order forms offer it in. `ids` names every value of the list once. */
export async function setListOrder({ list, ids }, actor) {
  await sync();
  requireAdministrator(actor);
  findValue(list);
  const current = valuesOf(list);
  const ordered = ids.map((id) => current.find((value) => value.id === id));
  if (ordered.length !== current.length || new Set(ids).size !== ids.length || ordered.some((value) => !value)) {
    throw new Error('The list changed while you were moving it. Try again.');
  }
  values.splice(0, values.length, ...values.filter((value) => value.list !== list), ...ordered);
}

/** AD-5: a hidden value disappears from new picks but still shows on the records that have it. */
export async function setListValueHidden({ list, id, hidden }, actor) {
  await sync();
  requireAdministrator(actor);
  const value = findValue(list, id);
  if (hidden && valuesOf(list).filter((other) => !other.hidden && other.id !== id).length === 0) {
    throw new Error('A list needs at least one value people can pick.');
  }
  value.hidden = Boolean(hidden);
}

/** AD-5: only a value nothing uses can be deleted. `usedBy` counts the records that use it. */
export async function deleteListValue({ list, id }, actor, usedBy = 0) {
  await sync();
  requireAdministrator(actor);
  const value = findValue(list, id);
  if (list === 'confidentialityLevels') throw new Error('There are always four confidentiality levels.');
  if (usedBy > 0) throw new Error(`${value.name} is in use, so it can only be hidden.`);
  if (!value.hidden && valuesOf(list).filter((other) => !other.hidden).length === 1) {
    throw new Error('A list needs at least one value people can pick.');
  }
  values.splice(values.indexOf(value), 1);
}
