"use client";

const openListeners = new Set<() => void>();

/** Request the activity agent panel to open (expanded) and focus the composer. */
export function openActivityAgent() {
  for (const listener of openListeners) listener();
}

export function onOpenActivityAgent(listener: () => void) {
  openListeners.add(listener);
  return () => {
    openListeners.delete(listener);
  };
}
