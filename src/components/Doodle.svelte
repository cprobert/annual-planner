<script lang="ts">
  import cake from '@phosphor-icons/core/duotone/cake-duotone.svg?raw';
  import egg from '@phosphor-icons/core/duotone/egg-duotone.svg?raw';
  import tent from '@phosphor-icons/core/duotone/tent-duotone.svg?raw';
  import tree from '@phosphor-icons/core/duotone/tree-evergreen-duotone.svg?raw';
  import cap from '@phosphor-icons/core/duotone/graduation-cap-duotone.svg?raw';
  import backpack from '@phosphor-icons/core/duotone/backpack-duotone.svg?raw';
  import music from '@phosphor-icons/core/duotone/music-notes-duotone.svg?raw';
  import plane from '@phosphor-icons/core/duotone/airplane-tilt-duotone.svg?raw';
  import briefcase from '@phosphor-icons/core/duotone/briefcase-duotone.svg?raw';
  import palm from '@phosphor-icons/core/duotone/tree-palm-duotone.svg?raw';
  import cyclist from '@phosphor-icons/core/duotone/person-simple-bike-duotone.svg?raw';
  import runner from '@phosphor-icons/core/duotone/person-simple-run-duotone.svg?raw';
  import hiker from '@phosphor-icons/core/duotone/person-simple-hike-duotone.svg?raw';
  import rocket from '@phosphor-icons/core/duotone/rocket-launch-duotone.svg?raw';
  import house from '@phosphor-icons/core/duotone/house-line-duotone.svg?raw';
  import gift from '@phosphor-icons/core/duotone/gift-duotone.svg?raw';
  import firework from '@phosphor-icons/core/duotone/confetti-duotone.svg?raw';
  import ticket from '@phosphor-icons/core/duotone/ticket-duotone.svg?raw';
  import mask from '@phosphor-icons/core/duotone/mask-happy-duotone.svg?raw';
  import food from '@phosphor-icons/core/duotone/fork-knife-duotone.svg?raw';
  import heart from '@phosphor-icons/core/duotone/heart-duotone.svg?raw';
  import car from '@phosphor-icons/core/duotone/car-profile-duotone.svg?raw';
  import tooth from '@phosphor-icons/core/duotone/tooth-duotone.svg?raw';
  import palette from '@phosphor-icons/core/duotone/palette-duotone.svg?raw';
  // Phosphor has no pumpkin, so this one is drawn to match.
  import pumpkin from '../icons/pumpkin.svg?raw';
  import type { DoodleKind } from '../lib/doodles';

  const ICONS: Record<DoodleKind, string> = {
    cake, egg, tent, tree, cap, backpack, music, plane, briefcase, palm, cyclist, runner, hiker,
    rocket, house, gift, firework, ticket, mask, food, heart, car, tooth, pumpkin, palette,
  };
  let { kind }: { kind: DoodleKind } = $props();
</script>

<!-- Safe as HTML: these are our own bundled files, never calendar text. -->
<span>{@html ICONS[kind]}</span>

<style>
  span, span :global(svg) { display: block; width: 100%; height: 100%; }
</style>
