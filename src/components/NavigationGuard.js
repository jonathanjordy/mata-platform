'use client';

import { createContext, useContext, useEffect, useEffectEvent, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// Lets a page ask before someone leaves it, for example to save a form they have not finished.

const GuardContext = createContext({ current: null });

export const NavigationGuardProvider = ({ children }) => {
  const guardRef = useRef(null); // The open page's way to handle a clicked link, if it has one
  return <GuardContext.Provider value={guardRef}>{children}</GuardContext.Provider>;
};

/** Use instead of `next/link` for links that can show on a guarded page. */
export const GuardedLink = ({ href, ...props }) => {
  const guardRef = useContext(GuardContext);
  return (
    <Link
      href={href}
      onNavigate={(event) => {
        if (!guardRef.current) return;
        event.preventDefault();
        guardRef.current(href);
      }}
      {...props}
    />
  );
};

/** Returns `guarded(run)`, for something else that leaves the page, such as signing out: the page can ask first. */
export const useGuarded = () => {
  const guardRef = useContext(GuardContext);
  return (run) => (guardRef.current ? guardRef.current(run) : run());
};

/**
 * While `active`, calls `onLeave(proceed)` when someone clicks a link or goes back; call `proceed` to let
 * them go. Closing or reloading the tab can only show the browser's own warning.
 *
 * Returns `leave(href)`, for buttons of the page that go somewhere else.
 */
export const useNavigationGuard = (active, onLeave) => {
  const guardRef = useContext(GuardContext);
  const router = useRouter();

  // The Back button can't be stopped, so a guarded page adds a copy of itself to the history:
  // going back then lands on the same page, where there is time to ask.
  const hasCopy = useRef(false);

  // `href` is where to go, or a function that leaves the page itself (useGuarded).
  const go = (href) => {
    if (typeof href === 'function') {
      hasCopy.current = false;
      href();
    } else if (hasCopy.current) {
      hasCopy.current = false;
      router.replace(href); // Over the copy, so Back does not have to pass this page twice
    } else {
      router.push(href);
    }
  };

  const leave = (href) => {
    if (active) onLeave(() => go(href));
    else go(href);
  };

  const handleLink = useEffectEvent(leave);

  const handleBack = useEffectEvent((path) => {
    if (!hasCopy.current || window.location.pathname !== path) return;
    if (!active) {
      hasCopy.current = false;
      window.history.back();
      return;
    }
    window.history.pushState(null, '');
    onLeave(() => {
      if (window.history.length <= 2) {
        go('/'); // The tab was opened on this page, so there is nothing to go back to
        return;
      }
      hasCopy.current = false;
      window.history.go(-2);
    });
  });

  useEffect(() => {
    const path = window.location.pathname;
    const onPopState = () => handleBack(path);
    guardRef.current = (href) => handleLink(href);
    window.addEventListener('popstate', onPopState);
    return () => {
      guardRef.current = null;
      window.removeEventListener('popstate', onPopState);
    };
  }, [guardRef]);

  useEffect(() => {
    if (!active) return;
    if (!hasCopy.current) {
      hasCopy.current = true;
      window.history.pushState(null, '');
    }
    const onBeforeUnload = (event) => {
      if (hasCopy.current) event.preventDefault(); // Not while someone is already leaving
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [active]);

  return leave;
};
