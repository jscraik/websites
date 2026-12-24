import { useEffect, useState } from "react"

// Effects that draw for themselves need plain hex, so each brand colour is painted once and read back.
export function useBrandColours<Name extends string>(...names: Name[]) {
  const [colours, setColours] = useState<Record<Name, string> | null>(null)
  useEffect(() => {
    const style = getComputedStyle(document.documentElement), pen = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!
    setColours(Object.fromEntries(names.map((name) => {
      pen.fillStyle = style.getPropertyValue(`--bw-${name}`)
      pen.fillRect(0, 0, 1, 1)
      return [name, `#${[...pen.getImageData(0, 0, 1, 1).data].slice(0, 3).map((part) => part.toString(16).padStart(2, "0")).join("")}`]
    })) as Record<Name, string>)
    // The brand colours do not change with the theme, so once is enough.
  }, [])
  return colours
}
