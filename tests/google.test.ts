import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchYear, toPlannerEvent } from '../src/lib/google';

const convert = (start: object, end: object, extra = {}) => toPlannerEvent({ id: '1', summary: 'Trip', start, end, ...extra });

describe('dates from Google', () => {
  it('treats all-day end dates as exclusive', () => {
    expect(convert({ date: '2027-05-01' }, { date: '2027-05-02' })).toMatchObject({ start: '2027-05-01', end: '2027-05-01' });
    expect(convert({ date: '2028-02-27' }, { date: '2028-03-01' })).toMatchObject({ end: '2028-02-29' });
    expect(convert({ date: '2027-12-20' }, { date: '2028-01-01' })).toMatchObject({ end: '2027-12-31' });
  });
  it('keeps a late night on the day it started', () => {
    expect(convert({ dateTime: '2027-06-19T21:00:00+01:00' }, { dateTime: '2027-06-20T01:00:00+01:00' }))
      .toMatchObject({ start: '2027-06-19', end: '2027-06-19', time: '21:00' });
  });
  it('spans the days of a long timed event, ending the day before if it stops at midnight', () => {
    expect(convert({ dateTime: '2027-06-19T09:00:00+01:00' }, { dateTime: '2027-06-22T17:00:00+01:00' })).toMatchObject({ end: '2027-06-22' });
    expect(convert({ dateTime: '2027-06-19T00:00:00+01:00' }, { dateTime: '2027-06-22T00:00:00+01:00' })).toMatchObject({ end: '2027-06-21' });
  });
  it('keeps the link to Google Calendar', () => {
    expect(convert({ date: '2027-05-01' }, { date: '2027-05-02' }, { htmlLink: 'https://www.google.com/calendar/event?eid=x' })?.link).toBe('https://www.google.com/calendar/event?eid=x');
  });
  it('drops cancelled events and names untitled ones', () => {
    expect(convert({ date: '2027-05-01' }, { date: '2027-05-02' }, { status: 'cancelled' })).toBeUndefined();
    expect(convert({ date: '2027-05-01' }, { date: '2027-05-02' }, { summary: undefined })?.title).toBe('(No title)');
  });
});

describe('fetching', () => {
  afterEach(() => vi.unstubAllGlobals());
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });

  it('follows every page', async () => {
    const item = (id: string) => ({ id, summary: id, start: { date: '2027-05-01' }, end: { date: '2027-05-02' } });
    const fetch = vi.fn()
      .mockResolvedValueOnce(reply(200, { summary: 'Family', items: [item('a')], nextPageToken: 'more' }))
      .mockResolvedValueOnce(reply(200, { items: [item('b')] }));
    vi.stubGlobal('fetch', fetch);
    const { name, events } = await fetchYear('t', 'cal@x', 2027);
    expect(name).toBe('Family');
    expect(events.map((e) => e.id)).toEqual(['a', 'b']);
    expect(fetch.mock.calls[0]![0]).toContain('/calendars/cal%40x/events');
    expect(fetch.mock.calls[1]![0]).toContain('pageToken=more');
  });
  it.each([
    [401, {}, 'expired'],
    [404, {}, 'no-access'],
    [403, { error: { errors: [{ reason: 'accessNotConfigured' }] } }, 'api-off'],
    [403, { error: { errors: [{ reason: 'rateLimitExceeded' }] } }, 'failed'],
    [403, {}, 'no-access'],
    [500, {}, 'failed'],
  ])('explains a %i', async (status, body, problem) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(status, body)));
    await expect(fetchYear('t', 'c', 2027)).rejects.toMatchObject({ problem });
  });
});
