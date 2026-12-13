'use client';

import { useState, useSyncExternalStore, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Bug } from 'lucide-react';
import { CURRENT_USER_COOKIE, DEFAULT_USER } from '@/lib/devUser';

const GROUPS = ['Platform administrators', 'Metadata specialists', 'Data stewards', 'Data owners', 'Other people'];

/** Everyone active, each once, grouped by their first role. */
const groupOf = (person) => {
  if (person.isPlatformAdministrator) return 'Platform administrators';
  if (person.isMetadataSpecialist) return 'Metadata specialists';
  if (person.stewardOf.length > 0) return 'Data stewards';
  if (person.ownerOf.length > 0) return 'Data owners';
  return 'Other people';
};

const noSubscription = () => () => {};

const readCookie = () => {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${CURRENT_USER_COOKIE}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : DEFAULT_USER;
};

/**
 * TEMPORARY. Picks who is "logged in" while GAMMA has no login, for building and debugging the platform. It is
 * meant to look out of place, so nobody mistakes it for a feature. Delete it when login is built.
 */
const DevUserSwitcher = ({ people: everyone, onSwitchUser }) => {
  const router = useRouter();
  // The cookie can only be read in the browser, so the server renders an empty choice first.
  const savedUser = useSyncExternalStore(noSubscription, readCookie, () => null);
  const [chosen, setChosen] = useState(null); // Picked here, shown before the page has refreshed
  const [isSwitching, startSwitching] = useTransition();
  const user = chosen ?? savedUser;

  const people = everyone.map((person) => ({ name: person.name, group: groupOf(person) }));
  if (user && !people.some(({ name }) => name === user)) people.push({ name: user, group: 'Other people' });

  const handleChange = (event) => {
    const name = event.target.value;
    setChosen(name);
    startSwitching(async () => {
      await onSwitchUser(name);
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
        value={user ?? ''}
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
              .map(({ name }) => (
                <option key={name} value={name}>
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
