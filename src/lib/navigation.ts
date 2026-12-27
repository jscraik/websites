import { publicProfile } from "./public-profile";

/** The main pages, in the order every header shows them. */
export const navItems = [
  { href: "/proof/", label: "Work" },
  { href: "/now/", label: "About" },
  { href: publicProfile.links.email, label: "Contact" }
] as const;

/** Places outside this site, shown in the footer. */
export const elsewhereItems = [
  { href: "https://github.com/jscraik", label: "GitHub" },
  { href: "https://www.linkedin.com/in/jscraik/", label: "LinkedIn" },
  { href: "https://x.com/jscraik", label: "X" }
] as const;
