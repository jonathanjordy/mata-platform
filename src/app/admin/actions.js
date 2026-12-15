'use server';

import * as admin from '@/modules/admin';
import { handOverSteps, releaseTickets } from '@/modules/approvals';
import { getUsage } from '@/modules/business-metadata';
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

/** AD-4: a metadata specialist left the council (`leftCouncil` is their user id), so the tickets they took are released. */
const release = async (leftCouncil, person) => ({ released: leftCouncil ? (await releaseTickets(leftCouncil, person)).length : 0 });

/** Adds or changes a division. AD-3: steps waiting for a replaced steward or owner move to the new one. */
export async function saveDivision(input) {
  return attempt(async (person) => {
    const { handovers } = await admin.saveDivision(input, person);
    const moved = new Set();
    for (const handover of handovers) (await handOverSteps(handover, person)).forEach((id) => moved.add(id));
    return { moved: moved.size };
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

export async function setPersonActive(input) {
  return attempt(async (person) => release((await admin.setPersonActive(input, person)).leftCouncil, person));
}

export async function setRole(input) {
  return attempt(async (person) => release((await admin.setRole(input, person)).leftCouncil, person));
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
