export type Product = {
  id: string
  name: string
  category: string
  stock: number
  price: number
  sold: number
  supplier: string
  material: string
  editions: [string, string]
  draft?: boolean
  archived?: boolean
}

// The shop is fictional. Prices stay in pence, including during a bulk change.
export const samples: Product[] = [
  { id: "P01", name: "Tide", category: "Print", stock: 18, price: 3400, sold: 42,
    supplier: "Firth Press", material: "Cotton rag", editions: ["Blue", "Ink"] },
  { id: "B02", name: "Index", category: "Book", stock: 7, price: 1650, sold: 13,
    supplier: "North Bindery", material: "Linen", editions: ["Cloth", "Paper"] },
  { id: "P03", name: "Orbit", category: "Print", stock: 4, price: 2800, sold: 0,
    supplier: "Firth Press", material: "Vellum", editions: ["Orange", "Ink"], draft: true },
  { id: "C04", name: "Lines", category: "Card", stock: 26, price: 450, sold: 54,
    supplier: "Paper Works", material: "Recycled card", editions: ["Folded", "Flat"] },
  { id: "B05", name: "Signal", category: "Book", stock: 0, price: 2200, sold: 0,
    supplier: "North Bindery", material: "Linen", editions: ["Blue", "Paper"], draft: true },
  { id: "C06", name: "Relay", category: "Card", stock: 9, price: 550, sold: 21,
    supplier: "Paper Works", material: "Satin", editions: ["Blue", "Orange"] },
]

export const groups = ["All", "Drafts", "Archived"] as const
export const categories = [...new Set(samples.map(item => item.category))]
export const ranges = ["Any stock", "Under 10", "10 or more", "Sold out"] as const
export type Filter = { group: typeof groups[number], categories: string[], stock: typeof ranges[number] }
export type View = Filter & { name: string }
export const initial: Filter = { group: "All", categories: [], stock: "Any stock" }
export const priceLabel = (pence: number) => "£" + (pence / 100).toFixed(2)

export function toggle(list: string[], value: string) {
  return list.includes(value) ? list.filter(item => item !== value) : [...list, value]
}

function matchesStock(stock: number, range: Filter["stock"]) {
  if (range === "Under 10") return stock < 10
  if (range === "10 or more") return stock >= 10
  if (range === "Sold out") return stock === 0
  return true
}

export function matches(item: Product, filter: Filter) {
  if (!!item.archived !== (filter.group === "Archived")) return false
  if (filter.group === "Drafts" && !item.draft) return false
  if (filter.categories.length && !filter.categories.includes(item.category)) return false
  return matchesStock(item.stock, filter.stock)
}

export function amount(field: "price" | "stock", text: string) {
  const clean = text.trim()
  if (field === "stock") return /^\d{1,4}$/.test(clean) ? Number(clean) : null
  if (!/^\d{1,4}([.,]\d{1,2})?$/.test(clean)) return null
  const [whole, pennies = ""] = clean.split(/[.,]/)
  return Number(whole) * 100 + Number(pennies.padEnd(2, "0"))
}

export function viewName(text: string, views: View[]) {
  const label = text.trim().replace(/\s+/g, " ")
  if (!label || label.length > 24) return ""
  const taken = [...groups, ...views.map(view => view.name)]
  return taken.some(name => name.toLowerCase() === label.toLowerCase()) ? "" : label
}

function valid(view: View, views: View[]) {
  return view && typeof view.name === "string" && !!viewName(view.name, views)
    && groups.includes(view.group) && ranges.includes(view.stock)
    && Array.isArray(view.categories) && view.categories.every(category => categories.includes(category))
}

export function parseViews(json: string | null): View[] {
  const views: View[] = []
  try {
    const items = JSON.parse(json ?? "[]")
    if (!Array.isArray(items)) return []
    for (const item of items) {
      if (valid(item, views)) views.push({ name: viewName(item.name, views), group: item.group,
        stock: item.stock, categories: [...new Set<string>(item.categories)] })
    }
  } catch { return [] }
  return views
}

export type Change = Partial<Pick<Product, "stock" | "price" | "archived">>
export type Shelf = { items: Product[], selected: string[], status: string, before?: Product[] }
export type Action = { type: "change", ids: string[], patch: Change, filter: Filter, status: string }
  | { type: "undo" } | { type: "reset" } | { type: "toggle", id: string } | { type: "select", ids: string[] }
export const start: Shelf = { items: samples, selected: [], status: "" }

function change(shelf: Shelf, action: Extract<Action, { type: "change" }>) {
  const { ids, patch, filter, status } = action
  const items = shelf.items.map(item => ids.includes(item.id) ? { ...item, ...patch } : item)
  const selected = shelf.selected.filter(id => items.some(item => item.id === id && matches(item, filter)))
  return { items, selected, before: shelf.items, status }
}

export function update(shelf: Shelf, action: Action): Shelf {
  switch (action.type) {
    case "change": return change(shelf, action)
    case "undo": return { items: shelf.before ?? shelf.items, status: "Last change undone.", selected: [] }
    case "reset": return { ...start, status: "Sample stock and prices reset." }
    case "select": return { ...shelf, selected: action.ids, status: "" }
    case "toggle": return { ...shelf, selected: toggle(shelf.selected, action.id), status: "" }
  }
}
