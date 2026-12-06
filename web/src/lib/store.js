"use client";

import { useSyncExternalStore } from "react";

// Tiny localStorage-backed store. Reads are cached so useSyncExternalStore
// gets a stable snapshot; writes notify every subscriber in this tab, and the
// `storage` event keeps other tabs in sync.

const cache = new Map();
const listeners = new Set();

export function readJSON(key, fallback) {
  if (typeof window === "undefined" || !key) return fallback;
  if (!cache.has(key)) {
    let value = fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) value = JSON.parse(raw);
    } catch {
      value = fallback;
    }
    cache.set(key, value);
  }
  return cache.get(key);
}

export function writeJSON(key, value) {
  if (typeof window === "undefined" || !key) return;
  cache.set(key, value);
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // storage full or blocked: keep the in-memory value
  }
  listeners.forEach((l) => l());
}

export function updateJSON(key, fallback, updater) {
  writeJSON(key, updater(readJSON(key, fallback)));
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (e) => {
    if (e.key) cache.delete(e.key);
    else cache.clear();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** `fallback` must be a stable reference (module-level constant). */
export function useStored(key, fallback) {
  return useSyncExternalStore(
    subscribe,
    () => readJSON(key, fallback),
    () => fallback
  );
}

const noop = () => () => {};

/** false during server render / prerender, true in the browser. */
export function useMounted() {
  return useSyncExternalStore(noop, () => true, () => false);
}
