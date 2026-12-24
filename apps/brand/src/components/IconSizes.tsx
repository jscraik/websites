import { RadioGroup, RadioGroupItem } from "@brainwav/brand-kit/ui/radio-group"

export default function IconSizes() {
  return (
    <fieldset className="sizes">
      <legend id="icon-context">Where will the icon appear?</legend>
      <RadioGroup name="icon-size" aria-labelledby="icon-context" defaultValue="24"
        onValueChange={size => {
          const reading = document.querySelector("#icon-sizes ~ .measurements dd")
          if (reading) reading.textContent = size + " px"
        }}
      >
        {[16, 18, 24].map(size => (
          <label key={size}>
            <RadioGroupItem value={String(size)} />
            {size === 16 ? "In a button" : size === 18 ? "In a link" : "On its own row"}
            <span>{size} px</span>
          </label>
        ))}
      </RadioGroup>
    </fieldset>
  )
}
