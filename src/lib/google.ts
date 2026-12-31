import { addDays } from './dates';
import type { Colour, PlannerEvent } from './types';

const TIME_ZONE = 'Europe/London';

interface GoogleTime { date?: string; dateTime?: string }
export interface GoogleEvent {
  id: string;
  status?: string;
  summary?: string;
  description?: string;
  location?: string;
  colorId?: string;
  htmlLink?: string;
  start?: GoogleTime;
  end?: GoogleTime;
}

export type Problem = 'expired' | 'no-access' | 'api-off' | 'failed';
export class CalendarError extends Error {
  constructor(readonly problem: Problem) {
    super(problem);
  }
}

/** Google's event colours, matched to the planner's. */
const GOOGLE_COLOURS: Record<string, Colour> = {
  1: 'violet', 2: 'green', 3: 'plum', 4: 'crimson', 5: 'amber', 6: 'rust',
  7: 'teal', 8: 'teal', 9: 'violet', 10: 'green', 11: 'crimson',
};
const PALETTE: Colour[] = ['crimson', 'teal', 'green', 'violet', 'amber', 'plum', 'rust'];

/** Events with no colour of their own get one from their title, so repeats always match. */
function colourFor(event: GoogleEvent, title: string): Colour {
  const chosen = event.colorId && GOOGLE_COLOURS[event.colorId];
  if (chosen) return chosen;
  if (/bank holiday/i.test(title)) return 'teal';
  let hash = 0;
  for (const char of title.trim().toLowerCase()) hash = (hash * 31 + char.codePointAt(0)!) >>> 0;
  return PALETTE[hash % PALETTE.length]!;
}

/** Expects times already in the planner's time zone, as fetchYear asks for. */
export function toPlannerEvent(event: GoogleEvent): PlannerEvent | undefined {
  const { start, end } = event;
  if (event.status === 'cancelled' || !start || !end) return undefined;
  const title = event.summary?.trim() || '(No title)';
  const base = {
    id: event.id, title, location: event.location, notes: event.description, link: event.htmlLink, colour: colourFor(event, title),
  };

  // All-day: Google's end date is the day after the last day.
  if (start.date && end.date) {
    const last = addDays(end.date, -1);
    return { ...base, start: start.date, end: last < start.date ? start.date : last };
  }
  if (!start.dateTime || !end.dateTime) return undefined;

  const first = start.dateTime.slice(0, 10);
  const time = start.dateTime.slice(11, 16);
  // An evening that runs past midnight belongs to the day it started.
  const underADay = Date.parse(end.dateTime) - Date.parse(start.dateTime) < 86_400_000;
  let last = underADay ? first : end.dateTime.slice(0, 10);
  if (!underADay && end.dateTime.slice(11, 16) === '00:00') last = addDays(last, -1);
  return { ...base, start: first, end: last, time };
}

export interface CalendarYear {
  /** The calendar's own name in Google. */
  name: string;
  events: PlannerEvent[];
}

export async function fetchYear(token: string, calendarId: string, year: number): Promise<CalendarYear> {
  const events: PlannerEvent[] = [];
  let name = '';
  let pageToken: string | undefined;
  do {
    const query = new URLSearchParams({
      singleEvents: 'true', // expands repeating events
      maxResults: '2500',
      timeZone: TIME_ZONE,
      // A day's margin each side; the layout trims to the exact year.
      timeMin: `${year - 1}-12-31T00:00:00Z`,
      timeMax: `${year + 1}-01-02T00:00:00Z`,
      fields: 'summary,nextPageToken,items(id,status,summary,description,location,colorId,htmlLink,start,end)',
    });
    if (pageToken) query.set('pageToken', pageToken);

    let response: Response;
    try {
      response = await fetch(
        `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${query}`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
    } catch {
      throw new CalendarError('failed');
    }
    if (!response.ok) throw new CalendarError(await problemFrom(response));

    const page: { summary?: string; items?: GoogleEvent[]; nextPageToken?: string } = await response.json();
    name = page.summary ?? name;
    for (const item of page.items ?? []) {
      const event = toPlannerEvent(item);
      if (event) events.push(event);
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  return { name, events };
}

async function problemFrom(response: Response): Promise<Problem> {
  if (response.status === 401) return 'expired';
  if (response.status === 404) return 'no-access';
  if (response.status !== 403) return 'failed';
  const body = await response.text().catch(() => '');
  if (/accessNotConfigured|SERVICE_DISABLED/.test(body)) return 'api-off';
  return /rateLimitExceeded|quotaExceeded/i.test(body) ? 'failed' : 'no-access';
}
