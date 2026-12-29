import { Fragment, useId, useReducer, useRef, useState } from "react"
import type { Dispatch } from "react"
import { ArchiveIcon, ArchiveRestoreIcon, ChevronRightIcon, Undo2Icon, XIcon } from "lucide-react"
import { Button } from "@brainwav/brand-kit/ui/button"
import { Checkbox } from "@brainwav/brand-kit/ui/checkbox"
import { Choice } from "@brainwav/brand-kit/ui/choice"
import { Input } from "@brainwav/brand-kit/ui/input"
import { Label } from "@brainwav/brand-kit/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@brainwav/brand-kit/ui/table"
import { amount, initial, matches, priceLabel, start, update } from "./inventory"
import type { Action, Change, Filter, Product, Shelf } from "./inventory"
import { ProductViews } from "./ProductViews"
import "./stock.css"

type Shop = { shelf: Shelf, dispatch: Dispatch<Action>, filter: Filter, visible: Product[] }
type ProductProps = { shop: Shop, item: Product }
type Field = "stock" | "price"

function change(shop: Shop, ids: string[], patch: Change, status: string) {
  shop.dispatch({ type: "change", filter: shop.filter, ids, patch, status })
}

function Pick({ name, selected, onChange }: { name: string, selected: boolean | "indeterminate", onChange: () => void }) {
  return <Choice control={<Checkbox checked={selected} onCheckedChange={onChange} aria-label={name} />}>
    <span className="sr-only">{name}</span>
  </Choice>
}

function Heading({ shelf, dispatch, visible }: Shop) {
  const count = shelf.selected.length
  const all = count > 0 && count === visible.length
  const select = () => dispatch({ type: "select", ids: all ? [] : visible.map(row => row.id) })
  return <TableHeader><TableRow>
    <TableHead scope="col"><div className="stock-product">
      {visible.length > 0 && <Pick name="Select all visible products" selected={all || (count ? "indeterminate" : false)} onChange={select} />}
      Product
    </div></TableHead>
    {["Stock", "Price", "Status", "Category", "Sold", "Supplier", "Material"].map(name =>
      <TableHead scope="col" key={name}>{name}</TableHead>)}
  </TableRow></TableHeader>
}

function ProductName({ item, shop, expand, open }: ProductProps & { expand: () => void, open: boolean }) {
  return <TableHead scope="row"><div className="stock-product">
    <Pick name={"Select " + item.name} selected={shop.shelf.selected.includes(item.id)}
      onChange={() => shop.dispatch({ type: "toggle", id: item.id })} />
    <Button variant="ghost" aria-expanded={open} aria-label={item.name + " editions"} onClick={expand}>
      <ChevronRightIcon aria-hidden="true" />
      <span className="stock-cover" data-product={item.id} aria-hidden="true" />{item.name}
    </Button>
  </div></TableHead>
}

function Editions({ item }: { item: Product }) {
  return item.editions.map((name, index) => <TableRow key={name} data-edition="">
    <TableHead scope="row"><span className="stock-edition">{name}</span></TableHead>
    <TableCell>{index ? Math.floor(item.stock / 2) : Math.ceil(item.stock / 2)}</TableCell>
    <TableCell>{priceLabel(item.price)}</TableCell>
    <TableCell colSpan={5}>{item.name} · {item.id}–{index + 1}</TableCell>
  </TableRow>)
}

function useEdit({ shop, item, field }: ProductProps & { field: Field }) {
  const [draft, type] = useState<string | null>(null)
  const original = field === "stock" ? String(item.stock) : (item.price / 100).toFixed(2)
  const button = useRef<HTMLButtonElement>(null)
  const finish = (save: boolean, focus: boolean) => {
    const value = amount(field, draft ?? "")
    if (save && value === null) return
    if (save && value !== null && value !== item[field]) change(shop, [item.id], { [field]: value }, item.name + " " + field + " updated.")
    type(null)
    if (focus) requestAnimationFrame(() => (button.current ?? document.getElementById("stock-results"))?.focus())
  }
  return { draft, type, original, button, finish }
}

function Editable(props: ProductProps & { field: Field }) {
  const { field, item } = props
  const { draft, type, original, button, finish } = useEdit(props)
  const name = item.name + " " + field
  const id = useId()
  if (draft === null) return <Button variant="ghost" ref={button} aria-label={"Edit " + name + ", " + original}
    onClick={() => type(original)}>{field === "price" ? priceLabel(item.price) : item.stock}</Button>
  const bad = amount(field, draft) === null
  return <><Input autoFocus value={draft} aria-label={name} aria-invalid={bad} aria-describedby={bad ? id : undefined}
    inputMode={field === "price" ? "decimal" : "numeric"} onFocus={e => e.target.select()}
    onChange={e => type(e.target.value)} onBlur={() => finish(true, false)}
    onKeyDown={e => { if (["Enter", "Escape"].includes(e.key)) finish(e.key === "Enter", true) }} />
    {bad && <small role="alert" id={id}>{field === "price" ? "Use £0 to £9999.99." : "Use 0 to 9999."}</small>}</>
}

function ProductRow({ item, shop }: ProductProps) {
  const [open, show] = useState(false)
  const state = item.archived ? "Archived" : item.draft ? "Draft" : "Live"
  return <Fragment><TableRow data-state={shop.shelf.selected.includes(item.id) ? "selected" : undefined}>
    <ProductName item={item} shop={shop} expand={() => show(!open)} open={open} />
    <TableCell><Editable field="stock" item={item} shop={shop} /></TableCell>
    <TableCell><Editable field="price" item={item} shop={shop} /></TableCell>
    <TableCell><span className="stock-state" data-live={state === "Live"}>{state}</span></TableCell>
    <TableCell>{item.category}</TableCell><TableCell>{item.sold}</TableCell>
    <TableCell>{item.supplier}</TableCell><TableCell>{item.material}</TableCell>
  </TableRow>{open && <Editions item={item} />}</Fragment>
}

function SetPrice({ shop, close }: { shop: Shop, close: () => void }) {
  const [text, type] = useState("")
  const price = amount("price", text)
  const apply = () => {
    if (price === null) return
    change(shop, shop.shelf.selected, { price }, "Price set to " + priceLabel(price) + " for all selected products.")
    close()
  }
  return <form className="stock-line" onSubmit={e => { e.preventDefault(); apply() }}>
    <Label htmlFor="bulk-price">Price (£)</Label><Input id="bulk-price" inputMode="decimal" autoFocus value={text}
      onChange={e => type(e.target.value)} onKeyDown={e => { if (e.key === "Escape") close() }} />
    <Button variant="outline" disabled={price === null}>Apply</Button><Button type="button" variant="ghost" onClick={close}>Cancel</Button>
    {text && price === null && <span role="alert">Use £0 to £9999.99.</span>}
  </form>
}

const focusResults = () => document.getElementById("stock-results")?.focus()

function BulkActions({ shop }: { shop: Shop }) {
  const [editing, edit] = useState(false)
  const price = useRef<HTMLButtonElement>(null)
  const restore = shop.filter.group === "Archived"
  const ids = shop.shelf.selected
  const message = ids.length + (ids.length === 1 ? " product " : " products ") + (restore ? "restored." : "archived.")
  return <div className="stock-bulk stock-line" aria-label="Bulk actions" role="group">
    <strong>{ids.length} selected</strong>
    {editing ? <SetPrice shop={shop} close={() => { edit(false); requestAnimationFrame(() => price.current?.focus()) }} />
      : <Button ref={price} variant="outline" onClick={() => edit(true)}>Set price</Button>}
    {!editing && <Button variant="secondary" onClick={() => { change(shop, ids, { archived: !restore }, message); focusResults() }}>
      {restore ? <><ArchiveRestoreIcon />Restore</> : <><ArchiveIcon />Archive</>}</Button>}
    <Button variant="ghost" size="icon" aria-label="Clear selection" onClick={() => { shop.dispatch({ type: "select", ids: [] }); focusResults() }}><XIcon /></Button>
  </div>
}

function StockTable({ shop }: { shop: Shop }) {
  const { visible, shelf, dispatch } = shop
  return <div className="stock-sheet">
    <div className="stock-line" id="stock-results" tabIndex={-1}>
      <span role="status">{visible.length} of {shelf.items.length} products. {shelf.status}</span>
      {shelf.before && <Button variant="link" onClick={() => { dispatch({ type: "undo" }); requestAnimationFrame(focusResults) }}><Undo2Icon />Undo</Button>}
    </div>
    {visible.length ? <Table label="Print shop products, scroll for more columns">
      <Heading {...shop} /><TableBody>{visible.map(item => <ProductRow key={item.id} item={item} shop={shop} />)}</TableBody>
    </Table> : <p>No products here. Change a filter or return to All.</p>}
    {shelf.selected.length > 0 && <BulkActions shop={shop} />}
  </div>
}

export default function ProductTable() {
  const [shelf, dispatch] = useReducer(update, start)
  const [filter, set] = useState<Filter>(initial)
  const [resetKey, nextReset] = useReducer((key: number) => key + 1, 0)
  const change = (next: Filter) => { set(next); dispatch({ type: "select", ids: [] }) }
  return <section className="stock-study" aria-labelledby="product-table">
    <div className="stock-line"><h2 id="product-table">Product table</h2><span className="tag new">New</span></div>
    <p>Find prints with fewer than 10 left and save that view. Open a product to see its editions, or select several to change their price.</p>
    <ProductViews items={shelf.items} filter={filter} change={change} />
    <p className="note">Edit stock or price in place. Enter saves and Escape cancels. <span className="stock-swipe">Scroll across for supplier and material.</span></p>
    <StockTable key={resetKey} shop={{ shelf, dispatch, filter, visible: shelf.items.filter(item => matches(item, filter)) }} />
    <div className="stock-line"><Button variant="outline" onClick={() => { set(initial); dispatch({ type: "reset" }); nextReset() }}>Reset sample</Button>
      <span className="note">Sample data resets on reload. Saved views stay on this device.</span></div>
  </section>
}
