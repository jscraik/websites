# Shared components (shadcn/ui)

React components for jscraik.com, brainwav.io and the brand guide, in the brand colours and fonts.

A site needs React and Tailwind CSS 4: add `@astrojs/react` and `@tailwindcss/vite`, then import the theme once.

```tsx
import "@brainwav/brand-kit/theme.css"
import { Button } from "@brainwav/brand-kit/ui/button"
```

| File | Use it for | Note |
|---|---|---|
| `button` | An action, or a link with `asChild` | One default (orange) button per view |
| `enquiry-form` | Asking about work | `onSubmit` must send, and throw on failure |
| `toaster` | Saying something finished elsewhere | Mount once, then call `toast()` from `sonner` |
| `email-field` | Collecting an address | Sends only when `onSubmit` is set |
| `field`, `use-form` | Building another form | Errors show on leaving or sending, then clear as you type |
| `textarea`, `checkbox` | Longer text, yes or no | Wrap a checkbox and its words in one `label` |
| `copy-button` | Copying a short piece of text | |
| `input`, `label` | Other form fields | Every input needs a label |
| `accordion` | A short answer shown in place | Not for content people must not miss |
| `toggle-group` | Switching views in place | Use links to go to another page. The group’s `variant` and `size` override an item’s own |
| `item` | A few next steps | |
| `carousel` | A row that scrolls sideways | |
| `alert` | A result, said in words with an icon | |

These are shadcn/ui copies that we own, changed for 44 px targets. Add more from `packages/brand-kit` with `npx shadcn@latest add <name>`, then point its `cn` and `@/ui` imports at `../lib/utils` and `./`.
