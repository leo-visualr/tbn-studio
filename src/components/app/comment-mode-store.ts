"use client";

import { useSyncExternalStore } from "react";

import { CURRENT_USER } from "@/lib/data";

export interface PlacedComment {
  id: string;
  /** Pathname of the page where the comment was placed. */
  path: string;
  /** Position relative to the document (page), not the viewport. */
  x: number;
  y: number;
  target: string;
  body: string;
  author: string;
  initials: string;
  createdAt: number;
}

let active = false;
let comments: PlacedComment[] = [];

const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function setCommentMode(next: boolean) {
  if (next === active) return;
  active = next;
  emit();
}

export function toggleCommentMode() {
  active = !active;
  emit();
}

export function useCommentMode() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => active,
    () => false
  );
}

export function addComment(input: {
  x: number;
  y: number;
  target: string;
  body: string;
}) {
  const comment: PlacedComment = {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    path: typeof window !== "undefined" ? window.location.pathname : "",
    x: input.x,
    y: input.y,
    target: input.target,
    body: input.body,
    author: CURRENT_USER.name,
    initials: CURRENT_USER.initials,
    createdAt: Date.now(),
  };
  comments = [...comments, comment];
  emit();
  return comment;
}

export function removeComment(id: string) {
  comments = comments.filter((c) => c.id !== id);
  emit();
}

const EMPTY: PlacedComment[] = [];

export function useComments() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => comments,
    () => EMPTY
  );
}
