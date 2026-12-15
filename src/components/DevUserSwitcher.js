'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bug } from 'lucide-react';

const GROUPS = ['Platform administrators', 'Metadata specialists', 'Data stewards', 'Data owners', 'Other people'];

/** Everyone active, each once, grouped by their first role. */
const groupOf = (person) => {
  if (person.isPlatformAdministrator) return 'Platform administrators';
  if (person.isMetadataSpecialist) return 'Metadata specialists';
  if (person.stewardOf.length > 0) return 'Data stewards';
  if (person.ownerOf.length > 0) return 'Data owners';
  return 'Other people';
};

/**
 * TEMPORARY. Picks who is "logged in" while Mata has no login, for building and debugging the platform. It is
 * meant to look out of place, so nobody mistakes it for a feature. Delete it when login is built. `people` are the
 * active people, plus the current user if they were deactivated; `currentUserId` is who is using Mata now.
 */
const DevUserSwitcher = ({ people: everyone, currentUserId, onSwitchUser }) => {
  const router = useRouter();
  const [chosen, setChosen] = useState(null); // Picked here, shown before the page has refreshed
  const [isSwitching, startSwitching] = useTransition();
  const user = chosen ?? currentUserId ?? '';

  const people = everyone.map((person) => ({ id: person.id, name: person.name, group: groupOf(person) }));

  const handleChange = (event) => {
    const id = event.target.value;
    setChosen(id);
    startSwitching(async () => {
      await onSwitchUser(id);
      router.refresh();
    });
  };

  return (
    <div
      className="flex items-center gap-2 px-2 py-1 bg-yellow-300 border-2 border-dashed border-black font-mono text-xs text-black"
      title="Temporary: there is no login yet. Pick who you are to build and test the approval flow."
      data-testid="dev-user-switcher"
    >
      <Bug className="w-4 h-4 shrink-0" aria-hidden="true" />
      <label htmlFor="dev-user-select" className="hidden sm:inline whitespace-nowrap">
        DEV ONLY · logged in as:
      </label>
      <select
        id="dev-user-select"
        value={user}
        onChange={handleChange}
        disabled={!user || isSwitching}
        aria-label="Temporary: logged in as"
        className="max-w-36 sm:max-w-none bg-white border border-black font-mono text-xs text-black"
        data-testid="dev-user-select"
      >
        {!user && <option value="">…</option>}
        {GROUPS.map((group) => (
          <optgroup key={group} label={group}>
            {people
              .filter((person) => person.group === group)
              .map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </div>
  );
};

export default DevUserSwitcher;
