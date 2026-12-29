import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import ts from "typescript"
import { structureFindings } from "../../../scripts/lib/code-structure.mjs"

function inspect(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true)
  return structureFindings(source)
}

// Keep the measured scope explicit. Markup and rendering have separate checks.
for (const file of ["../src/components/PortraitLab.tsx", "../src/components/PaperPortrait.tsx",
  "../src/components/portrait-print.ts", "../src/components/portrait-study.ts",
  "../src/components/StudyChoice.tsx", "../src/components/StudySettings.tsx", "../src/components/study-record.ts",
  "../src/components/ColourEmphasis.tsx", "../src/components/colour-emphasis.ts", "../src/components/Personality.tsx",
  "../src/components/screen-contrast.ts", "../../../packages/brand-kit/lib/contrast.ts",
  "../src/components/ArtStudy.tsx", "../src/components/release-evidence.ts",
  "../src/components/SculptureStudy.tsx", "../src/components/sculpture-study.ts", "../src/components/sculpture.ts",
  "../src/components/TypeInMotion.tsx", "../src/components/TypePrint.tsx", "../src/components/kinetic-type.ts",
  "../src/components/StoryStudy.tsx", "../src/components/StoryPrint.tsx", "../src/components/BlueHour.tsx",
  "../src/components/StudyTimeline.tsx", "study-playback.test.mjs", "../src/components/story-shots.ts",
  "../lab/relay/player.ts", "../lab/relay/transport.ts", "../lab/relay/timeline.ts", "relay.test.mjs",
  "../lab/relay/scene.ts", "../lab/relay/sky.ts", "../lab/relay/ridges.ts", "../lab/relay/drawing.ts",
  "../lab/relay/signal.ts", "../lab/relay/light.ts", "../lab/relay/treatments.ts",
  "../lab/relay/film.ts", "../lab/relay/ink.ts", "../lab/relay/craft.ts",
  "../src/components/study-playback.ts", "../src/components/brain.ts", "../src/components/ring-print.ts", "../src/components/ascii-screen.ts",
  "../src/components/dither.ts", "sculpture.test.mjs", "kinetic-type.test.mjs", "story.test.mjs",
  "../src/components/gradients/brush.ts", "../src/components/gradients/playback.ts",
  "../src/components/gradients/recipes.ts", "../src/components/gradients/Gradients.tsx",
  "../../../packages/brand-kit/ui/table.tsx", "../src/components/product-table/inventory.ts",
  "../src/components/product-table/ProductViews.tsx", "../src/components/product-table/ProductTable.tsx",
  "../../../packages/brand-kit/ui/dropdown-menu.tsx", "../src/components/component-examples/Widgets.tsx",
  "../src/components/component-examples/catalogue.ts", "../src/components/component-examples/model.ts",
  "../src/components/component-examples/Browse.tsx", "../src/components/component-examples/Controls.tsx",
  "../src/components/component-examples/Tasks.tsx", "../src/components/component-examples/Pictures.tsx",
  "component-examples.test.mjs", "gradients.test.mjs",
  "portrait.test.mjs", "structure.test.mjs", "comparison.test.mjs", "art-direction.test.mjs", "guide-rules.test.mjs"]) {
  test(`Codestyle checks ${file}`, () => {
    const text = readFileSync(new URL(file, import.meta.url), "utf8")
    assert.deepEqual(inspect(file, text), [], file)
  })
}

test("a TSX example reports a sixteenth line and a syntax error at the same boundary", () => {
  const example = (lines) => `const Card = () => {\n${"\n".repeat(lines - 3)}return <div />\n}`
  assert.deepEqual(inspect("Card.tsx", example(15)), [])
  assert.match(inspect("Card.tsx", example(16)).join(), /function lines 16 exceeds 15/)
  assert.match(inspect("Card.tsx", "const Card = () => <div>").join(), /TypeScript parser/)
})
