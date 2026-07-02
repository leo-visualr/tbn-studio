"use client";

import { useSyncExternalStore } from "react";

let currentVersion = "v3";
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function setContextSheetsVersion(version: string) {
  if (version === currentVersion) return;
  currentVersion = version;
  emit();
}

export function useContextSheetsVersion() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => currentVersion,
    () => currentVersion
  );
}

const generateListeners = new Set<() => void>();

export function requestGenerateVersion() {
  for (const listener of generateListeners) listener();
}

export function onGenerateVersion(listener: () => void) {
  generateListeners.add(listener);
  return () => {
    generateListeners.delete(listener);
  };
}
