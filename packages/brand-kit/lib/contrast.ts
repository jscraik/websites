// Samples and generated text share one relative luminance calculation.
export function channels(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
}

export function luminance(rgb: number[]) {
  const linear = rgb.map(channel => channel / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722
}

export function contrastRatio(a: number, b: number) {
  return (Math.max(a, b) + .05) / (Math.min(a, b) + .05)
}

// Rounding up would make 4.496 look like a passing 4.50.
export function ratioLabel(value: number) {
  return (Math.floor(value * 100) / 100).toFixed(2)
}

export function contrast(a: string, b: string) {
  return ratioLabel(contrastRatio(luminance(channels(a)), luminance(channels(b))))
}
