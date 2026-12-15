// Browser-local activity log for the Study Dashboard.
// Stored in localStorage only — never sent to a server, never synced.

import type { Mode } from "./types";

export interface Activity {
  id: string;
  tool: string;
  words: number;
  mode: Mode;
  time: number;
}

const KEY = "quiznova.activity.v1";
const MAX = 200;

export function getActivity(): Activity[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Activity[]) : [];
  } catch {
    return [];
  }
}

export function logActivity(tool: string, words: number, mode: Mode) {
  try {
    const list = getActivity();
    list.unshift({ id: Math.random().toString(36).slice(2), tool, words, mode, time: Date.now() });
    localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
  } catch {
    /* storage may be blocked (private mode) — the app still works */
  }
}

export function clearActivity() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const countWords = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);
