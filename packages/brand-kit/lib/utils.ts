import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Without this, text-h2 and text-muted-foreground look like two colours and one is dropped.
const twMerge = extendTailwindMerge({ extend: { theme: { text: ["display", "h1", "h2", "h3", "label"] } } });

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
