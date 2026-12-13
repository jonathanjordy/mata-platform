'use server';

import * as admin from '@/modules/admin';
import { handOverSteps, releaseTickets } from '@/modules/approvals';
import { getUsage } from '@/modules/business-metadata';
import { getCurrentUser } from '@/lib/currentUser';

// Each action returns { error } with a message for the page, or what it did. The Admin module refuses anyone who
// isn't a platform administrator (PRD AD-1).
const attempt = async (work) => {
  try {
    return (await work(await getCurrentUser())) ?? {};
  } catch (error) {
    return { error: error.message };
  }
};

/** How many records name a division or a list value, so the Admin module knows whether it is in use (AD-5). */
const divisionUsage = async (id) => {
  const division = id && (await admin.getDivisions()).find((each) => each.id === id);
  return division ? ((await getUsage()).divisions[division.name] ?? 0) : 0;
};
const valueUsage = async (list, id) => {
  const value = id && (await admin.getListValues())[list]?.find((each) => each.id === id);
  return value ? ((await getUsage())[list]?.[value.name] ?? 0) : 0;
};

/** AD-4: a metadata specialist left the council, so the tickets they took are released. */
const release = async (leftCouncil, person) => ({ released: leftCouncil ? (await releaseTickets(leftCouncil, person)).length : 0 });

/** Adds or changes a division. AD-3: steps waiting for a replaced steward or owner move to the new one. */
export async function saveDivision(input) {
  return attempt(async (person) => {
    const { handovers } = await admin.saveDivision(input, person, await divisionUsage(input.id));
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
  return attempt(async (person) => admin.saveListValue(input, person, await valueUsage(input.list, input.id)));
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
