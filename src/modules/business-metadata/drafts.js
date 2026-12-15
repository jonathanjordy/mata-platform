'use client';

import { useState } from 'react';

// Unfinished Add Metadata forms (PRD 6.3), kept on the server for the person who saved them. The page passes the
// person's drafts and the server actions that change them; this keeps the list in step while the form is open.
// A draft is { id, savedAt, step, reached, form }, with `savedAt` an ISO time.

const NO_DRAFTS = [];
const newestFirst = (drafts) => [...drafts].sort((a, b) => b.savedAt.localeCompare(a.savedAt));

/** Unwraps what a server action returned, which is { error } when it didn't work. */
const unwrap = (result) => {
  if (!result || result.error) throw new Error(result?.error ?? 'The draft could not be saved.');
  return result;
};

/**
 * The person's drafts, newest first, with `save`, `remove` and `restore`, each of which throws if the server refuses.
 * `actions` is { save, remove, restore }, the server actions. When the page is loaded again with another list, such as
 * after switching user, that list replaces this one.
 */
export const useDrafts = (initialDrafts = NO_DRAFTS, actions = null) => {
  const [state, setState] = useState({ from: initialDrafts, drafts: newestFirst(initialDrafts) });
  if (state.from !== initialDrafts) setState({ from: initialDrafts, drafts: newestFirst(initialDrafts) });

  const update = (change) => setState((current) => ({ ...current, drafts: newestFirst(change(current.drafts)) }));
  const putIn = (draft) => update((drafts) => [draft, ...drafts.filter(({ id }) => id !== draft.id)]);

  return {
    drafts: state.drafts,
    /** Saves `work` ({ id, step, reached, form }); without an id it is a new draft. Returns the draft as saved. */
    save: async (work) => {
      const { draft } = unwrap(await actions.save(work));
      putIn(draft);
      return draft;
    },
    remove: async (id) => {
      unwrap(await actions.remove(id));
      update((drafts) => drafts.filter((draft) => draft.id !== id));
    },
    /** Puts back a draft deleted a moment ago. Returns it, with its new id. */
    restore: async (deleted) => {
      const { draft } = unwrap(await actions.restore(deleted));
      putIn(draft);
      return draft;
    },
  };
};

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

/** When a draft was last saved, such as "11 Dec 2026, 14:30". */
export const formatSavedAt = (draft) => dateFormat.format(new Date(draft.savedAt));
