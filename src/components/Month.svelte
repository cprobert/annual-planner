<script lang="ts">
  import { iso, isWeekend, MONTHS, weekdayLetter } from '../lib/dates';
  import type { MonthLayout } from '../lib/layout';
  import type { PlannerEvent } from '../lib/types';
  import Doodle from './Doodle.svelte';

  interface Props {
    year: number;
    layout: MonthLayout;
    today: string;
    onselect: (events: PlannerEvent[]) => void;
  }
  let { year, layout, today, onselect }: Props = $props();
  const label = (e: PlannerEvent) => (e.time ? `${e.time} ${e.title}` : e.title);
</script>

{#snippet opener(event: PlannerEvent, text: string)}
  {#if event.link}
    <a class="open" href={event.link} target="_blank" rel="noopener" title={label(event)} aria-label="{label(event)} (opens Google Calendar)">
      {#if text}<span class="text">{text}</span>{/if}
    </a>
  {:else}
    <button class="open" title={label(event)} aria-label={label(event)} onclick={() => onselect([event])}>
      {#if text}<span class="text">{text}</span>{/if}
    </button>
  {/if}
{/snippet}

<section class="month" style:--accent="var(--month-{layout.month})" style:--shade="var(--tint-{layout.month}, var(--tint))" aria-label="{MONTHS[layout.month - 1]} {year}">
  <h2>{MONTHS[layout.month - 1]}</h2>

  <ol>
    {#each layout.days as cell (cell.day)}
      <li
        class={{
          weekend: isWeekend(year, layout.month, cell.day),
          today: iso(year, layout.month, cell.day) === today,
        }}
        style:--lanes={cell.lanes}
      >
        <span class="date">
          <b>{cell.day}</b><small>{weekdayLetter(year, layout.month, cell.day)}</small>
          {#if cell.events.some((e) => /bank holiday/i.test(e.title))}
            <svg class="ring" viewBox="0 0 28 22" preserveAspectRatio="none" aria-hidden="true">
              <path d="M22 4C15 .5 3 3 2 10.5 1.5 18 11 21 18 19.5 26 18 28 9 21.5 5 18 2.8 13 2.5 9 3.5" />
            </svg>
          {/if}
        </span>
        {#if cell.events[0]}
          <div class={['event', `c-${cell.events[0].colour}`]}>
            {@render opener(cell.events[0], label(cell.events[0]))}
            {#if cell.events.length > 1}
              <button
                class="more"
                title={cell.events.map(label).join('\n')}
                aria-label="Show all {cell.events.length} events on {cell.day} {MONTHS[layout.month - 1]}"
                onclick={() => onselect(cell.events)}
              ><span>+{cell.events.length - 1}</span></button>
            {/if}
            {#if cell.icon}<span class="icon" aria-hidden="true"><Doodle kind={cell.icon} /></span>{/if}
          </div>
        {/if}
      </li>
    {/each}

    {#each layout.bars as bar (bar.event.id)}
      <li
        class={['bar', `c-${bar.event.colour}`, { before: bar.continuesBefore, after: bar.continuesAfter }]}
        style:--from={bar.startDay - 1}
        style:--span={bar.endDay - bar.startDay + 1}
        style:--lane={bar.lane}
      >
        {@render opener(bar.event, bar.endDay > bar.startDay ? bar.event.title : '')}
      </li>
    {/each}

    {#each layout.doodles as doodle (doodle.id)}
      <li class="doodle c-{doodle.colour}" aria-hidden="true" style:--from={doodle.day - 1} style:--lanes={doodle.lanes}>
        <Doodle kind={doodle.kind} />
      </li>
    {/each}
  </ol>
</section>

<style>
  .month {
    --lane-w: 23px;
    align-self: start;
    border: 1px solid var(--line);
    border-radius: 5px;
    background: var(--paper);
    min-width: 0;
  }
  h2 {
    margin: 0;
    height: var(--month-head);
    display: grid;
    place-items: center;
    font-size: 0.875rem;
    font-weight: 600;
    letter-spacing: 0.02em;
    border-bottom: 3px solid var(--accent);
    border-radius: 4px 4px 0 0;
    background: color-mix(in srgb, var(--accent) calc(var(--shade) + 10%), transparent);
  }
  ol { list-style: none; margin: 3px 0 0; padding: 0; position: relative; }
  li:not(.bar, .doodle) {
    height: var(--row);
    display: flex;
    align-items: center;
    padding-right: calc(var(--lanes) * var(--lane-w) + 3px);
  }
  .weekend { background: color-mix(in srgb, var(--accent) var(--shade), transparent); }
  .today { box-shadow: inset 0 0 0 1.5px var(--ink); border-radius: 3px; }

  .date {
    position: relative;
    flex: 0 0 23px;
    display: grid;
    justify-items: center;
    line-height: 1;
    color: var(--ink);
  }
  .date b { font-size: 0.72rem; font-weight: 500; font-variant-numeric: lining-nums tabular-nums; }
  .date small { font-size: 0.5rem; color: var(--ink-soft); margin-top: 1px; }
  .weekend small { color: var(--ink); }
  .ring { position: absolute; top: -3px; left: -2px; width: 27px; height: calc(100% + 6px); color: var(--teal); overflow: visible; }
  .ring path { fill: none; stroke: currentColor; stroke-width: 1.3; stroke-linecap: round; }

  button, a { font: inherit; color: inherit; text-decoration: none; background: none; border: 0; padding: 0; cursor: pointer; text-align: left; }
  :is(button, a):focus-visible { outline: 2px solid var(--ink); outline-offset: 1px; border-radius: 2px; }

  .event .open { flex: 0 1 auto; min-width: 0; height: 100%; display: flex; align-items: center; }
  .event {
    position: relative;
    z-index: 1;
    flex: 1;
    min-width: 0;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 1px;
    font-size: 0.7rem;
    font-weight: 550;
    line-height: 1.05;
  }
  .event .text {
    min-width: 0;
    overflow: hidden;
    overflow-wrap: anywhere;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }
  /* The whole row height is clickable, not just the small count. */
  .more { flex: none; min-height: 100%; display: flex; align-items: center; padding: 0 2px; font-size: 0.62rem; line-height: 1; }
  .more span { padding: 1px 3px; border: 1px solid currentColor; border-radius: 6px; }
  .more:hover span { background: color-mix(in srgb, currentColor 15%, transparent); }
  .icon { flex: none; width: 17px; height: 17px; margin-left: auto; opacity: 0.55; pointer-events: none; }
  .open:hover .text { text-decoration: underline; text-underline-offset: 2px; }

  .bar {
    position: absolute;
    top: calc(var(--from) * var(--row) + 4px);
    height: calc(var(--span) * var(--row) - 8px);
    right: calc(var(--lane) * var(--lane-w) + 4px);
    width: 21px;
  }
  .bar.before { top: 0; height: calc(var(--span) * var(--row) - 4px); }
  .bar.after { height: calc(var(--span) * var(--row) - 4px); }
  .bar.before.after { height: calc(var(--span) * var(--row)); }
  .bar .open {
    width: 100%;
    height: 100%;
    padding: 4px 0;
    border-right: 5px solid currentColor;
    border-radius: 2.5px;
    writing-mode: vertical-rl;
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .bar .text {
    max-height: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    font-size: 0.68rem;
    font-weight: 550;
    line-height: 1.2;
  }
  /* Small diamonds where a bar carries on into the next or previous month. */
  .bar.before::before, .bar.after::after {
    content: '';
    position: absolute;
    right: -1px;
    width: 7px;
    height: 7px;
    background: currentColor;
    rotate: 45deg;
  }
  .bar.before::before { top: -3px; }
  .bar.after::after { bottom: -3px; }

  .doodle {
    position: absolute;
    top: calc(var(--from) * var(--row));
    right: calc(var(--lanes) * var(--lane-w) + 8px);
    width: calc(var(--row) * 2 - 10px);
    height: calc(var(--row) * 2 - 10px);
    max-width: 38px;
    opacity: 0.45; /* Decoration, so it sits behind the event names. */
    margin-top: 5px;
    pointer-events: none;
  }
</style>
