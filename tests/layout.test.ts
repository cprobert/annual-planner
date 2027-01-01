import { describe, expect, it } from 'vitest';
import { daysInMonth, weekdayLetter } from '../src/lib/dates';
import { doodleFor } from '../src/lib/doodles';
import { layoutYear } from '../src/lib/layout';
import type { PlannerEvent } from '../src/lib/types';

const event = (id: string, start: string, end = start, title = id): PlannerEvent => ({
  id, title, start, end, colour: 'teal',
});

describe('dates', () => {
  it('handles leap years', () => {
    expect(daysInMonth(2027, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2100, 2)).toBe(28);
    expect(layoutYear(2028, [])[1]!.days).toHaveLength(29);
  });
  it('knows 1 January 2027 is a Friday', () => expect(weekdayLetter(2027, 1, 1)).toBe('F'));
});

describe('bars', () => {
  it('splits across months, keeping the lane', () => {
    const months = layoutYear(2027, [event('a', '2027-08-23', '2027-09-07'), event('b', '2027-08-30', '2027-09-02')]);
    const pick = (m: number) => months[m - 1]!.bars.map((b) => [b.event.id, b.startDay, b.endDay, b.lane, b.continuesBefore, b.continuesAfter]);
    expect(pick(8)).toEqual([['a', 23, 31, 0, false, true], ['b', 30, 31, 1, false, true]]);
    expect(pick(9)).toEqual([['a', 1, 7, 0, true, false], ['b', 1, 2, 1, true, false]]);
    expect(pick(10)).toEqual([]);
  });
  it('splits across years', () => {
    const e = [event('a', '2027-12-20', '2028-01-03')];
    expect(layoutYear(2027, e)[11]!.bars[0]).toMatchObject({ startDay: 20, endDay: 31, continuesAfter: true });
    expect(layoutYear(2028, e)[0]!.bars[0]).toMatchObject({ startDay: 1, endDay: 3, continuesBefore: true });
  });
  it('reuses a lane only once the earlier bar has finished', () => {
    const bars = layoutYear(2027, [
      event('a', '2027-05-01', '2027-05-05'), event('b', '2027-05-05', '2027-05-08'), event('c', '2027-05-06', '2027-05-09'),
    ])[4]!.bars;
    expect(bars.map((b) => b.lane)).toEqual([0, 1, 0]);
  });
});

describe('days and doodles', () => {
  it('writes a two-day event on both days, even across a month end', () => {
    const months = layoutYear(2027, [event('a', '2027-07-31', '2027-08-01', 'Birthday weekend')]);
    expect(months[6]!.days[30]!.events).toHaveLength(1);
    expect(months[7]!.days[0]!.events).toHaveLength(1);
    expect(months.flatMap((m) => m.bars)).toEqual([]);
    expect(months.flatMap((m) => m.doodles)).toHaveLength(1);
  });
  it('keeps every event on a busy day', () => {
    const day = layoutYear(2027, [event('a', '2027-05-03'), event('b', '2027-05-03')])[4]!.days[2]!;
    expect(day.events.map((e) => e.id)).toEqual(['a', 'b']);
  });
  it('matches whole words only', () => {
    expect(doodleFor('Family CAMP')).toBe('tent');
    expect(doodleFor('Campus visit')).toBeUndefined();
    expect(doodleFor('Christmas bank holiday')).toBeUndefined();
  });
  it('tells triathlons, runs and walks apart', () => {
    expect(doodleFor('Sprint triathlon')).toBe('cyclist');
    expect(doodleFor('Half marathon')).toBe('runner');
    expect(doodleFor('Walking week')).toBe('hiker');
  });
  it('matches plurals and curly apostrophes', () => {
    expect(doodleFor('Knitting and crafts')).toBe('palette');
    expect(doodleFor('Hobbies')).toBe('palette');
    expect(doodleFor('Aircraft museum')).toBeUndefined();
    expect(doodleFor('Board meetings')).toBe('briefcase');
    expect(doodleFor('New Year’s Eve')).toBe('firework');
  });
  it('falls back to the details only when the title has no match', () => {
    expect(doodleFor('The Made-Up Band', 'Gig at the town hall')).toBe('music');
    expect(doodleFor('Birthday', 'Comedy club')).toBe('cake');
    expect(doodleFor('Catch-up', 'Lunch provided')).toBeUndefined();
  });
  it('never puts a doodle on top of an event, and uses a small icon when there is no room', () => {
    const party = event('p', '2027-05-10', undefined, 'Birthday');
    expect(layoutYear(2027, [party])[4]!.doodles[0]!.day).toBe(11);
    expect(layoutYear(2027, [party, event('x', '2027-05-12')])[4]!.doodles[0]!.day).toBe(8);
    const crowded = layoutYear(2027, [party, event('x', '2027-05-12'), event('y', '2027-05-09')])[4]!;
    expect(crowded.doodles).toEqual([]);
    expect(crowded.days.filter((d) => d.icon).map((d) => [d.day, d.icon])).toEqual([[10, 'cake']]);
  });
  it('gives an event one icon, even across a month end', () => {
    const trip = event('t', '2027-07-31', '2027-08-01', 'Birthday weekend');
    const roomLater = layoutYear(2027, [trip, event('x', '2027-07-30')]);
    expect(roomLater[7]!.doodles).toHaveLength(1);
    expect(roomLater.flatMap((m) => m.days).filter((d) => d.icon)).toEqual([]);
    const noRoom = layoutYear(2027, [trip, event('x', '2027-07-30'), event('y', '2027-08-02')]);
    expect(noRoom.flatMap((m) => m.days).filter((d) => d.icon)).toHaveLength(1);
  });
});
