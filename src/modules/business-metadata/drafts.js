'use client';

import { useSyncExternalStore } from 'react';

// Unfinished Add Metadata forms. They stay in this browser until GAMMA has a database and login,
// so this is the only file that has to change when they move to the server.
// A draft is { id, savedAt, step, reached, form }.

const storageKey = 'gamma.metadata-drafts';
const noDrafts = [];
const listeners = new Set();

let lastRead = { text: null, drafts: noDrafts };

const parse = (text) => {
  try {
    const drafts = JSON.parse(text);
    return Array.isArray(drafts) ? drafts : noDrafts;
  } catch {
    return noDrafts;
  }
};

const readDrafts = () => {
  let text = null;
  try {
    text = window.localStorage.getItem(storageKey);
  } catch {
    // The browser blocks storage, so there are no drafts.
  }
  if (text !== lastRead.text) lastRead = { text, drafts: parse(text) };
  return lastRead.drafts;
};

/** Throws if the browser blocks storage or has run out of room. */
const writeDrafts = (drafts) => {
  window.localStorage.setItem(storageKey, JSON.stringify(drafts));
  listeners.forEach((listener) => listener());
};

const subscribe = (listener) => {
  listeners.add(listener);
  window.addEventListener('storage', listener); // Drafts saved in another tab
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

/** Every saved draft, newest first. */
export const useDrafts = () => useSyncExternalStore(subscribe, readDrafts, () => noDrafts);

/** Saves a draft, replacing the one with the same id. Without an id it is a new one. */
export const saveDraft = ({ id = `draft-${Date.now()}`, savedAt = Date.now(), ...work }) => {
  const others = readDrafts().filter((draft) => draft.id !== id);
  writeDrafts([...others, { id, savedAt, ...work }].sort((a, b) => b.savedAt - a.savedAt));
};

export const deleteDraft = (id) => writeDrafts(readDrafts().filter((draft) => draft.id !== id));

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** When a draft was last saved, such as "11 Dec 2026, 14:30". */
export const formatSavedAt = (draft) => dateFormat.format(draft.savedAt);
