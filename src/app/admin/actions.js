'use server';

import * as admin from '@/modules/admin';
import { handOverSteps, releaseTickets } from '@/modules/approvals';
import {
  addBulkUpload as addFileToRepository,
  addManualEntry as addToRepository,
  archiveRecord,
  deleteArchivedRecord,
  getUsage,
  previewBulkUpload as previewFile,
  saveDirectEdit,
  unarchiveRecord,
} from '@/modules/business-metadata';
import { unlinkMetadata } from '@/modules/catalog';
import { getCurrentUser } from '@/app/currentUser';

// Each action returns { error } with a message for the page, or what it did. The Admin module refuses anyone who
// isn't a platform administrator (PRD AD-1).
const attempt = async (work) => {
  try {
    return (await work(await getCurrentUser())) ?? {};
  } catch (error) {
    return { error: error.message };
  }
};

/** How many records use a division or a list value, so the Admin module knows whether it is in use (AD-5). */
const divisionUsage = async (id) => (id ? ((await getUsage()).divisions[String(id)] ?? 0) : 0);
const valueUsage = async (list, id) => (id ? ((await getUsage())[list]?.[String(id)] ?? 0) : 0);

// A change of roles also changes tickets. The Admin module opens the transaction and passes its `db` to the Approvals
// function given here, so both are saved together or not at all.

/** AD-4: releases the tickets a metadata specialist took, when they leave the council. */
const releaseAs = (person) => (specialistId, db) => releaseTickets(specialistId, person, db);

/** Adds or changes a division. AD-3: steps waiting for a replaced steward or owner move to the new one. */
export async function saveDivision(input) {
  return attempt(async (person) => {
    const { moved } = await admin.saveDivision(input, person, (change, db) => handOverSteps(change, person, db));
    return { moved };
  });
}

export async function setDivisionHidden(input) {
  return attempt((person) => admin.setDivisionHidden(input, person));
}

export async function deleteDivision(input) {
  return attempt(async (person) => admin.deleteDivision(input, person, await divisionUsage(input.id)));
}

export async function savePerson(input) {
  return attempt((person) => admin.savePerson(input, person));
}

export async function resetPassword(input) {
  return attempt((person) => admin.resetPassword(input, person));
}

export async function setPersonActive(input) {
  return attempt((person) => admin.setPersonActive(input, person, releaseAs(person)));
}

export async function setRole(input) {
  return attempt((person) => admin.setRole(input, person, releaseAs(person)));
}

export async function saveListValue(input) {
  return attempt((person) => admin.saveListValue(input, person));
}

export async function setListOrder(input) {
  return attempt((person) => admin.setListOrder(input, person));
}

export async function setListValueHidden(input) {
  return attempt((person) => admin.setListValueHidden(input, person));
}

export async function deleteListValue(input) {
  return attempt(async (person) => admin.deleteListValue(input, person, await valueUsage(input.list, input.id)));
}

/** Manual Entry: adds { kind, form } to the repository without approval (PRD AP-51). Returns { id, ticketIds }. */
export async function addManualEntry(input) {
  return attempt((person) => addToRepository(input, person));
}

/**
 * Edit Metadata: saves { kind, id, form }, a platform administrator's changes to a repository record, without approval
 * (PRD AP-53). Returns { id, ticketIds }, the tickets being those of any new data elements a dataset gained.
 */
export async function saveMetadataEdit(input) {
  return attempt((person) => saveDirectEdit(input, person));
}

/** Archive Metadata: takes { kind, id } out of use (PRD AP-54). Returns { id, name }. */
export async function archiveMetadata(input) {
  return attempt((person) => archiveRecord(input, person));
}

/** Archive Metadata: brings archived { kind, id } back into use (AP-54). Returns { id, name }. */
export async function unarchiveMetadata(input) {
  return attempt((person) => unarchiveRecord(input, person));
}

/**
 * Archive Metadata: deletes archived { kind, id } for good, once `confirmName` is its full name (AP-54). The catalog
 * drops its links to it in the same transaction. Returns { name, emptied }.
 */
export async function deleteMetadata(input) {
  return attempt((person) => deleteArchivedRecord(input, person, unlinkMetadata));
}

/** The bytes of the file in a bulk upload's form data. */
const uploadedFile = async (formData) => {
  const file = formData.get('file');
  if (!(file instanceof Blob)) throw new Error('Choose a file to upload.');
  return file.arrayBuffer();
};

/** Bulk upload: what the file in `formData` would add, and what is wrong with it. Saves nothing. */
export async function previewBulkUpload(formData) {
  return attempt(async (person) => previewFile(await uploadedFile(formData), person));
}

/** Bulk upload: adds everything in the file without approval (PRD AP-51). Returns { datasets, elements, ticketIds }. */
export async function addBulkUpload(formData) {
  return attempt(async (person) => addFileToRepository(await uploadedFile(formData), person));
}
