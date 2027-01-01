import { daysInMonth, iso, spanDays } from './dates';
import { doodleFor, type DoodleKind } from './doodles';
import type { Colour, PlannerEvent } from './types';

export interface Bar {
  event: PlannerEvent;
  startDay: number;
  endDay: number;
  /** 0 is the right-hand edge of the month. */
  lane: number;
  continuesBefore: boolean;
  continuesAfter: boolean;
}

export interface Doodle {
  id: string;
  kind: DoodleKind;
  colour: Colour;
  /** Occupies this day's row and the next. */
  day: number;
  lanes: number;
}

export interface DayCell {
  day: number;
  events: PlannerEvent[];
  /** Bar lanes in use beside this day, so text can stop short of them. */
  lanes: number;
  /** A small icon for the first event, when there was no room for a full-size doodle. */
  icon?: DoodleKind;
}

export interface MonthLayout {
  month: number;
  days: DayCell[];
  bars: Bar[];
  doodles: Doodle[];
}

/** Shorter events are written out on each day; a bar would be too short to label. */
const MIN_BAR_DAYS = 3;
const MAX_LANES_BESIDE_DOODLE = 2;

const kindOf = (event: PlannerEvent) => doodleFor(event.title, `${event.notes ?? ''} ${event.location ?? ''}`);

/** Gives overlapping bars separate lanes; a bar keeps its lane across months. */
export function assignLanes(events: PlannerEvent[]): Map<string, number> {
  const sorted = [...events].sort(
    (a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end) || a.id.localeCompare(b.id),
  );
  const laneEnds: string[] = [];
  const lanes = new Map<string, number>();
  for (const event of sorted) {
    let lane = laneEnds.findIndex((end) => end < event.start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = event.end;
    lanes.set(event.id, lane);
  }
  return lanes;
}

export function layoutYear(year: number, events: PlannerEvent[]): MonthLayout[] {
  const inYear = events.filter((e) => e.start <= iso(year, 12, 31) && e.end >= iso(year, 1, 1));
  const isBar = (e: PlannerEvent) => spanDays(e.start, e.end) >= MIN_BAR_DAYS;
  const written = inYear.filter((e) => !isBar(e));
  const multi = inYear.filter(isBar);
  const lanes = assignLanes(multi);
  const decorated = new Set<string>();

  const months = Array.from({ length: 12 }, (_, i): MonthLayout => {
    const month = i + 1;
    const length = daysInMonth(year, month);
    const first = iso(year, month, 1);
    const last = iso(year, month, length);

    const bars: Bar[] = multi
      .filter((e) => e.start <= last && e.end >= first)
      .map((event) => ({
        event,
        startDay: event.start < first ? 1 : Number(event.start.slice(8)),
        endDay: event.end > last ? length : Number(event.end.slice(8)),
        lane: lanes.get(event.id)!,
        continuesBefore: event.start < first,
        continuesAfter: event.end > last,
      }));

    const lanesOn = (day: number) =>
      Math.max(0, ...bars.filter((b) => b.startDay <= day && b.endDay >= day).map((b) => b.lane + 1));

    const eventsOn = Array.from({ length }, (_, d) => {
      const date = iso(year, month, d + 1);
      return written
        .filter((e) => e.start <= date && e.end >= date)
        .sort((a, b) => (a.time ?? '').localeCompare(b.time ?? '') || a.title.localeCompare(b.title));
    });
    const busy = (day: number) => (eventsOn[day - 1]?.length ?? 0) > 0;

    const days: DayCell[] = eventsOn.map((dayEvents, d) => ({
      day: d + 1,
      events: dayEvents,
      lanes: lanesOn(d + 1),
    }));

    // Doodles go in the nearest free pair of rows; short events without one get a small icon below.
    const taken = new Set<number>();
    const doodles: Doodle[] = [];
    const place = (event: PlannerEvent, candidates: number[]) => {
      const kind = kindOf(event);
      if (!kind || decorated.has(event.id)) return;
      const day = candidates.find(
        (d) =>
          d >= 1 &&
          d + 1 <= length &&
          [d, d + 1].every((x) => !busy(x) && !taken.has(x) && lanesOn(x) <= MAX_LANES_BESIDE_DOODLE),
      );
      if (day === undefined) return;
      taken.add(day).add(day + 1);
      decorated.add(event.id);
      doodles.push({
        id: event.id, kind, colour: event.colour, day, lanes: Math.max(lanesOn(day), lanesOn(day + 1)),
      });
    };
    for (const { day, events: dayEvents } of days) {
      for (const event of dayEvents) place(event, [day + 1, day - 2]);
    }
    for (const bar of bars) {
      const middle = (bar.startDay + bar.endDay - 1) / 2;
      const starts = Array.from({ length: bar.endDay - bar.startDay }, (_, n) => bar.startDay + n);
      place(bar.event, starts.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle)));
    }

    return { month, days, bars, doodles };
  });

  // Only once every month is done, as an event crossing a month end may find room in the second.
  for (const cell of months.flatMap((m) => m.days)) {
    const event = cell.events[0];
    if (!event || decorated.has(event.id) || cell.lanes > MAX_LANES_BESIDE_DOODLE) continue;
    cell.icon = kindOf(event);
    if (cell.icon) decorated.add(event.id);
  }
  return months;
}
