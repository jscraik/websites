import * as React from "react"
import { cn } from "../lib/utils"
import jamie from "../assets/name-jamie.svg?url"
import jamieNarrow from "../assets/name-jamie-narrow.svg?url"
import brainwav from "../assets/name-brainwav.svg?url"
import brainwavNarrow from "../assets/name-brainwav-narrow.svg?url"

type Site = "jscraik" | "brainwav"
type SiteLink = { href: string; label: string }

const names = {
  jscraik: { text: "Jamie Scott Craik", wide: [jamie, 1128, 114], narrow: [jamieNarrow, 331, 320] },
  brainwav: { text: "brAInwav", wide: [brainwav, 1112, 192], narrow: [brainwavNarrow, 331, 54] },
} as const

function Links({ links, current }: { links: SiteLink[]; current?: string }) {
  return (
    <ul>
      {links.map(({ href, label }) => (
        <li key={href}>
          <a data-slot="site-link" href={href} aria-current={href === current ? "page" : undefined}>{label}</a>
        </li>
      ))}
    </ul>
  )
}

// The site's name, then one square block for each main page. The page you are on is filled.
// Its styles are in theme.css. It goes by the width it is given, so it also works inside a narrow column.
function SiteHeader({
  site,
  links,
  current,
  home = "/",
  className,
  ...props
}: React.ComponentProps<"header"> & {
  site: Site
  links: SiteLink[]
  /** The href of the page being shown. */
  current?: string
  home?: string
}) {
  return (
    <header data-slot="site-header" data-for={site} className={cn(className)} {...props}>
      <div>
        <a data-slot="site-link" data-home href={home} aria-current={home === current ? "page" : undefined}>
          {site === "brainwav" ? <span>br<b>AI</b>nwav</span> : names[site].text}
        </a>
        <nav aria-label="Main"><Links links={links} current={current} /></nav>
      </div>
    </header>
  )
}

// The site's name in printed dots, the main pages again, then the places outside the site.
function SiteFooter({
  site,
  links,
  elsewhere,
  className,
  ...props
}: React.ComponentProps<"footer"> & {
  site: Site
  links: SiteLink[]
  elsewhere: SiteLink[]
}) {
  const { text, wide, narrow } = names[site]
  return (
    <footer data-slot="site-footer" className={cn(className)} {...props}>
      <div>
        {[wide, narrow].map(([src, width, height], index) => (
          <img key={src} data-size={index ? "narrow" : "wide"} src={src} width={width} height={height} alt={text} loading="lazy" decoding="async" />
        ))}
        <nav aria-label="Footer">
          <Links links={links} />
          <Links links={elsewhere} />
        </nav>
      </div>
    </footer>
  )
}

export { SiteHeader, SiteFooter, type SiteLink }
