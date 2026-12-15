# Portfolio browser scripts

Astro renders the usable initial state. Add JavaScript for actual interaction and scope initialization to its own markup. [WorkCarousel.astro](../src/components/WorkCarousel.astro) owns shared homepage and work-page card markup and controls. Use native links for navigation and buttons for actions.

Keep motion calculation and playback in [flip-motion.ts](../src/scripts/flip-motion.ts). Run `npm run test:flip` and rendered checks when interactions or reduced-motion behaviour change.
