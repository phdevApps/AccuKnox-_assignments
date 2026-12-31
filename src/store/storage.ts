import type { TextWidget } from '../types';

/** What the user changed on top of dashboard.json. Only this part is saved in the browser. */
export interface Changes {
  /** Widget id: on the dashboard or not. A widget without an entry follows the JSON. */
  visibility: Record<string, boolean>;
  /** Category id: the widgets the user created in it. */
  added: Record<string, TextWidget[]>;
}

const KEY = 'cnapp-dashboard';

export function loadChanges(): Changes {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Changes>;
    return { visibility: saved.visibility ?? {}, added: saved.added ?? {} };
  } catch {
    return { visibility: {}, added: {} };
  }
}

export function saveChanges(changes: Changes) {
  try {
    localStorage.setItem(KEY, JSON.stringify(changes));
  } catch {
    // Storage is full or blocked. The dashboard still works, it just isn't remembered.
  }
}
