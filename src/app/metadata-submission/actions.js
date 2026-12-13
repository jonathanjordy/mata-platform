'use server';

import { submitMetadata } from '@/modules/business-metadata';
import { getCurrentUser } from '@/lib/currentUser';

/**
 * Sends the form for approval as the person using GAMMA. Returns { ids }, the ticket ids, or { error } with a message
 * for the page, such as a data element name already in the repository (PRD AP-49).
 */
export async function submitMetadataForm(form) {
  try {
    return { ids: await submitMetadata(form, await getCurrentUser()) };
  } catch (error) {
    return { error: error.message };
  }
}
