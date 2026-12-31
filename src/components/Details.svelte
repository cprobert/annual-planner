<script lang="ts">
  import { formatDay } from '../lib/dates';
  import type { PlannerEvent } from '../lib/types';

  let { events, onclose }: { events: PlannerEvent[]; onclose: () => void } = $props();
  let dialog: HTMLDialogElement;

  /** Google descriptions can contain HTML: show the words only. */
  function plainText(html: string): string {
    const doc = new DOMParser().parseFromString(html.replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n'), 'text/html');
    return doc.body.textContent.trim();
  }

  $effect(() => {
    if (events.length) dialog.showModal();
    else dialog.close();
  });
</script>

<dialog
  bind:this={dialog}
  {onclose}
  onclick={(e) => e.target === dialog && dialog.close()}
  aria-label="Event details"
>
  <div class="body">
    {#each events as event (event.id)}
      <article class="c-{event.colour}">
        <h3>
          {#if event.link}
            <a href={event.link} target="_blank" rel="noopener" aria-label="{event.title} (opens Google Calendar)">{event.title}</a>
          {:else}{event.title}{/if}
        </h3>
        <p>
          {formatDay(event.start)}{#if event.end !== event.start}{' '}to {formatDay(event.end)}{/if}{#if event.time}, {event.time}{/if}
        </p>
        {#if event.location}<p>{event.location}</p>{/if}
        {#if event.notes}<p class="notes">{plainText(event.notes)}</p>{/if}
      </article>
    {/each}
    <button onclick={() => dialog.close()}>Close</button>
  </div>
</dialog>

<style>
  dialog { border: 1px solid var(--line); border-radius: 8px; padding: 0; background: var(--paper); color: var(--ink); width: min(24rem, calc(100vw - 2rem)); box-shadow: 0 12px 40px rgb(40 40 30 / 0.2); }
  dialog::backdrop { background: rgb(50 50 40 / 0.25); }
  .body { padding: 1.25rem; display: grid; gap: 1rem; }
  h3 { margin: 0 0 0.25rem; font-size: 1.1rem; font-weight: 600; }
  p { margin: 0.15rem 0 0; color: var(--ink); font-size: 0.9rem; line-height: 1.45; overflow-wrap: anywhere; }
  a { color: inherit; text-underline-offset: 3px; }
  .notes { white-space: pre-line; max-height: 40vh; overflow-y: auto; }
  button { justify-self: end; }
</style>
