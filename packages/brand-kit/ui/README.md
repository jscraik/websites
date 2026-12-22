# Shared components (shadcn/ui)

React components for jscraik.com, brainwav.io and the brand guide, in the brand colours and fonts.

A site needs React and Tailwind CSS 4: add `@astrojs/react` and `@tailwindcss/vite`, then import the theme once.

```tsx
import "@brainwav/brand-kit/theme.css"
import { Button } from "@brainwav/brand-kit/ui/button"
```

Read [components.yaml](components.yaml) before choosing one. For each component it says what it is for, when not to use it, what to use instead, and shows one correct example.

These are shadcn/ui copies that we own, changed for 44 px targets. Add more from `packages/brand-kit` with `npx shadcn@latest add <name>`, then point its `cn` and `@/ui` imports at `../lib/utils` and `./`. Remove any size under 44 px, and add the new component to `components.yaml`.
