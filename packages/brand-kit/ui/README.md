# Shared components (shadcn/ui)

The [private brand guide](../../../apps/brand/README.md) uses these React components. The root Astro portfolio uses its own components and styles.

The guide already configures React and Tailwind CSS 4 with `@astrojs/react` and `@tailwindcss/vite`. Load the theme once in the shared layout and import each control where you use it.

```tsx
import "@brainwav/brand-kit/theme.css"
import { Button } from "@brainwav/brand-kit/ui/button"
```

Read [components.yaml](components.yaml) before choosing one. For each component it says what it is for, when not to use it, what to use instead, and shows one correct example.

These are shadcn/ui copies that we own, changed for 44 px targets. Add more from `packages/brand-kit` with `npx shadcn@latest add <name>`, then point its `cn` and `@/ui` imports at `../lib/utils` and `./`. Remove any size under 44 px, and add the new component to `components.yaml`.
