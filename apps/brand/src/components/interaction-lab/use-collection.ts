import { useCallback, useEffect, useState } from "react"
import { keptIds, readCollection, selectView, storageKey, toggle } from "./collection.ts"
import type { Collection } from "./collection.ts"
import type { StudyId, View } from "./studies.ts"

function write(value: Collection) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function useCollection() {
  const [kept, setKept] = useState<Collection>({})
  const [local, setLocal] = useState(true)
  useEffect(() => {
    try { setKept(readCollection(localStorage.getItem(storageKey))) }
    catch { setLocal(false) }
  }, [])
  const save = useCallback((next: Collection) => {
    setKept(next)
    setLocal(write(next))
  }, [])
  return { kept, local, save }
}

function focusAfterRemoval(index: number) {
  requestAnimationFrame(() => {
    const buttons = document.querySelectorAll<HTMLButtonElement>(".il-byline button")
    const filter = document.querySelector<HTMLButtonElement>("#study-sets [aria-checked=true]")
    const next = buttons[index] ?? buttons[buttons.length - 1] ?? filter
    next?.focus()
  })
}

export function useLab() {
  const { kept, local, save } = useCollection()
  const [settings, setSettings] = useState<Collection>({})
  const [view, show] = useView()
  const adjust = useCallback((id: StudyId, value: number) => {
    setSettings(prev => ({ ...prev, [id]: value }))
    if (kept[id] !== undefined) save({ ...kept, [id]: value })
  }, [kept, save])
  const pick = useCallback((id: StudyId, value: number) => {
    setSettings(prev => ({ ...prev, [id]: value }))
    if (view === "Kept" && document.querySelector(".il-brief")) focusAfterRemoval(keptIds(kept).indexOf(id))
    save(toggle(kept, id, value))
  }, [kept, save, view])
  return { kept, local, adjust, pick, settings, view, show }
}

function useView() {
  const [view, change] = useState<View>("Signal")
  useEffect(() => {
    const sync = () => change(current => selectView(location.hash.slice(1), current))
    sync()
    window.addEventListener("hashchange", sync)
    return () => window.removeEventListener("hashchange", sync)
  }, [])
  const show = (next: View) => {
    change(next)
    history.replaceState(history.state, "", "#" + next.toLowerCase())
  }
  return [view, show] as const
}

export type Lab = ReturnType<typeof useLab>
