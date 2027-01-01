import type { CalendarYear } from './google';

/** Raise the number if the shape of what's saved changes, so old copies are ignored. */
const STORAGE_KEY = 'planner-calendar-1';

export interface SavedYear extends CalendarYear {
  /** When it came from Google, in milliseconds. */
  fetched: number;
}
export type SavedYears = Record<number, SavedYear>;

/** The last copy from Google, kept in this browser until the next refresh or sign-out. */
export function savedYears(calendarId: string): SavedYears {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    if (saved?.calendarId === calendarId) return saved.years;
  } catch {
    // Unreadable: fetch it again.
  }
  return {};
}

export function saveYears(calendarId: string, years: SavedYears): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ calendarId, years }));
  } catch {
    // Storage is full or switched off: the planner still works, but fetches every time.
  }
}

export function forgetYears(): void {
  localStorage.removeItem(STORAGE_KEY);
}
