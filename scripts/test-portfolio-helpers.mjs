import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync("src/lib/portfolio.ts", "utf8");
const transpiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    isolatedModules: true
  },
  fileName: "src/lib/portfolio.ts"
}).outputText;
const module = { exports: {} };
vm.runInNewContext(transpiled, { module, exports: module.exports }, {
  filename: "src/lib/portfolio.ts"
});
const { byOrder, workRoute } = module.exports;

assert.equal(workRoute({ id: "cli-proof-series", data: {} }), "/work/cli-proof-series/");
assert.equal(
  workRoute({ id: "skillsbar", data: { href: "/demos/skillsbar/" } }),
  "/demos/skillsbar/"
);
assert.equal(byOrder({ data: { order: 2 } }, { data: { order: 1 } }), 1);

console.log("Portfolio helper tests passed.");
