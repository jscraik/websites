import { useState, type MouseEvent } from "react"
import { Monitor, Smartphone } from "lucide-react"
import parcel from "@brainwav/brand-kit/assets/opening-positioning.webp?url"
import check from "@brainwav/brand-kit/assets/opening-handover.png?url"
import { ButtonLink } from "@brainwav/brand-kit/ui/button"
import { SiteFooter, SiteHeader } from "@brainwav/brand-kit/ui/site-frame"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

// jscraik.com's links are the live ones. Jamie confirmed the ones for brainwav.io. Until that site is designed, they lead to where each thing lives today.
const portfolio = "https://jscraik.com", github = { label: "GitHub", href: "https://github.com/jscraik" }
const sites = {
  jscraik: {
    address: "jscraik.com",
    art: check,
    links: [{ label: "Work", href: `${portfolio}/proof/` }, { label: "About", href: `${portfolio}/now/` }, { label: "Blog", href: `${portfolio}/blog/` }, { label: "Contact", href: "mailto:jscraik@brainwav.io" }],
    elsewhere: [github, { label: "LinkedIn", href: "https://www.linkedin.com/in/jscraik/" }, { label: "X", href: "https://x.com/jscraik" }],
    action: `${portfolio}/work/skillsbar/`,
  },
  brainwav: {
    address: "brainwav.io",
    art: parcel,
    links: [{ label: "Skills SDK", href: "https://github.com/jscraik/skills-sdk" }, { label: "SkillsProof", href: `${portfolio}/work/skillsbar/` }, { label: "Jamie’s work", href: portfolio }],
    elsewhere: [github],
    action: `${portfolio}/work/skills-sdk/`,
  },
}
type Site = keyof typeof sites
type Words = { headline: string; text: string; action: string }

export default function SiteDemo({ words }: { words: Record<Site, Words> }) {
  const [site, setSite] = useState<Site>("jscraik")
  const [size, setSize] = useState("computer")
  const [current, setCurrent] = useState(sites.jscraik.links[0].href)
  const [destination, setDestination] = useState("")
  const { address, links, elsewhere, art } = sites[site], { headline, text, action } = words[site]

  const home = "https://" + address + "/"
  const active = links.find((link) => link.href === current)
  const marked = active ? active.label + " is marked in " + (site === "brainwav" ? "blue." : "orange.") : "Home selected. The page links have no fill."
  const pick = (next: Site) => {
    setSite(next)
    setCurrent(sites[next].links[0].href)
    setDestination("")
  }
  // This is a sample, so a press stays here and says what would happen. A press with Cmd, Ctrl or Shift still opens the link.
  const press = (event: MouseEvent) => {
    const pressed = (event.target as Element).closest("a")
    if (!pressed || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const href = pressed.getAttribute("href")
    const page = links.find((item) => item.href === href)
    if (page || pressed.hasAttribute("data-home")) {
      setCurrent(page?.href ?? home)
      setDestination("")
    } else {
      setDestination(href ?? "")
    }
  }

  return (
    <div className="ch-site">
      <div className="choose">
        <ToggleGroup type="single" variant="filled" spacing={1} aria-label="Site" value={site} onValueChange={(value) => value && pick(value as Site)}>
          {Object.entries(sites).map(([key, item]) => <ToggleGroupItem key={key} value={key}>{item.address}</ToggleGroupItem>)}
        </ToggleGroup>
        <div className="sizes"><ToggleGroup type="single" variant="filled" spacing={1} aria-label="Size" value={size} onValueChange={(value) => value && setSize(value)}>
          <ToggleGroupItem value="computer"><Monitor aria-hidden="true" /><span className="wide-label">Computer</span><span className="fit-label">Full width</span></ToggleGroupItem>
          <ToggleGroupItem value="phone"><Smartphone aria-hidden="true" />Phone</ToggleGroupItem>
        </ToggleGroup></div>
      </div>
      <p className="said" role="status">{destination ? "Destination · " + destination : marked}</p>
      <div className="site-stage" data-for={site}>
        <div className="site-page" role="group" aria-label={`Sample page on ${address}`} data-size={size} data-site={site === "brainwav" ? "technical" : "editorial"} onClick={press}>
          <SiteHeader site={site} home={home} links={links} current={current} />
          <div className="middle">
            <div className="site-copy">
              <strong>{headline}</strong>
              <p>{text}</p>
              <ButtonLink href={sites[site].action}>{action}</ButtonLink>
            </div>
            <div className="site-art">
              <img src={art} alt="" loading="lazy" />
            </div>
          </div>
          <SiteFooter site={site} links={links} elsewhere={elsewhere} />
        </div>
      </div>
    </div>
  )
}
