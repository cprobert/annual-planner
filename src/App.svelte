<script lang="ts">
  import leaf from '@phosphor-icons/core/duotone/leaf-duotone.svg?raw';
  import plant from '@phosphor-icons/core/duotone/plant-duotone.svg?raw';
  import snowflake from '@phosphor-icons/core/duotone/snowflake-duotone.svg?raw';
  import sun from '@phosphor-icons/core/duotone/sun-duotone.svg?raw';
  import { onMount } from 'svelte';
  import Details from './components/Details.svelte';
  import Month from './components/Month.svelte';
  import { forgetToken, loadGoogle, requestToken, savedToken, SignInError } from './lib/auth';
  import { forgetYears, savedYears, saveYears, type SavedYears } from './lib/cache';
  import { todayIso } from './lib/dates';
  import { CalendarError, fetchYear } from './lib/google';
  import { layoutYear } from './lib/layout';
  import { SAMPLE_YEAR, sampleEvents } from './lib/sample';
  import type { PlannerEvent } from './lib/types';

  const SEASONS = [
    { name: 'Winter', months: 2, icon: snowflake },
    { name: 'Spring', months: 3, icon: plant },
    { name: 'Summer', months: 3, icon: sun },
    { name: 'Autumn', months: 3, icon: leaf },
    { name: 'Winter', months: 1, icon: snowflake },
  ];
  const WHEN = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  const MESSAGES = {
    expired: 'Google needs you to reconnect. Press Refresh.',
    'no-access': "This Google account can't see the family calendar. Try another account, or ask for the calendar to be shared with it.",
    'api-off': "The Google Calendar API isn't switched on for this app's Google Cloud project.",
    failed: "Couldn't reach Google Calendar. Check your connection and press Refresh.",
    closed: 'Sign-in was closed before it finished.',
    blocked: 'Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.',
    refused: 'Google sign-in was refused. Please try again and allow access to your calendar events.',
  };

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  const calendarId = import.meta.env.VITE_GOOGLE_CALENDAR_ID as string | undefined;
  /** Without a client ID and calendar, the planner shows made-up events. */
  const live = Boolean(clientId && calendarId);
  /** Google's share link, which holds the calendar ID in base64 without padding. */
  const calendarUrl = `https://calendar.google.com/calendar/u/0?cid=${btoa(calendarId ?? '').replace(/=+$/, '')}`;

  const today = todayIso();
  let year = $state(live ? Number(today.slice(0, 4)) : SAMPLE_YEAR);
  let showTimed = $state(true);
  let selected = $state.raw<PlannerEvent[]>([]);
  const saved = live ? savedYears(calendarId!) : {};
  let byYear = $state.raw<SavedYears>(saved);
  /** A saved copy can be shown without signing in again; only Refresh needs Google. */
  let signedIn = $state(live && (savedToken() !== undefined || Object.keys(saved).length > 0));
  let googleReady = $state(false);
  let loading = $state(false);
  let message = $state('');
  let latest = 0;

  const events = $derived(live ? (byYear[year]?.events ?? []) : sampleEvents);
  const calendarName = $derived((byYear[year] ?? Object.values(byYear)[0])?.name ?? '');
  const fetched = $derived(byYear[year]?.fetched);
  const updated = $derived(fetched ? `Updated ${WHEN.format(fetched)}` : '');
  // Timed events lasting several days, such as a trip, always show.
  const months = $derived(layoutYear(year, events.filter((e) => showTimed || !e.time || e.start !== e.end)));

  async function load(chooseAccount = false) {
    const request = ++latest;
    const wanted = year;
    message = '';
    loading = true;
    try {
      const token = (!chooseAccount && savedToken()) || (await requestToken(clientId!, chooseAccount));
      if (request !== latest) return;
      const fetched = await fetchYear(token, calendarId!, wanted);
      if (request !== latest) return;
      byYear = { ...byYear, [wanted]: { ...fetched, fetched: Date.now() } };
      saveYears(calendarId!, byYear);
      signedIn = true;
    } catch (error) {
      if (request !== latest) return;
      const problem = error instanceof CalendarError || error instanceof SignInError ? error.problem : 'failed';
      if (problem === 'expired' || problem === 'no-access') forgetToken();
      if (problem === 'no-access') signOut();
      message = MESSAGES[problem];
    } finally {
      if (request === latest) loading = false;
    }
  }

  function changeYear(by: number) {
    year += by;
    if (!live) return;
    if (byYear[year]) {
      // Already here: drop any slower request for another year.
      latest++;
      loading = false;
      message = '';
    } else void load();
  }

  function signOut() {
    latest++;
    forgetToken();
    forgetYears();
    byYear = {};
    selected = [];
    signedIn = false;
    loading = false;
    message = '';
  }

  onMount(() => {
    if (!live) return;
    loadGoogle().then(
      () => (googleReady = true),
      () => (message = "Google sign-in didn't load. Check your connection or ad blocker, then reload the page."),
    );
    if (!signedIn || byYear[year]) return;
    // Without a token, signing in would need a click.
    if (savedToken()) void load();
    else message = MESSAGES.expired;
  });
</script>

{#if live && !signedIn}
  <main class="welcome">
    <h1>Family planner</h1>
    <p>Sign in with your family Google account to see the year.</p>
    <button disabled={!googleReady || loading} onclick={() => load(true)}>Sign in with Google</button>
    <p role="status">{message}</p>
  </main>
{:else}
  <header>
    <div class="year">
      <button aria-label="Previous year" onclick={() => changeYear(-1)}>‹</button>
      <h1 aria-live="polite">{year}</h1>
      <button aria-label="Next year" onclick={() => changeYear(1)}>›</button>
    </div>
    {#if calendarName}<a class="name" href={calendarUrl} target="_blank" rel="noopener" title="Open in Google Calendar to add events">{calendarName}</a>{/if}
    <span class="status" role="status">{live ? message || (loading ? 'Loading…' : updated) : 'Sample events'}</span>
    <label><input type="checkbox" bind:checked={showTimed} /> Show timed events</label>
    {#if live}
      <button disabled={loading || !googleReady} onclick={() => load()}>Refresh</button>
      <button onclick={signOut}>Sign out</button>
    {/if}
  </header>

  <main class="scroller">
    <div class="planner">
      {#each SEASONS as season, i (i)}
        <div class="season" style:grid-column="span {season.months}" style:color="var(--{season.name.toLowerCase()})">
          <!-- Safe as HTML: these are our own bundled files. -->
          <span class="season-icon" aria-hidden="true">{@html season.icon}</span>
          {season.name}
        </div>
      {/each}
      {#each months as layout (layout.month)}
        <Month {year} {layout} {today} onselect={(chosen) => (selected = chosen)} />
      {/each}
    </div>
  </main>

  <Details events={selected} onclose={() => (selected = [])} />
{/if}

<style>
  header { min-height: var(--toolbar); padding: 0 14px; display: flex; align-items: center; gap: 1rem; font-size: 0.85rem; }
  .year { display: flex; align-items: center; gap: 0.5rem; }
  h1 { margin: 0; font-size: 1.4rem; font-weight: 600; font-variant-numeric: lining-nums tabular-nums; }
  .name { font-size: 1rem; font-weight: 550; overflow-wrap: anywhere; color: inherit; text-decoration-color: var(--ink-soft); text-decoration-thickness: 1px; text-underline-offset: 3px; }
  .name:hover { text-decoration-color: currentColor; }
  .name:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
  .status { flex: 1; color: var(--ink-soft); font-style: italic; }
  label { display: flex; align-items: center; gap: 0.4rem; cursor: pointer; }
  input { accent-color: var(--green); }

  .welcome { min-height: 100dvh; padding: 2rem; display: grid; place-content: center; justify-items: center; gap: 0.9rem; text-align: center; }
  .welcome h1 { font-size: 2.2rem; }
  .welcome p { margin: 0; max-width: 26rem; line-height: 1.5; }
  .welcome [role='status'] { min-height: 3em; color: var(--crimson); }

  .scroller { overflow-x: auto; padding: 0 14px 8px; }
  .planner { display: grid; grid-template-columns: repeat(12, minmax(132px, 1fr)); column-gap: 8px; }
  .season { height: var(--season); display: flex; align-items: center; gap: 0.8rem; padding-left: 5px; font-size: 0.7rem; font-weight: 600; }
  .season-icon { width: 15px; height: 15px; margin-right: -0.5rem; }
  .season-icon :global(svg) { display: block; width: 100%; height: 100%; }
  .season::after { content: ''; flex: 1; border-top: 1px solid; opacity: 0.5; }
  /* A Surface Pro is 1440px wide at its usual 200% scaling: closer columns keep December on screen, with room for a scrollbar. */
  @media (min-width: 1368px) and (max-width: 1703px) {
    .scroller { padding-inline: 6px; }
    .planner { grid-template-columns: repeat(12, minmax(108px, 1fr)); column-gap: 4px; }
  }
  @media (max-width: 700px) {
    header { flex-wrap: wrap; gap: 0.5rem 0.7rem; padding-block: 8px; font-size: 0.78rem; }
    .planner { grid-template-columns: repeat(12, 170px); }
  }
</style>
