import { RadioGroup, RadioGroupItem } from "@brainwav/brand-kit/ui/radio-group"
import { useState } from "react"
import { Toggle } from "@brainwav/brand-kit/ui/toggle"
import "./icon-platforms.css"

const platforms = [
  {
    name: "Apple", spec: "1024 × 1024 px", action: "Greyscale",
    off: "Look for the orange centre in the Dock.",
    on: "Can you separate the centre from the ring without colour?",
    note: "Try separate branches, ring and centre layers. Check Mono and Liquid Glass in Icon Composer.",
    link: "Apple app icons", href: "https://developer.apple.com/design/human-interface-guidelines/app-icons/",
  },
  {
    name: "Windows", spec: "48 × 48 grid", action: "Show grid",
    off: "Check the weight of the branches against the ring.",
    on: "Look for thin branches that fall between grid lines.",
    note: "Check the silhouette on both light and dark taskbars. Simplify details that merge at small sizes.",
    link: "Windows app icons", href: "https://learn.microsoft.com/en-us/windows/apps/design/iconography/app-icon-design",
  },
  {
    name: "Mobile", spec: "Android · 108 × 108 dp", action: "Round mask",
    off: "The dashed circle marks the central 66 dp safe area.",
    on: "The mask clips the outer branches. Does the centre survive?",
    note: "Test adaptive layers in the launcher. Prepare a separate 512 × 512 px image for Google Play.",
    link: "Android adaptive icons", href: "https://developer.android.com/develop/ui/views/launch/icon_design_adaptive",
  },
]

function Platform({ platform, icon }: { platform: typeof platforms[number]; icon: string }) {
  const { name, spec, action, off, on, note, link, href } = platform
  const [active, setActive] = useState(true)
  return <div className="platform-proof" data-platform={name} data-active={active}>
    <header><h3>{name}</h3><span>{spec}</span></header>
    <div className="platform-stage">
      <div className="platform-drawing">
        <img src={icon} alt={`brAInwav icon for the ${name} comparison`} width="192" height="192" loading="lazy" />
        {name === "Windows" && active && <svg aria-hidden="true" viewBox="0 0 48 48">
          {Array.from({ length: 47 }, (_, i) => i + 1).map(n =>
            <path key={n} d={`M0 ${n}H48 M${n} 0V48`} stroke="currentColor" strokeWidth=".15" />)}
        </svg>}
      </div>
    </div>
    <div className="platform-notes">
      <Toggle variant="filled" pressed={active} onPressedChange={setActive}>{action}</Toggle>
      <p role="status">{active ? on : off}</p>
      <p>{note}</p>
      <a href={href}>{link}</a>
    </div>
  </div>
}

export default function IconPlatforms({ icon, small, ring }: { icon: string; small: string; ring: string }) {
  const [size, setSize] = useState(32)
  const [dark, setDark] = useState(false)
  const src = size < 32 ? ring : small
  return <div className="platform-study">
    <div className="platform-grid">
      {platforms.map(platform => <Platform key={platform.name} platform={platform} icon={icon} />)}
    </div>
    <div className="platform-controls">
      <fieldset>
        <legend>Compare the same canvas size</legend>
        <RadioGroup className="flex flex-wrap" aria-label="Compare the same canvas size" name="platform-size" value={String(size)} onValueChange={next => setSize(Number(next))}>
          {[16, 24, 32, 48].map(n => <label key={n}>
            <RadioGroupItem value={String(n)} />{n} px
          </label>)}
        </RadioGroup>
      </fieldset>
      <Toggle variant="filled" pressed={dark} onPressedChange={setDark}>Dark background</Toggle>
    </div>
    <p>Try 24 px with the round mask on. Watch where the blue ring meets the edge.</p>
    <div className="platform-strip" data-dark={dark}>
      {platforms.map(({ name }) => <div key={name} data-platform={name}>
        <img width={size} height={size} src={src} loading="lazy" alt="" />
        <span>{name}</span>
      </div>)}
    </div>
    <output>{size} px · {size < 32 ? "Ring alone" : "Simplified branches"} · {dark ? "Ink" : "Paper"}</output>
    {size < 32 && <p>The web ring extends beyond Android’s safe area. Scale the foreground down before using it in a launcher.</p>}
  </div>
}
