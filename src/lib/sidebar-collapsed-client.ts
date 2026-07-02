"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "tbn-sidebar-collapsed";

const listeners = new Set<() => void>();

function readStored(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(onStoreChange: () => void) {
  listeners.add(onStoreChange);

  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) onStoreChange();
  };
  window.addEventListener("storage", onStorage);

  return () => {
    listeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setSidebarCollapsed(collapsed: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, collapsed ? "1" : "0");
  } catch {
    // Ignore storage failures (private mode, quota, etc.).
  }
  emit();
}

/**
 * Reads the persisted sidebar collapse preference, kept in sync across every
 * component that uses the hook (and across tabs via the storage event).
 */
export function useSidebarCollapsed(): {
  collapsed: boolean;
  toggle: () => void;
  setCollapsed: (collapsed: boolean) => void;
} {
  const collapsed = useSyncExternalStore(
    subscribe,
    readStored,
    () => false
  );

  const setCollapsed = useCallback((next: boolean) => {
    setSidebarCollapsed(next);
  }, []);

  const toggle = useCallback(() => {
    setSidebarCollapsed(!readStored());
  }, []);

  return { collapsed, toggle, setCollapsed };
}
