import { scene } from "./scene"
import { contactSheet, looks, promptFor } from "./treatments"
import { exposure, readTreatment, selectTreatment } from "./timeline"
import { bindTransport, project, replay } from "./transport"

const find = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!
const picker = find(".proto-picker")
const highlight = find(".proto-picker-highlight")
const families = [...picker.querySelectorAll<HTMLButtonElement>("button:not(.proto-picker-replay)")]
const choices = [...document.querySelectorAll<HTMLButtonElement>("#medium button")]
const compare = find<HTMLButtonElement>("#compare")
const picture = find<HTMLCanvasElement>("#picture")
const stage = find("#stage")
const reference = find<HTMLCanvasElement>("#reference")
const split = find<HTMLInputElement>("#split")
const divider = find("#divider")
const duration = find<HTMLInputElement>("#duration")
const url = new URL(location.href)
let right = readTreatment(url.searchParams)
let left: number | null = null
let paintRight: (t: number) => void
let paintLeft: ((t: number) => void) | undefined

function moveHighlight() {
  const item = families[Math.floor(right / 2)]
  highlight.style.width = item.offsetWidth + "px"
  highlight.style.transform = "translateX(" + item.offsetLeft + "px)"
}

function buttons() {
  families.forEach((item, i) => {
    const current = i === Math.floor(right / 2)
    item.toggleAttribute("data-active", current)
    if (current) item.setAttribute("aria-current", "true")
    else item.removeAttribute("aria-current")
  })
  choices.forEach(item => {
    const i = Number(item.dataset.look)
    item.setAttribute("aria-pressed", String(i === right))
    item.toggleAttribute("data-left", i === left)
    item.setAttribute("aria-label", looks[i].name + (i === left ? ", on the left. Swap sides" : ""))
  })
  moveHighlight()
}

function keepVisible() {
  const index = contactSheet.indexOf(right)
  find("#number").textContent = (index + 1) + " / " + choices.length
  const strip = find("#medium")
  if (strip.scrollWidth <= strip.clientWidth) return
  const bounds = choices[index].getBoundingClientRect()
  const edge = strip.getBoundingClientRect()
  if (bounds.left < edge.left + 6 || bounds.right > edge.right - 6) {
    strip.scrollLeft += bounds.left - edge.left - parseFloat(getComputedStyle(strip).paddingLeft)
  }
}

function reveal() {
  if (left === null) return
  const share = Number(split.value)
  reference.style.clipPath = "inset(0 " + (100 - share) + "% 0 0)"
  divider.style.setProperty("--split", share + "%")
  split.setAttribute("aria-valuetext", looks[left].name + " " + share + "%, " + looks[right].name + " " + (100 - share) + "%")
}

// Let Safari own vertical scrolling over the picture. A tap commits on release.
// The native range still owns keyboard and assistive technology interaction.
let origin: {x: number; y: number} | undefined
function dragDivider(event: PointerEvent) {
  if (!event.isPrimary || !stage.hasPointerCapture(event.pointerId) || split.hidden) return
  if (origin) {
    const dx = Math.abs(event.clientX - origin.x)
    const dy = Math.abs(event.clientY - origin.y)
    if (dy > 5 && dy > dx) return stage.releasePointerCapture(event.pointerId)
    if (dx < 5 && event.type === "pointermove") return
    origin = undefined
  }
  const bounds = picture.getBoundingClientRect()
  split.valueAsNumber = 100 * (event.clientX - bounds.left) / bounds.width
  reveal()
}

function grabDivider(event: PointerEvent) {
  if (split.hidden || !event.isPrimary || event.button !== 0) return
  stage.setPointerCapture(event.pointerId)
  origin = { x: event.clientX, y: event.clientY }
  if (event.pointerType === "mouse") {
    event.preventDefault()
    split.focus({ preventScroll: true })
    dragDivider(event)
  }
}

function compareState() {
  const single = left === null
  compare.setAttribute("aria-pressed", String(!single))
  split.hidden = reference.hidden = divider.hidden = single
  find("#choice").textContent = single ? "Choose a treatment" : "Choose the right side"
  reveal()
}

function refresh() {
  const selected = looks[right]
  const speed = exposure(Number(duration.value), selected.fps, left === null ? undefined : looks[left].fps)
  project(speed.rate, t => { paintRight(t); paintLeft?.(t) })
  find("#fps").textContent = (left === null ? "" : "Matched at ") + speed.rate + " fps"
  find("#prompt").textContent = promptFor(right, Number(duration.value))
  find("#copy span").textContent = "Copy prompt"
}

function caption() {
  const name = looks[right].name
  const pair = left === null ? name : looks[left].name + " and " + name
  find("#look").textContent = pair
  find("#use").textContent = left === null ? looks[right].use
    : "Drag the divider to compare the same moment. Choose the left treatment again to swap sides."
  find("#cost").textContent = name + " · " + looks[right].cost
  picture.setAttribute("aria-label", pair + ". A light arcs from left to right and settles at the far end.")
}

function mount() {
  paintRight = scene(picture, right)
  paintLeft = left === null ? undefined : scene(reference, left)
  buttons()
  keepVisible()
  compareState()
  caption()
  refresh()
}

function pick(index: number) {
  if (index === right) return
  const next = selectTreatment(right, left, index)
  right = next.right
  left = next.left
  url.searchParams.set("v", String(Math.floor(right / 2) + 1))
  url.searchParams.set("finish", String(right % 2 + 1))
  history.replaceState(null, "", url)
  mount()
}

function toggleComparison() {
  if (left === null) {
    left = right
    split.value = "50"
    pick(right === 3 ? 4 : 3)
  } else {
    left = null
    mount()
  }
}

function family(index: number) {
  pick(index === 3 ? 6 : index * 2 + right % 2)
}

function handlesKey(e: KeyboardEvent) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || e.repeat || e.defaultPrevented) return false
  if (e.target instanceof HTMLInputElement && e.target.type === "range") return e.key === "Escape"
  return !(e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable],#toc,header"))
}

function shortcuts(e: KeyboardEvent) {
  if (!handlesKey(e)) return
  if (/^[1234]$/.test(e.key)) family(Number(e.key) - 1)
  else if (e.key.toLowerCase() === "r") replay()
  else if (e.key === "Escape" && left !== null) {
    toggleComparison()
    compare.focus({ preventScroll: true })
  }
  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") arrows(e)
  else return
  e.preventDefault()
}

function arrows(e: KeyboardEvent) {
  const direction = e.key === "ArrowLeft" ? -1 : 1
  const i = choices.indexOf(e.target as HTMLButtonElement)
  if (i >= 0) {
    const item = choices[(i + direction + choices.length) % choices.length]
    item.focus()
    item.click()
    return
  }
  const group = (Math.floor(right / 2) + direction + families.length) % families.length
  family(group)
  if (picker.contains(e.target as Node)) families[group].focus()
}

async function copyPrompt() {
  const text = find("#prompt").textContent!
  try {
    await navigator.clipboard.writeText(text)
    if (text === find("#prompt").textContent) find("#copy span").textContent = "Copied"
  } catch {
    window.getSelection()?.selectAllChildren(find("#prompt"))
    find("#copy span").textContent = "Select and copy the text"
  }
}

families.forEach((item, i) => item.onclick = () => family(i))
choices.forEach(item => {
  const index = Number(item.dataset.look)
  scene(item.querySelector("canvas")!, index, true)(.5)
  item.onclick = () => pick(index)
})
compare.onclick = toggleComparison
find("#previous").onclick = () => pick(contactSheet.at(contactSheet.indexOf(right) - 1)!)
find("#next").onclick = () => pick(contactSheet[(contactSheet.indexOf(right) + 1) % contactSheet.length])
split.oninput = reveal
stage.onpointerdown = grabDivider
stage.onpointermove = dragDivider
stage.onpointerup = dragDivider
find("#copy").onclick = copyPrompt
document.addEventListener("keydown", shortcuts)
new ResizeObserver(moveHighlight).observe(picker)
new ResizeObserver(keepVisible).observe(find("#medium"))
mount()
bindTransport(refresh)
requestAnimationFrame(() => requestAnimationFrame(() => picker.setAttribute("data-ready", "")))
