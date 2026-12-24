// The parts of the voice rules that can be counted. Tone still needs a person.
export function checkVoice(text: string, avoid: string[]) {
  const sentences = text.split(/(?<=[.!?…])["'”’)]*\s+|\n+/).map((part) => part.trim()).filter(Boolean)
  const long = sentences.map((part) => part.split(/\s+/).length).filter((count) => count > 20)
  const found = avoid.filter((word) => new RegExp(`(?<![\\w-])${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`, "i").test(text))
  return { empty: sentences.length === 0, found, long }
}
