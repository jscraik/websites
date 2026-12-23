import { ToggleGroup, ToggleGroupItem } from "@brainwav/brand-kit/ui/toggle-group"

type Options = { label: string; items: string[]; value: string; choose: (value: string) => void }

export function StudyChoice({ label, items, value, choose }: Options) {
  return <div className="lab-choice">
    <strong>{label}</strong>
    <ToggleGroup type="single" variant="filled" spacing={1} value={value} aria-label={label}
      onValueChange={next => next && choose(next)} className="flex-wrap">
      {items.map(item => <ToggleGroupItem key={item} value={item}>{item}</ToggleGroupItem>)}
    </ToggleGroup>
  </div>
}
