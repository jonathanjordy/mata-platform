'use server';

import { submitDatasetEdit, submitElementEdit } from '@/modules/business-metadata';
import { getCurrentUser } from '@/lib/currentUser';

// Edits of repository records go for approval (PRD 6.2). Each returns { ids } or { error } with a message for the page.
const attempt = async (work) => {
  try {
    return { ids: await work(await getCurrentUser()) };
  } catch (error) {
    return { error: error.message };
  }
};

/** Sends changes to a repository dataset for approval. */
export async function sendDatasetEdit(datasetId, form) {
  return attempt((person) => submitDatasetEdit({ datasetId, form }, person));
}

/** Sends changes to a repository data element for approval. */
export async function sendElementEdit(elementId, form) {
  return attempt((person) => submitElementEdit({ elementId, form }, person));
}
