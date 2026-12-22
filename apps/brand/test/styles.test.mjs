import assert from "node:assert/strict";
import { test } from "node:test";
import { check, checkAll, compare } from "../../../packages/brand-kit/scripts/check-styles.mjs";

const screen = "apps/brand/src/components/Sample.tsx";
const kit = (names, file) => `import { ${names} } from "@brainwav/brand-kit/ui/${file}"\n`;
const rules = (path, source) => check(path, source).map(({ rule }) => rule);

test("no screen has a new styling problem", () => {
  const { fresh, fixed } = checkAll();
  assert.deepEqual(fresh, [], "Run npm run brand:check to see what to use instead");
  assert.deepEqual(fixed, [], "Run npm run brand:check -- --prune");
});

test("restyling a shared component is caught, and the message names what it offers", () => {
  const [problem] = check(screen, kit("Button", "button") + '<Button onClick={() => go()} className="w-full p-10 rounded-none">Save</Button>');
  assert.equal(problem.rule, "restyled-component");
  assert.equal(problem.line, 2);
  assert.equal(problem.text, "<Button> p-10 rounded-none");
  assert.match(problem.fix, /variant: default, destructive, outline/);
  assert.deepEqual(rules(screen, kit("Input", "input") + '<Input className="h-6 px-10" />'), ["restyled-component"]);
  assert.deepEqual(rules(screen, kit("Alert as Note", "alert") + '<Note className={cn("mt-4", open && "shadow-xl")} />'), ["restyled-component"]);
  assert.deepEqual(rules(screen, kit("Button", "button") + "<Button style={{ padding: 40 }}>Save</Button>"), ["restyled-component"]);
  assert.deepEqual(rules("apps/brand/src/a.css", '[data-slot="button"] { padding: 40px }'), ["restyled-component"]);
});

test("placing a shared component is allowed", () => {
  assert.deepEqual(rules(screen, kit("Button", "button") + '<Button className={wide === "p-4" ? "min-w-40 mt-4" : "sm:w-full"}>Save</Button>'), []);
});

test("typed values, unknown names and plain controls are caught", () => {
  assert.deepEqual(rules("apps/brand/src/a.css", "/* #abc */ a { color: #fd7b33; font-size: 13px }"), ["typed-colour", "typed-text-size"]);
  assert.match(check("apps/brand/src/a.css", "a { color: #fd7b33 }")[0].fix, /ai-orange/);
  assert.deepEqual(rules("apps/brand/src/a.css", "a { color: var(--bw-teal); background: var(--bw-bg) }"), ["unknown-name"]);
  assert.deepEqual(rules(screen, '<p className="bg-gray-100 text-xs p-[13px]">Hi</p>'), ["typed-colour", "typed-text-size", "typed-size"]);
  assert.deepEqual(rules(screen, "<button>Save</button>"), ["plain-control"]);
  assert.deepEqual(rules(screen, '<input type="checkbox" />'), ["plain-control"]);
  assert.deepEqual(rules(screen, '<input type="radio" /><a href="#fade">Go</a>'), []);
});

test("a second main button in one view is caught", () => {
  assert.deepEqual(rules(screen, kit("Button", "button") + '<><Button>Save</Button><Button variant="outline">Back</Button><Button>Send</Button></>'), ["too-many-main-buttons"]);
});

test("a recorded problem passes once, and a second copy fails", () => {
  const found = check("apps/brand/src/a.css", "a { font-size: 13px }\nb { font-size: 13px }");
  assert.equal(compare(found, { "apps/brand/src/a.css | typed-text-size | font-size: 13px": 1 }).fresh.length, 1);
});
