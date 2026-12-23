import { useState, type MouseEvent } from "react"
import { ButtonLink } from "@brainwav/brand-kit/ui/button"
import { SiteFooter, SiteHeader } from "@brainwav/brand-kit/ui/site-frame"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

// jscraik.com's links are the live ones. Jamie confirmed the ones for brainwav.io. Until that site is rebuilt, they lead to where each thing lives today.
const portfolio = "https://jscraik.com", github = { label: "GitHub", href: "https://github.com/jscraik" }
const sites = {
  jscraik: {
    address: "jscraik.com",
    links: [{ label: "Work", href: `${portfolio}/proof/` }, { label: "About", href: `${portfolio}/now/` }, { label: "Blog", href: `${portfolio}/blog/` }, { label: "Contact", href: "mailto:jscraik@brainwav.io" }],
    elsewhere: [github, { label: "LinkedIn", href: "https://www.linkedin.com/in/jscraik/" }, { label: "X", href: "https://x.com/jscraik" }],
    action: `${portfolio}/work/skillsbar/`,
  },
  brainwav: {
    address: "brainwav.io",
    links: [{ label: "Skills SDK", href: "https://github.com/jscraik/skills-sdk" }, { label: "SkillsProof", href: `${portfolio}/work/skillsbar/` }, { label: "Jamie’s work", href: portfolio }],
    elsewhere: [github],
    action: `${portfolio}/work/skills-sdk/`,
  },
}
type Site = keyof typeof sites
type Words = { headline: string; text: string; action: string }

export default function SiteDemo({ words }: { words: Record<Site, Words> }) {
  const [site, setSite] = useState<Site>("brainwav")
  const [size, setSize] = useState("computer")
  const [current, setCurrent] = useState(sites.brainwav.links[0].href)
  const [said, setSaid] = useState("Press a link to try it.")
  const { address, links, elsewhere } = sites[site], { headline, text, action } = words[site]

  const pick = (next: Site) => { setSite(next); setCurrent(sites[next].links[0].href); setSaid(`This is ${sites[next].address}.`) }
  // This is a sample, so a press stays here and says what would happen. A press with Cmd, Ctrl or Shift still opens the link.
  const press = (event: MouseEvent) => {
    const pressed = (event.target as Element).closest("a")
    if (!pressed || event.metaKey || event.ctrlKey || event.shiftKey) return
    event.preventDefault()
    const href = pressed.getAttribute("href")!, page = links.find((item) => item.href === href)
    if (page) setCurrent(href)
    if (pressed.hasAttribute("data-home")) setCurrent("/")
    setSaid(page ? `You are on ${page.label}.` : pressed.hasAttribute("data-home") ? "You are on the home page, so no block is filled." : `On the real site, this opens “${pressed.textContent}”.`)
  }

  return (
    <div className="ch-site">
      <div className="choose">
        <ToggleGroup type="single" variant="outline" aria-label="Site" value={site} onValueChange={(value) => value && pick(value as Site)}>
          {Object.entries(sites).map(([key, item]) => <ToggleGroupItem key={key} value={key}>{item.address}</ToggleGroupItem>)}
        </ToggleGroup>
        <div className="sizes"><ToggleGroup type="single" variant="outline" aria-label="Size" value={size} onValueChange={(value) => value && setSize(value)}>
          <ToggleGroupItem value="computer">Computer</ToggleGroupItem>
          <ToggleGroupItem value="phone">Phone</ToggleGroupItem>
        </ToggleGroup></div>
      </div>
      <div className="site-stage" data-for={site}>
        <div className="site-page" role="group" aria-label={`Sample page on ${address}`} data-size={size} data-site={site === "brainwav" ? "technical" : "editorial"} onClick={press}>
          <SiteHeader site={site} links={links} current={current} />
          <div className="middle">
            <strong>{headline}</strong>
            <p>{text}</p>
            <ButtonLink href={sites[site].action}>{action}</ButtonLink>
          </div>
          <SiteFooter site={site} links={links} elsewhere={elsewhere} />
        </div>
      </div>
      <p className="said" role="status">{said}</p>
    </div>
  )
}
