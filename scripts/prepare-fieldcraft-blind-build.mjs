import { cp, lstat, mkdir, mkdtemp, open, readFile, realpath, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const workspace = [
  ".npmrc",
  "AGENTS.md",
  "CODESTYLE.md",
  "WORKFLOW.md",
  "astro.config.mjs",
  "package.json",
  "package-lock.json",
  "public",
  "src",
];

const inputs = [
  "docs/specifications/fieldcraft-fde-blind-build-agent-prompt.md",
  "docs/specifications/fieldcraft-fde-blind-build-brief.md",
  "docs/specifications/fieldcraft-fde-measured-scene-contract.md",
  "docs/specifications/fieldcraft-fde-internal-region-contract.json",
];
const manifest = {
  schemaVersion: 1,
  authority: "builder-clean-room-workspace",
  workspace,
  inputs,
  exclusions: [
    "docs/reference/fieldcraft-fde/**",
    "artifacts/**",
    "scripts/**/*fieldcraft*",
  ],
};

async function requireNewOutput(output) {
  try {
    await lstat(output);
    throw new Error("Blind-build output must be a new, non-existing directory");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

async function validateParent(root, directParent) {
  let parentMetadata;
  try {
    parentMetadata = await lstat(directParent);
  } catch (error) {
    if (error.code === "ENOENT") throw new Error("Blind-build output direct parent must already exist");
    throw error;
  }
  if (!parentMetadata.isDirectory()) {
    throw new Error("Blind-build output parent must be a real directory, not a symlink");
  }
  const canonicalParent = await realpath(directParent);
  if (canonicalParent === root || canonicalParent.startsWith(`${root}${path.sep}`)) {
    throw new Error("Blind-build output must be outside the repository");
  }
  return canonicalParent;
}

async function createStaging(canonicalParent, output, openedParentMetadata) {
  const canonicalParentMetadata = await lstat(canonicalParent);
  if (openedParentMetadata.dev !== canonicalParentMetadata.dev || openedParentMetadata.ino !== canonicalParentMetadata.ino) {
    throw new Error("Blind-build output parent changed before staging creation");
  }
  const stagingParent = path.dirname(canonicalParent);
  const canonicalStaging = await realpath(
    await mkdtemp(path.join(stagingParent, `.${path.basename(canonicalParent)}-${path.basename(output)}.staging-`)),
  );
  if (path.dirname(canonicalStaging) !== stagingParent) {
    throw new Error("Blind-build staging directory escaped its private sibling parent");
  }
  return canonicalStaging;
}

async function writePackage(canonicalStaging) {
  const exportedPackagePath = path.join(canonicalStaging, "package.json");
  const exportedPackage = JSON.parse(await readFile(exportedPackagePath, "utf8"));
  exportedPackage.scripts = {
    dev: "astro dev",
    check: "astro check",
    build: "astro build",
    preview: "astro preview",
    "validate:fast": "npm run check && npm run build",
  };
  await writeFile(exportedPackagePath, `${JSON.stringify(exportedPackage, null, 2)}\n`);
}

async function copyInputs(root, canonicalStaging) {
  for (const source of [...workspace, ...inputs]) {
    const destination = path.join(canonicalStaging, source);
    await mkdir(path.dirname(destination), { recursive: true });
    await cp(path.join(root, source), destination, { recursive: true });
  }
  await writePackage(canonicalStaging);
await writeFile(
  path.join(canonicalStaging, "WORKFLOW.md"),
  `# Fieldcraft clean-room workflow

Run \u0060npm ci\u0060, then \u0060npm run validate:fast\u0060. The exported validation surface is intentionally limited to Astro check and build commands that are present in this workspace.
`,
);
  await writeFile(path.join(canonicalStaging, "blind-build-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
}

async function publish({ directParent, output }, openedParentMetadata, canonicalStaging) {
  const parentMetadataBeforePublish = await lstat(directParent);
  if (
    parentMetadataBeforePublish.dev !== openedParentMetadata.dev ||
    parentMetadataBeforePublish.ino !== openedParentMetadata.ino
  ) {
    throw new Error("Blind-build output parent changed before publication");
  }
  await rename(canonicalStaging, output);
}

async function stageBuild(paths, openedParentMetadata, afterParentValidation) {
  const { canonicalParent, directParent, output, root } = paths;
  const canonicalStaging = await createStaging(canonicalParent, output, openedParentMetadata);
  try {
    await afterParentValidation?.({ directParent, canonicalParent });
    await copyInputs(root, canonicalStaging);
    await publish(paths, openedParentMetadata, canonicalStaging);
  } catch (error) {
    await rm(canonicalStaging, { recursive: true, force: true });
    throw error;
  }
}

export async function prepareBlindBuild(outputArg, { afterParentValidation } = {}) {
  if (!outputArg) throw new Error("Usage: node scripts/prepare-fieldcraft-blind-build.mjs <output-directory>");

  const root = await realpath(process.cwd());
  const output = path.resolve(outputArg);
  await requireNewOutput(output);
  const directParent = path.dirname(output);
  const canonicalParent = await validateParent(root, directParent);
  const parentHandle = await open(canonicalParent, "r");
  try {
    await stageBuild({ root, output, directParent, canonicalParent }, await parentHandle.stat(), afterParentValidation);
  } finally {
    await parentHandle.close();
  }
  console.log(`PASS prepared isolated Fieldcraft blind-build input at ${output}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  await prepareBlindBuild(process.argv[2]);
}
