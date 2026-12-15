'use server';

import { deleteDraft, restoreDraft, saveDraft, submitMetadata } from '@/modules/business-metadata';
import { getCurrentUser } from '@/app/currentUser';

// Each action returns what it did, or { error } with a message for the page.
const attempt = async (work) => {
  try {
    return await work(await getCurrentUser());
  } catch (error) {
    return { error: error.message };
  }
};

/**
 * Sends the form for approval as the person using Mata. Returns { ids }, the ticket ids, or { error } with a message
 * for the page, such as a data element name already in the repository (PRD AP-49).
 */
export async function submitMetadataForm(form) {
  return attempt(async (person) => ({ ids: await submitMetadata(form, person) }));
}

/** Saves a draft of the form (PRD 6.3): { id, step, reached, form }. Returns { draft }, as saved. */
export async function saveFormDraft(draft) {
  return attempt(async (person) => ({ draft: await saveDraft(draft, person) }));
}

/** Puts back a draft deleted a moment ago. Returns { draft }, with a new id. */
export async function restoreFormDraft(draft) {
  return attempt(async (person) => ({ draft: await restoreDraft(draft, person) }));
}

/** Deletes a draft. Returns {}. */
export async function deleteFormDraft(id) {
  return attempt(async (person) => {
    await deleteDraft(id, person);
    return {};
  });
}
