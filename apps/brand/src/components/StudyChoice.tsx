import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

type Options = {
  label: string; items: string[]; value: string; choose: (value: string) => void
  disabled?: boolean; unavailable?: string
}

export function StudyChoice({ label, items, value, choose, disabled, unavailable }: Options) {
  return <div className="lab-choice">
    <strong>{label}</strong>
    <ToggleGroup type="single" variant="filled" spacing={1} disabled={disabled} value={value} aria-label={label}
      onValueChange={next => next && choose(next)} className="flex-wrap">
      {items.map(item => <ToggleGroupItem key={item} value={item} disabled={item === unavailable}>{item}</ToggleGroupItem>)}
    </ToggleGroup>
  </div>
}
