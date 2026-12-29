import { useEffect, useRef, useState } from "react"
import { CheckIcon, FilterIcon, Trash2Icon } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"
import { Choice } from "@brainwav/brand-kit/ui/choice"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"
import { categories, groups, initial, matches, parseViews, ranges, toggle, viewName } from "./inventory"
import type { Filter, Product, View } from "./inventory"

const storage = "brainwav.components.product-views.v1"
type Filters = { items: Product[], filter: Filter, change: (filter: Filter) => void }

function useViews() {
  const [views, replace] = useState<View[]>([])
  const [local, keep] = useState(true)
  useEffect(() => {
    try { replace(parseViews(localStorage.getItem(storage))) } catch { keep(false) }
  }, [])
  function save(next: View[]) {
    replace(next)
    try { localStorage.setItem(storage, JSON.stringify(next)) } catch { keep(false) }
  }
  return { views, save, local }
}

function StockRange({ filter, change, items }: Filters) {
  const count = (stock: Filter["stock"]) => items.filter(item => matches(item, { ...filter, stock })).length
  return <div>
    <strong>Stock</strong>
    <ToggleGroup type="single" variant="filled" spacing={1} value={filter.stock} aria-label="Stock" className="flex-wrap"
      onValueChange={value => { if (value) change({ ...filter, stock: value as Filter["stock"] }) }}>
      {ranges.map(range => <ToggleGroupItem key={range} value={range}>{range} ({count(range)})</ToggleGroupItem>)}
    </ToggleGroup>
  </div>
}

function Category({ items, filter, change }: Filters) {
  const count = (name: string) => items.filter(item => matches(item, { ...filter, categories: [name] })).length
  return <fieldset>
    <legend>Category</legend>
    <div className="stock-line">{categories.map(name => <Choice key={name} control={
      <Checkbox checked={filter.categories.includes(name)}
        onCheckedChange={() => change({ ...filter, categories: toggle(filter.categories, name) })} />
    }>{name} ({count(name)})</Choice>)}</div>
  </fieldset>
}

function NameView({ views, save }: { views: View[], save: (name: string) => void }) {
  const [text, type] = useState("")
  const label = viewName(text, views)
  return <form onSubmit={event => { event.preventDefault(); if (label) { save(label); type("") } }}>
    <Label htmlFor="stock-name">Save these filters as a view</Label>
    <div className="stock-line">
      <Input id="stock-name" value={text} maxLength={24} placeholder="Low stock" onChange={e => type(e.target.value)}
        aria-invalid={!!text && !label} aria-describedby="stock-error" />
      <Button disabled={!label}><CheckIcon />Save view</Button>
    </div>
    <p id="stock-error" role="status">{text && !label ? "Choose a new name for this view." : ""}</p>
  </form>
}

function picker(views: View[], filter: Filter) {
  const names = [...groups, ...views.map(view => view.name)]
  const value = "name" in filter && typeof filter.name === "string" ? filter.name : filter.group
  const get = (name: string) => views.find(view => view.name === name)
    ?? { ...initial, group: groups.find(group => group === name) ?? "All" }
  return { names, value, get }
}

function ViewSwitch({ views, filter, change }: Filters & { views: View[] }) {
  const { names, value, get } = picker(views, filter)
  return <ToggleGroup type="single" variant="filled" spacing={1} aria-label="Product views"
    className="flex-wrap" value={value} onValueChange={name => { if (name) change(get(name)) }}>
    {names.map(name => <ToggleGroupItem key={name} value={name}>{name}</ToggleGroupItem>)}
  </ToggleGroup>
}

function ActiveFilters({ filter, change }: Filters) {
  const active = [...filter.categories]
  if (filter.stock !== initial.stock) active.push(filter.stock)
  if (!active.length) return null
  return <div className="stock-line">
    <span>{filter.group} · {active.join(" · ")}</span>
    <Button variant="link" onClick={() => change({ ...initial, group: filter.group })}>Clear filters</Button>
  </div>
}

function useFilterPanel({ change, filter }: Filters) {
  const { views, local, save } = useViews()
  const [open, show] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  const done = (next: View[], value: Filter | View) => {
    save(next)
    change(value)
    show(false)
    trigger.current?.focus()
  }
  const add = (name: string) => done([...views, { ...filter, name }], { ...filter, name })
  const remove = () => done(views.filter(view => view.name !== picker(views, filter).value), initial)
  return { views, local, open, show, add, remove, trigger }
}

export function ProductViews(props: Filters) {
  const { views, open, show, add, remove, trigger, local } = useFilterPanel(props)
  const edit = (filter: Filter) => props.change({ group: filter.group, stock: filter.stock, categories: filter.categories })
  return <div className="stock-views">
    <div className="stock-line"><ViewSwitch {...props} views={views} />
      <Button ref={trigger} variant="outline" aria-expanded={open} aria-controls="stock-filters" onClick={() => show(!open)}><FilterIcon />Filters</Button>
      {"name" in props.filter && <Button variant="ghost" onClick={remove}><Trash2Icon />Remove view</Button>}
    </div>
    <ActiveFilters {...props} />
    <div id="stock-filters" hidden={!open}><Category {...props} change={edit} /><StockRange {...props} change={edit} />
      <NameView views={views} save={add} /></div>
    {!local && <p role="status">Storage is off. New views last until you reload.</p>}
  </div>
}
